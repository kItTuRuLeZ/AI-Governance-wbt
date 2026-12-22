/* ==========================================================================
   AI Governance Training — 3D Intelligence Core (WebGL Batched Scene)
   Zero-dependency, capped DPR, reduced-density on slow devices, full dispose().
   ========================================================================== */
(function (global) {
  'use strict';

  function createCore3D(canvas, opts) {
    opts = opts || {};
    var gl = null;
    try {
      gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'high-performance' }) ||
           canvas.getContext('experimental-webgl', { alpha: true, antialias: true });
    } catch (e) {
      gl = null;
    }
    if (!gl) return null;

    var reducedMotion = Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (reducedMotion) return null;

    var slowDevice = Boolean(navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    var NODE_COUNT = slowDevice ? 110 : 210;
    var RING_SEGS = slowDevice ? 72 : 120;

    // Shaders
    var vsSrc = [
      'attribute vec3 aPos;',
      'attribute float aSize;',
      'attribute vec4 aColor;',
      'uniform mat4 uMvp;',
      'uniform float uPointScale;',
      'varying vec4 vColor;',
      'void main() {',
      '  gl_Position = uMvp * vec4(aPos, 1.0);',
      '  gl_PointSize = aSize * uPointScale / max(1.0, gl_Position.w);',
      '  vColor = aColor;',
      '}'
    ].join('\n');

    var fsSrc = [
      'precision mediump float;',
      'varying vec4 vColor;',
      'uniform float uIsPoint;',
      'void main() {',
      '  if (uIsPoint > 0.5) {',
      '    vec2 d = gl_PointCoord - vec2(0.5);',
      '    float r = dot(d, d);',
      '    if (r > 0.25) discard;',
      '    float alpha = smoothstep(0.25, 0.04, r);',
      '    gl_FragColor = vec4(vColor.rgb, vColor.a * alpha);',
      '  } else {',
      '    gl_FragColor = vColor;',
      '  }',
      '}'
    ].join('\n');

    function compile(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    var vs = compile(gl.VERTEX_SHADER, vsSrc);
    var fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;

    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

    gl.useProgram(prog);
    var locPos = gl.getAttribLocation(prog, 'aPos');
    var locSize = gl.getAttribLocation(prog, 'aSize');
    var locColor = gl.getAttribLocation(prog, 'aColor');
    var locMvp = gl.getUniformLocation(prog, 'uMvp');
    var locPointScale = gl.getUniformLocation(prog, 'uPointScale');
    var locIsPoint = gl.getUniformLocation(prog, 'uIsPoint');

    // Deterministic Fibonacci sphere nodes
    var nodes = [];
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < NODE_COUNT; i++) {
      var y = 1 - (i / (NODE_COUNT - 1)) * 2;
      var rad = Math.sqrt(Math.max(0, 1 - y * y));
      var theta = golden * i;
      var r = 1.0 + (i % 5) * 0.04;
      nodes.push([Math.cos(theta) * rad * r, y * r, Math.sin(theta) * rad * r]);
    }

    // Batched node buffer (inner core + sphere nodes)
    var nodeData = [];
    // Bright inner core point (sized cleanly relative to canvas)
    nodeData.push(0, 0, 0, 26, 0.72, 0.98, 1.0, 0.95);
    nodeData.push(0, 0, 0, 56, 0.13, 0.83, 0.93, 0.28);
    for (var n = 0; n < nodes.length; n++) {
      var p = nodes[n];
      var bright = (n % 7 === 0);
      nodeData.push(
        p[0], p[1], p[2],
        bright ? 5.5 : 3.2,
        bright ? 0.65 : 0.22,
        bright ? 0.96 : 0.85,
        bright ? 1.0 : 0.95,
        bright ? 0.95 : 0.78
      );
    }
    var nodeBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, nodeBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(nodeData), gl.STATIC_DRAW);

    // Batched sparse connection lines
    var lineData = [];
    var maxDistSq = 0.24;
    for (var a = 0; a < nodes.length; a++) {
      var links = 0;
      for (var b = a + 1; b < nodes.length && links < 3; b++) {
        var dx = nodes[a][0] - nodes[b][0];
        var dy = nodes[a][1] - nodes[b][1];
        var dz = nodes[a][2] - nodes[b][2];
        var d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < maxDistSq) {
          lineData.push(nodes[a][0], nodes[a][1], nodes[a][2], 1, 0.13, 0.83, 0.93, 0.24);
          lineData.push(nodes[b][0], nodes[b][1], nodes[b][2], 1, 0.13, 0.83, 0.93, 0.24);
          links++;
        }
      }
    }
    var lineCount = lineData.length / 8;
    var lineBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lineData), gl.STATIC_DRAW);

    // Three tilted narrow glass rings (built as thin quad strips for depth pass-in-front/behind)
    function makeRingBuffer(radius, thickness, col) {
      var arr = [];
      for (var s = 0; s <= RING_SEGS; s++) {
        var ang = (s / RING_SEGS) * Math.PI * 2;
        var ca = Math.cos(ang), sa = Math.sin(ang);
        var rIn = radius - thickness * 0.5;
        var rOut = radius + thickness * 0.5;
        arr.push(ca * rIn, 0, sa * rIn, 1, col[0], col[1], col[2], col[3]);
        arr.push(ca * rOut, 0, sa * rOut, 1, col[0], col[1], col[2], col[3] * 0.65);
      }
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
      return { buf: buf, count: (RING_SEGS + 1) * 2 };
    }

    var rings = [
      { geo: makeRingBuffer(1.42, 0.024, [0.40, 0.92, 0.98, 0.68]), rx: 0.42, rz: 0.28, speed: 0.22 },
      { geo: makeRingBuffer(1.64, 0.018, [0.22, 0.84, 0.95, 0.52]), rx: -0.55, rz: 0.62, speed: -0.16 },
      { geo: makeRingBuffer(1.84, 0.015, [0.62, 0.96, 1.0, 0.42]), rx: 0.78, rz: -0.45, speed: 0.12 }
    ];

    // Minimal mat4 helpers
    function mulMat(a, b) {
      var out = new Float32Array(16);
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          out[c * 4 + r] =
            a[0 * 4 + r] * b[c * 4 + 0] +
            a[1 * 4 + r] * b[c * 4 + 1] +
            a[2 * 4 + r] * b[c * 4 + 2] +
            a[3 * 4 + r] * b[c * 4 + 3];
        }
      }
      return out;
    }

    function perspective(fov, aspect, near, far) {
      var f = 1.0 / Math.tan(fov / 2), nf = 1 / (near - far);
      return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, (2 * far * near) * nf, 0
      ]);
    }

    function rotX(a) {
      var c = Math.cos(a), s = Math.sin(a);
      return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
    }

    function rotY(a) {
      var c = Math.cos(a), s = Math.sin(a);
      return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
    }

    function rotZ(a) {
      var c = Math.cos(a), s = Math.sin(a);
      return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    }

    function translateZ(z) {
      return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, z, 1]);
    }

    function bindAttribs(buf) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(locSize);
      gl.vertexAttribPointer(locSize, 1, gl.FLOAT, false, 32, 12);
      gl.enableVertexAttribArray(locColor);
      gl.vertexAttribPointer(locColor, 4, gl.FLOAT, false, 32, 16);
    }

    var width = 1, height = 1, dpr = 1;
    function resize() {
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      var rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
    }
    resize();

    var paused = false;
    var disposed = false;
    var rafId = 0;
    var targetTiltX = 0, targetTiltY = 0;
    var curTiltX = 0, curTiltY = 0;
    var alignTarget = 0, alignCur = 0;
    var pulseTime = -1;
    var startTime = performance.now();
    var readyFired = false;

    function render(now) {
      if (disposed) return;
      rafId = global.requestAnimationFrame(render);
      if (paused) return;

      resize();
      var t = (now - startTime) * 0.001;
      curTiltX += (targetTiltX - curTiltX) * 0.08;
      curTiltY += (targetTiltY - curTiltY) * 0.08;
      alignCur += (alignTarget - alignCur) * 0.08;

      var pulseScale = 1.0;
      if (pulseTime >= 0) {
        var dt = (now - pulseTime) * 0.001;
        if (dt < 0.65) {
          pulseScale = 1.0 + Math.sin((dt / 0.65) * Math.PI) * 0.14;
        } else {
          pulseTime = -1;
        }
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      var proj = perspective(0.68, width / Math.max(1, height), 0.1, 20);
      var cam = mulMat(proj, translateZ(-4.85 / pulseScale));
      var sphereRot = mulMat(rotX(curTiltX), rotY(t * 0.18 + curTiltY));
      var mvpSphere = mulMat(cam, sphereRot);

      gl.uniform1f(locPointScale, Math.min(width, height) * 0.014);

      // Draw sparse connections
      gl.uniformMatrix4fv(locMvp, false, mvpSphere);
      gl.uniform1f(locIsPoint, 0.0);
      bindAttribs(lineBuf);
      gl.drawArrays(gl.LINES, 0, lineCount);

      // Draw sphere nodes + core
      gl.uniform1f(locIsPoint, 1.0);
      bindAttribs(nodeBuf);
      gl.drawArrays(gl.POINTS, 0, NODE_COUNT + 2);

      // Draw 3 glass rings (passing in front of and behind core)
      gl.uniform1f(locIsPoint, 0.0);
      for (var r = 0; r < rings.length; r++) {
        var rg = rings[r];
        var damp = 1.0 - alignCur * 0.45;
        var mRing = mulMat(
          cam,
          mulMat(rotX(curTiltX + rg.rx * damp), mulMat(rotZ(rg.rz * damp), rotY(t * rg.speed + curTiltY)))
        );
        gl.uniformMatrix4fv(locMvp, false, mRing);
        bindAttribs(rg.geo.buf);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, rg.geo.count);
      }

      if (!readyFired) {
        readyFired = true;
        if (opts.onReady) opts.onReady();
      }
    }

    function onPointerMove(e) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      var ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      // Restrict tilt to ~4 degrees (0.07 rad)
      targetTiltY = Math.max(-0.07, Math.min(0.07, nx * 0.07));
      targetTiltX = Math.max(-0.07, Math.min(0.07, ny * 0.07));
    }

    global.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = global.requestAnimationFrame(render);

    return {
      setPaused: function (p) { paused = Boolean(p); },
      setAlign: function (a) { alignTarget = a ? 1 : 0; },
      pulse: function () { pulseTime = performance.now(); },
      dispose: function () {
        if (disposed) return;
        disposed = true;
        if (rafId) global.cancelAnimationFrame(rafId);
        global.removeEventListener('pointermove', onPointerMove);
        try {
          gl.deleteBuffer(nodeBuf);
          gl.deleteBuffer(lineBuf);
          rings.forEach(function (rg) { gl.deleteBuffer(rg.geo.buf); });
          gl.deleteProgram(prog);
          gl.deleteShader(vs);
          gl.deleteShader(fs);
        } catch (e) {}
      }
    };
  }

  global.AIGovCore3D = { create: createCore3D };
})(window);
