/* ==========================================================================
   AI Governance Training — Hardened SCORM 1.2 / 2004 & Standalone Adapter
   - Supports explicit Moodle SCORM 1.2 mode (data-lms-mode="scorm12" or ?lms=scorm12)
   - Single lifecycle per document: idle -> initializing -> active | failed -> finished
   - Checks string "false" returns, LMSGetLastError, 4096-char suspend_data limit
   - Retains pending snapshot on write/commit failure with accessible retry
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'aigov.wbt.state.v1';
  var THEME_KEY = 'aigov.theme';
  var SUSPEND_LIMIT_12 = 4096;

  var api2004 = null;
  var api12 = null;
  var lifecycleState = 'idle'; // idle | initializing | active | failed | finished
  var lessonMode = 'normal';   // normal | browse | review
  var cachedLearnerName = null;
  var lastError = null;
  var saveStateStatus = { ok: true, pending: false, error: null, oversized: false };
  var pendingSnapshot = null;
  var pendingScorePayload = null;
  var completionCommitted = false;
  var listeners = [];
  var lifecycleBound = false;

  function isExplicitScorm12Mode() {
    try {
      if (document.documentElement.getAttribute('data-lms-mode') === 'scorm12') return true;
      if (global.__AIGOV_LMS_MODE__ === 'scorm12') return true;
      if (typeof location !== 'undefined' && /[?&]lms=scorm12(?:&|$)/i.test(location.search || '')) return true;
    } catch (e) { /* ignore */ }
    return false;
  }

  function emitStatus() {
    var snap = getDiagnostics();
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](snap); } catch (e) { /* ignore */ }
    }
  }

  function findAPIInWindowChain(win, prop) {
    var attempts = 0;
    try {
      while (win && !win[prop] && win.parent && win.parent !== win && attempts < 10) {
        attempts++;
        win = win.parent;
      }
      return (win && win[prop]) ? win[prop] : null;
    } catch (e) {
      return null;
    }
  }

  function findAPI(prop) {
    var found = findAPIInWindowChain(window, prop);
    if (found) return found;
    try {
      if (window.opener) return findAPIInWindowChain(window.opener, prop);
    } catch (e) { /* cross-origin opener */ }
    return null;
  }

  function isScormTrue(val) {
    return val === true || String(val).toLowerCase() === 'true';
  }

  function readApiError(is2004, op) {
    var code = '0';
    var msg = '';
    try {
      if (is2004 && api2004) {
        code = String(api2004.GetLastError ? api2004.GetLastError() : '0');
        msg = String(api2004.GetErrorString ? api2004.GetErrorString(code) : '');
      } else if (api12) {
        code = String(api12.LMSGetLastError ? api12.LMSGetLastError() : '0');
        msg = String(api12.LMSGetErrorString ? api12.LMSGetErrorString(code) : '');
      }
    } catch (e) {
      code = 'EXCEPTION';
      msg = 'API error read failed';
    }
    lastError = { op: op, code: code, message: msg };
    return lastError;
  }

  function parseLearnerName(raw) {
    var clean = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!clean) return null;
    if (clean.indexOf(',') !== -1) {
      var parts = clean.split(',');
      var last = (parts[0] || '').trim();
      var first = parts.slice(1).join(' ').replace(/\s+/g, ' ').trim();
      if (first && last) return first + ' ' + last;
    }
    return clean;
  }

  function bindLifecycleEvents() {
    if (lifecycleBound) return;
    lifecycleBound = true;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && lifecycleState === 'active') {
        flushPending();
      }
    });
    window.addEventListener('pagehide', finish);
    window.addEventListener('beforeunload', finish);
    window.addEventListener('unload', finish);
  }

  function init() {
    bindLifecycleEvents();
    if (lifecycleState === 'active' || lifecycleState === 'finished') {
      return lifecycleState === 'active';
    }
    if (lifecycleState === 'initializing') return false;

    lifecycleState = 'initializing';
    lastError = null;
    var force12 = isExplicitScorm12Mode();

    if (!force12) {
      try {
        api2004 = findAPI('API_1484_11');
        if (api2004 && typeof api2004.Initialize === 'function') {
          if (!isScormTrue(api2004.Initialize(''))) {
            readApiError(true, 'Initialize');
            api2004 = null;
            lifecycleState = 'failed';
            emitStatus();
            return false;
          }
          var mode2004 = String(api2004.GetValue('cmi.mode') || 'normal').toLowerCase();
          lessonMode = (mode2004 === 'browse' || mode2004 === 'review') ? mode2004 : 'normal';
          var cStatus = String(api2004.GetValue('cmi.completion_status') || '');
          if (lessonMode === 'normal' && (!cStatus || cStatus === 'unknown' || cStatus === 'not attempted')) {
            if (!isScormTrue(api2004.SetValue('cmi.completion_status', 'incomplete'))) {
              readApiError(true, 'SetValue(cmi.completion_status)');
            }
          }
          api2004.SetValue('cmi.exit', 'suspend');
          api2004.Commit('');
          cachedLearnerName = parseLearnerName(api2004.GetValue('cmi.learner_name'));
          lifecycleState = 'active';
          emitStatus();
          return true;
        }
      } catch (e) {
        api2004 = null;
      }
    }

    try {
      api12 = findAPI('API');
      if (api12 && typeof api12.LMSInitialize === 'function') {
        if (!isScormTrue(api12.LMSInitialize(''))) {
          readApiError(false, 'LMSInitialize');
          api12 = null;
          lifecycleState = 'failed';
          emitStatus();
          return false;
        }
        var mode12 = '';
        try {
          mode12 = String(api12.LMSGetValue('cmi.core.lesson_mode') || 'normal').toLowerCase();
        } catch (eMode) { mode12 = 'normal'; }
        lessonMode = (mode12 === 'browse' || mode12 === 'review') ? mode12 : 'normal';

        var status = String(api12.LMSGetValue('cmi.core.lesson_status') || '');
        var errCode = api12.LMSGetLastError ? String(api12.LMSGetLastError()) : '0';
        if (!status && errCode !== '0') {
          readApiError(false, 'LMSGetValue(cmi.core.lesson_status)');
        } else if (lessonMode === 'normal' && (!status || status === 'not attempted')) {
          if (!isScormTrue(api12.LMSSetValue('cmi.core.lesson_status', 'incomplete')) ||
              !isScormTrue(api12.LMSCommit(''))) {
            readApiError(false, 'InitIncomplete');
          }
        }
        var rawName = '';
        try {
          rawName = api12.LMSGetValue('cmi.core.student_name') || '';
        } catch (eName) { rawName = ''; }
        cachedLearnerName = parseLearnerName(rawName);
        lifecycleState = 'active';
        emitStatus();
        return true;
      }
    } catch (e) {
      api12 = null;
    }

    if (force12) {
      lastError = { op: 'FindAPI', code: 'NO_API', message: 'SCORM 1.2 LMS API not found.' };
      lifecycleState = 'failed';
      emitStatus();
      return false;
    }

    // Standalone web launch
    lifecycleState = 'idle';
    emitStatus();
    return false;
  }

  function compactStateForLimit(state) {
    var copy = Object.assign({}, state);
    var json = JSON.stringify(copy);
    if (json.length <= SUSPEND_LIMIT_12) return json;
    // Drop non-essential transient response details before failing
    var trimmed = Object.assign({}, copy);
    if (trimmed.kcResponses) {
      var slimKc = {};
      Object.keys(trimmed.kcResponses).forEach(function (k) {
        var item = trimmed.kcResponses[k];
        if (item && typeof item === 'object') {
          slimKc[k] = {
            c: item.choice !== undefined ? item.choice : undefined,
            ch: item.chosen !== undefined ? item.chosen : undefined,
            s: item.submitted ? 1 : 0
          };
        }
      });
      trimmed.kcResponses = slimKc;
    }
    json = JSON.stringify(trimmed);
    return json;
  }

  function loadState() {
    var defaultState = {
      v: 2,
      currentIndex: 0,
      maxReachedIndex: 0,
      completedScreens: {},
      gateProgress: {},
      videoCompletions: {},
      answers: {},
      kcResponses: {},
      score: null,
      passedAssessmentScore: null,
      completionRecord: null,
      quizSeed: null
    };

    if (api2004 || api12) {
      try {
        var rawSuspend = api2004
          ? api2004.GetValue('cmi.suspend_data')
          : api12.LMSGetValue('cmi.suspend_data');
        var err = api2004
          ? (api2004.GetLastError ? String(api2004.GetLastError()) : '0')
          : (api12.LMSGetLastError ? String(api12.LMSGetLastError()) : '0');
        if (!rawSuspend && err !== '0') {
          readApiError(Boolean(api2004), 'GetValue(cmi.suspend_data)');
          return Object.assign({}, defaultState, { _corruptOrError: true });
        }
        if (rawSuspend) {
          var parsed = JSON.parse(rawSuspend);
          if (parsed && typeof parsed === 'object') {
            return Object.assign({}, defaultState, parsed);
          }
        }
      } catch (e) {
        lastError = { op: 'ParseSuspendData', code: 'INVALID_JSON', message: 'Saved LMS progress data was malformed.' };
        return Object.assign({}, defaultState, { _corruptOrError: true });
      }
      return defaultState;
    }

    if (isExplicitScorm12Mode()) {
      return defaultState;
    }

    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return Object.assign({}, defaultState, JSON.parse(raw));
      }
    } catch (e) { /* ignore */ }

    return defaultState;
  }

  function writeScormSnapshot(state, scorePayload) {
    if (lifecycleState !== 'active' || (!api2004 && !api12)) return true;
    if (lessonMode !== 'normal') return true;

    var serialized = compactStateForLimit(state);
    if (!api2004 && serialized.length > SUSPEND_LIMIT_12) {
      saveStateStatus = {
        ok: false,
        pending: true,
        oversized: true,
        error: 'Saved progress exceeds SCORM 1.2 4,096-character limit (' + serialized.length + ' chars).'
      };
      emitStatus();
      return false;
    }

    try {
      if (api2004 && typeof api2004.SetValue === 'function') {
        var ok2004 = isScormTrue(api2004.SetValue('cmi.suspend_data', serialized)) &&
          isScormTrue(api2004.SetValue('cmi.location', String(state.currentIndex || 0)));
        if (scorePayload) {
          var passed2 = scorePayload.passed;
          ok2004 = ok2004 &&
            isScormTrue(api2004.SetValue('cmi.score.min', '0')) &&
            isScormTrue(api2004.SetValue('cmi.score.max', '100')) &&
            isScormTrue(api2004.SetValue('cmi.score.raw', String(scorePayload.score))) &&
            isScormTrue(api2004.SetValue('cmi.score.scaled', (scorePayload.score / 100).toFixed(4))) &&
            isScormTrue(api2004.SetValue('cmi.completion_status', passed2 ? 'completed' : 'incomplete')) &&
            isScormTrue(api2004.SetValue('cmi.success_status', passed2 ? 'passed' : 'failed')) &&
            isScormTrue(api2004.SetValue('cmi.exit', passed2 ? 'normal' : 'suspend'));
        } else {
          api2004.SetValue('cmi.exit', 'suspend');
        }
        if (!ok2004 || !isScormTrue(api2004.Commit(''))) {
          readApiError(true, 'SaveCommit2004');
          saveStateStatus = { ok: false, pending: true, oversized: false, error: 'Your progress hasn\u2019t been saved. Check your connection and retry.' };
          emitStatus();
          return false;
        }
        if (scorePayload && scorePayload.passed) completionCommitted = true;
        saveStateStatus = { ok: true, pending: false, oversized: false, error: null };
        emitStatus();
        return true;
      }

      if (api12 && typeof api12.LMSSetValue === 'function') {
        var ok12 = isScormTrue(api12.LMSSetValue('cmi.suspend_data', serialized)) &&
          isScormTrue(api12.LMSSetValue('cmi.core.lesson_location', String(state.currentIndex || 0)));
        if (scorePayload) {
          ok12 = ok12 &&
            isScormTrue(api12.LMSSetValue('cmi.core.score.min', '0')) &&
            isScormTrue(api12.LMSSetValue('cmi.core.score.max', '100')) &&
            isScormTrue(api12.LMSSetValue('cmi.core.score.raw', String(scorePayload.score))) &&
            isScormTrue(api12.LMSSetValue('cmi.core.lesson_status', scorePayload.passed ? 'passed' : 'failed'));
        }
        if (!ok12 || !isScormTrue(api12.LMSCommit(''))) {
          readApiError(false, 'SaveCommit12');
          saveStateStatus = { ok: false, pending: true, oversized: false, error: 'Your progress hasn\u2019t been saved. Check your connection and retry.' };
          emitStatus();
          return false;
        }
        if (scorePayload && scorePayload.passed) completionCommitted = true;
        saveStateStatus = { ok: true, pending: false, oversized: false, error: null };
        emitStatus();
        return true;
      }
    } catch (e) {
      lastError = { op: 'WriteException', code: 'EXCEPTION', message: 'Unexpected LMS save error.' };
      saveStateStatus = { ok: false, pending: true, oversized: false, error: 'Your progress hasn\u2019t been saved. Check your connection and retry.' };
      emitStatus();
      return false;
    }
    return true;
  }

  function saveState(state) {
    pendingSnapshot = state;
    if (api2004 || api12 || isExplicitScorm12Mode()) {
      // Never write full course state to localStorage in LMS mode
      return writeScormSnapshot(state, pendingScorePayload);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* ignore */ }
    return true;
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) { /* ignore */ }
  }

  function reportCompletion(score, passMark) {
    var numericScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
    var passed = numericScore >= (passMark || 88);
    pendingScorePayload = { score: numericScore, passed: passed };
    if (api2004 || api12 || isExplicitScorm12Mode()) {
      return writeScormSnapshot(pendingSnapshot || {}, pendingScorePayload);
    }
    return true;
  }

  function flushPending() {
    if (!pendingSnapshot) return true;
    return writeScormSnapshot(pendingSnapshot, pendingScorePayload);
  }

  function retrySave() {
    if (lifecycleState === 'failed' && isExplicitScorm12Mode()) {
      lifecycleState = 'idle';
      if (!init()) return false;
    }
    return flushPending();
  }

  function retryConnection() {
    if (lifecycleState === 'active') return true;
    lifecycleState = 'idle';
    return init();
  }

  function resetStatus() {
    pendingScorePayload = null;
    completionCommitted = false;
    if (lessonMode !== 'normal') return;
    try {
      if (api2004 && typeof api2004.SetValue === 'function') {
        api2004.SetValue('cmi.completion_status', 'incomplete');
        api2004.SetValue('cmi.success_status', 'unknown');
        api2004.SetValue('cmi.exit', 'suspend');
        api2004.Commit('');
      } else if (api12 && typeof api12.LMSSetValue === 'function') {
        api12.LMSSetValue('cmi.core.lesson_status', 'incomplete');
        api12.LMSCommit('');
      }
    } catch (e) { /* ignore */ }
  }

  function finish() {
    if (lifecycleState === 'finished' || lifecycleState !== 'active') return;
    lifecycleState = 'finished';
    try {
      if (api2004 && typeof api2004.Terminate === 'function') {
        if (pendingSnapshot && lessonMode === 'normal') {
          api2004.SetValue('cmi.suspend_data', compactStateForLimit(pendingSnapshot));
          api2004.SetValue('cmi.exit', completionCommitted ? '' : 'suspend');
        }
        api2004.Commit('');
        api2004.Terminate('');
      } else if (api12 && typeof api12.LMSFinish === 'function') {
        if (pendingSnapshot && lessonMode === 'normal') {
          api12.LMSSetValue('cmi.suspend_data', compactStateForLimit(pendingSnapshot));
          api12.LMSSetValue('cmi.core.exit', completionCommitted ? '' : 'suspend');
        }
        api12.LMSCommit('');
        api12.LMSFinish('');
      }
    } catch (e) { /* ignore */ }
    emitStatus();
  }

  function getLearnerName() {
    return cachedLearnerName;
  }

  function getDiagnostics() {
    return {
      lifecycleState: lifecycleState,
      lessonMode: lessonMode,
      isScorm12Mode: isExplicitScorm12Mode(),
      isLMSConnected: Boolean(api2004 || api12),
      scormVersion: api2004 ? '2004' : (api12 ? '1.2' : null),
      saveStatus: Object.assign({}, saveStateStatus),
      completionCommitted: completionCommitted,
      lastError: lastError ? Object.assign({}, lastError) : null
    };
  }

  global.AIGovStorage = {
    init: init,
    loadState: loadState,
    saveState: saveState,
    saveTheme: saveTheme,
    reportCompletion: reportCompletion,
    flushPending: flushPending,
    retrySave: retrySave,
    retryConnection: retryConnection,
    resetStatus: resetStatus,
    finish: finish,
    getLearnerName: getLearnerName,
    getDiagnostics: getDiagnostics,
    onStatusChange: function (cb) {
      if (typeof cb === 'function') listeners.push(cb);
      return function () {
        listeners = listeners.filter(function (fn) { return fn !== cb; });
      };
    },
    getSCORMVersion: function () {
      if (api2004) return '2004';
      if (api12) return '1.2';
      return null;
    },
    isLMSConnected: function () { return Boolean(api2004 || api12); },
    isCompletionCommitted: function () { return completionCommitted || !Boolean(api2004 || api12); }
  };
})(window);
