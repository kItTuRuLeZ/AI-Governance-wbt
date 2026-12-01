/* ==========================================================================
   AI Governance Training — Aptara eLearning ("Using AI the Aptara Way")
   Based on AI Governance Policy v1.5 & AI Risk Tiering Tool v2
   ========================================================================== */

(function (global) {
  'use strict';

  var TOPICS = [
    { id: 't1', title: 'Welcome', minutes: 1 },
    { id: 't2', title: 'Why this matters, and who it covers', minutes: 2 },
    { id: 't3', title: 'The three zones', minutes: 5 },
    { id: 't4', title: 'Classify your use case', minutes: 4 },
    { id: 't5', title: 'Approved tools and what is switched off', minutes: 3 },
    { id: 't6', title: 'Client material and personal data', minutes: 3 },
    { id: 't7', title: 'Quality, accessibility, IP and disclosure', minutes: 4 },
    { id: 't8', title: 'When something goes wrong', minutes: 2 },
    { id: 't9', title: 'Wrap-up', minutes: 1 },
    { id: 't10', title: 'Assessment', minutes: 5 }
  ];

  function renderKC(G, h, ctx, cfg) {
    return h('div', {
      key: cfg.id,
      onSubmitCapture: function (e) {
        var radios = e.currentTarget.querySelectorAll('input[type="radio"]');
        var picked = -1;
        radios.forEach(function (r, idx) { if (r.checked) picked = idx; });
        if (picked >= 0) {
          var isCorrect = Boolean(cfg.options[picked] && cfg.options[picked].correct);
          if (cfg.isFinal) {
            ctx.recordAssessment(cfg.id, isCorrect, 8);
          } else {
            ctx.markComplete();
          }
        }
      }
    },
      h(G.ScreenHeader, {
        eyebrow: cfg.screenEyebrow,
        title: cfg.screenTitle,
        lead: cfg.screenLead
      }),
      h(G.KnowledgeCheck, {
        key: cfg.id,
        id: cfg.id,
        eyebrow: cfg.kcEyebrow,
        question: cfg.question,
        options: cfg.options
      })
    );
  }

  var QUICK_CARD = {
    title: 'Aptara eLearning — AI Governance Quick Reference Card',
    subtitle: 'Based on the AI Governance Policy & AI Risk Tiering Tool',
    threeQuestions: [
      'Is the tool approved?',
      'What data is involved?',
      'Who will see the output?'
    ],
    sixSteps: [
      'Is the tool on the register, and for client material is the client cleared? (No → RED)',
      'Does it use Red-zone data? (Yes → RED)',
      'Could output reach a client or learner without documented human review? (Yes → RED)',
      'Does it use a real person\'s voice, image or likeness without written consent? (No consent → RED; with consent → AMBER at least)',
      'Does it touch cleared-client confidential content or produce a final deliverable? (Yes → AMBER)',
      'Otherwise → GREEN (Highest zone wins. Not sure = RED.)'
    ],
    neverExcepted: [
      'Breaking the law or a binding client or contract requirement',
      'Client confidential content in a public, free, personal or unapproved tool',
      'Credentials, API keys or secrets in any AI tool',
      'A real person\'s voice or likeness without documented, written consent'
    ],
    reporting: {
      headline: 'Report immediately (always within 24 hours)',
      roles: [
        'Team Lead (first point for questions & Section 6.5 change requests)',
        'AI Governance Owner (Head of Operations, eLearning)',
        'Information Security (leads incident response & evidence preservation)'
      ],
      evidence: 'Do not delete chats or files yourself; IT Security preserves evidence first. Asking questions never leads to blame.'
    }
  };

  function downloadQuickCardTxt() {
    var content = [
      QUICK_CARD.title.toUpperCase(),
      QUICK_CARD.subtitle,
      '========================================================================',
      '',
      'THREE QUESTIONS BEFORE USING AI:',
      '1. ' + QUICK_CARD.threeQuestions[0],
      '2. ' + QUICK_CARD.threeQuestions[1],
      '3. ' + QUICK_CARD.threeQuestions[2],
      '',
      'SIX-STEP ZONE CHECK (APPENDIX A — STOP AT THE FIRST RED ANSWER):',
      QUICK_CARD.sixSteps.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n'),
      '',
      'FOUR THINGS THAT CAN NEVER BE EXCEPTED (SECTION 19):',
      QUICK_CARD.neverExcepted.map(function (s) { return '- ' + s; }).join('\n'),
      '',
      'INCIDENT REPORTING & CONTACTS:',
      '- ' + QUICK_CARD.reporting.headline + ' to:',
      QUICK_CARD.reporting.roles.map(function (r) { return '  * ' + r; }).join('\n'),
      '- ' + QUICK_CARD.reporting.evidence
    ].join('\n');

    var blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'Aptara-AI-Governance-Quick-Card.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function printQuickCard() {
    var win = window.open('', '_blank', 'width=920,height=720');
    if (!win) {
      window.print();
      return;
    }
    var html = [
      '<!doctype html><html><head><meta charset="utf-8">',
      '<title>' + QUICK_CARD.title + '</title>',
      '<style>',
      'body{font-family:"IBM Plex Sans","Segoe UI",sans-serif;color:#1c2129;margin:32px;line-height:1.5;}',
      'h1{font-family:"Source Serif 4",Georgia,serif;font-size:24px;margin:0 0 4px;color:#1f5c4a;}',
      '.sub{color:#5a5f68;font-size:13px;margin:0 0 20px;border-bottom:2px solid #1f5c4a;padding-bottom:10px;}',
      '.grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;}',
      '.box{border:1px solid #d9d4c9;border-radius:8px;padding:14px 16px;background:#faf9f6;}',
      '.box--danger{border-left:4px solid #a8231c;background:#fdf6f6;}',
      '.box--warn{border-left:4px solid #7d5a12;background:#fbf8ef;}',
      'h2{font-size:13px;text-transform:uppercase;letter-spacing:.06em;margin:0 0 8px;color:#1f5c4a;}',
      'ul,ol{margin:0;padding-left:18px;font-size:13px;} li+li{margin-top:5px;}',
      '@media print{body{margin:16px;}}',
      '</style></head><body>',
      '<h1>' + QUICK_CARD.title + '</h1>',
      '<p class="sub">' + QUICK_CARD.subtitle + '</p>',
      '<div class="grid">',
      '<div class="box"><h2>1. Three Questions Before Using AI</h2><ol>' +
      QUICK_CARD.threeQuestions.map(function (q) { return '<li>' + q + '</li>'; }).join('') +
      '</ol></div>',
      '<div class="box box--danger"><h2>2. Never Excepted (Section 19)</h2><ul>' +
      QUICK_CARD.neverExcepted.map(function (n) { return '<li>' + n + '</li>'; }).join('') +
      '</ul></div>',
      '<div class="box"><h2>3. Six-Step Zone Check (Appendix A)</h2><ol>' +
      QUICK_CARD.sixSteps.map(function (s) { return '<li>' + s + '</li>'; }).join('') +
      '</ol></div>',
      '<div class="box box--warn"><h2>4. ' + QUICK_CARD.reporting.headline + '</h2><ul>' +
      QUICK_CARD.reporting.roles.map(function (r) { return '<li>' + r + '</li>'; }).join('') +
      '</ul><p style="margin:10px 0 0;font-size:12px;"><strong>Preserve evidence:</strong> ' + QUICK_CARD.reporting.evidence + '</p></div>',
      '</div></body></html>'
    ].join('');
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(function () { win.print(); }, 250);
  }

  var SCREENS = [
    /* ===================== LESSON 1: Welcome (1 min) ===================== */
    {
      id: 's00-cover',
      topicId: 't1',
      type: 'cover',
      render: function (G, h, ctx) {
        function onMove(e) {
          var rect = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--mx', ((e.clientX - rect.left) / rect.width * 100).toFixed(1) + '%');
          e.currentTarget.style.setProperty('--my', ((e.clientY - rect.top) / rect.height * 100).toFixed(1) + '%');
        }
        return h('div', { className: 'ag-cover', onMouseMove: onMove },
          h('div', { className: 'ag-cover-blueprint', 'aria-hidden': 'true' },
            h('svg', { viewBox: '0 0 960 360', preserveAspectRatio: 'xMidYMid slice' },
              h('defs', null,
                h('pattern', { id: 'ag-bp-grid', width: 48, height: 48, patternUnits: 'userSpaceOnUse' },
                  h('path', { d: 'M 48 0 L 0 0 0 48', fill: 'none', stroke: 'var(--line)', strokeWidth: 1 })
                )
              ),
              h('rect', { width: '100%', height: '100%', fill: 'url(#ag-bp-grid)' }),
              h('rect', { x: 432, y: 48, width: 48, height: 48, className: 'ag-bp-cell ag-bp-cell--d1' }),
              h('rect', { x: 576, y: 144, width: 48, height: 48, className: 'ag-bp-cell ag-bp-cell--brass ag-bp-cell--d2' }),
              h('rect', { x: 720, y: 96, width: 48, height: 48, className: 'ag-bp-cell ag-bp-cell--d3' }),
              h('rect', { x: 480, y: 240, width: 48, height: 48, className: 'ag-bp-cell ag-bp-cell--d4' }),
              h('circle', { cx: 432, cy: 96, r: 3, className: 'ag-bp-node' }),
              h('circle', { cx: 624, cy: 144, r: 3, className: 'ag-bp-node ag-bp-node--brass' }),
              h('circle', { cx: 768, cy: 144, r: 3, className: 'ag-bp-node' }),
              h('circle', { cx: 528, cy: 240, r: 3, className: 'ag-bp-node ag-bp-node--brass' })
            )
          ),
          h('div', { className: 'ag-cover-spotlight', 'aria-hidden': 'true' }),
          h('div', { className: 'ag-cover-body' },
            h(ctx.L2.AptaraLogo, { large: true }),
            h('span', { className: 'ag-eyebrow' }, 'Aptara eLearning · "Using AI the Aptara Way"'),
            h('h1', { className: 'ag-cover-title' }, 'AI Governance Training'),
            h('p', { className: 'ag-cover-tag' },
              'How to apply the AI Governance Policy and the AI Risk Tiering Tool in your everyday work.'
            ),
            h('div', { className: 'ag-cover-meta' },
              h('span', { className: 'ag-meta-chip' }, h(G.Icon, { name: 'clock', size: 16 }), '25 min + 5 min quiz'),
              h('span', { className: 'ag-meta-chip' }, h(G.Icon, { name: 'book', size: 16 }), '10 lessons'),
              h('span', { className: 'ag-meta-chip' }, h(G.Icon, { name: 'award', size: 16 }), 'Pass mark: 7 of 8')
            ),
            h('div', { style: { paddingTop: '4px' } },
              h(G.Button, { variant: 'primary', iconAfter: 'chevronRight', onClick: ctx.goNext }, 'Start course')
            )
          ),
          h('aside', { className: 'ag-cover-index', 'aria-label': 'Course overview' },
            h('span', { className: 'ag-eyebrow' }, 'Course essentials'),
            h('div', { className: 'ag-cover-index-row' },
              h('span', null, 'Audience'),
              h('span', { className: 'ag-cover-index-code' }, 'Staff, contractors & freelancers')
            ),
            h('div', { className: 'ag-cover-index-row' },
              h('span', null, 'Risk zones'),
              h('span', { className: 'ag-cover-index-code' }, 'Green · Amber · Red')
            ),
            h('div', { className: 'ag-cover-index-row' },
              h('span', null, 'Approved platform'),
              h('span', { className: 'ag-cover-index-code' }, 'Claude Enterprise')
            ),
            h('div', { className: 'ag-cover-index-row' },
              h('span', null, 'Incident reporting'),
              h('span', { className: 'ag-cover-index-code' }, 'Within 24 hours')
            )
          )
        );
      }
    },
    {
      id: 's01-welcome',
      topicId: 't1',
      type: 'content',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 1 · Welcome (1 min)',
            title: 'Using AI the Aptara Way',
            lead: 'Watch the short introduction, then review the four learning objectives for this course.'
          }),
          h('div', { className: 'ag-welcome-grid' },
            h(ctx.L2.VideoPlaceholder, {
              slotId: 'wistia-video-1',
              embedUrl: 'https://fast.wistia.net/embed/iframe/27btnu391w',
              externalUrl: 'https://aptaracorp.wistia.com/s/9ld93l230k1dkfg',
              title: 'Introduction: Why AI Governance Matters',
              meta: '47 seconds · Policy Section 1',
              segments: [
                {
                  visual: 'Learner at a desk with an AI chat open. Icons float up: client logo, padlock, learner profile, checkmark.',
                  narration: 'Welcome. AI can help us design better training, faster. But it also touches things we must protect: our clients\' confidential material, learners\' personal data, and the accuracy of what we deliver.'
                },
                {
                  visual: 'Policy cover appears, then the Aptara logo.',
                  narration: 'That is why Aptara eLearning has an AI Governance Policy. This short course shows you how to apply it in your everyday work.'
                },
                {
                  visual: 'Green, Amber and Red circles appear, then a tool icon, a Project folder, a warning flag.',
                  narration: 'In about twenty-five minutes, you will learn how to sort any AI use into Green, Amber or Red; which tools you can use, and which are switched off; how to handle client material safely; and what to do when something goes wrong.'
                },
                {
                  visual: 'Quiz icon, then "Let\'s start".',
                  narration: 'There is a short assessment at the end. Let\'s get started.'
                }
              ]
            }),
            h('section', { className: 'ag-objectives-card', 'aria-label': 'Learning objectives' },
              h('span', { className: 'ag-eyebrow' }, 'Learning objectives'),
              h('h2', { className: 'ag-h3', style: { margin: 0 } }, 'By the end of this course, you will be able to:'),
              h('ul', { className: 'ag-objectives-list' },
                [
                  'Sort any AI use case and data type into Green, Amber or Red',
                  'Choose approved AI tools and recognise features that are switched off',
                  'Protect client confidential material and learner personal data',
                  'Review, disclose and report AI issues or incidents correctly'
                ].map(function (obj, idx) {
                  return h('li', { key: idx, className: 'ag-objectives-item' },
                    h('span', { className: 'ag-objectives-num' }, String(idx + 1)),
                    h('span', null, obj)
                  );
                })
              )
            )
          )
        );
      }
    },

    /* ===================== LESSON 2: Why this matters, and who it covers (2 min) ===================== */
    {
      id: 's02-why-who',
      topicId: 't2',
      type: 'content',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 2 · Policy Sections 1 & 2.4 (2 min)',
            title: 'Why this matters, and who it covers',
            lead: 'The policy helps teams use AI to work faster and better while protecting client IP, learner data, content accuracy and Aptara\'s reputation.'
          }),
          h('div', { className: 'ag-split' },
            h('section', { className: 'ag-ref-panel', 'aria-label': 'Policy scope and overlap' },
              h('div', { className: 'ag-ref-section' },
                h('h2', { className: 'ag-ref-heading' }, h(G.Icon, { name: 'user', size: 16 }), 'Who it covers'),
                h('p', { className: 'ag-ref-text' },
                  'All employees, contractors and freelancers who use AI in company work. Vendors confirm they have read the policy (Section 16). Refresher at each major revision and at least annually.'
                )
              ),
              h('div', { className: 'ag-ref-section' },
                h('h2', { className: 'ag-ref-heading' }, h(G.Icon, { name: 'book', size: 16 }), 'What it covers'),
                h('p', { className: 'ag-ref-text' },
                  'All AI use in company work—company-bought or personally adopted, in the cloud, in an app or inside another tool (generative content, translation, learning platforms, research, summaries, PM, coding, QA).'
                )
              ),
              h('div', { className: 'ag-ref-section' },
                h('h2', { className: 'ag-ref-heading' }, h(G.Icon, { name: 'shield', size: 16 }), 'Security policy overlap'),
                h('p', { className: 'ag-ref-text' },
                  'Sits alongside APT-ISMS-IT-47 and APT-ISMS-IT-32. Where rules overlap, the stricter rule always applies.'
                )
              )
            ),
            h('div', null,
              h('span', { className: 'ag-eyebrow' }, 'Interactive check · Flip each card'),
              h('h2', { className: 'ag-h2', style: { margin: '4px 0 10px' } }, 'Is it covered by the policy?'),
              h(ctx.L2.FlipCards, {
                className: 'ag-flip-grid--2x2',
                cards: [
                  {
                    frontLabel: 'Example 1',
                    frontTitle: 'AI grammar suggestions',
                    frontBody: 'Using an AI writing assistant to polish phrasing in an internal email.',
                    backLabel: 'Yes — Covered',
                    backTitle: 'Yes, it is covered',
                    backBody: 'AI-powered writing and grammar tools fall under the policy. Make sure the tool is approved and no confidential client or Red-zone data is entered.'
                  },
                  {
                    frontLabel: 'Example 2',
                    frontTitle: 'Rule-based spellcheck',
                    frontBody: 'Standard dictionary spellcheck built into a word processor.',
                    backLabel: 'No — Not covered',
                    backTitle: 'No, not AI',
                    backBody: 'Traditional rule-based or dictionary spellcheck does not use AI and is outside the scope of the AI Governance Policy.'
                  },
                  {
                    frontLabel: 'Example 3',
                    frontTitle: 'An AI avatar built into an authoring tool',
                    frontBody: 'Generating narration or an on-screen presenter inside an eLearning tool.',
                    backLabel: 'Yes — Covered',
                    backTitle: 'Yes, it is covered',
                    backBody: 'AI features embedded inside another tool are covered. Client- or learner-facing deliverables and AI voice/avatar use require Amber review and disclosure.'
                  },
                  {
                    frontLabel: 'Example 4',
                    frontTitle: 'A personal AI app on your own phone used for a client script',
                    frontBody: 'Quickly drafting dialogue on a personal device to save time.',
                    backLabel: 'Yes — Covered & Not Permitted',
                    backTitle: 'Yes, covered—and Red',
                    backBody: 'Personally adopted apps used for company work are covered. Entering client confidential content into a personal or free tool is Red and can never be excepted.'
                  }
                ]
              })
            )
          )
        );
      }
    },

    /* ===================== LESSON 3: The three zones (5 min) ===================== */
    {
      id: 's03-zones-overview',
      topicId: 't3',
      type: 'content',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 3 · Policy Sections 4 & 7.1 (5 min)',
            title: 'The three zones: Green, Amber and Red',
            lead: 'One scale applies to both data and use cases. Explore the zones, the data map and the three rules using the tabs below.'
          }),
          h(ctx.L2.Tabs, {
            label: 'Three zones overview',
            items: [
              {
                label: 'Three Zones (G1)',
                body: h('div', { className: 'ag-zone-grid', 'aria-label': 'G1: The three zones' },
                  h('article', { className: 'ag-zone-card ag-zone-card--green' },
                    h('span', { className: 'ag-zone-pill ag-zone-pill--green' }, 'Green · Low risk'),
                    h('p', { style: { margin: 0, fontWeight: 600 } }, 'Internal or non-confidential work with no client or learner data, with human review.'),
                    h('ul', { className: 'ag-zone-list' },
                      h('li', null, h('strong', null, 'Examples: '), 'Brainstorming, internal research, internal emails, grammar corrections, first-draft scripts from non-confidential input.'),
                      h('li', null, h('strong', null, 'Approval: '), 'Confirm with Business Owner, check tool is approved, tell team lead, register in AI Inventory.')
                    )
                  ),
                  h('article', { className: 'ag-zone-card ag-zone-card--amber' },
                    h('span', { className: 'ag-zone-pill ag-zone-pill--amber' }, 'Amber · Controlled'),
                    h('p', { style: { margin: 0, fontWeight: 600 } }, 'Confidential material from a cleared client, client/learner-facing final deliverables, material client impact, or significant automation.'),
                    h('ul', { className: 'ag-zone-list' },
                      h('li', null, h('strong', null, 'Examples: '), 'AI voice/avatar narration for final courses, quiz generation, processing cleared-client SME material.'),
                      h('li', null, h('strong', null, 'Approval: '), 'AI Review Group approval, documented human sign-off, designated authority approval, Use Case Log entry.')
                    )
                  ),
                  h('article', { className: 'ag-zone-card ag-zone-card--red' },
                    h('span', { className: 'ag-zone-pill ag-zone-pill--red' }, 'Red · Not permitted'),
                    h('p', { style: { margin: 0, fontWeight: 600 } }, 'Prohibited uses and restricted data. Stop immediately and ask the AI Review Group for an alternative.'),
                    h('ul', { className: 'ag-zone-list' },
                      h('li', null, h('strong', null, 'Examples: '), 'Client confidential data in public AI tools, material from a client not cleared, AI-only pass/fail decisions, personal or free AI accounts.')
                    )
                  )
                )
              },
              {
                label: 'Data Map (G3)',
                body: h('div', { className: 'ag-zone-grid', 'aria-label': 'G3: Data map' },
                  h('div', { className: 'ag-zone-card ag-zone-card--green' },
                    h('span', { className: 'ag-zone-pill ag-zone-pill--green' }, 'Green Data'),
                    h('ul', { className: 'ag-zone-list' },
                      h('li', null, 'Aptara templates and methods'),
                      h('li', null, 'Public or generic content'),
                      h('li', null, 'Anonymised drafts')
                    )
                  ),
                  h('div', { className: 'ag-zone-card ag-zone-card--amber' },
                    h('span', { className: 'ag-zone-pill ag-zone-pill--amber' }, 'Amber Data'),
                    h('ul', { className: 'ag-zone-list' },
                      h('li', null, 'Material from a client cleared on the Client AI-Permission Register'),
                      h('li', null, 'Authorised draft client deliverables')
                    )
                  ),
                  h('div', { className: 'ag-zone-card ag-zone-card--red' },
                    h('span', { className: 'ag-zone-pill ag-zone-pill--red' }, 'Red Data'),
                    h('ul', { className: 'ag-zone-list' },
                      h('li', null, 'Personal data (learner records, lead lists, HR data) & health data'),
                      h('li', null, 'Credentials, API keys, secrets & tokens'),
                      h('li', null, 'Financial data, client contracts & source code as input'),
                      h('li', null, 'Internal strategy & policy documents'),
                      h('li', null, 'Material from any client not cleared & unauthorised draft deliverables')
                    )
                  )
                )
              },
              {
                label: '3 Core Rules',
                body: h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
                  h(G.Callout, { tone: 'info', title: 'Rule 1 · Highest zone wins' },
                    'The highest zone of any data a use case touches or any output it produces determines its zone. A Green example is Green only if all its content is Green.'
                  ),
                  h(G.Callout, { tone: 'danger', title: 'Rule 2 · Not sure = Red' },
                    'If a use case cannot be clearly classified, treat it as Red and ask your team lead or the AI Review Group.'
                  ),
                  h(G.Callout, { tone: 'warn', title: 'Rule 3 · Amber input stays Amber' },
                    'AI output made from Amber material is itself Amber. For example, a meeting summary that includes a cleared client\'s confidential slide is Amber.'
                  )
                )
              }
            ]
          })
        );
      }
    },
    {
      id: 's04-zones-sort',
      topicId: 't3',
      type: 'interactive',
      gate: true,
      gateHint: 'Place all eight items, then check your answers',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 3 · Practice activity',
            title: 'Sort items into Green, Amber or Red',
            lead: 'Drag each item into the matching zone, or select an item and then select a zone. Get all 8 right to continue.'
          }),
          h(ctx.L2.DragDrop, {
            eyebrow: 'Zone sorting activity',
            prompt: 'Place all 8 items into the correct risk zone:',
            zones: [
              { id: 'green', tone: 'green', title: 'Green (Low risk)' },
              { id: 'amber', tone: 'amber', title: 'Amber (Cleared client / deliverable)' },
              { id: 'red', tone: 'red', title: 'Red (Not permitted)' }
            ],
            items: [
              { id: 'i1', label: 'Brainstorming ideas', zone: 'green' },
              { id: 'i2', label: 'Aptara\'s own storyboard template', zone: 'green' },
              { id: 'i3', label: 'A client\'s SME deck from a cleared client', zone: 'amber' },
              { id: 'i4', label: 'Learner completion records', zone: 'red' },
              { id: 'i5', label: 'An API key', zone: 'red' },
              { id: 'i6', label: 'Internal strategy paper', zone: 'red' },
              { id: 'i7', label: 'First-draft script from public information', zone: 'green' },
              { id: 'i8', label: 'Material from a client not on the register', zone: 'red' }
            ],
            feedbackCorrect: 'Correct. Templates, public info and generic brainstorming are Green; cleared-client SME decks are Amber; personal records, API keys, internal strategy papers and non-cleared client material are Red.',
            feedbackIncorrect: 'Some items are in the wrong zone. Remember: personal data, credentials, internal strategy docs and non-cleared client material are all Red.',
            onComplete: function (allRight) {
              if (allRight) ctx.markComplete();
            }
          })
        );
      }
    },
    {
      id: 's05-zones-kc',
      topicId: 't3',
      type: 'check',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'kc-l3',
          screenEyebrow: 'Lesson 3 · Knowledge check',
          screenTitle: 'Applying the highest-zone rule',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Knowledge check',
          question: 'A meeting summary includes a client\'s confidential slide. Which zone applies?',
          options: [
            { text: 'Green, because a meeting summary is an internal document', why: 'A Green example is Green only if all its content is Green. Including Amber content raises the zone.' },
            { text: 'Amber at least (the higher zone applies), and only if the client is cleared', correct: true, why: 'Correct. The highest zone wins, and AI output made from Amber material is itself Amber—provided the client is cleared on the register.' },
            { text: 'It depends on how many sentences come from the slide', why: 'Volume does not lower the zone; any confidential client material triggers Amber (or Red if not cleared).' }
          ]
        });
      }
    },

    /* ===================== LESSON 4: Classify your use case (4 min) ===================== */
    {
      id: 's06-six-step',
      topicId: 't4',
      type: 'content',
      render: function (G, h, ctx) {
        var steps = [
          {
            n: '1',
            short: 'Tool & client clearance',
            q: 'Is the tool on the register, and for client material is the client cleared?',
            detail: 'Check that the platform/feature is on the Approved AI Tools register. If client material is involved, confirm the client is listed on the Client AI-Permission Register.',
            exit: 'If No → RED (Stop)',
            tone: 'red'
          },
          {
            n: '2',
            short: 'Red-zone data check',
            q: 'Does it use Red-zone data?',
            detail: 'Personal data (learner records, HR, lead lists), health data, credentials/API keys, financial data, client contracts, source code as input, or internal strategy/policy docs are all Red.',
            exit: 'If Yes → RED (Stop)',
            tone: 'red'
          },
          {
            n: '3',
            short: 'Documented human review',
            q: 'Could output reach a client or learner without documented human review?',
            detail: 'AI output is always a first draft. Any path where unreviewed AI content could reach a client or learner is prohibited.',
            exit: 'If Yes → RED (Stop)',
            tone: 'red'
          },
          {
            n: '4',
            short: 'Voice, image or likeness',
            q: 'Does it use a real person\'s voice, image or likeness without written consent?',
            detail: 'Cloning or using a real person\'s voice or likeness without documented, written consent is Red and can never be excepted. With written consent, it is Amber at least.',
            exit: 'No consent → RED · With consent → AMBER at least',
            tone: 'amber'
          },
          {
            n: '5',
            short: 'Cleared client / deliverable',
            q: 'Does it touch cleared-client confidential content or produce a final deliverable?',
            detail: 'Work using cleared-client confidential content or producing client/learner-facing final deliverables requires Amber governance, SME review and documented sign-off.',
            exit: 'If Yes → AMBER',
            tone: 'amber'
          },
          {
            n: '6',
            short: 'Default classification',
            q: 'Otherwise, none of the above triggers apply.',
            detail: 'Internal or non-confidential work on an approved tool with human review and no client/learner data is Green.',
            exit: 'Result → GREEN',
            tone: 'green'
          }
        ];
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 4 · Policy Section 4 & Appendix A (4 min)',
            title: 'Classify your use case',
            lead: 'Use the 5-question Practice Simulator to test scenarios, review the 6-step Appendix A Explorer, and note how both relate to the separate official 16-question AI Risk Tiering Tool.'
          }),
          h(ctx.L2.Tabs, {
            label: 'Practice Simulator & Six-Step Explorer',
            items: [
              {
                label: '1. Practice Simulator',
                body: h(ctx.L2.RiskSimulator, null)
              },
              {
                label: '2. Six-Step Explorer (Appendix A)',
                body: h(ctx.L2.DecisionFlow, {
                  label: 'G2: Interactive six-step zone check',
                  steps: steps
                })
              }
            ]
          }),
          h('div', { className: 'ag-official-bar' },
            h('div', null,
              h('strong', null, 'Official 16-Question AI Risk Tiering Tool (Separate Workbook): '),
              h('span', { style: { color: 'var(--ink-muted)' } },
                'For real project work, complete the separate 16-question workbook ("Not sure" = Red) and follow the required action before starting.'
              )
            )
          )
        );
      }
    },
    {
      id: 's07-next-exceptions',
      topicId: 't4',
      type: 'content',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 4 · Policy Sections 6.7, 14 & 19',
            title: 'What happens next, and what can never be excepted',
            lead: 'Each zone triggers a clear governance path. Exceptions to Red require prior approval under Section 19—and four rules can never be excepted.'
          }),
          h('div', { className: 'ag-grid-3' },
            h('div', { className: 'ag-zone-card ag-zone-card--green', style: { padding: '14px 16px', gap: '8px' } },
              h('span', { className: 'ag-zone-pill ag-zone-pill--green' }, 'If Green'),
              h('p', { style: { margin: 0, fontSize: '14px', lineHeight: '20px' } },
                'Confirm with the Business Owner, check the tool is approved, tell your team lead, and register in the AI Inventory. Internal business info or deliverable influence also needs a documented assessment and IT / InfoSec review.'
              )
            ),
            h('div', { className: 'ag-zone-card ag-zone-card--amber', style: { padding: '14px 16px', gap: '8px' } },
              h('span', { className: 'ag-zone-pill ag-zone-pill--amber' }, 'If Amber'),
              h('p', { style: { margin: 0, fontSize: '14px', lineHeight: '20px' } },
                'Obtain AI Review Group approval, documented human sign-off, designated authority approval, and a Use Case Log entry. Draft client deliverables are Amber only if authorised and recorded in the Client AI-Permission Register.'
              )
            ),
            h('div', { className: 'ag-zone-card ag-zone-card--red', style: { padding: '14px 16px', gap: '8px' } },
              h('span', { className: 'ag-zone-pill ag-zone-pill--red' }, 'If Red'),
              h('p', { style: { margin: 0, fontSize: '14px', lineHeight: '20px' } },
                'Stop immediately and ask the AI Review Group for an alternative. Any exception under Section 19 must be approved before the activity starts.'
              )
            )
          ),
          h('div', { className: 'ag-grid-2', style: { alignItems: 'start' } },
            h('section', { className: 'ag-ref-panel', style: { borderLeft: '4px solid var(--incorrect)' } },
              h('span', { className: 'ag-eyebrow', style: { color: 'var(--incorrect)' } }, 'Section 19 · Zero-exception rules'),
              h('h2', { className: 'ag-h3', style: { margin: 0 } }, 'Four things that can NEVER be excepted'),
              h('ul', { className: 'ag-zone-list' },
                h('li', null, 'Breaking the law or a binding client or contract requirement.'),
                h('li', null, 'Client confidential content in a public, free, personal or unapproved tool.'),
                h('li', null, 'Credentials, API keys or secrets in any AI tool.'),
                h('li', null, 'A real person\'s voice or likeness without documented, written consent.')
              )
            ),
            h('div', null,
              h('span', { className: 'ag-eyebrow' }, 'Case comparison · Select each tab'),
              h('h2', { className: 'ag-h3', style: { margin: '4px 0 8px' } }, 'Classify these three cases'),
              h(ctx.L2.Tabs, {
                label: 'Three classification cases',
                items: [
                  {
                    label: 'Case A: Brainstorm titles',
                    body: h('div', null,
                      h('span', { className: 'ag-zone-pill ag-zone-pill--green', style: { marginBottom: '8px' } }, 'Green'),
                      h('p', { style: { margin: '6px 0 0', fontSize: '15px', lineHeight: '22px' } },
                        h('strong', null, '"Brainstorm course titles in Claude Enterprise": '),
                        'The tool is approved, no client confidential or Red-zone data is entered, and a human reviews the ideas. Confirm with your Business Owner, tell your team lead and log in the AI Inventory.'
                      )
                    )
                  },
                  {
                    label: 'Case B: Cleared SME quiz',
                    body: h('div', null,
                      h('span', { className: 'ag-zone-pill ag-zone-pill--amber', style: { marginBottom: '8px' } }, 'Amber'),
                      h('p', { style: { margin: '6px 0 0', fontSize: '15px', lineHeight: '22px' } },
                        h('strong', null, '"Generate quiz questions from a cleared client\'s SME deck": '),
                        'Touches cleared-client confidential material and contributes to a deliverable. Requires a dedicated client Project, AI Review Group approval, SME validation, documented sign-off, designated authority approval and a Use Case Log entry.'
                      )
                    )
                  },
                  {
                    label: 'Case C: Free chatbot',
                    body: h('div', null,
                      h('span', { className: 'ag-zone-pill ag-zone-pill--red', style: { marginBottom: '8px' } }, 'Red · No exception'),
                      h('p', { style: { margin: '6px 0 0', fontSize: '15px', lineHeight: '22px' } },
                        h('strong', null, '"Paste the same SME deck into a free chatbot": '),
                        'Client confidential content in a public, free, personal or unapproved tool is Red and can never be excepted. If this has already happened, report it as an incident within 24 hours.'
                      )
                    )
                  }
                ]
              })
            )
          )
        );
      }
    },

    /* ===================== LESSON 5: Approved tools and what is switched off (3 min) ===================== */
    {
      id: 's08-tools',
      topicId: 't5',
      type: 'content',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 5 · Policy Sections 6.3, 6.4 & 6.5 (3 min)',
            title: 'Approved tools and what is switched off',
            lead: 'Platform approval is not use-case approval. Every materially distinct use case must still be assessed.'
          }),
          h('div', { className: 'ag-split' },
            h('section', { className: 'ag-ref-panel', 'aria-label': 'G4: Tool landscape' },
              h('div', { className: 'ag-ref-section' },
                h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' } },
                  h('h2', { className: 'ag-ref-heading', style: { margin: 0 } }, 'Claude Enterprise (Approved)'),
                  h('span', { className: 'ag-zone-pill ag-zone-pill--green' }, 'Enabled')
                ),
                h('p', { className: 'ag-ref-text', style: { marginBottom: '6px' } }, 'Approved for Learning Design Services & Marketing (other teams must request access first):'),
                h('ul', { className: 'ag-zone-list' },
                  h('li', null, 'Chat & Projects (dedicated per client)'),
                  h('li', null, 'File uploads with downloadable outputs'),
                  h('li', null, 'Web search (short, focused questions only)')
                )
              ),
              h('div', { className: 'ag-ref-section' },
                h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' } },
                  h('h2', { className: 'ag-ref-heading', style: { margin: 0 } }, 'Switched Off / Not Approved'),
                  h('span', { className: 'ag-zone-pill ag-zone-pill--red' }, 'Blocked')
                ),
                h('ul', { className: 'ag-zone-list' },
                  h('li', null, 'Claude Code, scheduled tasks, Claude in Chrome, research mode'),
                  h('li', null, 'Excel & PowerPoint add-ins (pending review)'),
                  h('li', null, 'Connectors (M365, Google Analytics, Search Console) & AI agents'),
                  h('li', null, 'Personal/free accounts & public tools (ChatGPT, Gemini, Perplexity)')
                )
              ),
              h('div', { className: 'ag-ref-section' },
                h('h2', { className: 'ag-ref-heading' }, h(G.Icon, { name: 'flag', size: 15 }), 'Section 6.5 Change Request'),
                h('p', { className: 'ag-ref-text' },
                  'Ask your team lead to submit a change request for any new tool, feature or connector. Do not use it until approved.'
                )
              )
            ),
            h('div', null,
              h('span', { className: 'ag-eyebrow' }, 'Quick reference · 4 common scenarios'),
              h('h2', { className: 'ag-h2', style: { margin: '4px 0 10px' } }, 'Can I use it?'),
              h('div', { className: 'ag-tool-checks' },
                [
                  {
                    name: 'Claude Enterprise chat',
                    badge: 'Yes (approved teams)',
                    tone: 'green',
                    text: 'Chat, Projects, file uploads and short focused web search are enabled for Learning Design Services & Marketing. Other teams must request access first.'
                  },
                  {
                    name: 'Claude in Chrome',
                    badge: 'No · Switched off',
                    tone: 'red',
                    text: 'Browser extensions and Claude in Chrome are disabled and not approved for company work.'
                  },
                  {
                    name: 'Personal Claude account',
                    badge: 'No · Prohibited',
                    tone: 'red',
                    text: 'Personal and free AI accounts are not permitted unless a prior written exception is granted by management and Information Security.'
                  },
                  {
                    name: 'A new connector',
                    badge: 'After change request',
                    tone: 'amber',
                    text: 'Connectors such as M365 or Google Analytics are switched off. Ask your team lead to submit a Section 6.5 change request and wait for approval.'
                  }
                ].map(function (item, idx) {
                  return h('article', { key: idx, className: 'ag-tool-check-card' },
                    h('div', { className: 'ag-tool-check-head' },
                      h('span', null, item.name),
                      h('span', { className: 'ag-zone-pill ag-zone-pill--' + item.tone }, item.badge)
                    ),
                    h('p', { className: 'ag-ref-text' }, item.text)
                  );
                })
              )
            )
          )
        );
      }
    },
    {
      id: 's09-tools-kc',
      topicId: 't5',
      type: 'check',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'kc-l5',
          screenEyebrow: 'Lesson 5 · Knowledge check',
          screenTitle: 'Unlisted features and tools',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Knowledge check',
          question: 'A feature is not in the enabled list. What do you do?',
          options: [
            { text: 'Test it on a small internal task first to see if it helps', why: 'Anything not listed as enabled is not approved. Do not use it until approved.' },
            { text: 'Do not use it; ask your team lead to submit a change request', correct: true, why: 'Correct. Under Section 6.5, your team lead submits a change request and you wait until it is approved.' },
            { text: 'Use it on a personal account instead', why: 'Personal and free accounts are not permitted for company work.' }
          ]
        });
      }
    },

    /* ===================== LESSON 6: Client material and personal data (3 min) ===================== */
    {
      id: 's10-client-data',
      topicId: 't6',
      type: 'content',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 6 · Policy Sections 5 & 7 (3 min)',
            title: 'Client material and personal data',
            lead: 'Follow the five-step client-material workflow every time. One client, one Project.'
          }),
          h(ctx.L2.TimelineStepper, {
            label: 'G5: Client material workflow',
            steps: [
              {
                label: '1. Contract',
                title: 'Step 1: Check the contract for AI clauses',
                body: 'Verify whether the client contract permits, restricts or prohibits AI use before touching any client material.'
              },
              {
                label: '2. Register',
                title: 'Step 2: Confirm the client on the Client AI-Permission Register',
                body: 'A client not on the register is not cleared, and its material is Red. Check any conditions on the register entry (such as no upload of source files or limits on tools).'
              },
              {
                label: '3. Dedicated Project',
                title: 'Step 3: Work only in that client\'s dedicated Project',
                body: 'Use that client\'s own Project on the approved platform. Never mix clients in one Project or chat—a campaign with several clients needs one Project per client. Share Projects only inside Aptara.'
              },
              {
                label: '4. Review',
                title: 'Step 4: Review the output',
                body: 'Perform required human and SME review and record documented Amber sign-off before anything moves forward.'
              },
              {
                label: '5. Deliver',
                title: 'Step 5: Deliver with required disclosure',
                body: 'Deliver only after sign-off and disclosure requirements are met.'
              }
            ]
          }),
          h('div', { className: 'ag-grid-2' },
            h(G.Callout, { tone: 'warn', title: 'Model training & vendor feedback' },
              'Do not use client content to train or improve general AI models without written client authorisation, a contract that allows it, and Legal review. Never send conversations containing client material as vendor feedback or bug reports.'
            ),
            h(G.Callout, { tone: 'danger', title: 'Personal data & credentials' },
              'Remove learner-identifying data before using content for analysis or QA, and use anonymised or masked data where practical. Never put credentials, API keys, secrets or tokens into an AI tool.'
            )
          )
        );
      }
    },
    {
      id: 's11-client-kc',
      topicId: 't6',
      type: 'check',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'kc-l6',
          screenEyebrow: 'Lesson 6 · Knowledge check',
          screenTitle: 'Client AI-Permission Register',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Knowledge check',
          question: 'The client is not on the register but needs a quick draft. Can you use Claude Enterprise?',
          options: [
            { text: 'Yes, as long as you create a dedicated Project', why: 'A dedicated Project is required for cleared clients, but it does not clear an unlisted client.' },
            { text: 'No. Its material is Red until the client is cleared.', correct: true, why: 'Correct. A client not on the Client AI-Permission Register is not cleared, so its material is Red.' },
            { text: 'Yes, if you delete the chat immediately after', why: 'Deleting the chat does not make non-cleared client material permissible.' }
          ]
        });
      }
    },

    /* ===================== LESSON 7: Quality, accessibility, IP and disclosure (4 min) ===================== */
    {
      id: 's12-quality-ip',
      topicId: 't7',
      type: 'content',
      render: function (G, h) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 7 · Policy Sections 8 to 13 (4 min)',
            title: 'Quality, accessibility, IP and disclosure',
            lead: 'Explore any of the five governance areas below at your own pace—select a topic to expand its guidance.'
          }),
          h(G.RevealAccordion, {
            items: [
              {
                title: '1. Review & Amber sign-off chain (G6)',
                body: 'AI output is a first draft. A named human reviews it before it moves to the next stage. Subject-matter experts (not only instructional designers) validate technical, medical, safety, legal or compliance content. Amber content needs a documented sign-off: reviewer name, date, and confirmation that facts were checked against a source of truth, followed by AI Review Group and designated authority approval. Never use AI for final assessment items in certification or compliance-critical courses without SME and instructional design sign-off. AI is not the sole decider for consequential decisions. Keep version history of what AI made and what a human edited.'
              },
              {
                title: '2. Accessibility (WCAG)',
                body: 'Check AI-generated images, video and interactions against WCAG requirements—including alt text, captions, colour contrast and keyboard navigation. Always human-review captions and transcripts, and check outputs for stereotyping or bias.'
              },
              {
                title: '3. IP and copyright',
                body: 'Confirm the tool\'s IP terms before generating client deliverables. Check output for copyright infringement, leaked confidential information and made-up references. Avoid prompts that mimic a living artist, a copyrighted character or branded IP. Record which tools produced which deliverables.'
              },
              {
                title: '4. Voice, avatar and likeness',
                body: 'Never clone a real person\'s voice or likeness without documented, written consent (without it, it is Red and can never be excepted). A fictional AI narrator needs no consent, but you must tell the client it is AI-generated.'
              },
              {
                title: '5. Disclosure to clients',
                body: 'Tell clients the general role of AI at proposal or kick-off, not after delivery. Follow any client-specific disclosure format. When in doubt, disclose. Where Sections 9, 10 and 13 differ, follow the one asking for more disclosure.'
              }
            ]
          })
        );
      }
    },
    {
      id: 's13-quality-kc',
      topicId: 't7',
      type: 'check',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'kc-l7',
          screenEyebrow: 'Lesson 7 · Knowledge check',
          screenTitle: 'Validating AI-drafted compliance content',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Knowledge check',
          question: 'AI drafts a compliance quiz. Who must validate it?',
          options: [
            { text: 'The instructional designer alone', why: 'Instructional designers cannot validate technical, medical, safety, legal or compliance accuracy alone.' },
            { text: 'A subject-matter expert, with documented Amber sign-off', correct: true, why: 'Correct. SMEs must validate compliance content, and Amber work requires documented sign-off (plus ID sign-off for final assessment items).' },
            { text: 'Nobody, as long as the prompt included the policy PDF', why: 'AI output is always a first draft and requires named human and SME validation.' }
          ]
        });
      }
    },

    /* ===================== LESSON 8: When something goes wrong (2 min) ===================== */
    {
      id: 's14-incidents',
      topicId: 't8',
      type: 'content',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 8 · Policy Sections 15, 20 & 2.4 (2 min)',
            title: 'When something goes wrong',
            lead: 'Recognise suspected AI incidents early and escalate without waiting to confirm severity.'
          }),
          h('section', { className: 'ag-incident-strip', 'aria-label': 'Immediate reporting instructions' },
            h('div', null,
              h('span', { className: 'ag-zone-pill ag-zone-pill--amber', style: { marginBottom: '6px' } }, 'Deadline: Within 24 hours'),
              h('h2', { className: 'ag-h2', style: { margin: '4px 0' } }, 'Report immediately'),
              h('p', { className: 'ag-ref-text' }, 'Notify all three approved roles at once—do not wait to see how serious it is.')
            ),
            h('div', { className: 'ag-incident-roles' },
              h('div', { className: 'ag-role-chip' },
                h('strong', null, '1. Team Lead'),
                h('span', null, 'First-line escalation & team coordination')
              ),
              h('div', { className: 'ag-role-chip' },
                h('strong', null, '2. AI Governance Owner'),
                h('span', null, 'Head of Operations, eLearning')
              ),
              h('div', { className: 'ag-role-chip' },
                h('strong', null, '3. Information Security'),
                h('span', null, 'Leads containment & evidence preservation')
              )
            )
          ),
          h(ctx.L2.TimelineStepper, {
            label: 'G7: 24-hour incident response timeline',
            steps: [
              {
                label: 'Spot it (0h)',
                title: '1. Spot it — pause the workflow',
                body: 'As soon as you suspect an incident, stop using the workflow immediately.'
              },
              {
                label: 'Report (<24h)',
                title: '2. Report immediately (within 24 hours)',
                body: 'Notify your Team Lead, the AI Governance Owner, and Information Security. Asking questions never leads to blame.'
              },
              {
                label: 'Contain',
                title: '3. Information Security leads containment',
                body: 'Information Security leads the technical investigation, evidence preservation, and containment.'
              },
              {
                label: 'Legal notice',
                title: '4. Legal decides on notification',
                body: 'Legal decides whether a client or regulator must be notified.'
              },
              {
                label: 'Learn',
                title: '5. Lessons learned & accountability',
                body: 'Misuse can lead to loss of AI access or disciplinary action up to termination—but asking questions never leads to blame.'
              }
            ]
          }),
          h('section', { className: 'ag-ref-panel', 'aria-label': 'Incident examples and evidence preservation' },
            h('div', { className: 'ag-grid-2' },
              h('div', null,
                h('h3', { className: 'ag-ref-heading' }, h(G.Icon, { name: 'alertTriangle', size: 15 }), 'What counts as an incident?'),
                h('p', { className: 'ag-ref-text' },
                  'Client data in an unapproved tool; Red-zone data or a non-cleared client\'s material in any AI tool (without an approved exception); wrong or harmful AI content delivered to a client or learner; an IP or consent breach; a client complaint about undisclosed AI use; a compromised account; exposed credentials; or an unapproved feature or tool found in use.'
                )
              ),
              h('div', null,
                h('h3', { className: 'ag-ref-heading' }, h(G.Icon, { name: 'shield', size: 15 }), 'Preserve evidence'),
                h('p', { className: 'ag-ref-text' },
                  'Do not delete chats or files yourself—IT Security preserves evidence first. Asking questions never leads to blame.'
                )
              )
            )
          )
        );
      }
    },

    /* ===================== LESSON 9: Wrap-up (1 min) ===================== */
    {
      id: 's15-wrapup',
      topicId: 't9',
      type: 'content',
      nextLabel: 'Start assessment',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 9 · Wrap-up (1 min)',
            title: 'Key takeaways & quick reference',
            lead: 'Watch the 52-second recap, grab the one-page Quick Card, and review your reporting contacts before starting the assessment.'
          }),
          h('div', { className: 'ag-welcome-grid' },
            h(ctx.L2.VideoPlaceholder, {
              slotId: 'wistia-video-2',
              embedUrl: 'https://fast.wistia.net/embed/iframe/7kn2o48z4d',
              externalUrl: 'https://aptaracorp.wistia.com/s/8k88r0nlhgx9a9a',
              title: 'Course Summary: Using AI Safely Every Day',
              meta: '52 seconds · All policy sections',
              segments: [
                {
                  visual: 'Three questions on screen, one by one: Is the tool approved? What data is involved? Who will see the output?',
                  narration: 'Let\'s recap. Before you use AI, ask three things. Is the tool approved? What data is involved? Who will see the output?'
                },
                {
                  visual: 'Traffic-light graphic. Red pulses on "Not sure".',
                  narration: 'Remember the zones. Green is low risk. Amber needs approval and a named reviewer. Red is not allowed. If you are not sure, treat it as Red and ask.'
                },
                {
                  visual: 'Project folders labelled by client, with a lock.',
                  narration: 'Only use approved tools. Keep each client in its own Project. Do not enter credentials, personal data, or material from a client not cleared for AI.'
                },
                {
                  visual: 'Clock showing 24 hours, then a speech bubble.',
                  narration: 'Always review AI output before it moves on. Report any incident within 24 hours. Asking a question will never get you blamed. Better to be safe than sorry.'
                }
              ]
            }),
            h('aside', { className: 'ag-ref-panel', 'aria-label': 'Review and resources' },
              h('div', { className: 'ag-ref-section' },
                h('h2', { className: 'ag-ref-heading' }, h(G.Icon, { name: 'book', size: 15 }), 'Quick Reference Resources'),
                h('p', { className: 'ag-ref-text', style: { marginBottom: '10px' } },
                  'Keep the 3 Questions, 6-Step Check, Never-Excepted list, and 24-hour reporting rules handy.'
                ),
                h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px' } },
                  h(G.Button, { variant: 'primary', iconBefore: 'award', onClick: printQuickCard }, 'Print / Save PDF'),
                  h(G.Button, { variant: 'secondary', iconBefore: 'download', onClick: downloadQuickCardTxt }, 'Download Plain Text'),
                  ctx.openQuickCard && h(G.Button, { variant: 'secondary', iconBefore: 'book', onClick: ctx.openQuickCard }, 'Open Quick Card')
                )
              ),
              h('div', { className: 'ag-ref-section' },
                h('h2', { className: 'ag-ref-heading' }, h(G.Icon, { name: 'shield', size: 15 }), 'Reporting Roles (Within 24 Hours)'),
                h('ul', { className: 'ag-zone-list' },
                  QUICK_CARD.reporting.roles.map(function (r, i) {
                    return h('li', { key: 'r' + i }, r);
                  })
                )
              )
            )
          )
        );
      }
    },

    /* ===================== LESSON 10: Assessment (5 min, 8 questions) ===================== */
    {
      id: 's15b-assessment-intro',
      topicId: 't10',
      type: 'content',
      nextLabel: 'Begin assessment',
      render: function (G, h, ctx) {
        return h('section', { className: 'ag-done', style: { maxWidth: '880px' }, 'aria-label': 'Assessment overview' },
          h('span', { className: 'ag-done-icon' },
            h(G.Icon, { name: 'award', size: 32 })
          ),
          h('p', { className: 'ag-eyebrow' }, 'Lesson 10 · Final Assessment'),
          h('h1', { className: 'ag-display' }, 'Ready for the Assessment?'),
          h('p', { style: { margin: 0, fontSize: '16px', lineHeight: '24px', color: 'var(--ink-muted)', maxWidth: '62ch' } },
            'Check your understanding of the three risk zones, approved tools, client data handling, human review, and 24-hour incident reporting.'
          ),
          h('dl', { className: 'ag-done-stats' },
            h('div', null, h('dt', null, 'Questions'), h('dd', null, '8')),
            h('div', null, h('dt', null, 'Pass mark'), h('dd', null, '7 of 8 (88%)')),
            h('div', null, h('dt', null, 'Estimated time'), h('dd', null, '5 min'))
          ),
          h('ul', { className: 'ag-zone-list', style: { marginTop: '4px' } },
            h('li', null, 'Includes single-choice and multiple-response questions with immediate feedback after each answer.'),
            h('li', null, 'You can retake the assessment if you do not reach the pass mark.'),
            h('li', null, 'Your final score is recorded automatically for course completion.')
          ),
          h('div', { className: 'ag-done-actions', style: { marginTop: '8px' } },
            h(G.Button, { variant: 'primary', iconAfter: 'chevronRight', onClick: ctx.goNext }, 'Begin assessment'),
            ctx.openQuickCard && h(G.Button, { variant: 'secondary', iconBefore: 'book', onClick: ctx.openQuickCard }, 'Review Quick Card')
          )
        );
      }
    },
    {
      id: 's16-q01',
      topicId: 't10',
      type: 'check',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q01', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment',
          screenTitle: 'Final Assessment',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Question 1 of 8',
          question: 'How is a use case\'s zone decided?',
          options: [
            { text: 'It takes the highest zone of any data it touches or any output it produces.', correct: true, why: 'Correct. The highest zone wins, and if you cannot classify it clearly it is Red.' },
            { text: 'By the tool you use.', why: 'Tool approval is only one check; the data touched and output produced determine the highest zone.' },
            { text: 'By the team that owns it.', why: 'Zones are based on data and risk, not team ownership.' },
            { text: 'By the average of its data zones.', why: 'Zones are never averaged—the highest zone always wins.' }
          ]
        });
      }
    },
    {
      id: 's17-q02',
      topicId: 't10',
      type: 'check',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q02', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment',
          screenTitle: 'Final Assessment',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Question 2 of 8',
          question: 'A meeting summary uses a slide from a cleared client\'s SME deck. Which zone applies?',
          options: [
            { text: 'Green, because it is internal.', why: 'A Green example is Green only if all its content is Green.' },
            { text: 'Amber at least, because the higher zone applies.', correct: true, why: 'Correct. Client material from a cleared client is Amber, and the highest zone wins.' },
            { text: 'Red, because it is client material.', why: 'Cleared-client material in an approved workflow is Amber, not Red.' },
            { text: 'It depends on the length of the summary.', why: 'Length does not change the classification; the highest zone applies.' }
          ]
        });
      }
    },
    {
      id: 's18-q03',
      topicId: 't10',
      type: 'check',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q03', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment',
          screenTitle: 'Final Assessment',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Question 3 of 8',
          question: 'A colleague pastes an SME transcript into a free chatbot. What is this?',
          options: [
            { text: 'A Green use, as long as it is quick.', why: 'Speed does not change the zone or permit unapproved tools.' },
            { text: 'An Amber use that needs sign-off.', why: 'Free and public chatbots are never permitted for client confidential content.' },
            { text: 'A Red use that can never be excepted, and an incident to report within 24 hours.', correct: true, why: 'Correct. Client confidential content in a public, free, personal or unapproved tool cannot be excepted and must be reported within 24 hours.' },
            { text: 'Allowed with written approval.', why: 'This is one of the four rules that can never be excepted under Section 19.' }
          ]
        });
      }
    },
    {
      id: 's19-q04',
      topicId: 't10',
      type: 'check',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q04', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment',
          screenTitle: 'Final Assessment',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Question 4 of 8',
          question: 'The client is not on the Client AI-Permission Register. What can you do with its material in Claude Enterprise?',
          options: [
            { text: 'Use it in a dedicated Project.', why: 'Dedicated Projects are only for clients already cleared on the register.' },
            { text: 'Use it in a shared Project.', why: 'Never mix clients, and never enter non-cleared client material.' },
            { text: 'Nothing, until the client is cleared. Its material is Red.', correct: true, why: 'Correct. A client not on the register is not cleared.' },
            { text: 'Use it if the team lead agrees by email.', why: 'A team lead email cannot clear a client; it must be on the Client AI-Permission Register.' }
          ]
        });
      }
    },
    {
      id: 's20-q05',
      topicId: 't10',
      type: 'check',
      gate: true,
      gateHint: 'Select all that apply and submit',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 10 · Assessment (Question 5 of 8)',
            title: 'Assessment: Question 5 of 8',
            lead: 'Select all options that apply, then select Submit.'
          }),
          h(ctx.L2.MultiKnowledgeCheck, {
            key: 'q05',
            eyebrow: 'Question 5 of 8 · Multiple response',
            question: 'Select all Red-zone data.',
            options: [
              { text: 'Learner completion records', correct: true },
              { text: 'An API key', correct: true },
              { text: 'Aptara\'s own storyboard template', correct: false },
              { text: 'An internal strategy paper', correct: true },
              { text: 'Public or generic content', correct: false }
            ],
            feedbackCorrect: 'Correct. Personal data, credentials and internal strategy documents are Red. Aptara templates and public content are Green.',
            feedbackIncorrect: 'Not quite. Personal data (learner completion records), credentials (an API key) and internal strategy documents are Red. Aptara templates and public content are Green.',
            onSubmitResult: function (isCorrect) {
              ctx.recordAssessment('q05', isCorrect, 8);
            }
          })
        );
      }
    },
    {
      id: 's21-q06',
      topicId: 't10',
      type: 'check',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q06', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment',
          screenTitle: 'Final Assessment',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Question 6 of 8',
          question: 'You want to clone a colleague\'s voice for narration. What is required?',
          options: [
            { text: 'Their verbal agreement.', why: 'Verbal agreement is not sufficient; consent must be documented and written.' },
            { text: 'Approval from the AI Review Group only.', why: 'Without written consent from the person, voice cloning is Red and cannot be excepted.' },
            { text: 'Their documented, written consent. Without it, it is Red and cannot be excepted.', correct: true, why: 'Correct. Consent must be documented and written.' },
            { text: 'Nothing, if the colleague works at Aptara.', why: 'Written consent is required for any real person, internal or external.' }
          ]
        });
      }
    },
    {
      id: 's22-q07',
      topicId: 't10',
      type: 'check',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q07', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment',
          screenTitle: 'Final Assessment',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Question 7 of 8',
          question: 'AI drafts quiz items for a compliance course. Who must validate them?',
          options: [
            { text: 'The instructional designer alone.', why: 'Compliance content requires subject-matter expert validation.' },
            { text: 'The AI tool, using a second prompt.', why: 'AI cannot validate its own compliance accuracy.' },
            { text: 'A subject-matter expert, with a documented sign-off.', correct: true, why: 'Correct. SMEs must validate compliance content, and Amber work needs a documented sign-off.' },
            { text: 'Nobody, if the client is cleared.', why: 'Client clearance does not remove the requirement for human and SME review.' }
          ]
        });
      }
    },
    {
      id: 's23-q08',
      topicId: 't10',
      type: 'check',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q08', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment',
          screenTitle: 'Final Assessment',
          screenLead: 'Submit your final answer to view your completion card.',
          kcEyebrow: 'Question 8 of 8',
          question: 'You realise you pasted a client file into the wrong Project. What do you do?',
          options: [
            { text: 'Delete the chat and say nothing.', why: 'Do not delete chats or files yourself—IT Security needs to preserve evidence first.' },
            { text: 'Wait to see if it causes a problem.', why: 'Never wait to confirm how serious an incident is.' },
            { text: 'Report it immediately, and within 24 hours, to your team lead, the AI Governance Owner and Information Security.', correct: true, why: 'Correct. Report suspected incidents at once. Do not wait to confirm how serious they are.' },
            { text: 'Report it at the next team meeting.', why: 'Waiting for a team meeting misses the 24-hour reporting requirement.' }
          ]
        });
      }
    },
    {
      id: 's24-completion',
      topicId: 't10',
      type: 'completion',
      render: function (G, h, ctx) {
        var finalScore = ctx.score !== null ? ctx.score : 100;
        var passed = finalScore >= 88;
        var isLMS = Boolean(global.AIGovStorage && global.AIGovStorage.isLMSConnected());
        var statusMsg = isLMS
          ? 'Your progress and assessment score have been recorded in your LMS.'
          : 'Standalone preview: progress is saved in this browser. Launch from your LMS to record completion and generate your certificate.';

        return h('section', { className: 'ag-done', 'aria-label': 'Course completion summary' },
          h('span', { className: 'ag-done-icon' },
            h(G.Icon, { name: passed ? 'award' : 'flag', size: 32 })
          ),
          h('p', { className: 'ag-eyebrow' }, passed ? 'Lesson 10 · Course complete' : 'Lesson 10 · Assessment result'),
          h('h1', { className: 'ag-display' },
            passed ? 'You have completed AI Governance Training' : 'Not passed yet (7 of 8 required)'
          ),
          h('p', { style: { margin: 0, fontSize: '16px', lineHeight: '24px', color: 'var(--ink-muted)', maxWidth: '58ch' } },
            statusMsg
          ),
          h('dl', { className: 'ag-done-stats' },
            h('div', null, h('dt', null, 'Score'), h('dd', null, finalScore + '%')),
            h('div', null, h('dt', null, 'Pass mark'), h('dd', null, '88% (7/8)')),
            h('div', null, h('dt', null, 'Estimated duration'), h('dd', null, '30 min'))
          ),
          h('div', { className: 'ag-done-actions' },
            h(G.Button, { variant: passed ? 'secondary' : 'primary', onClick: ctx.resetAssessment }, 'Retake assessment'),
            h(G.Button, { variant: passed ? 'primary' : 'secondary', onClick: function () { ctx.goTo(0); } }, 'Review the course')
          )
        );
      }
    }
  ];

  global.AIGovCourse = {
    title: 'AI Governance Training',
    passMark: 88,
    totalQuestions: 8,
    quickCard: QUICK_CARD,
    topics: TOPICS,
    screens: SCREENS
  };
})(window);
