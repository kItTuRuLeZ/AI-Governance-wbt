(function (global) {
  'use strict';

  var STORAGE_KEY = 'aigov.theme';
  var DURATION_MS = 700;
  var ICON_MS = 550;
  var ICON_STEPS = 32;

  var animationsEnabled = true;
  var memoryTheme = null;
  var intendedTheme = null;
  var activeGen = 0;
  var activeCleanup = null;
  var vtMaskSupportedCache = null;
  var lastTrace = null;
  var iconMarkupCache = {};

  function clamp(x) {
    return Math.max(0, Math.min(1, x));
  }

  function ease(x) {
    return 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpHex(hexA, hexB, t) {
    var a = parseInt(hexA.slice(1), 16);
    var b = parseInt(hexB.slice(1), 16);
    var r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, t));
    var g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t));
    var bl = Math.round(lerp(a & 255, b & 255, t));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }

  function getDisplayedTheme() {
    var attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    if (memoryTheme === 'dark' || memoryTheme === 'light') return memoryTheme;
    return 'light';
  }

  function getTheme() {
    return intendedTheme || getDisplayedTheme();
  }

  function persistTheme(theme) {
    memoryTheme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) { /* ignore denied storage in LMS iframe */ }
  }

  function applyThemeImmediate(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    intendedTheme = next;
    document.documentElement.setAttribute('data-theme', next);
    persistTheme(next);
    try {
      window.dispatchEvent(new CustomEvent('aigov:themechange', { detail: { theme: next } }));
    } catch (e) { /* ignore */ }
    var btn = document.querySelector('.ag-theme-btn');
    if (btn) {
      btn.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      updateToggleButtonDOM(btn, next === 'dark' ? 1 : 0);
    }
    return next;
  }

  function prefersReducedMotion() {
    try {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  function supportsViewTransitionMask() {
    if (vtMaskSupportedCache !== null) return vtMaskSupportedCache;
    if (typeof document.startViewTransition !== 'function') {
      vtMaskSupportedCache = false;
      return false;
    }
    if (typeof Element === 'undefined' || typeof document.documentElement.animate !== 'function') {
      vtMaskSupportedCache = false;
      return false;
    }
    var ok = true;
    try {
      if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
        ok = CSS.supports('clip-path', 'url(#ag-vt-probe)');
      }
    } catch (e) {
      ok = false;
    }
    vtMaskSupportedCache = ok;
    return ok;
  }

  function buildGrid(w, h, ox, oy) {
    var size = w < 600 ? 24 : w < 1000 ? 28 : 32;
    var far = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) || 1;
    var half = size / 2;
    var fullR = half + 0.35;
    var fullD = (2 * fullR).toFixed(2);
    var cells = [];
    for (var y = 0; y < h; y += size) {
      for (var x = 0; x < w; x += size) {
        var cx = x + half;
        var cy = y + half;
        var dist = Math.min(1, Math.hypot(cx - ox, cy - oy) / far);
        var jitter = 0.5 + 0.5 * Math.sin(x * 71 + y * 39);
        var origin = ox >= x && ox < x + size && oy >= y && oy < y + size;
        var start = origin ? 0 : 0.64 * dist + 0.19 * jitter;
        var fx = (cx - fullR).toFixed(2);
        var fy = (cy - fullR).toFixed(2);
        cells.push({
          cx: cx,
          cy: cy,
          start: start,
          half: half,
          fullSeg: 'M' + fx + ' ' + fy + 'h' + fullD + 'v' + fullD + 'h-' + fullD + 'Z'
        });
      }
    }
    return cells;
  }

  function maskAt(cells, elapsed, w, h) {
    var t = clamp(elapsed / DURATION_MS);
    if (t >= 1) return 'M0 0H' + w + 'V' + h + 'H0Z';
    var path = '';
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      var u = (t - c.start) / 0.17;
      if (u <= 0) continue;
      if (u >= 1 && c.fullSeg) {
        path += c.fullSeg;
        continue;
      }
      var r = c.half * ease(u);
      var x = (c.cx - r).toFixed(2);
      var y = (c.cy - r).toFixed(2);
      var d = (2 * r).toFixed(2);
      path += 'M' + x + ' ' + y + 'h' + d + 'v' + d + 'h-' + d + 'Z';
    }
    return path || 'M0 0Z';
  }

  function buildToggleSVGMarkup(q, maskId) {
    var discFill = lerpHex('#FFFFFF', '#0A2C47', q);
    var rimStroke = lerpHex('#D0E1E6', '#00A99D', q);
    var glyphColor = lerpHex('#C66F00', '#62F0D0', q);

    var sunR = (4.7 + 3.8 * q).toFixed(2);
    var cutX = (17 + 14 - 10 * q).toFixed(2);
    var rayOp = clamp(1 - 1.6 * q).toFixed(3);
    var rayRot = (1.35 * q * 180 / Math.PI).toFixed(2);
    var rayOuter = (9.5 - 2 * q).toFixed(2);

    var rays = '';
    for (var i = 0; i < 8; i++) {
      var ang = (i * Math.PI) / 4;
      var ca = Math.cos(ang);
      var sa = Math.sin(ang);
      var x1 = (17 + 7 * ca).toFixed(2);
      var y1 = (17 + 7 * sa).toFixed(2);
      var x2 = (17 + Number(rayOuter) * ca).toFixed(2);
      var y2 = (17 + Number(rayOuter) * sa).toFixed(2);
      rays += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + glyphColor + '" stroke-width="1.6" stroke-linecap="round"/>';
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34" width="34" height="34" aria-hidden="true">' +
      '<defs>' +
        '<mask id="' + maskId + '">' +
          '<rect x="0" y="0" width="34" height="34" fill="#FFFFFF"/>' +
          '<circle cx="' + cutX + '" cy="13" r="8" fill="#000000"/>' +
        '</mask>' +
      '</defs>' +
      '<circle cx="17" cy="17" r="16.5" fill="' + discFill + '" stroke="' + rimStroke + '" stroke-width="1"/>' +
      '<g opacity="' + rayOp + '" transform="rotate(' + rayRot + ' 17 17)">' + rays + '</g>' +
      '<circle cx="17" cy="17" r="' + sunR + '" fill="' + glyphColor + '" mask="url(#' + maskId + ')"/>' +
    '</svg>';
  }

  function getCachedIconRule(qStep) {
    var key = String(qStep);
    if (!iconMarkupCache[key]) {
      var qVal = qStep / ICON_STEPS;
      iconMarkupCache[key] = '::view-transition-image-pair(ag-theme-toggle-btn){background:' +
        svgToDataUrl(buildToggleSVGMarkup(qVal, 'agvt-m-' + key)) +
        ' center/34px 34px no-repeat !important;}';
    }
    return iconMarkupCache[key];
  }

  function updateToggleButtonDOM(btn, q) {
    if (!btn) return;
    var disc = btn.querySelector('[data-ag-disc]');
    var raysG = btn.querySelector('[data-ag-rays]');
    var sun = btn.querySelector('[data-ag-sun]');
    var cut = btn.querySelector('[data-ag-cut]');
    if (!disc || !raysG || !sun || !cut) return;

    var discFill = lerpHex('#FFFFFF', '#0A2C47', q);
    var rimStroke = lerpHex('#D0E1E6', '#00A99D', q);
    var glyphColor = lerpHex('#C66F00', '#62F0D0', q);

    disc.setAttribute('fill', discFill);
    disc.setAttribute('stroke', rimStroke);

    sun.setAttribute('r', (4.7 + 3.8 * q).toFixed(2));
    sun.setAttribute('fill', glyphColor);
    cut.setAttribute('cx', (17 + 14 - 10 * q).toFixed(2));

    raysG.setAttribute('opacity', clamp(1 - 1.6 * q).toFixed(3));
    raysG.setAttribute('transform', 'rotate(' + (1.35 * q * 180 / Math.PI).toFixed(2) + ' 17 17)');
    var rayOuter = 9.5 - 2 * q;
    var lines = raysG.querySelectorAll('line');
    for (var i = 0; i < lines.length; i++) {
      var ang = (i * Math.PI) / 4;
      lines[i].setAttribute('x2', (17 + rayOuter * Math.cos(ang)).toFixed(2));
      lines[i].setAttribute('y2', (17 + rayOuter * Math.sin(ang)).toFixed(2));
      lines[i].setAttribute('stroke', glyphColor);
    }
  }

  function svgToDataUrl(svgStr) {
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr) + '")';
  }

  function runFallbackFade(nextTheme) {
    if (!animationsEnabled || prefersReducedMotion()) {
      applyThemeImmediate(nextTheme);
      return;
    }
    var style = document.createElement('style');
    style.setAttribute('data-ag-vt-fallback', '1');
    style.textContent = 'html,body,.ag-shell,.ag-topbar,.ag-shell-stage,.ag-dock-row,.ag-card{transition:background-color 150ms ease,color 150ms ease,border-color 150ms ease !important;}';
    document.head.appendChild(style);
    applyThemeImmediate(nextTheme);
    setTimeout(function () {
      if (style.parentNode) style.parentNode.removeChild(style);
    }, 180);
  }

  function toggle(buttonEl) {
    var baseTheme = intendedTheme || getDisplayedTheme();
    var nextTheme = baseTheme === 'dark' ? 'light' : 'dark';
    intendedTheme = nextTheme;
    var goingDark = nextTheme === 'dark';

    activeGen += 1;
    var gen = activeGen;
    if (activeCleanup) {
      activeCleanup('interrupted');
      activeCleanup = null;
    }

    var clickNow = performance.now();
    var trace = {
      gen: gen,
      target: nextTheme,
      clickMs: 0,
      readyMs: null,
      firstMaskMs: null,
      finalIconMs: null,
      finalMaskMs: null,
      finishedMs: null,
      cleanupMs: null,
      completionType: null,
      frameCount: 0,
      iconUpdates: 0,
      maxFrameGapMs: 0,
      maskJsMs: 0,
      iconJsMs: 0
    };
    lastTrace = trace;

    if (!animationsEnabled || prefersReducedMotion() || !supportsViewTransitionMask()) {
      trace.completionType = prefersReducedMotion() ? 'reduced-motion' : 'fallback';
      runFallbackFade(nextTheme);
      trace.cleanupMs = Math.round(performance.now() - clickNow);
      return;
    }

    var w = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1024);
    var h = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 768);
    var rect = buttonEl && typeof buttonEl.getBoundingClientRect === 'function'
      ? buttonEl.getBoundingClientRect()
      : { left: w - 44, top: 20, width: 44, height: 44 };
    var ox = rect.left + rect.width / 2;
    var oy = rect.top + rect.height / 2;
    var cells = buildGrid(w, h, ox, oy);
    // Incremental cache: completed cells are appended once to completedPrefix
    var completedPrefix = '';
    var pendingCells = cells;

    var svgNS = 'http://www.w3.org/2000/svg';
    var svgHost = document.createElementNS(svgNS, 'svg');
    svgHost.setAttribute('aria-hidden', 'true');
    svgHost.setAttribute('width', '0');
    svgHost.setAttribute('height', '0');
    svgHost.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:0;height:0;pointer-events:none;overflow:hidden;';
    var defs = document.createElementNS(svgNS, 'defs');
    var clipId = 'ag-vt-clip-' + gen;
    var clip = document.createElementNS(svgNS, 'clipPath');
    clip.setAttribute('id', clipId);
    clip.setAttribute('clipPathUnits', 'userSpaceOnUse');
    var clipPathEl = document.createElementNS(svgNS, 'path');
    clipPathEl.setAttribute('clip-rule', 'nonzero');
    clipPathEl.setAttribute('d', 'M0 0Z');
    clip.appendChild(clipPathEl);
    defs.appendChild(clip);
    svgHost.appendChild(defs);
    document.body.appendChild(svgHost);

    var style = document.createElement('style');
    style.setAttribute('data-ag-vt-style', String(gen));

    var useAdopted = false;
    var iconSheet = null;
    var iconStyle = null;
    try {
      if (typeof CSSStyleSheet === 'function' && Array.isArray(document.adoptedStyleSheets)) {
        iconSheet = new CSSStyleSheet();
        useAdopted = true;
      }
    } catch (e) { useAdopted = false; }

    if (!useAdopted) {
      iconStyle = document.createElement('style');
      iconStyle.setAttribute('data-ag-vt-icon-style', String(gen));
    }

    function setIconStep(qStep) {
      var t0 = performance.now();
      var rule = getCachedIconRule(qStep);
      if (useAdopted && iconSheet) {
        iconSheet.replaceSync(rule);
      } else if (iconStyle) {
        iconStyle.textContent = rule;
      }
      trace.iconUpdates += 1;
      trace.iconJsMs += performance.now() - t0;
    }

    if (buttonEl) {
      buttonEl.setAttribute('data-ag-vt-active', '1');
    }

    style.textContent =
      '[data-ag-vt-active="1"]{view-transition-name:ag-theme-toggle-btn !important;}' +
      '::view-transition-group(root){animation-duration:' + DURATION_MS + 'ms !important;}' +
      '::view-transition-old(root),::view-transition-new(root){animation:none !important;mix-blend-mode:normal !important;}' +
      '::view-transition-old(root){z-index:1 !important;opacity:1 !important;}' +
      '::view-transition-new(root){z-index:2 !important;opacity:1 !important;clip-path:url(#' + clipId + ') !important;}' +
      '::view-transition-group(ag-theme-toggle-btn){z-index:2147483647 !important;animation-duration:' + DURATION_MS + 'ms !important;}' +
      '::view-transition-old(ag-theme-toggle-btn),::view-transition-new(ag-theme-toggle-btn){opacity:0 !important;animation:none !important;}' +
      '::view-transition-image-pair(ag-theme-toggle-btn){isolation:auto !important;}' +
      'html[data-ag-vt-running="' + gen + '"] *,html[data-ag-vt-running="' + gen + '"] *::before,html[data-ag-vt-running="' + gen + '"] *::after{transition-property:none !important;}';

    setIconStep(goingDark ? 0 : ICON_STEPS);

    document.documentElement.setAttribute('data-ag-vt-running', String(gen));
    document.head.appendChild(style);
    if (useAdopted && iconSheet) {
      document.adoptedStyleSheets = document.adoptedStyleSheets.concat([iconSheet]);
    } else if (iconStyle) {
      document.head.appendChild(iconStyle);
    }

    var rafId = 0;
    var rootAnim = null;
    var transition = null;
    var cleaned = false;

    function cleanup(reason) {
      if (cleaned) return;
      cleaned = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (rootAnim) {
        try { rootAnim.cancel(); } catch (e) {}
      }
      if (reason !== 'natural' && transition && typeof transition.skipTransition === 'function') {
        try { transition.skipTransition(); } catch (e) {}
      }
      window.removeEventListener('resize', onInterrupt);
      window.removeEventListener('orientationchange', onInterrupt);
      document.removeEventListener('visibilitychange', onVisibility);
      if (document.documentElement.getAttribute('data-ag-vt-running') === String(gen)) {
        document.documentElement.removeAttribute('data-ag-vt-running');
      }
      if (gen === activeGen && buttonEl) {
        buttonEl.removeAttribute('data-ag-vt-active');
      }
      if (style.parentNode) style.parentNode.removeChild(style);
      if (useAdopted && iconSheet && Array.isArray(document.adoptedStyleSheets)) {
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter(function (s) { return s !== iconSheet; });
      }
      if (iconStyle && iconStyle.parentNode) iconStyle.parentNode.removeChild(iconStyle);
      if (svgHost.parentNode) svgHost.parentNode.removeChild(svgHost);

      if (gen === activeGen) {
        applyThemeImmediate(intendedTheme);
      }
      trace.completionType = trace.completionType || reason;
      trace.cleanupMs = Math.round(performance.now() - clickNow);
      trace.maskJsMs = Math.round(trace.maskJsMs * 100) / 100;
      trace.iconJsMs = Math.round(trace.iconJsMs * 100) / 100;
      if (activeCleanup === cleanup) activeCleanup = null;
    }

    function onInterrupt() {
      cleanup('interrupted');
    }

    function onVisibility() {
      if (document.hidden) cleanup('interrupted');
    }

    activeCleanup = cleanup;
    window.addEventListener('resize', onInterrupt);
    window.addEventListener('orientationchange', onInterrupt);
    document.addEventListener('visibilitychange', onVisibility);

    try {
      transition = document.startViewTransition(function () {
        if (gen !== activeGen || cleaned) return;
        applyThemeImmediate(intendedTheme);
      });
    } catch (e) {
      cleanup('fallback');
      applyThemeImmediate(intendedTheme);
      return;
    }

    var lastIconStep = -1;
    var iconFinalized = false;
    var prevTickNow = null;

    transition.ready.then(function () {
      if (gen !== activeGen || cleaned) return;
      trace.readyMs = Math.round(performance.now() - clickNow);
      try {
        rootAnim = document.documentElement.animate(
          { opacity: [1, 1] },
          { duration: DURATION_MS, fill: 'both', pseudoElement: '::view-transition-group(root)' }
        );
      } catch (e) { /* fallback to CSS duration */ }

      var startTime = performance.now();
      prevTickNow = startTime;
      function tick(now) {
        if (gen !== activeGen || cleaned) return;
        if (prefersReducedMotion()) {
          cleanup('reduced-motion');
          return;
        }
        var gap = now - prevTickNow;
        if (gap > trace.maxFrameGapMs) trace.maxFrameGapMs = Math.round(gap);
        prevTickNow = now;

        var elapsed = now - startTime;
        trace.frameCount += 1;

        var m0 = performance.now();
        var t = clamp(elapsed / DURATION_MS);
        var d;
        if (t >= 1) {
          d = 'M0 0H' + w + 'V' + h + 'H0Z';
        } else {
          var nextPending = [];
          var growing = '';
          for (var i = 0; i < pendingCells.length; i++) {
            var c = pendingCells[i];
            var u = (t - c.start) / 0.17;
            if (u <= 0) {
              nextPending.push(c);
            } else if (u >= 1) {
              completedPrefix += c.fullSeg;
            } else {
              var r = c.half * ease(u);
              var x = (c.cx - r).toFixed(2);
              var y = (c.cy - r).toFixed(2);
              var sz = (2 * r).toFixed(2);
              growing += 'M' + x + ' ' + y + 'h' + sz + 'v' + sz + 'h-' + sz + 'Z';
              nextPending.push(c);
            }
          }
          pendingCells = nextPending;
          d = (completedPrefix + growing) || 'M0 0Z';
        }
        clipPathEl.setAttribute('d', d);
        trace.maskJsMs += performance.now() - m0;

        if (trace.firstMaskMs === null && d !== 'M0 0Z') {
          trace.firstMaskMs = Math.round(now - clickNow);
        }

        if (!iconFinalized) {
          if (elapsed >= ICON_MS) {
            iconFinalized = true;
            var endStep = goingDark ? ICON_STEPS : 0;
            if (lastIconStep !== endStep) {
              lastIconStep = endStep;
              setIconStep(endStep);
            }
            trace.finalIconMs = Math.round(now - clickNow);
          } else {
            var p = ease(elapsed / ICON_MS);
            var q = goingDark ? p : 1 - p;
            var qStep = Math.round(q * ICON_STEPS);
            if (qStep !== lastIconStep) {
              lastIconStep = qStep;
              setIconStep(qStep);
            }
          }
        }

        if (elapsed < DURATION_MS) {
          rafId = requestAnimationFrame(tick);
        } else {
          clipPathEl.setAttribute('d', 'M0 0H' + w + 'V' + h + 'H0Z');
          trace.finalMaskMs = Math.round(now - clickNow);
          if (buttonEl) updateToggleButtonDOM(buttonEl, goingDark ? 1 : 0);
        }
      }
      rafId = requestAnimationFrame(tick);
    }).catch(function () {
      cleanup('interrupted');
    });

    transition.finished.then(function () {
      trace.finishedMs = Math.round(performance.now() - clickNow);
      cleanup('natural');
    }).catch(function () {
      cleanup('interrupted');
    });
  }

  global.AIGovTheme = {
    getTheme: getTheme,
    toggle: toggle,
    applyThemeImmediate: applyThemeImmediate,
    setAnimationsEnabled: function (val) { animationsEnabled = Boolean(val); },
    isAnimationsEnabled: function () { return animationsEnabled; },
    getLastTrace: function () { return lastTrace; },
    updateToggleButtonDOM: updateToggleButtonDOM,
    buildGrid: buildGrid,
    maskAt: maskAt
  };
})(window);
