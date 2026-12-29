/* @ds-bundle: {"format":4,"namespace":"AIGov","components":[{"name":"Button"},{"name":"Icon"},{"name":"ThemeToggle"},{"name":"ProgressBar"},{"name":"CourseHeader"},{"name":"NavFooter"},{"name":"TopicMenu"},{"name":"ScreenHeader"},{"name":"Callout"},{"name":"KeyTerm"},{"name":"RiskTierBadge"},{"name":"RiskMatrix"},{"name":"RoleCard"},{"name":"RevealAccordion"},{"name":"Checklist"},{"name":"Feedback"},{"name":"KnowledgeCheck"},{"name":"ScenarioCard"},{"name":"CompletionCard"}]} */
(function () {
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState;
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }

  /* ---------- Icon: a small built-in stroke set (24 grid, 1.75 stroke) ---------- */
  var PATHS = {
    check: 'M5 12.5l4.5 4.5L19 7.5',
    x: 'M6 6l12 12M18 6L6 18',
    alert: 'M12 3.5L2.8 19.5h18.4L12 3.5zM12 10v4.5M12 17.2v.3',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.8v.3',
    book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5',
    shield: 'M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6L12 3zM8.5 12l2.5 2.5 4.5-4.5',
    scale: 'M12 4v16M7 20h10M5 7h14M5 7l-2.5 6a2.5 2.5 0 0 0 5 0L5 7zM19 7l-2.5 6a2.5 2.5 0 0 0 5 0L19 7z',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21a7.5 7.5 0 0 1 15 0',
    menu: 'M4 7h16M4 12h16M4 17h16',
    sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
    moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
    chevronLeft: 'M15 5l-7 7 7 7',
    chevronRight: 'M9 5l7 7-7 7',
    chevronDown: 'M5 9l7 7 7-7',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    award: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14l-1.5 7.5 5-2.5 5 2.5-1.5-7.5',
    lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'
  };
  function Icon(p) {
    var size = p.size || 20;
    return h('svg', { className: cx('ag-icon', p.className), width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': p.label ? undefined : 'true', role: p.label ? 'img' : undefined, 'aria-label': p.label },
      h('path', { d: PATHS[p.name] || PATHS.info }));
  }

  /* ---------- Button ---------- */
  function Button(p) {
    var variant = p.variant || 'secondary';
    var rest = Object.assign({}, p); delete rest.variant; delete rest.iconBefore; delete rest.iconAfter; delete rest.className;
    return h('button', Object.assign({ type: 'button' }, rest, { className: cx('ag-btn', 'ag-btn-' + variant, p.className) }),
      p.iconBefore && h(Icon, { name: p.iconBefore, size: 18 }),
      p.children && h('span', null, p.children),
      p.iconAfter && h(Icon, { name: p.iconAfter, size: 18 }));
  }

  /* ---------- ThemeToggle ---------- */
  var themeToggleSeq = 0;
  function ThemeToggle(p) {
    var getCur = function () {
      return window.AIGovTheme ? window.AIGovTheme.getTheme() : (document.documentElement.getAttribute('data-theme') || 'light');
    };
    var s = useState(p && p.theme ? p.theme : getCur()), theme = s[0], setTheme = s[1];
    var btnRef = React.useRef(null);
    var maskIdRef = React.useRef('ag-tm-' + (++themeToggleSeq));

    React.useEffect(function () {
      function onSync(e) {
        var next = (e && e.detail && e.detail.theme) || getCur();
        setTheme(next);
        if (p && p.onChange) p.onChange(next);
      }
      window.addEventListener('aigov:themechange', onSync);
      return function () { window.removeEventListener('aigov:themechange', onSync); };
    }, []);

    function flip() {
      if (window.AIGovTheme && typeof window.AIGovTheme.toggle === 'function') {
        window.AIGovTheme.toggle(btnRef.current);
      } else {
        var next = theme === 'dark' ? 'light' : 'dark';
        setTheme(next);
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('aigov.theme', next); } catch (e) {}
        if (p && p.onChange) p.onChange(next);
      }
    }

    var dark = theme === 'dark';
    var q = dark ? 1 : 0;
    var discFill = dark ? '#0A2C47' : '#FFFFFF';
    var rimStroke = dark ? '#00A99D' : '#D0E1E6';
    var glyphColor = dark ? '#62F0D0' : '#C66F00';
    var sunR = (4.7 + 3.8 * q).toFixed(2);
    var cutX = (17 + 14 - 10 * q).toFixed(2);
    var rayOp = dark ? '0' : '1';
    var rayRot = dark ? '77.35' : '0';
    var rayOuter = dark ? '7.50' : '9.50';

    var rayLines = [];
    for (var i = 0; i < 8; i++) {
      var ang = (i * Math.PI) / 4;
      rayLines.push(h('line', {
        key: i,
        x1: (17 + 7 * Math.cos(ang)).toFixed(2),
        y1: (17 + 7 * Math.sin(ang)).toFixed(2),
        x2: (17 + Number(rayOuter) * Math.cos(ang)).toFixed(2),
        y2: (17 + Number(rayOuter) * Math.sin(ang)).toFixed(2),
        stroke: glyphColor,
        strokeWidth: '1.6',
        strokeLinecap: 'round'
      }));
    }

    return h('button', {
      ref: btnRef,
      type: 'button',
      className: 'ag-theme-btn',
      'aria-label': dark ? 'Switch to light mode' : 'Switch to dark mode',
      onClick: flip
    },
      h('svg', {
        viewBox: '0 0 34 34',
        width: 34,
        height: 34,
        className: 'ag-theme-svg',
        'aria-hidden': 'true'
      },
        h('defs', null,
          h('mask', { id: maskIdRef.current },
            h('rect', { x: 0, y: 0, width: 34, height: 34, fill: '#FFFFFF' }),
            h('circle', { 'data-ag-cut': '1', cx: cutX, cy: 13, r: 8, fill: '#000000' })
          )
        ),
        h('circle', { 'data-ag-disc': '1', cx: 17, cy: 17, r: 16.5, fill: discFill, stroke: rimStroke, strokeWidth: 1 }),
        h('g', { 'data-ag-rays': '1', opacity: rayOp, transform: 'rotate(' + rayRot + ' 17 17)' }, rayLines),
        h('circle', { 'data-ag-sun': '1', cx: 17, cy: 17, r: sunR, fill: glyphColor, mask: 'url(#' + maskIdRef.current + ')' })
      )
    );
  }

  /* ---------- ProgressBar ---------- */
  function ProgressBar(p) {
    var cur = p.current || 0, total = p.total || 1;
    var pct = Math.round((cur / total) * 100);
    return h('div', { className: 'ag-progress' },
      p.showLabel !== false && h('span', { className: 'ag-progress-label' }, 'Screen ' + cur + ' of ' + total),
      h('div', { className: 'ag-progress-track', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': cur, 'aria-label': 'Course progress' },
        h('div', { className: 'ag-progress-fill', style: { width: pct + '%' } })));
  }

  /* ---------- CourseHeader ---------- */
  function CourseHeader(p) {
    return h('header', { className: 'ag-header' },
      h('button', { type: 'button', className: 'ag-iconbtn', 'aria-label': 'Open topic menu', onClick: p.onMenu }, h(Icon, { name: 'menu' })),
      h('div', { className: 'ag-header-titles' },
        h('span', { className: 'ag-header-course' }, p.course || 'AI Governance'),
        p.section && h('span', { className: 'ag-header-section' }, p.section)),
      h('div', { className: 'ag-header-progress' }, h(ProgressBar, { current: p.current, total: p.total })),
      h(ThemeToggle, null));
  }

  /* ---------- NavFooter ---------- */
  function NavFooter(p) {
    return h('footer', { className: 'ag-footer' },
      h(Button, { variant: 'secondary', iconBefore: 'chevronLeft', disabled: p.backDisabled, onClick: p.onBack }, 'Back'),
      h('span', { className: 'ag-footer-hint' }, p.hint || ''),
      h(Button, { variant: 'primary', iconAfter: 'chevronRight', disabled: p.nextDisabled, onClick: p.onNext, 'aria-describedby': p.nextDisabled ? 'ag-next-why' : undefined }, p.nextLabel || 'Next'),
      p.nextDisabled && h('span', { id: 'ag-next-why', className: 'ag-sr' }, p.hint || 'Complete this screen to continue'));
  }

  /* ---------- TopicMenu ---------- */
  function TopicMenu(p) {
    var topics = p.topics || [];
    return h('nav', { className: 'ag-menu', 'aria-label': 'Course topics' },
      h('ol', null, topics.map(function (t, i) {
        var state = t.state || 'todo';
        var icon = state === 'done' ? 'check' : state === 'locked' ? 'lock' : null;
        return h('li', { key: i },
          h('button', { type: 'button', className: cx('ag-menu-item', 'is-' + state), disabled: state === 'locked', 'aria-current': state === 'current' ? 'step' : undefined },
            h('span', { className: 'ag-menu-num' }, icon ? h(Icon, { name: icon, size: 16 }) : String(i + 1)),
            h('span', { className: 'ag-menu-text' }, h('span', null, t.title), t.minutes && h('span', { className: 'ag-menu-min' }, t.minutes + ' min')),
            h('span', { className: 'ag-sr' }, state === 'done' ? ' (completed)' : state === 'current' ? ' (current)' : state === 'locked' ? ' (locked)' : '')));
      })));
  }

  /* ---------- ScreenHeader ---------- */
  function ScreenHeader(p) {
    return h('div', { className: 'ag-screenhead' },
      p.eyebrow && h('p', { className: 'ag-eyebrow' }, p.eyebrow),
      h('h1', { className: 'ag-h1' }, p.title),
      p.lead && h('p', { className: 'ag-lead' }, p.lead));
  }

  /* ---------- Callout ---------- */
  var CALLOUT = {
    policy: { icon: 'shield', word: 'Policy' },
    watch: { icon: 'alert', word: 'Watch out' },
    example: { icon: 'book', word: 'Example' },
    note: { icon: 'info', word: 'Note' }
  };
  function Callout(p) {
    var k = CALLOUT[p.kind] ? p.kind : 'note';
    return h('aside', { className: cx('ag-callout', 'ag-callout-' + k) },
      h('div', { className: 'ag-callout-head' },
        h(Icon, { name: CALLOUT[k].icon }),
        h('span', { className: 'ag-callout-word' }, p.label || CALLOUT[k].word),
        p.clause && h('span', { className: 'ag-clause' }, p.clause)),
      p.title && h('h3', { className: 'ag-h3' }, p.title),
      h('div', { className: 'ag-callout-body' }, p.children));
  }

  /* ---------- KeyTerm ---------- */
  function KeyTerm(p) {
    return h('dl', { className: 'ag-term' },
      h('dt', null, h('span', { className: 'ag-eyebrow' }, 'Key term'), h('span', { className: 'ag-term-word' }, p.term)),
      h('dd', null, p.children));
  }

  /* ---------- RiskTierBadge ---------- */
  var TIERS = {
    minimal: { n: 1, word: 'Minimal risk' },
    limited: { n: 2, word: 'Limited risk' },
    high: { n: 3, word: 'High risk' },
    unacceptable: { n: 4, word: 'Unacceptable' }
  };
  function RiskTierBadge(p) {
    var t = TIERS[p.tier] ? p.tier : 'minimal';
    return h('span', { className: cx('ag-risk', 'ag-risk-' + t) },
      h('span', { className: 'ag-risk-bars', 'aria-hidden': 'true' }, [1, 2, 3, 4].map(function (i) { return h('i', { key: i, className: i <= TIERS[t].n ? 'on' : '' }); })),
      p.children || TIERS[t].word);
  }

  /* ---------- RiskMatrix ---------- */
  function tierFor(score) { return score >= 12 ? 'unacceptable' : score >= 8 ? 'high' : score >= 4 ? 'limited' : 'minimal'; }
  function RiskMatrix(p) {
    var labelsL = p.likelihood || ['Rare', 'Possible', 'Likely', 'Almost certain'];
    var labelsI = p.impact || ['Low', 'Moderate', 'Severe', 'Critical'];
    var s = useState(p.selected || null), sel = s[0], setSel = s[1];
    var rows = [];
    for (var li = labelsL.length - 1; li >= 0; li--) {
      (function (li) {
        rows.push(h('tr', { key: li },
          h('th', { scope: 'row', className: 'ag-mx-rowhead' }, labelsL[li]),
          labelsI.map(function (lab, ii) {
            var score = (li + 1) * (ii + 1), tier = tierFor(score), key = li + '-' + ii;
            var isSel = sel === key;
            return h('td', { key: ii },
              h('button', { type: 'button', className: cx('ag-mx-cell', 'ag-risk-' + tier, isSel && 'is-selected'), 'aria-pressed': isSel,
                'aria-label': labelsL[li] + ' likelihood, ' + lab + ' impact: ' + TIERS[tier].word, onClick: function () { setSel(key); if (p.onSelect) p.onSelect({ likelihood: labelsL[li], impact: lab, tier: tier }); } },
                h('span', { className: 'ag-mx-score' }, score)));
          })));
      })(li);
    }
    return h('figure', { className: 'ag-matrix' },
      h('table', null,
        h('caption', { className: 'ag-sr' }, 'Risk matrix: likelihood by impact'),
        h('tbody', null, rows),
        h('tfoot', null, h('tr', null, h('td', null), labelsI.map(function (l, i) { return h('th', { key: i, scope: 'col' }, l); })))),
      h('figcaption', { className: 'ag-mx-axes' }, h('span', null, '↑ Likelihood'), h('span', null, 'Impact →')));
  }

  /* ---------- RoleCard ---------- */
  function RoleCard(p) {
    return h('article', { className: 'ag-role' },
      h('div', { className: 'ag-role-head' },
        h('span', { className: 'ag-role-icon' }, h(Icon, { name: p.icon || 'user', size: 22 })),
        h('div', null, h('h3', { className: 'ag-h3' }, p.role), p.raci && h('span', { className: 'ag-role-raci' }, p.raci))),
      h('ul', { className: 'ag-role-list' }, (p.duties || []).map(function (d, i) { return h('li', { key: i }, d); })));
  }

  /* ---------- RevealAccordion ---------- */
  function RevealAccordion(p) {
    var items = p.items || [];
    var s = useState(p.open != null ? [p.open] : []), open = s[0], setOpen = s[1];
    var seen = useState({}), viewed = seen[0], setViewed = seen[1];
    return h('div', { className: 'ag-acc' }, items.map(function (it, i) {
      var isOpen = open.indexOf(i) > -1, id = 'ag-acc-' + i;
      return h('div', { key: i, className: cx('ag-acc-item', isOpen && 'is-open') },
        h('h3', { className: 'ag-acc-h' },
          h('button', { type: 'button', 'aria-expanded': isOpen, 'aria-controls': id, onClick: function () {
            setOpen(isOpen ? open.filter(function (x) { return x !== i; }) : open.concat(i));
            var v = Object.assign({}, viewed); v[i] = true; setViewed(v);
            if (p.onComplete && items.every(function (_, idx) { return v[idx]; })) p.onComplete();
          } },
            h('span', { className: 'ag-acc-title' }, it.title),
            viewed[i] && h('span', { className: 'ag-acc-seen' }, h(Icon, { name: 'check', size: 16 }), 'Viewed'),
            h(Icon, { name: 'chevronDown', className: 'ag-acc-chev' }))),
        h('div', { id: id, className: 'ag-acc-panel', hidden: !isOpen }, it.body));
    }));
  }

  /* ---------- Checklist ---------- */
  function Checklist(p) {
    var items = p.items || [];
    var s = useState(p.checked || []), checked = s[0], setChecked = s[1];
    return h('fieldset', { className: 'ag-check' },
      p.legend && h('legend', { className: 'ag-h3' }, p.legend),
      items.map(function (it, i) {
        var on = checked.indexOf(i) > -1;
        return h('label', { key: i, className: cx('ag-check-item', on && 'is-on') },
          h('input', { type: 'checkbox', checked: on, onChange: function () { setChecked(on ? checked.filter(function (x) { return x !== i; }) : checked.concat(i)); } }),
          h('span', { className: 'ag-check-box', 'aria-hidden': 'true' }, on && h(Icon, { name: 'check', size: 16 })),
          h('span', null, it));
      }),
      h('p', { className: 'ag-check-count' }, checked.length + ' of ' + items.length + ' complete'));
  }

  /* ---------- Feedback ---------- */
  function Feedback(p) {
    var ok = !!p.correct;
    return h('div', { className: cx('ag-fb', ok ? 'ag-fb-correct' : 'ag-fb-incorrect'), role: 'status' },
      h('div', { className: 'ag-fb-head' }, h(Icon, { name: ok ? 'check' : 'x' }), h('strong', null, p.title || (ok ? 'Correct' : 'Not quite'))),
      h('div', { className: 'ag-fb-body' }, p.children));
  }

  /* ---------- KnowledgeCheck ---------- */
  function KnowledgeCheck(p) {
    var s = useState(p.initialChoice != null ? p.initialChoice : null), choice = s[0], setChoice = s[1];
    var sub = useState(!!p.initialSubmitted), submitted = sub[0], setSubmitted = sub[1];
    var attemptState = useState(p.initialAttempts || 0), attempts = attemptState[0], setAttempts = attemptState[1];
    var options = p.options || [];
    var name = 'kc-' + (p.id || 'q');
    var correct = submitted && options[choice] && options[choice].correct;
    var limit = p.maxAttempts || 1;
    var finished = submitted && (p.hideAnswerFeedback || correct || attempts >= limit);
    var reveal = submitted && !p.hideAnswerFeedback && (correct || finished);
    function submit(e) {
      e.preventDefault();
      if (choice == null || submitted) return;
      var nextAttempts = attempts + 1;
      var done = Boolean(options[choice].correct) || nextAttempts >= limit;
      setAttempts(nextAttempts);
      setSubmitted(true);
      if (p.onSubmitResult) p.onSubmitResult(choice, done, nextAttempts);
    }
    function retry() {
      setChoice(null);
      setSubmitted(false);
      if (p.onRetry) p.onRetry(null, attempts);
    }
    var solution = options.filter(function (o) { return o.correct; })[0];
    return h('form', { className: 'ag-kc', onSubmit: submit },
      h('fieldset', null,
        h('legend', null,
          h('span', { className: 'ag-eyebrow' }, p.eyebrow || 'Knowledge check'),
          h('span', { className: 'ag-kc-q' }, p.question)),
        h('div', { className: 'ag-kc-options' }, options.map(function (o, i) {
          var state = reveal
            ? (o.correct ? 'is-correct' : (i === choice ? 'is-incorrect' : ''))
            : '';
          return h('label', { key: i, className: cx('ag-choice', choice === i && 'is-chosen', state) },
            h('input', { type: 'radio', name: name, checked: choice === i, disabled: submitted, onChange: function () { setChoice(i); } }),
            h('span', { className: 'ag-choice-mark', 'aria-hidden': 'true' }, String.fromCharCode(65 + i)),
            h('span', { className: 'ag-choice-text' }, o.text),
            reveal && o.correct && h('span', { className: 'ag-choice-tag' }, h(Icon, { name: 'check', size: 16 }), 'Correct answer'));
        }))),
      submitted
        ? (p.hideAnswerFeedback
          ? h('p', { className: 'ag-kc-recorded', role: 'status' }, 'Response recorded.')
          : h('div', null,
            h(Feedback, { correct: correct }, correct
              ? (p.feedbackCorrect || options[choice].why)
              : (finished
                ? ('You have used both attempts. Correct answer: ' + (solution ? solution.text + '. ' + (solution.why || '') : ''))
                : 'Not quite. You have one attempt remaining. Select Try again to change your answer.')),
            !finished && h(Button, { variant: 'secondary', onClick: retry }, 'Try again')))
        : h('div', { className: 'ag-kc-actions' }, h(Button, { variant: 'primary', type: 'submit', disabled: choice == null }, 'Submit')));
  }

  /* ---------- ScenarioCard ---------- */
  function ScenarioCard(p) {
    var s = useState(null), pick = s[0], setPick = s[1];
    var choices = p.choices || [];
    return h('section', { className: 'ag-scn', 'aria-label': 'Scenario' },
      h('div', { className: 'ag-scn-situation' },
        h('p', { className: 'ag-eyebrow' }, p.eyebrow || 'Scenario'),
        h('h2', { className: 'ag-h2' }, p.title),
        p.who && h('p', { className: 'ag-scn-who' }, h(Icon, { name: 'user', size: 18 }), p.who),
        h('div', { className: 'ag-scn-text' }, p.situation),
        h('p', { className: 'ag-scn-prompt' }, p.prompt || 'What do you do?')),
      h('div', { className: 'ag-scn-choices' }, choices.map(function (c, i) {
        var isPick = pick === i;
        return h('button', { key: i, type: 'button', className: cx('ag-scn-choice', isPick && 'is-picked'), 'aria-pressed': isPick, onClick: function () { setPick(i); } },
          h('span', { className: 'ag-choice-mark' }, String.fromCharCode(65 + i)), h('span', null, c.text));
      })),
      pick != null && h('div', { className: 'ag-scn-outcome' },
        h('p', { className: 'ag-eyebrow' }, 'Consequence'),
        h('div', null, choices[pick].outcome),
        choices[pick].tier && h('div', { className: 'ag-scn-tier' }, 'Resulting exposure: ', h(RiskTierBadge, { tier: choices[pick].tier }))));
  }

  /* ---------- CompletionCard ---------- */
  function CompletionCard(p) {
    var passed = p.score >= (p.passMark || 80);
    return h('section', { className: 'ag-done' },
      h('span', { className: 'ag-done-icon' }, h(Icon, { name: passed ? 'award' : 'flag', size: 32 })),
      h('p', { className: 'ag-eyebrow' }, passed ? 'Course complete' : 'Assessment result'),
      h('h1', { className: 'ag-display' }, p.title || (passed ? 'You have completed AI Governance' : 'Not passed yet')),
      h('dl', { className: 'ag-done-stats' },
        h('div', null, h('dt', null, 'Score'), h('dd', null, p.score + '%')),
        h('div', null, h('dt', null, 'Pass mark'), h('dd', null, (p.passMark || 80) + '%')),
        p.minutes && h('div', null, h('dt', null, 'Time'), h('dd', null, p.minutes + ' min'))),
      h('div', { className: 'ag-done-actions' },
        passed ? h(Button, { variant: 'primary', iconBefore: 'award' }, 'Download certificate') : h(Button, { variant: 'primary' }, 'Retake assessment'),
        h(Button, { variant: 'secondary' }, 'Review the course')));
  }

  var NS = { Button: Button, Icon: Icon, ThemeToggle: ThemeToggle, ProgressBar: ProgressBar, CourseHeader: CourseHeader, NavFooter: NavFooter, TopicMenu: TopicMenu, ScreenHeader: ScreenHeader, Callout: Callout, KeyTerm: KeyTerm, RiskTierBadge: RiskTierBadge, RiskMatrix: RiskMatrix, RoleCard: RoleCard, RevealAccordion: RevealAccordion, Checklist: Checklist, Feedback: Feedback, KnowledgeCheck: KnowledgeCheck, ScenarioCard: ScenarioCard, CompletionCard: CompletionCard };
  window.AIGov = Object.assign(window.AIGov || {}, NS);
})();
