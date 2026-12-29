/* ==========================================================================
   AI Governance Training — Persistence & Dual SCORM 2004 / 1.2 Adapter
   Prefers SCORM 2004 (API_1484_11), falls back to SCORM 1.2 (API) and
   localStorage when running outside an LMS.
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'aigov.wbt.state.v1';
  var THEME_KEY = 'aigov.theme';
  var api2004 = null;
  var api12 = null;
  var terminated = false;

  function findAPIInWindowChain(win, prop) {
    var attempts = 0;
    while (win && !win[prop] && win.parent && win.parent !== win && attempts < 10) {
      attempts++;
      win = win.parent;
    }
    return (win && win[prop]) ? win[prop] : null;
  }

  function findAPI(prop) {
    return findAPIInWindowChain(window, prop) ||
      (window.opener ? findAPIInWindowChain(window.opener, prop) : null);
  }

  function init() {
    try {
      api2004 = findAPI('API_1484_11');
      if (api2004 && typeof api2004.Initialize === 'function') {
        api2004.Initialize('');
        var cStatus = api2004.GetValue('cmi.completion_status');
        if (!cStatus || cStatus === 'unknown' || cStatus === 'not attempted') {
          api2004.SetValue('cmi.completion_status', 'incomplete');
        }
        api2004.SetValue('cmi.exit', 'suspend');
        api2004.Commit('');
        return;
      }
    } catch (e) {
      api2004 = null;
    }

    try {
      api12 = findAPI('API');
      if (api12 && typeof api12.LMSInitialize === 'function') {
        api12.LMSInitialize('');
        var status = api12.LMSGetValue('cmi.core.lesson_status');
        if (!status || status === 'not attempted') {
          api12.LMSSetValue('cmi.core.lesson_status', 'incomplete');
          api12.LMSCommit('');
        }
      }
    } catch (e) {
      api12 = null;
    }
  }

  function loadState() {
    var defaultState = {
      currentIndex: 0,
      maxReachedIndex: 0,
      completedScreens: {},
      gateProgress: {},
      answers: {},
      kcResponses: {},
      score: null
    };

    if (api2004 || api12) {
      try {
        if (api2004 && typeof api2004.GetValue === 'function') {
          var suspend2004 = api2004.GetValue('cmi.suspend_data');
          if (suspend2004) {
            return Object.assign({}, defaultState, JSON.parse(suspend2004));
          }
        } else if (api12 && typeof api12.LMSGetValue === 'function') {
          var suspend12 = api12.LMSGetValue('cmi.suspend_data');
          if (suspend12) {
            return Object.assign({}, defaultState, JSON.parse(suspend12));
          }
        }
      } catch (e) { /* ignore invalid LMS state and start fresh */ }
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

  function saveState(state) {
    var serialized = JSON.stringify(state);
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch (e) { /* ignore */ }

    try {
      if (api2004 && typeof api2004.SetValue === 'function') {
        api2004.SetValue('cmi.suspend_data', serialized);
        api2004.SetValue('cmi.location', String(state.currentIndex || 0));
        api2004.SetValue('cmi.exit', 'suspend');
        api2004.Commit('');
      } else if (api12 && typeof api12.LMSSetValue === 'function') {
        api12.LMSSetValue('cmi.suspend_data', serialized);
        api12.LMSSetValue('cmi.core.lesson_location', String(state.currentIndex || 0));
        api12.LMSCommit('');
      }
    } catch (e) { /* ignore */ }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) { /* ignore */ }
  }

  function reportCompletion(score, passMark) {
    var numericScore = Math.max(0, Math.min(100, Number(score) || 0));
    var passed = numericScore >= (passMark || 88);
    var scaled = (numericScore / 100).toFixed(4);

    try {
      if (api2004 && typeof api2004.SetValue === 'function') {
        api2004.SetValue('cmi.score.min', '0');
        api2004.SetValue('cmi.score.max', '100');
        api2004.SetValue('cmi.score.raw', String(numericScore));
        api2004.SetValue('cmi.score.scaled', scaled);
        api2004.SetValue('cmi.completion_status', passed ? 'completed' : 'incomplete');
        api2004.SetValue('cmi.success_status', passed ? 'passed' : 'failed');
        api2004.SetValue('cmi.exit', passed ? 'normal' : 'suspend');
        api2004.Commit('');
      } else if (api12 && typeof api12.LMSSetValue === 'function') {
        api12.LMSSetValue('cmi.core.score.raw', String(numericScore));
        api12.LMSSetValue('cmi.core.score.min', '0');
        api12.LMSSetValue('cmi.core.score.max', '100');
        api12.LMSSetValue('cmi.core.lesson_status', passed ? 'passed' : 'failed');
        api12.LMSCommit('');
      }
    } catch (e) { /* ignore */ }
  }

  function resetStatus() {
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
    if (terminated) return;
    terminated = true;
    try {
      if (api2004 && typeof api2004.Terminate === 'function') {
        api2004.Commit('');
        api2004.Terminate('');
      } else if (api12 && typeof api12.LMSFinish === 'function') {
        api12.LMSCommit('');
        api12.LMSFinish('');
      }
    } catch (e) { /* ignore */ }
  }

  function getLearnerName() {
    init();
    var raw = '';
    try {
      if (api2004 && typeof api2004.GetValue === 'function') {
        raw = api2004.GetValue('cmi.learner_name') || '';
      } else if (api12 && typeof api12.LMSGetValue === 'function') {
        raw = api12.LMSGetValue('cmi.core.student_name') || '';
      }
    } catch (e) { /* ignore */ }
    raw = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!raw) return null;
    if (raw.indexOf(',') !== -1) {
      var parts = raw.split(',');
      var last = (parts[0] || '').trim();
      var first = parts.slice(1).join(' ').replace(/\s+/g, ' ').trim();
      if (first && last) return first + ' ' + last;
    }
    return raw;
  }

  window.addEventListener('beforeunload', finish);
  window.addEventListener('unload', finish);

  global.AIGovStorage = {
    init: init,
    loadState: loadState,
    saveState: saveState,
    saveTheme: saveTheme,
    reportCompletion: reportCompletion,
    resetStatus: resetStatus,
    finish: finish,
    getLearnerName: getLearnerName,
    getSCORMVersion: function () {
      if (api2004) return '2004';
      if (api12) return '1.2';
      return null;
    },
    isLMSConnected: function () { return Boolean(api2004 || api12); }
  };
})(window);
