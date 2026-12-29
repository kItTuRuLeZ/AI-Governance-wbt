(function (global) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var VIEW_W = 1055;
  var VIEW_H = 1491;
  var A4_W = 2480;
  var A4_H = 3508;

  var MONTHS_EN = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  var fontCachePromise = null;

  function loadFonts() {
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      return document.fonts.ready.catch(function () { return null; });
    }
    return Promise.resolve(null);
  }

  function sanitizeText(val) {
    return String(val == null ? '' : val).replace(/\s+/g, ' ').trim();
  }

  function formatCompletionDate(issuedAt, timeZone) {
    var raw = sanitizeText(issuedAt);
    if (!raw) return null;

    var dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (dateOnlyMatch) {
      var yr = parseInt(dateOnlyMatch[1], 10);
      var mo = parseInt(dateOnlyMatch[2], 10) - 1;
      var dy = parseInt(dateOnlyMatch[3], 10);
      if (mo < 0 || mo > 11 || dy < 1 || dy > 31) return null;
      return dy + ' ' + MONTHS_EN[mo] + ' ' + yr;
    }

    var parsed = new Date(raw);
    if (isNaN(parsed.getTime())) return null;

    try {
      var tz = timeZone || 'UTC';
      var parts = new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: tz
      }).formatToParts(parsed);
      var dayPart = '';
      var monthPart = '';
      var yearPart = '';
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === 'day') dayPart = parts[i].value;
        else if (parts[i].type === 'month') monthPart = parts[i].value;
        else if (parts[i].type === 'year') yearPart = parts[i].value;
      }
      if (dayPart && monthPart && yearPart) {
        return dayPart + ' ' + monthPart + ' ' + yearPart;
      }
    } catch (e) { /* fallback below */ }

    return parsed.getUTCDate() + ' ' + MONTHS_EN[parsed.getUTCMonth()] + ' ' + parsed.getUTCFullYear();
  }

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        node.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function buildScallopPath(cx, cy, n, baseR, amp, lobes, dy) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var t = (2 * Math.PI * i) / n;
      var r = baseR + amp * Math.cos(lobes * t);
      pts.push([cx + r * Math.cos(t), cy + dy + r * Math.sin(t)]);
    }
    var cmds = ['M ' + pts[0][0].toFixed(2) + ' ' + pts[0][1].toFixed(2)];
    for (var j = 0; j < n; j++) {
      var p0 = pts[(j - 1 + n) % n];
      var p1 = pts[j];
      var p2 = pts[(j + 1) % n];
      var p3 = pts[(j + 2) % n];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6;
      var c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6;
      var c2y = p2[1] - (p3[1] - p1[1]) / 6;
      cmds.push('C ' + c1x.toFixed(2) + ' ' + c1y.toFixed(2) + ' ' + c2x.toFixed(2) + ' ' + c2y.toFixed(2) + ' ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2));
    }
    cmds.push('Z');
    return cmds.join(' ');
  }

  function buildLeafPath(x, y, ang, length, width) {
    var ca = Math.cos(ang);
    var sa = Math.sin(ang);
    var nx = -sa;
    var ny = ca;
    var tipX = x + length * ca;
    var tipY = y + length * sa;
    var c1x = x + 0.35 * length * ca + 0.55 * width * nx;
    var c1y = y + 0.35 * length * sa + 0.55 * width * ny;
    var c2x = x + 0.72 * length * ca + 0.35 * width * nx;
    var c2y = y + 0.72 * length * sa + 0.35 * width * ny;
    var c3x = x + 0.72 * length * ca - 0.35 * width * nx;
    var c3y = y + 0.72 * length * sa - 0.35 * width * ny;
    var c4x = x + 0.35 * length * ca - 0.55 * width * nx;
    var c4y = y + 0.35 * length * sa - 0.55 * width * ny;
    return 'M ' + x.toFixed(2) + ' ' + y.toFixed(2) +
      ' C ' + c1x.toFixed(2) + ' ' + c1y.toFixed(2) + ' ' + c2x.toFixed(2) + ' ' + c2y.toFixed(2) + ' ' + tipX.toFixed(2) + ' ' + tipY.toFixed(2) +
      ' C ' + c3x.toFixed(2) + ' ' + c3y.toFixed(2) + ' ' + c4x.toFixed(2) + ' ' + c4y.toFixed(2) + ' ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' Z';
  }

  function buildGoldSealGroup(idPrefix) {
    var g = el('g', { transform: 'translate(418 1209)' });
    var defs = el('defs');

    var metalGrad = el('linearGradient', { id: idPrefix + 'metal', x1: '15%', y1: '10%', x2: '85%', y2: '90%' });
    var mStops = [
      ['0%', '#B77A13'],
      ['28%', '#FFE797'],
      ['52%', '#F7C34D'],
      ['78%', '#C58B1F'],
      ['100%', '#FFE69A']
    ];
    for (var i = 0; i < mStops.length; i++) {
      metalGrad.appendChild(el('stop', { offset: mStops[i][0], 'stop-color': mStops[i][1] }));
    }
    defs.appendChild(metalGrad);

    var discGrad = el('radialGradient', { id: idPrefix + 'disc', cx: '35%', cy: '28%', r: '72%' });
    discGrad.appendChild(el('stop', { offset: '0%', 'stop-color': '#FFF0AD' }));
    discGrad.appendChild(el('stop', { offset: '65%', 'stop-color': '#F3C14B' }));
    discGrad.appendChild(el('stop', { offset: '100%', 'stop-color': '#E5A52A' }));
    defs.appendChild(discGrad);
    g.appendChild(defs);

    g.appendChild(el('path', {
      d: buildScallopPath(66, 66, 384, 63.5, 1.9, 24, 1.2),
      fill: '#7A4B0A',
      opacity: '0.55'
    }));
    g.appendChild(el('path', {
      d: buildScallopPath(66, 66, 384, 63.5, 1.9, 24, 0),
      fill: 'url(#' + idPrefix + 'metal)',
      stroke: '#B57611',
      'stroke-width': '1'
    }));

    g.appendChild(el('circle', { cx: 66, cy: 66, r: 55, fill: 'none', stroke: '#9C640F', 'stroke-width': '1.2' }));
    g.appendChild(el('circle', { cx: 66, cy: 66, r: 53.5, fill: 'none', stroke: '#FFF4BE', 'stroke-width': '0.9' }));
    g.appendChild(el('circle', { cx: 66, cy: 66, r: 52, fill: 'none', stroke: '#9C640F', 'stroke-width': '1.1' }));
    g.appendChild(el('circle', { cx: 66, cy: 66, r: 50, fill: 'url(#' + idPrefix + 'disc)', stroke: '#FFF2B5', 'stroke-width': '0.8' }));

    var laurelId = idPrefix + 'laurel';
    var leftBranch = el('g', { id: laurelId });
    leftBranch.appendChild(el('path', {
      d: 'M64 108 Q14 82 44 36',
      fill: 'none',
      stroke: '#85520C',
      'stroke-width': '2',
      'stroke-linecap': 'round'
    }));

    var p0 = [64, 108];
    var p1 = [14, 82];
    var p2 = [44, 36];
    for (var idx = 0; idx < 9; idx++) {
      var t = 0.14 + (0.80 * idx) / 8;
      var u = 1 - t;
      var px = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
      var py = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
      var dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
      var dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
      var stemAng = Math.atan2(dy, dx);
      var scale = 1 - 0.18 * (idx / 8);
      var L = 11.2 * scale;
      var W = 4.2 * scale;
      var sides = [-1, 1];
      for (var s = 0; s < sides.length; s++) {
        var side = sides[s];
        var ang = stemAng + side * (36 * Math.PI / 180);
        leftBranch.appendChild(el('path', {
          d: buildLeafPath(px, py, ang, L, W),
          fill: side === 1 ? '#85520C' : '#A36914'
        }));
        leftBranch.appendChild(el('path', {
          d: buildLeafPath(px, py, ang, L * 0.75, W * 0.45),
          fill: side === 1 ? '#DFAA3A' : '#C98D21',
          opacity: '0.65'
        }));
      }
    }
    var tipAng = Math.atan2(2 * (p2[1] - p1[1]), 2 * (p2[0] - p1[0]));
    leftBranch.appendChild(el('path', {
      d: buildLeafPath(p2[0], p2[1], tipAng, 9.5, 3.6),
      fill: '#85520C'
    }));

    g.appendChild(leftBranch);
    g.appendChild(el('use', { href: '#' + laurelId, transform: 'translate(132 0) scale(-1 1)' }));

    var starCx = 66;
    var starCy = 62;
    var outerR = 23;
    var innerR = 10;
    var starPts = [];
    for (var k = 0; k < 10; k++) {
      var sAng = -Math.PI / 2 + k * (Math.PI / 5);
      var sr = k % 2 === 0 ? outerR : innerR;
      starPts.push([starCx + sr * Math.cos(sAng), starCy + sr * Math.sin(sAng)]);
    }
    var starGroup = el('g');
    for (var f = 0; f < 10; f++) {
      var pA = starPts[f];
      var pB = starPts[(f + 1) % 10];
      starGroup.appendChild(el('polygon', {
        points: starCx + ',' + starCy + ' ' + pA[0].toFixed(2) + ',' + pA[1].toFixed(2) + ' ' + pB[0].toFixed(2) + ',' + pB[1].toFixed(2),
        fill: f % 2 === 0 ? '#FFF0A6' : '#C5881A'
      }));
    }
    var starOutline = 'M ' + starPts.map(function (pt) { return pt[0].toFixed(2) + ' ' + pt[1].toFixed(2); }).join(' L ') + ' Z';
    starGroup.appendChild(el('path', {
      d: starOutline,
      fill: 'none',
      stroke: '#85520C',
      'stroke-width': '0.9',
      'stroke-linejoin': 'round'
    }));
    g.appendChild(starGroup);

    return g;
  }

  function placeInk(node, targetX, targetY, opts) {
    opts = opts || {};
    var box;
    try {
      box = node.getBBox();
    } catch (e) {
      return { x: targetX, y: targetY, width: 0, height: 0 };
    }
    if (!box || (box.width === 0 && box.height === 0)) {
      return box;
    }

    if (opts.maxWidth && box.width > opts.maxWidth) {
      var curSize = parseFloat(node.getAttribute('font-size') || '24');
      while (box.width > opts.maxWidth && curSize > (opts.minSize || 11)) {
        curSize -= 0.5;
        node.setAttribute('font-size', String(curSize));
        box = node.getBBox();
      }
    }

    var curX = parseFloat(node.getAttribute('x') || '0');
    var curY = parseFloat(node.getAttribute('y') || '0');
    var fSize = parseFloat(node.getAttribute('font-size') || '24');
    // SVG getBBox().y is the em-box top; visible cap-height ink starts ~0.20*fontSize lower.
    var inkTop = box.y + fSize * 0.20;
    var dx = targetX - box.x;
    var dy = targetY - inkTop;
    node.setAttribute('x', (curX + dx).toFixed(2));
    node.setAttribute('y', (curY + dy).toFixed(2));

    try {
      return node.getBBox();
    } catch (e2) {
      return box;
    }
  }

  function segmentGraphemes(str) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      var seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
      var out = [];
      var it = seg.segment(str)[Symbol.iterator]();
      var step = it.next();
      while (!step.done) {
        out.push(step.value.segment);
        step = it.next();
      }
      return out;
    }
    return Array.from(str);
  }

  function splitIntoLines(words, numLines) {
    if (numLines <= 1 || words.length <= 1) return [words.join(' ')];
    if (numLines === 2) {
      if (words.length === 2) return [words[0], words[1]];
      var splits2 = [];
      for (var i = 1; i < words.length; i++) {
        splits2.push([words.slice(0, i).join(' '), words.slice(i).join(' ')]);
      }
      return splits2;
    }
    var splits3 = [];
    for (var a = 1; a < words.length - 1; a++) {
      for (var b = a + 1; b < words.length; b++) {
        splits3.push([
          words.slice(0, a).join(' '),
          words.slice(a, b).join(' '),
          words.slice(b).join(' ')
        ]);
      }
    }
    return splits3;
  }

  function splitUnspacedName(name, numLines) {
    var chars = segmentGraphemes(name);
    if (chars.length <= 1 || numLines <= 1) return [[name]];
    var out = [];
    var step = Math.ceil(chars.length / numLines);
    var lines = [];
    for (var i = 0; i < chars.length; i += step) {
      lines.push(chars.slice(i, i + step).join(''));
    }
    out.push(lines);
    return out;
  }

  function fitLearnerName(svg, layer, rawName) {
    var name = sanitizeText(rawName);
    if (!name) return { ok: false, reason: 'missing-name', lines: [], fontSize: 0 };

    var slotX = 78;
    var slotMaxX = 839;
    var slotW = slotMaxX - slotX;
    var slotTop = 715;
    var slotBottom = 906;
    var minGapToRule = 14;
    var usableBottom = Math.min(slotBottom, 923 - minGapToRule);
    var slotH = usableBottom - slotTop;
    var minLineGap = 8;

    var probe = el('text', {
      x: slotX,
      y: slotTop + 80,
      'font-family': '"Poppins", "Manrope", "Segoe UI", system-ui, sans-serif',
      'font-weight': '700',
      'letter-spacing': '-1.2',
      fill: '#0A2C47',
      'xml:space': 'preserve'
    });
    layer.appendChild(probe);

    function measureLines(lines, fontSize) {
      probe.setAttribute('font-size', String(fontSize));
      probe.setAttribute('letter-spacing', fontSize >= 80 ? '-1.6' : '-0.6');
      var boxes = [];
      var maxW = 0;
      var inkH = fontSize * 0.74;
      for (var i = 0; i < lines.length; i++) {
        probe.textContent = lines[i];
        var b = probe.getBBox();
        boxes.push(b);
        if (b.width > maxW) maxW = b.width;
      }
      var lineGap = lines.length > 1 ? Math.max(minLineGap, fontSize * 0.17) : 0;
      var blockH = inkH * lines.length + lineGap * (lines.length - 1);
      return {
        lines: lines,
        fontSize: fontSize,
        boxes: boxes,
        maxW: maxW,
        inkH: inkH,
        blockH: blockH,
        lineGap: lineGap,
        balance: boxes.length > 1
          ? Math.max.apply(null, boxes.map(function (b) { return b.width; })) - Math.min.apply(null, boxes.map(function (b) { return b.width; }))
          : 0
      };
    }

    var words = name.split(' ').filter(Boolean);
    var candidates = [];

    if (words.length === 1) {
      candidates.push([words[0]]);
    } else if (words.length === 2) {
      candidates.push([words[0], words[1]]);
    } else {
      var s2 = splitIntoLines(words, 2);
      for (var i = 0; i < s2.length; i++) candidates.push(s2[i]);
    }

    var best = null;
    for (var size = 104; size >= 56; size -= 1) {
      var atSize = [];
      for (var c = 0; c < candidates.length; c++) {
        var m = measureLines(candidates[c], size);
        if (m.maxW <= slotW && m.blockH <= slotH) {
          atSize.push(m);
        }
      }
      if (atSize.length > 0) {
        atSize.sort(function (a, b) { return a.balance - b.balance; });
        best = atSize[0];
        break;
      }
    }

    if (!best) {
      var c3 = words.length >= 3 ? splitIntoLines(words, 3) : splitUnspacedName(name, words.length === 1 ? 2 : 3);
      for (var s3 = 55; s3 >= 28; s3 -= 1) {
        var atSize3 = [];
        for (var j = 0; j < c3.length; j++) {
          var m3 = measureLines(c3[j], s3);
          if (m3.maxW <= slotW && m3.blockH <= slotH) {
            atSize3.push(m3);
          }
        }
        if (atSize3.length > 0) {
          atSize3.sort(function (a, b) { return a.balance - b.balance; });
          best = atSize3[0];
          break;
        }
      }
    }

    if (!best && words.length === 1) {
      var unspaced2 = splitUnspacedName(name, 2);
      for (var sU = 84; sU >= 28; sU -= 1) {
        var mU = measureLines(unspaced2[0], sU);
        if (mU.maxW <= slotW && mU.blockH <= slotH) {
          best = mU;
          break;
        }
      }
    }

    layer.removeChild(probe);

    if (!best) {
      return { ok: false, reason: 'overflow', lines: [name], fontSize: 28 };
    }

    var startY = slotTop + (slotH - best.blockH) / 2;
    var curY = startY;
    for (var ln = 0; ln < best.lines.length; ln++) {
      var tNode = el('text', {
        x: slotX,
        y: curY + best.fontSize,
        'font-family': '"Poppins", "Manrope", "Segoe UI", system-ui, sans-serif',
        'font-size': String(best.fontSize),
        'font-weight': '700',
        'letter-spacing': best.fontSize >= 80 ? '-1.6' : '-0.6',
        fill: '#0A2C47'
      }, best.lines[ln]);
      layer.appendChild(tNode);
      placeInk(tNode, ln === 0 ? 77 : 80, curY);
      curY += best.inkH + best.lineGap;
    }

    return { ok: true, lines: best.lines, fontSize: best.fontSize };
  }

  function buildBadgeGroup(idPrefix) {
    var g = el('g');
    var badgeD = 'M366 94 Q377 88 389 94 L525 172 Q537 179 537 193 V337 Q537 351 525 358 L389 435 Q377 442 366 435 L230 358 Q218 351 218 337 V193 Q218 179 230 172 Z';
    g.appendChild(el('path', {
      id: idPrefix + 'badge-outer',
      d: badgeD,
      fill: '#FFFFFF',
      stroke: '#00766D',
      'stroke-width': '7',
      'stroke-linejoin': 'round'
    }));
    g.appendChild(el('path', {
      d: badgeD,
      fill: 'none',
      stroke: '#C4DDE2',
      'stroke-width': '2.76',
      'stroke-linejoin': 'round',
      transform: 'translate(377.5 265) scale(0.904) translate(-377.5 -265)'
    }));

    // Approved A5.1 stacked-on-white.svg fitted into x=280..480, y=176..340
    var logoWrap = el('g', { transform: 'translate(279 175) scale(0.193) translate(-435 -125)' });
    logoWrap.appendChild(el('path', {
      d: 'M597,771q48-9,99-102c84-56,173.7-86.7,295.7-102.7C844.7,638.3,786,795,597,771Z',
      fill: '#62f0d0'
    }));
    logoWrap.appendChild(el('path', {
      d: 'M1209,441h192v189q0,96-81,129l-108-54L1209,441Z',
      fill: '#00a99d'
    }));
    logoWrap.appendChild(el('path', {
      d: 'M531,630l240-414c57-99,198-99,258,3l168,288V243c0-56.3,45.7-102,102-102s102,45.7,102,102v225q0,105-105,105h-75l75,141q18,33,42,36-33,27-93,27h-63q-81,0-123-75l-168-339-204,357C624,831,474,747,531,630Z',
      fill: '#0a2c47'
    }));
    logoWrap.appendChild(el('text', {
      x: '960',
      y: '955',
      'text-anchor': 'middle',
      'font-family': '"Poppins", "Manrope", "Segoe UI", system-ui, sans-serif',
      'font-size': '155',
      'font-weight': '700',
      'letter-spacing': '-2',
      fill: '#0a2c47'
    }, 'Governance'));
    g.appendChild(logoWrap);

    return g;
  }

  function renderCertificateSVG(container, record, options) {
    options = options || {};
    var learnerName = sanitizeText(record && record.learnerName);
    var formattedDate = formatCompletionDate(record && record.issuedAt, options.timeZone);
    var certificateId = sanitizeText(record && record.certificateId);

    if (!learnerName) {
      return Promise.resolve({ ok: false, error: 'Learner name is required before viewing or exporting the certificate.' });
    }
    if (!formattedDate) {
      return Promise.resolve({ ok: false, error: 'Completion date could not be resolved from the completion record.' });
    }
    if (!certificateId) {
      return Promise.resolve({ ok: false, error: 'Certificate ID is missing from the completion record.' });
    }

    return loadFonts().then(function () {
      var idPrefix = 'cert-' + Math.random().toString(36).slice(2, 8) + '-';
      var svg = el('svg', {
        xmlns: SVG_NS,
        viewBox: '0 0 ' + VIEW_W + ' ' + VIEW_H,
        preserveAspectRatio: 'xMidYMid meet',
        class: 'cert-master-svg',
        role: 'img',
        'aria-label': 'Certificate of Completion for ' + learnerName
      });

      var defs = el('defs');
      var clip = el('clipPath', { id: idPrefix + 'page-clip' });
      clip.appendChild(el('rect', { x: 0, y: 0, width: VIEW_W, height: VIEW_H }));
      defs.appendChild(clip);
      svg.appendChild(defs);

      var root = el('g', { 'clip-path': 'url(#' + idPrefix + 'page-clip)' });

      // 1. White paper
      root.appendChild(el('rect', { x: 0, y: 0, width: VIEW_W, height: VIEW_H, fill: '#FFFFFF' }));

      // 2. Decorative wave lines
      var waveGroup = el('g', { fill: 'none', stroke: '#EDF3F6', 'stroke-width': '1.5' });
      var waveId = idPrefix + 'wave';
      waveGroup.appendChild(el('path', {
        id: waveId,
        d: 'M782 -8 C690 239 881 395 718 718 S788 1232 651 1500'
      }));
      waveGroup.appendChild(el('use', { href: '#' + waveId, x: '45' }));
      waveGroup.appendChild(el('use', { href: '#' + waveId, x: '90' }));
      waveGroup.appendChild(el('use', { href: '#' + waveId, x: '135' }));
      root.appendChild(waveGroup);

      // 3. Vertical APTARA watermark (pale #E9F0F4, rotated -90 deg, visible x=892..976, y=86..600)
      var wm = el('text', {
        x: '0',
        y: '0',
        transform: 'translate(972 600) rotate(-90)',
        'font-family': '"Poppins", "Manrope", "Segoe UI", system-ui, sans-serif',
        'font-size': '116',
        'font-weight': '800',
        'letter-spacing': '10',
        fill: '#E9F0F4'
      }, 'APTARA');
      root.appendChild(wm);

      // 4. Corner geometry
      root.appendChild(el('path', {
        fill: '#0A2C47',
        stroke: '#62F0D0',
        'stroke-width': '16',
        'stroke-linejoin': 'round',
        d: 'M-30 -40 H805 L639 109 Q568 163 493 112 L405 57 Q375 39 346 57 L183 153 Q163 165 163 193 V350 Q163 374 181 385 L216 406 Q235 427 208 427 H98 Q50 427 10 476 L-30 516 Z'
      }));
      root.appendChild(el('path', {
        fill: '#0A2C47',
        stroke: '#FFCA0A',
        'stroke-width': '16',
        'stroke-linejoin': 'round',
        d: 'M1100 1111 L916 1231 Q886 1251 886 1291 V1342 Q886 1380 852 1402 L653 1530 H1100 Z'
      }));

      // 5. Hexagonal course badge
      root.appendChild(buildBadgeGroup(idPrefix));

      // 6. Typography & rules layer (must be mounted to DOM for accurate getBBox)
      var typeLayer = el('g');
      root.appendChild(typeLayer);

      // Rules
      typeLayer.appendChild(el('rect', { x: 80, y: 636, width: 145, height: 11, fill: '#FFCA0A' }));
      typeLayer.appendChild(el('rect', { x: 80, y: 923, width: 284, height: 11, fill: '#62F0D0' }));
      typeLayer.appendChild(el('line', { x1: 77, y1: 1269, x2: 372, y2: 1269, stroke: '#0A2C47', 'stroke-width': '2' }));
      typeLayer.appendChild(el('line', { x1: 606, y1: 1269, x2: 816, y2: 1269, stroke: '#0A2C47', 'stroke-width': '2' }));

      // Medal
      root.appendChild(buildGoldSealGroup(idPrefix));

      // Optional authorised signature asset (never invent a replacement signature)
      if (options.signatureUrl) {
        root.appendChild(el('image', {
          href: options.signatureUrl,
          x: 76,
          y: 1218,
          width: 186,
          height: 39,
          preserveAspectRatio: 'xMinYMid meet'
        }));
      }

      svg.appendChild(root);

      // Mount in visible offscreen host if container is detached or display:none so getBBox works
      var tempHost = null;
      var targetHost = container;
      var isHiddenHost = !targetHost || !document.body.contains(targetHost) || targetHost.getClientRects().length === 0;
      if (isHiddenHost) {
        tempHost = document.createElement('div');
        tempHost.style.cssText = 'position:fixed;left:-99999px;top:-99999px;width:1055px;height:1491px;visibility:hidden;pointer-events:none;';
        document.body.appendChild(tempHost);
        tempHost.appendChild(svg);
      } else {
        targetHost.innerHTML = '';
        targetHost.appendChild(svg);
      }

      var FONT_STACK = '"Poppins", "Manrope", "Segoe UI", system-ui, sans-serif';

      function addText(text, x, y, size, weight, color, opts) {
        var node = el('text', {
          x: x,
          y: y + size,
          'font-family': FONT_STACK,
          'font-size': String(size),
          'font-weight': String(weight),
          fill: color
        }, text);
        if (opts && opts.letterSpacing) {
          node.setAttribute('letter-spacing', String(opts.letterSpacing));
        }
        typeLayer.appendChild(node);
        placeInk(node, x, y, opts);
        return node;
      }

      addText('CERTIFICATE', 78, 489, 84, 700, '#0A2C47', { letterSpacing: '0.2' });
      addText('of Completion', 79, 565, 54, 600, '#00766D', { letterSpacing: '-0.6' });
      addText('This certificate is proudly presented to', 79, 676, 28, 400, '#081B34', { maxWidth: 550 });

      var nameFit = fitLearnerName(svg, typeLayer, learnerName);

      addText('for successfully completing the course', 79, 965, 29, 400, '#081B34', { maxWidth: 550 });
      addText('AI Governance', 78, 1012, 67, 700, '#00766D', { letterSpacing: '-1.0' });
      addText('Responsible AI, ethical decision-making', 79, 1080, 28, 400, '#081B34', { maxWidth: 570 });
      addText('and risk management', 79, 1116, 28, 400, '#081B34', { maxWidth: 400 });

      // Footer
      addText('Mike Stacy', 77, 1279, 24, 700, '#081B34', { maxWidth: 295 });
      addText('President, Global Enterprise', 77, 1307, 22, 400, '#081B34', { maxWidth: 305 });
      addText('Aptara', 77, 1334, 22, 400, '#081B34', { maxWidth: 200 });

      addText(formattedDate, 610, 1235, 26, 700, '#081B34', { maxWidth: 205, minSize: 16 });
      addText('Date of completion', 607, 1280, 22, 400, '#081B34', { maxWidth: 210 });

      addText('Certificate ID', 77, 1405, 21, 400, '#081B34', { maxWidth: 145 });
      addText(certificateId, 226, 1405, 21, 400, '#081B34', { maxWidth: 445 });

      if (tempHost) {
        if (targetHost) {
          targetHost.innerHTML = '';
          targetHost.appendChild(svg);
        } else {
          tempHost.removeChild(svg);
        }
        document.body.removeChild(tempHost);
      }

      return {
        ok: nameFit.ok,
        svg: svg,
        nameFit: nameFit,
        formattedDate: formattedDate,
        certificateId: certificateId,
        error: nameFit.ok ? null : 'Learner name exceeds readable bounds and requires review before export.'
      };
    });
  }

  function getEmbeddedFontCSS() {
    if (fontCachePromise) return fontCachePromise;
    var weights = [
      { weight: 400, file: 'assets/fonts/poppins-400.woff2' },
      { weight: 600, file: 'assets/fonts/poppins-600.woff2' },
      { weight: 700, file: 'assets/fonts/poppins-700.woff2' },
      { weight: 800, file: 'assets/fonts/poppins-800.woff2' }
    ];
    fontCachePromise = Promise.all(weights.map(function (w) {
      return fetch(w.file)
        .then(function (res) { return res.ok ? res.arrayBuffer() : null; })
        .then(function (buf) {
          if (!buf) return '';
          var bytes = new Uint8Array(buf);
          var bin = '';
          for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
          var b64 = btoa(bin);
          return '@font-face{font-family:"Poppins";font-weight:' + w.weight + ';font-style:normal;src:url("data:font/woff2;base64,' + b64 + '") format("woff2");}';
        })
        .catch(function () { return ''; });
    })).then(function (rules) {
      return rules.join('\n');
    });
    return fontCachePromise;
  }

  function exportCertificatePNG(record, options) {
    var host = document.createElement('div');
    return renderCertificateSVG(host, record, options).then(function (res) {
      if (!res.ok) return res;
      return getEmbeddedFontCSS().then(function (fontCSS) {
        var svgClone = res.svg.cloneNode(true);
        svgClone.setAttribute('width', String(A4_W));
        svgClone.setAttribute('height', String(A4_H));
        if (fontCSS) {
          var styleNode = el('style', {}, fontCSS);
          svgClone.insertBefore(styleNode, svgClone.firstChild);
        }
        var serializer = new XMLSerializer();
        var svgStr = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(svgClone);
        var blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        var url = URL.createObjectURL(blob);

        return new Promise(function (resolve) {
          var img = new Image();
          img.onload = function () {
            var canvas = document.createElement('canvas');
            canvas.width = A4_W;
            canvas.height = A4_H;
            var ctx = canvas.getContext('2d');
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, A4_W, A4_H);
            // Uniform contain scaling + centred subpixel padding
            var scale = Math.min(A4_W / VIEW_W, A4_H / VIEW_H);
            var drawW = VIEW_W * scale;
            var drawH = VIEW_H * scale;
            var dx = (A4_W - drawW) / 2;
            var dy = (A4_H - drawH) / 2;
            ctx.drawImage(img, dx, dy, drawW, drawH);
            URL.revokeObjectURL(url);
            canvas.toBlob(function (pngBlob) {
              if (!pngBlob) {
                resolve({ ok: false, error: 'Failed to encode PNG image.' });
                return;
              }
              var dlUrl = URL.createObjectURL(pngBlob);
              var a = document.createElement('a');
              a.href = dlUrl;
              a.download = 'AI-Governance-Certificate-' + res.certificateId + '.png';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              setTimeout(function () { URL.revokeObjectURL(dlUrl); }, 2000);
              resolve({ ok: true, certificateId: res.certificateId });
            }, 'image/png');
          };
          img.onerror = function () {
            URL.revokeObjectURL(url);
            resolve({ ok: false, error: 'Unable to rasterize certificate SVG.' });
          };
          img.src = url;
        });
      });
    });
  }

  function printCertificate(record, options) {
    var printStage = document.getElementById('cert-print-stage');
    if (!printStage) {
      printStage = document.createElement('div');
      printStage.id = 'cert-print-stage';
      printStage.setAttribute('aria-hidden', 'true');
      document.body.appendChild(printStage);
    }
    return renderCertificateSVG(printStage, record, options).then(function (res) {
      if (!res.ok) return res;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          window.print();
        });
      });
      return res;
    });
  }

  function openCertificateModal(record, options) {
    options = options || {};
    var existing = document.getElementById('cert-preview-backdrop');
    if (existing) existing.parentNode.removeChild(existing);

    var opener = document.activeElement;
    var backdrop = document.createElement('div');
    backdrop.id = 'cert-preview-backdrop';
    backdrop.className = 'cert-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'cert-modal-title');

    var dialog = document.createElement('div');
    dialog.className = 'cert-modal-dialog';

    var header = document.createElement('div');
    header.className = 'cert-modal-header';
    header.innerHTML =
      '<div>' +
        '<h2 id="cert-modal-title" class="cert-modal-title">Certificate of Completion</h2>' +
        '<p class="cert-modal-sub">Verify your name, completion date, and certificate ID below before printing or saving as PDF / PNG.</p>' +
      '</div>' +
      '<button type="button" class="btn btn-ghost cert-modal-close" aria-label="Close certificate preview">Close</button>';

    var stage = document.createElement('div');
    stage.className = 'cert-modal-stage';

    var statusEl = document.createElement('div');
    statusEl.className = 'cert-modal-status';
    statusEl.setAttribute('aria-live', 'polite');

    var actions = document.createElement('div');
    actions.className = 'cert-modal-actions';
    actions.innerHTML =
      '<button type="button" class="btn btn-primary" data-cert-action="print">Print / Save PDF</button>' +
      '<button type="button" class="btn btn-secondary" data-cert-action="png">Download PNG (A4)</button>';

    dialog.appendChild(header);
    dialog.appendChild(stage);
    dialog.appendChild(statusEl);
    dialog.appendChild(actions);
    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);

    function close() {
      document.removeEventListener('keydown', onKeyDown);
      if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
      if (opener && typeof opener.focus === 'function') opener.focus();
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab') {
        var focusables = dialog.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', onKeyDown);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) close();
    });
    header.querySelector('.cert-modal-close').addEventListener('click', close);

    var printBtn = actions.querySelector('[data-cert-action="print"]');
    var pngBtn = actions.querySelector('[data-cert-action="png"]');

    printBtn.addEventListener('click', function () {
      printCertificate(record, options).then(function (r) {
        if (!r.ok) statusEl.textContent = r.error || 'Unable to print certificate.';
      });
    });

    pngBtn.addEventListener('click', function () {
      pngBtn.disabled = true;
      statusEl.textContent = 'Generating A4 PNG (2480 × 3508)…';
      exportCertificatePNG(record, options).then(function (r) {
        pngBtn.disabled = false;
        statusEl.textContent = r.ok ? 'Certificate PNG downloaded.' : (r.error || 'PNG export failed.');
      });
    });

    renderCertificateSVG(stage, record, options).then(function (res) {
      if (!res.ok) {
        stage.innerHTML = '<div class="cert-error-box">' + (res.error || 'Certificate cannot be rendered.') + '</div>';
        printBtn.disabled = true;
        pngBtn.disabled = true;
      }
      header.querySelector('.cert-modal-close').focus();
    });

    return { close: close };
  }

  global.AIGovCertificate = {
    VIEW_W: VIEW_W,
    VIEW_H: VIEW_H,
    A4_W: A4_W,
    A4_H: A4_H,
    formatCompletionDate: formatCompletionDate,
    renderCertificateSVG: renderCertificateSVG,
    exportCertificatePNG: exportCertificatePNG,
    printCertificate: printCertificate,
    openCertificateModal: openCertificateModal
  };
})(window);
