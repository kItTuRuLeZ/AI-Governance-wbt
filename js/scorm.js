/* ==========================================================================
   AI Governance Training — Hardened SCORM 1.2 / 2004 & Standalone Adapter
   - Explicit Moodle SCORM 1.2 mode (data-lms-mode="scorm12" or ?lms=scorm12)
   - Single lifecycle: idle -> initializing -> active | failed -> finished
   - Reconciles saved pass + certificate record on reopen without re-scoring
   - Blocks all writes (including exit) while corrupt/read-error recovery is open
   - Enforces 4,096-char SCORM 1.2 suspend_data limit and checks "false" returns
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
  var initialLmsStatus = '';
  var initialLmsScoreRaw = null;
  var lastError = null;
  var writeBlockedReason = null; // null | 'corrupt_suspend' | 'read_error' | 'reconcile_mismatch'
  var saveStateStatus = { ok: true, pending: false, error: null, oversized: false };
  var pendingSnapshot = null;
  var pendingScorePayload = null;
  var completionCommitted = false;
  var scoreCommitted = false;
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
      if (document.hidden && lifecycleState === 'active' && !writeBlockedReason) {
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
          var sStatus = String(api2004.GetValue('cmi.success_status') || '');
          initialLmsStatus = sStatus === 'passed' ? 'passed' : (sStatus === 'failed' ? 'failed' : cStatus);
          var rawS2 = String(api2004.GetValue('cmi.score.raw') || '').trim();
          initialLmsScoreRaw = rawS2 !== '' && !isNaN(Number(rawS2)) ? Number(rawS2) : null;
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
          writeBlockedReason = 'read_error';
        } else {
          initialLmsStatus = status;
          if (lessonMode === 'normal' && (!status || status === 'not attempted')) {
            if (!isScormTrue(api12.LMSSetValue('cmi.core.lesson_status', 'incomplete')) ||
                !isScormTrue(api12.LMSCommit(''))) {
              readApiError(false, 'InitIncomplete');
            } else {
              initialLmsStatus = 'incomplete';
            }
          }
        }
        try {
          var rawS12 = String(api12.LMSGetValue('cmi.core.score.raw') || '').trim();
          initialLmsScoreRaw = rawS12 !== '' && !isNaN(Number(rawS12)) ? Number(rawS12) : null;
        } catch (eScore) { initialLmsScoreRaw = null; }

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

    lifecycleState = 'idle';
    emitStatus();
    return false;
  }

  function compactStateForLimit(state) {
    var copy = Object.assign({}, state);
    delete copy._corruptOrError;
    delete copy._reconcileConflict;
    var json = JSON.stringify(copy);
    if (json.length <= SUSPEND_LIMIT_12) return json;
    var trimmed = Object.assign({}, copy);
    if (trimmed.kcResponses) {
      var slimKc = {};
      Object.keys(trimmed.kcResponses).forEach(function (k) {
        var item = trimmed.kcResponses[k];
        if (item && typeof item === 'object') {
          slimKc[k] = {
            c: item.choice !== undefined ? item.choice : undefined,
            ch: item.chosen !== undefined ? item.chosen : undefined,
            p: item.placements !== undefined ? item.placements : undefined,
            a: item.attempts !== undefined ? item.attempts : undefined,
            s: item.submitted ? 1 : 0,
            f: item.feedbackShown ? 1 : 0
          };
        }
      });
      trimmed.kcResponses = slimKc;
    }
    return JSON.stringify(trimmed);
  }

  function expandCompactState(state) {
    if (!state || !state.kcResponses || typeof state.kcResponses !== 'object') return state;
    var expanded = {};
    Object.keys(state.kcResponses).forEach(function (k) {
      var item = state.kcResponses[k];
      if (!item || typeof item !== 'object') return;
      if (item.p !== undefined || item.c !== undefined || item.ch !== undefined || typeof item.s === 'number') {
        expanded[k] = {
          choice: item.c,
          chosen: item.ch,
          placements: item.p,
          attempts: typeof item.a === 'number' ? item.a : 0,
          submitted: Boolean(item.s),
          feedbackShown: Boolean(item.f)
        };
      } else {
        expanded[k] = item;
      }
    });
    state.kcResponses = expanded;
    return state;
  }

  function reconcileSavedPass(parsed) {
    var hasValidPassRecord = Boolean(
      parsed &&
      typeof parsed.passedAssessmentScore === 'number' &&
      parsed.passedAssessmentScore >= 88 &&
      parsed.completionRecord &&
      parsed.completionRecord.issuedAt &&
      parsed.completionRecord.certificateId
    );
    var lmsSaysPassed = initialLmsStatus === 'passed' ||
      (initialLmsStatus === 'completed' && initialLmsScoreRaw !== null && initialLmsScoreRaw >= 88);

    if (lmsSaysPassed && hasValidPassRecord) {
      completionCommitted = true;
      scoreCommitted = true;
      return false;
    }
    if (!lmsSaysPassed && !hasValidPassRecord) {
      if (initialLmsStatus === 'failed' || (typeof parsed.score === 'number' && parsed.score < 88)) {
        scoreCommitted = true;
      }
      return false;
    }
    // Partial / mismatched pass state between LMS status and suspend_data
    // If suspend_data has a valid pass record and LMS status is empty/incomplete, or vice-versa:
    if (lmsSaysPassed && !hasValidPassRecord) {
      writeBlockedReason = 'reconcile_mismatch';
      return true;
    }
    if (!lmsSaysPassed && hasValidPassRecord) {
      // Suspend data has a pass record that LMS didn't mark passed yet; keep un-committed until retried/resolved
      completionCommitted = false;
      return false;
    }
    return false;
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
          writeBlockedReason = 'read_error';
          emitStatus();
          return Object.assign({}, defaultState, { _corruptOrError: true });
        }
        if (rawSuspend) {
          var parsed = JSON.parse(rawSuspend);
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Malformed suspend_data object');
          }
          writeBlockedReason = null;
          var merged = expandCompactState(Object.assign({}, defaultState, parsed));
          var mismatch = reconcileSavedPass(merged);
          if (mismatch) merged._reconcileConflict = true;
          emitStatus();
          return merged;
        }
        // Empty suspend_data on a passed LMS status is a mismatch
        if (initialLmsStatus === 'passed') {
          writeBlockedReason = 'reconcile_mismatch';
          emitStatus();
          return Object.assign({}, defaultState, { _reconcileConflict: true });
        }
        writeBlockedReason = null;
        emitStatus();
        return defaultState;
      } catch (e) {
        lastError = { op: 'ParseSuspendData', code: 'INVALID_JSON', message: 'Saved LMS progress data was damaged or unreadable.' };
        writeBlockedReason = 'corrupt_suspend';
        emitStatus();
        return Object.assign({}, defaultState, { _corruptOrError: true });
      }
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
    if (writeBlockedReason) return false;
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
        if (scorePayload) {
          scoreCommitted = true;
          if (scorePayload.passed) completionCommitted = true;
        }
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
        if (scorePayload) {
          scoreCommitted = true;
          if (scorePayload.passed) completionCommitted = true;
        }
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
    if (writeBlockedReason) return false;
    pendingSnapshot = state;
    if (api2004 || api12 || isExplicitScorm12Mode()) {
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
    if (writeBlockedReason) return false;
    var numericScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
    var passed = numericScore >= (passMark || 88);
    pendingScorePayload = { score: numericScore, passed: passed };
    if (api2004 || api12 || isExplicitScorm12Mode()) {
      return writeScormSnapshot(pendingSnapshot || {}, pendingScorePayload);
    }
    scoreCommitted = true;
    if (passed) completionCommitted = true;
    return true;
  }

  function flushPending() {
    if (writeBlockedReason) return false;
    if (!pendingSnapshot) return true;
    return writeScormSnapshot(pendingSnapshot, pendingScorePayload);
  }

  function retrySave() {
    if (writeBlockedReason) return false;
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

  function clearRecoveryBlock(resetFresh) {
    writeBlockedReason = null;
    lastError = null;
    if (resetFresh) {
      pendingSnapshot = null;
      pendingScorePayload = null;
      completionCommitted = false;
      scoreCommitted = false;
    }
    emitStatus();
  }

  function resetStatus() {
    if (writeBlockedReason) return false;
    pendingScorePayload = null;
    completionCommitted = false;
    scoreCommitted = false;
    if (lessonMode !== 'normal') return true;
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
    return true;
  }

  function finish() {
    if (lifecycleState === 'finished' || lifecycleState !== 'active') return;
    lifecycleState = 'finished';
    try {
      if (api2004 && typeof api2004.Terminate === 'function') {
        if (!writeBlockedReason && pendingSnapshot && lessonMode === 'normal') {
          var s2004 = compactStateForLimit(pendingSnapshot);
          if (isScormTrue(api2004.SetValue('cmi.suspend_data', s2004))) {
            api2004.SetValue('cmi.exit', completionCommitted ? '' : 'suspend');
          }
          if (!isScormTrue(api2004.Commit(''))) {
            readApiError(true, 'FinishCommit2004');
          }
        }
        if (!isScormTrue(api2004.Terminate(''))) {
          readApiError(true, 'Terminate2004');
        }
      } else if (api12 && typeof api12.LMSFinish === 'function') {
        if (!writeBlockedReason && pendingSnapshot && lessonMode === 'normal') {
          var s12 = compactStateForLimit(pendingSnapshot);
          if (s12.length <= SUSPEND_LIMIT_12) {
            if (!isScormTrue(api12.LMSSetValue('cmi.suspend_data', s12)) ||
                !isScormTrue(api12.LMSSetValue('cmi.core.lesson_location', String(pendingSnapshot.currentIndex || 0))) ||
                !isScormTrue(api12.LMSSetValue('cmi.core.exit', completionCommitted ? '' : 'suspend'))) {
              readApiError(false, 'FinishSet12');
            }
          } else {
            lastError = { op: 'FinishSize12', code: 'OVERSIZED', message: 'Suspend data exceeded 4,096 chars on exit.' };
          }
          if (!isScormTrue(api12.LMSCommit(''))) {
            readApiError(false, 'FinishCommit12');
          }
        }
        if (!isScormTrue(api12.LMSFinish(''))) {
          readApiError(false, 'LMSFinish');
        }
      }
    } catch (e) {
      readApiError(Boolean(api2004), 'FinishException');
    }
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
      writeBlockedReason: writeBlockedReason,
      saveStatus: Object.assign({}, saveStateStatus),
      scoreCommitted: scoreCommitted,
      completionCommitted: completionCommitted,
      lastError: lastError ? Object.assign({}, lastError) : null
    };
  }

  global.AIGovStorage = {
    init: init,
    loadState: loadState,
    saveState: saveState,
    setPendingSnapshot: function (state) {
      if (!writeBlockedReason && state) pendingSnapshot = state;
    },
    saveTheme: saveTheme,
    reportCompletion: reportCompletion,
    flushPending: flushPending,
    retrySave: retrySave,
    retryConnection: retryConnection,
    clearRecoveryBlock: clearRecoveryBlock,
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
    isScoreCommitted: function () { return scoreCommitted || !Boolean(api2004 || api12); },
    isCompletionCommitted: function () { return completionCommitted || !Boolean(api2004 || api12); }
  };
})(window);
