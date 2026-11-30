/* ==========================================================================
   AI Governance Training — Persistence & SCORM 1.2 Adapter
   Falls back cleanly to localStorage when running outside an LMS.
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'aigov.wbt.state.v1';
  var THEME_KEY = 'aigov.theme';
  var api = null;

  function findSCORM12API(win) {
    var attempts = 0;
    while (win && !win.API && win.parent && win.parent !== win && attempts < 10) {
      attempts++;
      win = win.parent;
    }
    return (win && win.API) ? win.API : null;
  }

  function init() {
    try {
      api = findSCORM12API(window) || (window.opener ? findSCORM12API(window.opener) : null);
      if (api && typeof api.LMSInitialize === 'function') {
        api.LMSInitialize('');
        var status = api.LMSGetValue('cmi.core.lesson_status');
        if (!status || status === 'not attempted') {
          api.LMSSetValue('cmi.core.lesson_status', 'incomplete');
          api.LMSCommit('');
        }
      }
    } catch (e) {
      api = null;
    }
  }

  function loadState() {
    var defaultState = {
      currentIndex: 0,
      maxReachedIndex: 0,
      completedScreens: {},
      answers: {},
      score: null
    };

    try {
      if (api && typeof api.LMSGetValue === 'function') {
        var suspend = api.LMSGetValue('cmi.suspend_data');
        if (suspend) {
          return Object.assign({}, defaultState, JSON.parse(suspend));
        }
      }
    } catch (e) { /* ignore and fall back */ }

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
      if (api && typeof api.LMSSetValue === 'function') {
        api.LMSSetValue('cmi.suspend_data', serialized);
        api.LMSSetValue('cmi.core.lesson_location', String(state.currentIndex || 0));
        api.LMSCommit('');
      }
    } catch (e) { /* ignore */ }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) { /* ignore */ }
  }

  function reportCompletion(score, passMark) {
    var passed = score >= (passMark || 80);
    try {
      if (api && typeof api.LMSSetValue === 'function') {
        api.LMSSetValue('cmi.core.score.raw', String(score));
        api.LMSSetValue('cmi.core.score.min', '0');
        api.LMSSetValue('cmi.core.score.max', '100');
        api.LMSSetValue('cmi.core.lesson_status', passed ? 'passed' : 'failed');
        api.LMSCommit('');
      }
    } catch (e) { /* ignore */ }
  }

  function finish() {
    try {
      if (api && typeof api.LMSFinish === 'function') {
        api.LMSFinish('');
      }
    } catch (e) { /* ignore */ }
  }

  window.addEventListener('beforeunload', finish);

  global.AIGovStorage = {
    init: init,
    loadState: loadState,
    saveState: saveState,
    saveTheme: saveTheme,
    reportCompletion: reportCompletion,
    isLMSConnected: function () { return Boolean(api); }
  };
})(window);
