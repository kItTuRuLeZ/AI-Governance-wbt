/* ==========================================================================
   Phase A Prototype — Interactive Application (Isolated, Test-Only State)
   No SCORM/LMS calls. No production state mutation.
   ========================================================================== */

(function () {
  'use strict';

  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;
  var D = window.AIGovProtoData;

  /* ---------- Consistent Rounded Line-Icon Family ---------- */
  var ICONS = {
    check: '<polyline points="20 6 9 17 4 12"/>',
    alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
    chevronRight: '<polyline points="9 18 15 12 9 6"/>',
    chevronDown: '<polyline points="6 9 12 15 18 9"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>'
  };

  function Icon(p) {
    var sz = p.size || 16;
    return h('svg', {
      width: sz,
      height: sz,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
      dangerouslySetInnerHTML: { __html: ICONS[p.name] || '' }
    });
  }

  function AptaraLogo(p) {
    var style = p && p.height ? { height: p.height + 'px' } : undefined;
    return h('span', { className: 'ed-logo-wrap' },
      h('img', { src: '../assets/aptara-logo.svg', alt: 'Aptara', className: 'ed-logo-img ed-logo-img--light', style: style }),
      h('img', { src: '../assets/aptara-logo-reverse.svg', alt: 'Aptara', className: 'ed-logo-img ed-logo-img--dark', style: style })
    );
  }

  function ZoneTag(p) {
    var iconName = p.tone === 'green' ? 'check' : (p.tone === 'amber' ? 'alert' : (p.tone === 'red' ? 'shield' : 'sliders'));
    return h('span', { className: 'ed-zone-tag ed-zone-tag--' + (p.tone || 'neutral') },
      h(Icon, { name: iconName, size: 13 }),
      p.label
    );
  }

  /* ---------- P01 — Editorial Cover ---------- */
  function ScreenP01(p) {
    return h('div', { style: { display: 'flex', flexDirection: 'column', gap: '20px' } },
      h('section', { className: 'ed-hero-card', 'aria-label': 'Course introduction' },
        h('div', { className: 'ed-hero-body' },
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' } },
            h(AptaraLogo, { height: 30 }),
            h('span', { className: 'ed-kicker' }, 'Aptara eLearning · Using AI the Aptara Way')
          ),
          h('h1', { className: 'ed-hero-title' }, 'AI Governance Training'),
          h('p', { className: 'ed-hero-subtitle' },
            'How to apply the AI Governance Policy and the AI Risk Tiering Tool in your everyday client and internal work.'
          ),
          h('div', { className: 'ed-hero-meta' },
            h('span', { className: 'ed-meta-item' }, h(Icon, { name: 'clock', size: 16 }), '25 min + 5 min quiz'),
            h('span', { className: 'ed-meta-item' }, h(Icon, { name: 'book', size: 16 }), '10 lessons'),
            h('span', { className: 'ed-meta-item' }, h(Icon, { name: 'award', size: 16 }), 'Pass mark: 7 of 8 (88%)')
          ),
          h('div', { style: { paddingTop: '4px' } },
            h('button', {
              type: 'button',
              className: 'ed-btn ed-btn--primary ed-btn--lg',
              onClick: p.onStart
            }, 'Start course', h(Icon, { name: 'chevronRight', size: 18 }))
          )
        ),
        h('div', { className: 'ed-hero-visual', 'aria-hidden': 'true' },
          h('div', { style: { fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#7CE3DC' } },
            'Enterprise AI Governance'
          ),
          h('svg', { className: 'ed-hero-art', viewBox: '0 0 380 260', fill: 'none', role: 'img', 'aria-label': 'Illustration of a learning designer workspace with governance protection' },
            h('rect', { x: 24, y: 28, width: 220, height: 150, rx: 12, fill: '#1B3A54', stroke: '#3B6687', strokeWidth: 1.5 }),
            h('rect', { x: 42, y: 48, width: 110, height: 10, rx: 5, fill: '#2CC5BC', opacity: 0.9 }),
            h('rect', { x: 42, y: 70, width: 170, height: 8, rx: 4, fill: '#5B809F', opacity: 0.65 }),
            h('rect', { x: 42, y: 86, width: 140, height: 8, rx: 4, fill: '#5B809F', opacity: 0.45 }),
            h('rect', { x: 42, y: 112, width: 52, height: 24, rx: 12, fill: '#16855B' }),
            h('rect', { x: 102, y: 112, width: 52, height: 24, rx: 12, fill: '#B7791F' }),
            h('rect', { x: 162, y: 112, width: 52, height: 24, rx: 12, fill: '#B93B42' }),
            h('rect', { x: 196, y: 88, width: 156, height: 142, rx: 14, fill: '#FFFFFF', stroke: '#DCE3EC', strokeWidth: 1.5 }),
            h('circle', { cx: 230, cy: 124, r: 16, fill: '#E5F4F3' }),
            h('path', { d: 'M230 116l8 3v5c0 4.5-3.4 8.5-8 9.8-4.6-1.3-8-5.3-8-9.8v-5l8-3z', stroke: '#007F78', strokeWidth: 1.8, fill: 'none' }),
            h('rect', { x: 256, y: 116, width: 76, height: 8, rx: 4, fill: '#142B40' }),
            h('rect', { x: 256, y: 130, width: 54, height: 6, rx: 3, fill: '#516578', opacity: 0.7 }),
            h('rect', { x: 216, y: 158, width: 116, height: 10, rx: 5, fill: '#EBF0F5' }),
            h('rect', { x: 216, y: 176, width: 96, height: 10, rx: 5, fill: '#EBF0F5' }),
            h('rect', { x: 216, y: 196, width: 74, height: 18, rx: 9, fill: '#007F78' })
          ),
          h('div', { style: { fontSize: '13px', color: '#CBD5E1', lineHeight: 1.45 } },
            'One framework for classifying use cases, protecting client IP, and verifying human review.'
          )
        )
      ),
      h('section', { className: 'ed-essentials-strip', 'aria-label': 'Course essentials' },
        h('div', { className: 'ed-ess-cell' },
          h('span', { className: 'ed-ess-label' }, 'Audience'),
          h('span', { className: 'ed-ess-val' }, 'Staff, contractors & freelancers')
        ),
        h('div', { className: 'ed-ess-cell' },
          h('span', { className: 'ed-ess-label' }, 'Risk zones'),
          h('span', { className: 'ed-ess-val' }, 'Green · Amber · Red')
        ),
        h('div', { className: 'ed-ess-cell' },
          h('span', { className: 'ed-ess-label' }, 'Approved platform'),
          h('span', { className: 'ed-ess-val' }, 'Claude Enterprise')
        ),
        h('div', { className: 'ed-ess-cell' },
          h('span', { className: 'ed-ess-label' }, 'Incident reporting'),
          h('span', { className: 'ed-ess-val' }, 'Immediately (within 24 hours)')
        )
      )
    );
  }

  /* ---------- P02 — Three Risk Zones (3-Tab Prototype) ---------- */
  function ScreenP02(p) {
    var tabState = useState(0), tab = tabState[0], setTab = tabState[1];
    var visState = useState({ 0: true }), visited = visState[0], setVisited = visState[1];

    function selectTab(idx) {
      setTab(idx);
      setVisited(function (prev) {
        var next = Object.assign({}, prev, { [idx]: true });
        if (Object.keys(next).length === 3 && p.onComplete) p.onComplete();
        return next;
      });
    }

    var tabs = ['Three Zones (G1)', 'Data Map (G3)', '3 Core Rules'];

    return h(React.Fragment, null,
      h('div', { className: 'ed-screen-head' },
        h('span', { className: 'ed-kicker' }, 'Lesson 3 · Policy Sections 4 and 7.1'),
        h('h1', { className: 'ed-h1' }, 'The three zones: Green, Amber and Red'),
        h('p', { className: 'ed-lead' },
          'One scale for both data and use cases: Green, Amber and Red. Explore all three tabs below.'
        )
      ),
      h('div', { className: 'ed-tabs-bar', role: 'tablist', 'aria-label': 'Three zones views' },
        tabs.map(function (label, idx) {
          var isSel = tab === idx;
          var isVis = !!visited[idx];
          return h('button', {
            key: idx,
            type: 'button',
            role: 'tab',
            className: 'ed-tab-btn',
            'aria-selected': isSel,
            onClick: function () { selectTab(idx); }
          },
            isVis && h(Icon, { name: 'check', size: 14 }),
            label
          );
        })
      ),
      tab === 0 && h('div', { className: 'ed-zone-grid', role: 'tabpanel' },
        D.zonesG1.map(function (z) {
          return h('article', { key: z.tone, className: 'ed-zone-col ed-zone-col--' + z.tone },
            h(ZoneTag, { tone: z.tone, label: z.badge }),
            h('p', { className: 'ed-zone-summary' }, z.summary),
            h('ul', { className: 'ed-list' },
              h('li', null, h('strong', null, 'Examples: '), z.examples),
              h('li', null, h('strong', null, 'Governance: '), z.approval)
            )
          );
        })
      ),
      tab === 1 && h('div', { className: 'ed-zone-grid', role: 'tabpanel' },
        D.dataMapG3.map(function (col) {
          return h('article', { key: col.tone, className: 'ed-zone-col ed-zone-col--' + col.tone },
            h(ZoneTag, { tone: col.tone, label: col.badge }),
            h('ul', { className: 'ed-list' },
              col.items.map(function (it, i) { return h('li', { key: i }, it); })
            )
          );
        })
      ),
      tab === 2 && h('div', { className: 'ed-principles-grid', role: 'tabpanel' },
        D.coreRules.map(function (rule) {
          return h('article', { key: rule.num, className: 'ed-principle-card' },
            h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } },
              h('span', { className: 'ed-principle-num' }, rule.num),
              h(ZoneTag, { tone: rule.tone, label: rule.badge })
            ),
            h('h2', { className: 'ed-h3' }, rule.title),
            h('p', { className: 'ed-prose', style: { fontSize: '15px' } }, rule.body)
          );
        })
      )
    );
  }

  /* ---------- P03 — Classify Your Use Case (Workspace + 6-Step Explorer) ---------- */
  function ScreenP03() {
    var tabState = useState(0), tab = tabState[0], setTab = tabState[1];
    var emptySim = { toolOk: null, redData: null, noReview: null, likeness: null, clientWork: null };
    var simState = useState(emptySim), sim = simState[0], setSim = simState[1];
    var stepState = useState(0), activeStep = stepState[0], setActiveStep = stepState[1];
    var visStepState = useState({ 0: true }), visSteps = visStepState[0], setVisSteps = visStepState[1];

    function setField(k, v) {
      setSim(function (prev) {
        var next = Object.assign({}, prev);
        next[k] = v;
        return next;
      });
    }

    var allAnswered = Boolean(sim.toolOk && sim.redData && sim.noReview && sim.likeness && sim.clientWork);
    var answeredCount = ['toolOk', 'redData', 'noReview', 'likeness', 'clientWork'].filter(function (k) {
      return sim[k] !== null;
    }).length;

    var tone = 'neutral';
    var badge = 'Awaiting answers';
    var triggeredBy = answeredCount > 0 ? (answeredCount + ' of 5 answered') : 'No answers selected yet';
    var reason = 'Answer all five practice checks on the left. Any explicit Red trigger stops immediately.';
    var action = 'Select an option for each row, or use Load example to test a cleared-client scenario.';

    if (sim.toolOk === 'no' || sim.toolOk === 'unsure') {
      tone = 'red';
      badge = 'Red · Stop (Not Permitted)';
      triggeredBy = 'Triggered by Q1: ' + (sim.toolOk === 'unsure' ? '"Not sure"' : '"No"');
      reason = sim.toolOk === 'unsure'
        ? '"Not sure" counts as Red under the AI Risk Tiering Tool.'
        : 'The tool is not approved or the client is not cleared on the Client AI-Permission Register.';
      action = 'Stop immediately. Ask the AI Review Group for an approved alternative or submit a Section 6.5 change request.';
    } else if (sim.redData === 'yes' || sim.redData === 'unsure') {
      tone = 'red';
      badge = 'Red · Stop (Red-Zone Data)';
      triggeredBy = 'Triggered by Q2: ' + (sim.redData === 'unsure' ? '"Not sure"' : '"Yes"');
      reason = sim.redData === 'unsure'
        ? '"Not sure" on Red-zone data counts as Red.'
        : 'Use case involves Red-zone data (personal/learner data, credentials/API keys, internal strategy docs, or non-cleared client material).';
      action = 'Stop. Remove or anonymise Red-zone data, or ask the AI Review Group for an approved path. Credentials/keys can never be excepted.';
    } else if (sim.noReview === 'yes' || sim.noReview === 'unsure') {
      tone = 'red';
      badge = 'Red · Stop (Unreviewed Output)';
      triggeredBy = 'Triggered by Q3: ' + (sim.noReview === 'unsure' ? '"Not sure"' : '"Yes"');
      reason = sim.noReview === 'unsure'
        ? '"Not sure" on human review counts as Red.'
        : 'Output could reach a client or learner without documented human review.';
      action = 'Add a named human reviewer before any output moves to the next stage.';
    } else if (sim.likeness === 'no_consent') {
      tone = 'red';
      badge = 'Red · Never Excepted';
      triggeredBy = 'Triggered by Q4: "Yes (no consent)"';
      reason = 'Using a real person\'s voice, image or likeness without documented, written consent can never be excepted.';
      action = 'Stop. Obtain documented, written consent first, or use a fictional AI narrator with client disclosure.';
    } else if (allAnswered && (sim.likeness === 'with_consent' || sim.clientWork !== 'no')) {
      tone = 'amber';
      badge = 'Amber · Controlled Governance';
      triggeredBy = sim.likeness === 'with_consent'
        ? 'Triggered by Q4: "Yes (written consent)"'
        : ('Triggered by Q5: ' + (sim.clientWork === 'unsure' ? '"Not sure"' : '"Yes"'));
      reason = sim.likeness === 'with_consent'
        ? 'Real person\'s voice/likeness with documented written consent is Amber at least.'
        : 'Touches cleared-client confidential content or produces a client/learner-facing deliverable.';
      action = 'Use a dedicated client Project, obtain AI Review Group approval, SME validation, documented human sign-off, designated authority approval, and log in the Use Case Log.';
    } else if (allAnswered) {
      tone = 'green';
      badge = 'Green · Low Risk';
      triggeredBy = 'All 5 checks passed (no Red or Amber triggers)';
      reason = 'Internal or non-confidential work on an approved tool with human review and no client, learner or likeness triggers.';
      action = 'Confirm with your Business Owner, check the tool is approved, tell your team lead, and register in the AI Inventory.';
    }

    var simRows = [
      { key: 'toolOk', label: '1. Is the tool on the Approved Register (and client cleared if client material)?', opts: [{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }, { v: 'unsure', l: 'Not sure' }] },
      { key: 'redData', label: '2. Does it use Red-zone data (learner PII, API keys, strategy docs)?', opts: [{ v: 'no', l: 'No' }, { v: 'yes', l: 'Yes' }, { v: 'unsure', l: 'Not sure' }] },
      { key: 'noReview', label: '3. Could output reach a client or learner without documented human review?', opts: [{ v: 'no', l: 'No' }, { v: 'yes', l: 'Yes' }, { v: 'unsure', l: 'Not sure' }] },
      { key: 'likeness', label: '4. Does it use a real person\'s voice, image or likeness?', opts: [{ v: 'no', l: 'No' }, { v: 'with_consent', l: 'Yes (written consent)' }, { v: 'no_consent', l: 'Yes (no consent)' }] },
      { key: 'clientWork', label: '5. Does it touch cleared-client content or produce a final deliverable?', opts: [{ v: 'no', l: 'No' }, { v: 'yes', l: 'Yes' }, { v: 'unsure', l: 'Not sure' }] }
    ];

    var curStep = D.appendixASteps[activeStep] || D.appendixASteps[0];
    function pickStep(idx) {
      setActiveStep(idx);
      setVisSteps(function (prev) { return Object.assign({}, prev, { [idx]: true }); });
    }

    return h(React.Fragment, null,
      h('div', { className: 'ed-screen-head' },
        h('span', { className: 'ed-kicker' }, 'Lesson 4 · Policy Section 4 and Appendix A'),
        h('h1', { className: 'ed-h1' }, 'Classify your use case'),
        h('p', { className: 'ed-lead' },
          'Practise with the 5-question simulator or step through the Appendix A Explorer. For real projects, complete the separate official 16-question AI Risk Tiering Tool.'
        )
      ),
      h('div', { className: 'ed-tabs-bar', role: 'tablist', 'aria-label': 'Classifier modes' },
        h('button', { type: 'button', role: 'tab', className: 'ed-tab-btn', 'aria-selected': tab === 0, onClick: function () { setTab(0); } }, '1. Practice Simulator'),
        h('button', { type: 'button', role: 'tab', className: 'ed-tab-btn', 'aria-selected': tab === 1, onClick: function () { setTab(1); } }, '2. Six-Step Explorer (Appendix A)')
      ),
      tab === 0 && h('div', { className: 'ed-sim-workspace', role: 'tabpanel' },
        h('div', { className: 'ed-sim-list' },
          simRows.map(function (r) {
            return h('div', { key: r.key, className: 'ed-sim-item' },
              h('span', { className: 'ed-sim-q' }, r.label),
              h('div', { className: 'ed-sim-opts' },
                r.opts.map(function (o) {
                  return h('button', {
                    key: o.v,
                    type: 'button',
                    className: 'ed-pill-opt',
                    'aria-pressed': sim[r.key] === o.v,
                    onClick: function () { setField(r.key, o.v); }
                  }, o.l);
                })
              )
            );
          })
        ),
        h('aside', { className: 'ed-verdict-box ed-verdict-box--' + tone, 'aria-live': 'polite' },
          h('div', null,
            h('span', { style: { fontSize: '12px', fontWeight: 700, color: 'var(--ink-muted)' } }, 'Practice Simulator Verdict'),
            h('div', { style: { marginTop: '8px' } }, h(ZoneTag, { tone: tone, label: badge })),
            h('div', null, h('span', { className: 'ed-trigger-chip' }, triggeredBy)),
            h('p', { style: { margin: '12px 0 0', fontSize: '15px', fontWeight: 600, lineHeight: 1.45 } }, reason),
            h('p', { style: { margin: '10px 0 0', fontSize: '14px', lineHeight: 1.5, color: 'var(--ink-secondary)' } },
              h('strong', { style: { color: 'var(--ink-primary)' } }, 'Required next step: '),
              action
            )
          ),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' } },
            h('button', {
              type: 'button',
              className: 'ed-btn ed-btn--secondary',
              onClick: function () {
                setSim({ toolOk: 'yes', redData: 'no', noReview: 'no', likeness: 'no', clientWork: 'yes' });
              }
            }, 'Load example'),
            h('button', {
              type: 'button',
              className: 'ed-btn ed-btn--secondary',
              disabled: answeredCount === 0,
              onClick: function () { setSim(emptySim); }
            }, 'Reset')
          )
        )
      ),
      tab === 1 && h('div', { className: 'ed-explorer', role: 'tabpanel' },
        h('div', { className: 'ed-explorer-rail', role: 'navigation', 'aria-label': 'Appendix A steps' },
          D.appendixASteps.map(function (st, idx) {
            var isVis = !!visSteps[idx];
            return h('button', {
              key: st.n,
              type: 'button',
              className: 'ed-explorer-item',
              'aria-current': activeStep === idx ? 'step' : undefined,
              onClick: function () { pickStep(idx); }
            },
              h('span', { className: 'ed-popover-code' }, isVis ? '✓ ' + st.n : st.n),
              h('span', { style: { flex: 1 } }, st.short)
            );
          })
        ),
        h('div', { className: 'ed-explorer-detail', 'aria-live': 'polite' },
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
            h('span', { className: 'ed-kicker' }, 'Appendix A · Step ' + curStep.n + ' of 6'),
            h('h2', { className: 'ed-h2' }, curStep.q),
            h('p', { className: 'ed-prose' }, curStep.detail),
            h('div', null, h(ZoneTag, { tone: curStep.tone, label: curStep.exit }))
          ),
          h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '8px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' } },
            h('button', {
              type: 'button',
              className: 'ed-btn ed-btn--secondary',
              disabled: activeStep === 0,
              onClick: function () { pickStep(Math.max(0, activeStep - 1)); }
            }, h(Icon, { name: 'chevronLeft', size: 15 }), 'Previous step'),
            h('button', {
              type: 'button',
              className: 'ed-btn ed-btn--primary',
              disabled: activeStep >= D.appendixASteps.length - 1,
              onClick: function () { pickStep(Math.min(D.appendixASteps.length - 1, activeStep + 1)); }
            }, 'Next step', h(Icon, { name: 'chevronRight', size: 15 }))
          )
        )
      ),
      h('div', { className: 'ed-official-notice' },
        h(Icon, { name: 'file', size: 18 }),
        h('div', null,
          h('strong', null, 'Official 16-Question AI Risk Tiering Tool (Separate Workbook): '),
          'For real project work, complete the separate 16-question workbook ("Not sure" = Red) and follow the required action before starting.'
        )
      )
    );
  }

  /* ---------- P04 — Master-Detail Topic Explorer (Screen 13) ---------- */
  function ScreenP04(p) {
    var idxState = useState(0), active = idxState[0], setActive = idxState[1];
    var visState = useState({ 0: true }), visited = visState[0], setVisited = visState[1];

    function pickTopic(i) {
      setActive(i);
      setVisited(function (prev) {
        var next = Object.assign({}, prev, { [i]: true });
        if (Object.keys(next).length === D.qualityTopics.length && p.onComplete) p.onComplete();
        return next;
      });
    }

    var cur = D.qualityTopics[active] || D.qualityTopics[0];
    var visitedCount = Object.keys(visited).length;

    return h(React.Fragment, null,
      h('div', { className: 'ed-screen-head' },
        h('span', { className: 'ed-kicker' }, 'Lesson 7 · Policy Sections 8 to 13'),
        h('h1', { className: 'ed-h1' }, 'Quality, accessibility, IP and disclosure'),
        h('p', { className: 'ed-lead' },
          'Select each of the five governance topics to review the full requirements (' + visitedCount + ' of 5 reviewed).'
        )
      ),
      h('div', { className: 'ed-explorer' },
        h('nav', { className: 'ed-explorer-rail', 'aria-label': 'Governance topics' },
          D.qualityTopics.map(function (t, idx) {
            var isVis = !!visited[idx];
            return h('button', {
              key: t.id,
              type: 'button',
              className: 'ed-explorer-item',
              'aria-current': active === idx ? 'step' : undefined,
              onClick: function () { pickTopic(idx); }
            },
              h(Icon, { name: t.icon, size: 16 }),
              h('span', { style: { flex: 1 } }, t.short),
              isVis && h(Icon, { name: 'check', size: 15 })
            );
          })
        ),
        h('article', { className: 'ed-explorer-detail', 'aria-live': 'polite' },
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
            h('span', { className: 'ed-kicker' }, 'Topic ' + (active + 1) + ' of 5'),
            h('h2', { className: 'ed-h2' }, cur.title),
            h('p', { className: 'ed-prose' }, cur.body),
            cur.hasChain && h('div', { 'aria-label': 'Amber approval chain' },
              h('div', { style: { fontSize: '12px', fontWeight: 700, color: 'var(--ink-secondary)', marginTop: '6px' } },
                'Amber Approval & Validation Requirements (not interchangeable):'
              ),
              h('div', { className: 'ed-chain' },
                h('div', { className: 'ed-chain-node' }, h('strong', null, '1. AI Draft + History'), h('span', null, 'Track AI draft vs. human edits')),
                h('div', { className: 'ed-chain-node' }, h('strong', null, '2. Named Reviewer + SME'), h('span', null, 'SME required for compliance/tech/legal')),
                h('div', { className: 'ed-chain-node' }, h('strong', null, '3. Documented Sign-off'), h('span', null, 'Name, date & source-of-truth check')),
                h('div', { className: 'ed-chain-node' }, h('strong', null, '4. Group & Authority'), h('span', null, 'AI Review Group + designated authority'))
              )
            )
          ),
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' } },
            h('button', {
              type: 'button',
              className: 'ed-btn ed-btn--secondary',
              disabled: active === 0,
              onClick: function () { pickTopic(Math.max(0, active - 1)); }
            }, h(Icon, { name: 'chevronLeft', size: 15 }), 'Previous topic'),
            h('button', {
              type: 'button',
              className: 'ed-btn ed-btn--primary',
              disabled: active >= D.qualityTopics.length - 1,
              onClick: function () { pickTopic(Math.min(D.qualityTopics.length - 1, active + 1)); }
            }, 'Next topic', h(Icon, { name: 'chevronRight', size: 15 }))
          )
        )
      )
    );
  }

  /* ---------- P05 — Formative Knowledge Check (Screen 06) ---------- */
  function ScreenP05(p) {
    var chState = useState(null), choice = chState[0], setChoice = chState[1];
    var subState = useState(false), submitted = subState[0], setSubmitted = subState[1];
    var opts = D.p05KC.options;
    var isCorrect = submitted && choice !== null && Boolean(opts[choice].correct);

    function submit(e) {
      e.preventDefault();
      if (choice === null) return;
      setSubmitted(true);
      if (p.onComplete) p.onComplete();
    }

    return h(React.Fragment, null,
      h('div', { className: 'ed-screen-head' },
        h('span', { className: 'ed-kicker' }, 'Lesson 3 · Knowledge Check'),
        h('h1', { className: 'ed-h1' }, 'Applying the highest-zone rule')
      ),
      h('div', { className: 'ed-kc-layout' },
        h('aside', { className: 'ed-scenario-panel' },
          h('span', { className: 'ed-kicker' }, 'Workplace scenario'),
          h('svg', { viewBox: '0 0 320 145', fill: 'none', style: { width: '100%', borderRadius: '10px', border: '1px solid var(--border-subtle)' }, role: 'img', 'aria-label': 'Meeting summary referencing a client slide' },
            h('rect', { width: 320, height: 145, fill: '#EBF0F5' }),
            h('rect', { x: 20, y: 20, width: 130, height: 105, rx: 8, fill: '#FFFFFF', stroke: '#DCE3EC' }),
            h('rect', { x: 34, y: 34, width: 82, height: 8, rx: 4, fill: '#142B40' }),
            h('rect', { x: 34, y: 50, width: 96, height: 6, rx: 3, fill: '#9FB0C3' }),
            h('rect', { x: 34, y: 64, width: 78, height: 6, rx: 3, fill: '#9FB0C3' }),
            h('rect', { x: 170, y: 20, width: 130, height: 105, rx: 8, fill: '#FFFFFF', stroke: '#9FB0C3' }),
            h('rect', { x: 184, y: 34, width: 90, height: 8, rx: 4, fill: '#007F78' }),
            h('rect', { x: 184, y: 52, width: 100, height: 34, rx: 6, fill: '#E5F4F3' }),
            h('path', { d: 'M150 72h20', stroke: '#007F78', strokeWidth: 2, strokeDasharray: '3 3' })
          ),
          h('p', { className: 'ed-prose', style: { fontSize: '15px' } },
            'You are drafting an internal meeting summary with AI, and one of the source inputs is a slide from a cleared client\'s confidential SME deck.'
          )
        ),
        h('form', { className: 'ed-question-card', onSubmit: submit },
          h('h2', { className: 'ed-q-stem' }, D.p05KC.question),
          h('div', { className: 'ed-options', role: 'radiogroup', 'aria-label': D.p05KC.question },
            opts.map(function (o, i) {
              var picked = choice === i;
              var cls = 'ed-option' + (picked ? ' is-selected' : '') + (submitted ? (' is-locked ' + (o.correct ? 'is-correct' : (picked ? 'is-incorrect' : ''))) : '');
              return h('label', { key: i, className: cls },
                h('input', {
                  type: 'radio',
                  name: 'p05-kc',
                  checked: picked,
                  disabled: submitted,
                  onChange: function () { setChoice(i); }
                }),
                h('span', { className: 'ed-opt-key', 'aria-hidden': 'true' }, String.fromCharCode(65 + i)),
                h('span', { style: { flex: 1, fontSize: '15px', fontWeight: 500 } }, o.text)
              );
            })
          ),
          h('div', { className: 'ed-feedback-slot', role: 'status', 'aria-live': 'polite' },
            submitted
              ? h('div', { className: 'ed-feedback-box ' + (isCorrect ? 'ed-feedback-box--ok' : 'ed-feedback-box--err') },
                  opts[choice].why
                )
              : h('div', { className: 'ed-feedback-box ed-feedback-box--neutral' },
                  'Select an option above, then submit to check your reasoning.'
                )
          ),
          h('div', { style: { display: 'flex', gap: '10px' } },
            h('button', { type: 'submit', className: 'ed-btn ed-btn--primary', disabled: choice === null || submitted }, 'Submit answer'),
            submitted && !isCorrect && h('button', {
              type: 'button',
              className: 'ed-btn ed-btn--secondary',
              onClick: function () { setChoice(null); setSubmitted(false); }
            }, 'Try again')
          )
        )
      )
    );
  }

  /* ---------- P06 — Final Assessment (Multiple-Response + Single Variation) ---------- */
  function ScreenP06(p) {
    var modeState = useState('multi'), mode = modeState[0], setMode = modeState[1];
    var pickedState = useState({}), picked = pickedState[0], setPicked = pickedState[1];
    var subState = useState(false), submitted = subState[0], setSubmitted = subState[1];

    var q = mode === 'multi' ? D.p06Multi : D.p06Single;
    var hasSelection = Object.keys(picked).some(function (k) { return picked[k]; });

    function switchMode(nextMode) {
      setMode(nextMode);
      setPicked({});
      setSubmitted(false);
    }

    function toggleOption(i) {
      if (submitted) return;
      if (mode === 'single') {
        setPicked({ [i]: true });
      } else {
        setPicked(function (prev) {
          var next = Object.assign({}, prev);
          next[i] = !next[i];
          return next;
        });
      }
    }

    function onSubmit(e) {
      e.preventDefault();
      if (!hasSelection) return;
      setSubmitted(true);
      if (p.onComplete) p.onComplete();
    }

    return h('div', { className: 'ed-assess-wrap' },
      h('div', { style: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' } },
        h('div', { className: 'ed-screen-head' },
          h('span', { className: 'ed-kicker' }, 'Lesson 10 · Final Assessment'),
          h('h1', { className: 'ed-h1' }, q.eyebrow),
          h('p', { className: 'ed-lead' }, q.lead)
        ),
        h('div', { className: 'ed-sim-opts', role: 'group', 'aria-label': 'Assessment template variation' },
          h('button', { type: 'button', className: 'ed-pill-opt', 'aria-pressed': mode === 'multi', onClick: function () { switchMode('multi'); } }, 'Multiple-response (Q5)'),
          h('button', { type: 'button', className: 'ed-pill-opt', 'aria-pressed': mode === 'single', onClick: function () { switchMode('single'); } }, 'Single-response variation (Q1)')
        )
      ),
      h('form', { className: 'ed-question-card', onSubmit: onSubmit },
        h('h2', { className: 'ed-q-stem' }, q.question),
        h('div', { className: 'ed-options' },
          q.options.map(function (o, i) {
            var isSel = !!picked[i];
            return h('label', {
              key: i,
              className: 'ed-option' + (isSel ? ' is-selected' : '') + (submitted ? ' is-locked' : '')
            },
              h('input', {
                type: mode === 'multi' ? 'checkbox' : 'radio',
                name: 'p06-assess',
                checked: isSel,
                disabled: submitted,
                onChange: function () { toggleOption(i); }
              }),
              h('span', { className: 'ed-opt-key', 'aria-hidden': 'true' }, String.fromCharCode(65 + i)),
              h('span', { style: { flex: 1, fontSize: '15px', fontWeight: 500 } }, o.text)
            );
          })
        ),
        h('div', { className: 'ed-feedback-slot', role: 'status', 'aria-live': 'polite' },
          submitted
            ? h('div', { className: 'ed-feedback-box ed-feedback-box--ok' },
                'Response recorded (prototype only — correctness and final score are disclosed at the end of the assessment, and no LMS record is written).'
              )
            : h('div', { className: 'ed-feedback-box ed-feedback-box--neutral' },
                'No correctness hints are shown during the assessment.'
              )
        ),
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' } },
          h('div', { style: { display: 'flex', gap: '10px' } },
            h('button', { type: 'submit', className: 'ed-btn ed-btn--primary', disabled: !hasSelection || submitted }, 'Submit response'),
            submitted && h('button', {
              type: 'button',
              className: 'ed-btn ed-btn--secondary',
              onClick: function () { setPicked({}); setSubmitted(false); }
            }, 'Reset prototype state')
          ),
          h('span', { style: { fontSize: '13px', color: 'var(--ink-muted)' } }, 'Pass mark: 7 of 8 (88%)')
        )
      )
    );
  }

  /* ---------- Design System Preview (For Phase A Review) ---------- */
  function ScreenDesignSystem() {
    var swatches = [
      { name: 'Ink / Deep Navy', hex: '#142B40', role: 'Headings & dark canvas' },
      { name: 'Signature Teal', hex: '#007F78', role: 'Primary CTAs & active state' },
      { name: 'Slate', hex: '#516578', role: 'Supporting text' },
      { name: 'Soft Canvas', hex: '#F4F7FA', role: 'Light background' },
      { name: 'Green Zone', hex: '#16855B', role: 'Low-risk governance' },
      { name: 'Amber Zone', hex: '#B7791F', role: 'Controlled governance' },
      { name: 'Red Zone', hex: '#B93B42', role: 'Stop / Not permitted' },
      { name: 'Correct Feedback', hex: '#0B5563', role: 'Distinct from Green Zone' }
    ];
    return h(React.Fragment, null,
      h('div', { className: 'ed-screen-head' },
        h('span', { className: 'ed-kicker' }, 'Phase A Review · Design System'),
        h('h1', { className: 'ed-h1' }, 'Modern Enterprise Editorial System'),
        h('p', { className: 'ed-lead' },
          'Centralized tokens for Light and Dark Navy themes, sans-serif hierarchy (Manrope / Inter), and semantic distinction between Answer Correctness and Risk Zones.'
        )
      ),
      h('div', { className: 'ed-ds-grid' },
        swatches.map(function (sw) {
          return h('div', { key: sw.name, className: 'ed-swatch' },
            h('div', { className: 'ed-swatch-color', style: { background: sw.hex } }),
            h('div', { className: 'ed-swatch-meta' },
              h('div', { style: { fontWeight: 700, color: 'var(--ink-primary)' } }, sw.name),
              h('div', { style: { fontSize: '12px', color: 'var(--ink-muted)' } }, sw.hex + ' · ' + sw.role)
            )
          );
        })
      ),
      h('div', { className: 'ed-zone-grid' },
        h('div', { className: 'ed-principle-card' },
          h('h2', { className: 'ed-h3' }, 'Typography Scale'),
          h('p', { className: 'ed-ref-text', style: { margin: 0, fontSize: '14px', color: 'var(--ink-secondary)' } },
            'Hero 38–54px · Screen Title 28–36px · Section 20–24px · Body 16px · Metadata 12–14px.'
          )
        ),
        h('div', { className: 'ed-principle-card' },
          h('h2', { className: 'ed-h3' }, 'Semantic Tags'),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px' } },
            h(ZoneTag, { tone: 'green', label: 'Green · Low risk' }),
            h(ZoneTag, { tone: 'amber', label: 'Amber · Controlled' }),
            h(ZoneTag, { tone: 'red', label: 'Red · Stop' })
          )
        ),
        h('div', { className: 'ed-principle-card' },
          h('h2', { className: 'ed-h3' }, '3-Row Shell Architecture'),
          h('p', { style: { margin: 0, fontSize: '14px', color: 'var(--ink-secondary)' } },
            '60px fixed header · single-scroll stage · 68px stable footer with non-shifting Back/Continue.'
          )
        )
      )
    );
  }

  /* ---------- Prototype Shell ---------- */
  function ProtoApp() {
    var idxState = useState(0), curIdx = idxState[0], setCurIdx = idxState[1];
    var dsState = useState(false), showDS = dsState[0], setShowDS = dsState[1];
    var menuState = useState(false), menuOpen = menuState[0], setMenuOpen = menuState[1];
    var qcState = useState(false), qcOpen = qcState[0], setQcOpen = qcState[1];
    var doneState = useState({}), completed = doneState[0], setCompleted = doneState[1];
    var themeState = useState(function () {
      return document.documentElement.getAttribute('data-theme') || 'light';
    }), theme = themeState[0], setTheme = themeState[1];

    var popRef = useRef(null);
    var stageRef = useRef(null);
    var containerRef = useRef(null);
    var qcBtnRef = useRef(null);
    var qcCloseRef = useRef(null);
    var wasQcOpen = useRef(false);

    var cur = D.screens[curIdx] || D.screens[0];
    var isCover = !showDS && cur.id === 'P01';
    var isGated = !showDS && Boolean(cur.gate && !completed[cur.id]);

    useEffect(function () {
      document.documentElement.setAttribute('data-theme', theme);
      try { localStorage.setItem('aigov.proto.theme', theme); } catch (e) {}
    }, [theme]);

    useEffect(function () {
      if (stageRef.current) stageRef.current.scrollTop = 0;
      if (containerRef.current) containerRef.current.focus({ preventScroll: true });
    }, [curIdx, showDS]);

    useEffect(function () {
      if (!menuOpen && !qcOpen) return;
      function onKey(e) {
        if (e.key === 'Escape') {
          setMenuOpen(false);
          setQcOpen(false);
        }
      }
      function onClick(e) {
        if (menuOpen && popRef.current && !popRef.current.contains(e.target)) {
          setMenuOpen(false);
        }
      }
      window.addEventListener('keydown', onKey);
      document.addEventListener('mousedown', onClick);
      return function () {
        window.removeEventListener('keydown', onKey);
        document.removeEventListener('mousedown', onClick);
      };
    }, [menuOpen, qcOpen]);

    useEffect(function () {
      if (qcOpen) {
        wasQcOpen.current = true;
        if (qcCloseRef.current) qcCloseRef.current.focus({ preventScroll: true });
      } else if (wasQcOpen.current) {
        wasQcOpen.current = false;
        if (qcBtnRef.current) qcBtnRef.current.focus({ preventScroll: true });
      }
    }, [qcOpen]);

    function markDone(id) {
      setCompleted(function (prev) { return Object.assign({}, prev, { [id]: true }); });
    }

    var pct = Math.round(((curIdx + 1) / D.screens.length) * 100);

    return h('div', { className: 'ed-shell' + (isCover ? ' ed-shell--cover' : '') },
      h('header', { className: 'ed-header' },
        h('div', { className: 'ed-header-left' },
          h(AptaraLogo, null),
          h('span', { className: 'ed-header-sep', 'aria-hidden': 'true' }),
          h('span', { className: 'ed-course-name' }, 'AI Governance Training'),
          h('div', { className: 'ed-proto-nav', ref: popRef },
            h('button', {
              type: 'button',
              className: 'ed-lesson-btn',
              'aria-expanded': menuOpen,
              'aria-haspopup': 'true',
              onClick: function () { setMenuOpen(function (v) { return !v; }); }
            },
              h('span', { className: 'ed-lesson-btn-text' }, showDS ? 'Design System Preview' : (cur.id + ' · ' + cur.title)),
              h(Icon, { name: 'chevronDown', size: 15 })
            ),
            menuOpen && h('div', { className: 'ed-popover', role: 'dialog', 'aria-label': 'Prototype screens P01 to P06' },
              h('div', { className: 'ed-popover-head' },
                h('span', null, 'Phase A Prototype (6 Screens)'),
                h('span', null, 'Direct Jump')
              ),
              D.screens.map(function (s, idx) {
                var active = !showDS && idx === curIdx;
                return h('button', {
                  key: s.id,
                  type: 'button',
                  className: 'ed-popover-item' + (active ? ' is-active' : ''),
                  onClick: function () { setShowDS(false); setCurIdx(idx); setMenuOpen(false); }
                },
                  h('span', { className: 'ed-popover-code' }, s.id),
                  h('span', { style: { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, s.title)
                );
              }),
              h('button', {
                type: 'button',
                className: 'ed-popover-item' + (showDS ? ' is-active' : ''),
                style: { marginTop: '4px', borderTop: '1px solid var(--border-subtle)', paddingTop: '10px' },
                onClick: function () { setShowDS(true); setMenuOpen(false); }
              },
                h('span', { className: 'ed-popover-code' }, 'DS'),
                h('span', { style: { flex: 1 } }, 'Design System & Tokens Preview')
              )
            )
          )
        ),
        h('div', { className: 'ed-header-right' },
          h('span', { className: 'ed-proto-pill' }, 'Prototype · ' + (showDS ? 'DS' : cur.id)),
          h('div', { className: 'ed-progress-track', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Prototype progress' },
            h('div', { className: 'ed-progress-fill', style: { width: pct + '%' } })
          ),
          h('button', {
            ref: qcBtnRef,
            type: 'button',
            className: 'ed-hdr-btn',
            'aria-expanded': qcOpen,
            onClick: function () { setQcOpen(true); }
          }, h(Icon, { name: 'book', size: 15 }), h('span', { className: 'ed-hdr-btn-label' }, 'Quick Card')),
          h('button', {
            type: 'button',
            className: 'ed-hdr-btn',
            'aria-pressed': theme === 'dark',
            'aria-label': 'Toggle dark theme',
            onClick: function () { setTheme(function (t) { return t === 'light' ? 'dark' : 'light'; }); }
          },
            h(Icon, { name: theme === 'light' ? 'moon' : 'sun', size: 15 }),
            h('span', { className: 'ed-hdr-btn-label' }, theme === 'light' ? 'Night' : 'Paper')
          )
        )
      ),

      h('main', { id: 'proto-stage', className: 'ed-stage' + (isCover ? ' ed-stage--centered' : ''), ref: stageRef },
        h('div', { key: showDS ? 'ds' : cur.id, className: 'ed-container', ref: containerRef, tabIndex: -1 },
          showDS ? h(ScreenDesignSystem, null)
            : cur.id === 'P01' ? h(ScreenP01, { onStart: function () { setCurIdx(1); } })
            : cur.id === 'P02' ? h(ScreenP02, { onComplete: function () { markDone('P02'); } })
            : cur.id === 'P03' ? h(ScreenP03, null)
            : cur.id === 'P04' ? h(ScreenP04, { onComplete: function () { markDone('P04'); } })
            : cur.id === 'P05' ? h(ScreenP05, { onComplete: function () { markDone('P05'); } })
            : h(ScreenP06, { onComplete: function () { markDone('P06'); } })
        )
      ),

      !isCover && h('footer', { className: 'ed-footer' },
        h('div', { className: 'ed-footer-left' },
          h('button', {
            type: 'button',
            className: 'ed-nav-btn ed-nav-btn--secondary',
            disabled: showDS || curIdx === 0,
            onClick: function () { setCurIdx(Math.max(0, curIdx - 1)); }
          }, h(Icon, { name: 'chevronLeft', size: 16 }), 'Back')
        ),
        h('div', { className: 'ed-footer-center' },
          h('span', { className: 'ed-screen-count' },
            showDS ? 'Design System Preview' : (cur.id + ' · ' + cur.sourceNumber)
          ),
          !showDS && h('span', { className: 'ed-gate-region ' + (isGated ? 'is-locked' : 'is-ready') },
            h(Icon, { name: isGated ? 'lock' : 'check', size: 13 }),
            isGated ? cur.gateHint : 'Ready to continue'
          )
        ),
        h('div', { className: 'ed-footer-right' },
          h('button', {
            type: 'button',
            className: 'ed-nav-btn ed-nav-btn--primary',
            disabled: showDS || curIdx >= D.screens.length - 1 || isGated,
            onClick: function () { setCurIdx(Math.min(D.screens.length - 1, curIdx + 1)); }
          }, 'Continue', h(Icon, { name: 'chevronRight', size: 16 }))
        )
      ),

      qcOpen && h('div', {
        className: 'ed-modal-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'AI Governance Quick Card',
        onClick: function (e) { if (e.target === e.currentTarget) setQcOpen(false); }
      },
        h('div', { className: 'ed-modal' },
          h('div', { className: 'ed-modal-head' },
            h('div', null,
              h('span', { className: 'ed-kicker' }, 'Always-available reference'),
              h('h2', { className: 'ed-h2' }, 'AI Governance Quick Card')
            ),
            h('button', {
              ref: qcCloseRef,
              type: 'button',
              className: 'ed-hdr-btn',
              'aria-label': 'Close Quick Card',
              onClick: function () { setQcOpen(false); }
            }, h(Icon, { name: 'x', size: 16 }), 'Close')
          ),
          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' } },
            h('div', null,
              h('h3', { className: 'ed-h3', style: { marginBottom: '8px' } }, 'Before using AI, ask:'),
              h('ul', { className: 'ed-list' },
                D.quickCard.threeQuestions.map(function (q, i) { return h('li', { key: i }, h('strong', null, (i + 1) + '. '), q); })
              ),
              h('h3', { className: 'ed-h3', style: { margin: '16px 0 8px' } }, 'Six-Step Check (Appendix A)'),
              h('ul', { className: 'ed-list' },
                D.quickCard.sixSteps.map(function (s, i) { return h('li', { key: i }, s); })
              )
            ),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: '14px' } },
              h('div', { className: 'ed-zone-col ed-zone-col--red', style: { padding: '16px' } },
                h(ZoneTag, { tone: 'red', label: 'Never Excepted (Section 19)' }),
                h('ul', { className: 'ed-list' },
                  D.quickCard.neverExcepted.map(function (n, i) { return h('li', { key: i }, n); })
                )
              ),
              h('div', { className: 'ed-zone-col ed-zone-col--amber', style: { padding: '16px' } },
                h(ZoneTag, { tone: 'amber', label: D.quickCard.reporting.headline }),
                h('ul', { className: 'ed-list' },
                  D.quickCard.reporting.roles.map(function (r, i) { return h('li', { key: i }, r); })
                ),
                h('p', { style: { margin: '8px 0 0', fontSize: '13px', color: 'var(--ink-secondary)' } }, D.quickCard.reporting.evidence)
              )
            )
          )
        )
      )
    );
  }

  ReactDOM.createRoot(document.getElementById('proto-root')).render(h(ProtoApp));
})();
