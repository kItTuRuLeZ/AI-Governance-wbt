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

  function downloadQuickCard() {
    var content = [
      'APTARA eLEARNING — AI GOVERNANCE QUICK REFERENCE CARD',
      'Based on the AI Governance Policy & AI Risk Tiering Tool',
      '========================================================================',
      '',
      'THREE QUESTIONS BEFORE USING AI:',
      '1. Is the tool approved?',
      '2. What data is involved?',
      '3. Who will see the output?',
      '',
      'SIX-STEP ZONE CHECK (APPENDIX A — STOP AT THE FIRST RED ANSWER):',
      '1. Is the tool on the register, and for client material is the client cleared? (No -> RED)',
      '2. Does it use Red-zone data? (Yes -> RED)',
      '3. Could output reach a client or learner without documented human review? (Yes -> RED)',
      '4. Does it use a real person\'s voice, image or likeness without written consent? (Yes -> RED; with consent -> AMBER at least)',
      '5. Does it touch cleared-client confidential content or produce a final deliverable? (Yes -> AMBER)',
      '6. Otherwise -> GREEN',
      '* Highest zone wins. If not sure, treat as RED and ask.',
      '',
      'FOUR THINGS THAT CAN NEVER BE EXCEPTED (SECTION 19):',
      '- Breaking the law or a binding client or contract requirement',
      '- Client confidential content in a public, free, personal or unapproved tool',
      '- Credentials, API keys or secrets in any AI tool',
      '- A real person\'s voice or likeness without documented, written consent',
      '',
      'KEY CONTACTS & REPORTING:',
      '- Report any suspected incident immediately (always within 24 hours) to:',
      '  Team Lead, AI Governance Owner (Head of Operations, eLearning), and Information Security.',
      '- Do not delete chats or files yourself; IT Security preserves evidence first.',
      '- Change requests for new tools/features: ask your Team Lead (Section 6.5).'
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
            lead: 'Watch the short introduction below, then review the four learning objectives for this course.'
          }),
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
          h(G.Checklist, {
            legend: 'By the end of this course, you will be able to:',
            items: [
              'Sort any AI use case and data type into Green, Amber or Red',
              'Choose approved AI tools and recognise features that are switched off',
              'Protect client confidential material and learner personal data',
              'Review, disclose and report AI issues or incidents correctly'
            ]
          })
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
            h('div', { className: 'ag-split-aside' },
              h(G.Callout, { tone: 'info', title: 'Who it covers' },
                'All employees, contractors and freelancers who use AI in company work. Vendors confirm they have read the policy (Section 16). Refresher at each major revision and at least annually.'
              ),
              h(G.Callout, { tone: 'info', title: 'What it covers' },
                'All AI use in company work—company-bought or personally adopted, in the cloud, in an app or inside another tool (generative content, translation, learning platforms, research, summaries, PM, coding, QA).'
              ),
              h(G.Callout, { tone: 'warn', title: 'Security policy overlap' },
                'Sits alongside APT-ISMS-IT-47 and APT-ISMS-IT-32. Where rules overlap, the stricter rule always applies.'
              )
            ),
            h('div', null,
              h('span', { className: 'ag-eyebrow' }, 'Interactive check · Flip each card'),
              h('h2', { className: 'ag-h2', style: { margin: '4px 0 12px' } }, 'Is it covered by the policy?'),
              h(ctx.L2.FlipCards, {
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
            title: 'Interactive six-step check & Risk Tiering Tool',
            lead: 'Step through Appendix A in order and stop at the first Red answer—or let the AI Risk Tiering Tool walk you through its 16 Yes / No / Not sure questions.'
          }),
          h(ctx.L2.Tabs, {
            label: 'Risk Tiering Simulator & Six-Step Check',
            items: [
              {
                label: 'Interactive Risk Simulator',
                body: h(ctx.L2.RiskSimulator, null)
              },
              {
                label: '6-Step Explorer (Appendix A)',
                body: h(ctx.L2.DecisionFlow, {
                  label: 'G2: Interactive six-step zone check',
                  steps: steps
                })
              }
            ]
          }),
          h(G.Callout, { tone: 'info', title: 'Using the AI Risk Tiering Tool' },
            'The Risk Tiering Tool automates Appendix A across 16 Yes / No / Not sure questions. ' +
            '(1) Answer each question—any "Not sure" answer counts as Red. ' +
            '(2) Review the result block showing your zone and whether an exception is possible. ' +
            '(3) Follow the required action listed before starting work.'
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
            h('div', { className: 'ag-zone-card ag-zone-card--green' },
              h('span', { className: 'ag-zone-pill ag-zone-pill--green' }, 'If Green'),
              h('p', { style: { margin: 0, fontSize: '15px', lineHeight: '22px' } },
                'Confirm with the Business Owner, check the tool is approved, tell your team lead, and register it in the AI Inventory. If it uses internal business information or influences client deliverables, a documented assessment and IT / Information Security review are also needed.'
              )
            ),
            h('div', { className: 'ag-zone-card ag-zone-card--amber' },
              h('span', { className: 'ag-zone-pill ag-zone-pill--amber' }, 'If Amber'),
              h('p', { style: { margin: 0, fontSize: '15px', lineHeight: '22px' } },
                'Obtain AI Review Group approval, documented human sign-off, final approval by the designated authority, and record a Use Case Log entry. Draft client deliverables are Amber only if authorised and recorded in the Client AI-Permission Register; otherwise they are Red.'
              )
            ),
            h('div', { className: 'ag-zone-card ag-zone-card--red' },
              h('span', { className: 'ag-zone-pill ag-zone-pill--red' }, 'If Red'),
              h('p', { style: { margin: 0, fontSize: '15px', lineHeight: '22px' } },
                'Stop immediately and ask the AI Review Group for an alternative. Any exception under Section 19 must be approved before the activity starts.'
              )
            )
          ),
          h(G.Callout, { tone: 'danger', title: 'Four things that can NEVER be excepted (Section 19)' },
            '1. Breaking the law or a binding client or contract requirement. ' +
            '2. Client confidential content in a public, free, personal or unapproved tool. ' +
            '3. Credentials, API keys or secrets in any AI tool. ' +
            '4. A real person\'s voice or likeness without documented, written consent.'
          ),
          h('div', null,
            h('span', { className: 'ag-eyebrow' }, 'Case comparison · Select each tab'),
            h('h2', { className: 'ag-h2', style: { margin: '4px 0 12px' } }, 'Classify these three cases')
          ),
          h(ctx.L2.Tabs, {
            label: 'Three classification cases',
            items: [
              {
                label: 'Case A: Brainstorm titles',
                body: h('div', null,
                  h('span', { className: 'ag-zone-pill ag-zone-pill--green', style: { marginBottom: '10px' } }, 'Green'),
                  h('p', { style: { margin: '8px 0 0' } },
                    h('strong', null, '"Brainstorm course titles in Claude Enterprise": '),
                    'The tool is approved, no client confidential or Red-zone data is entered, and a human reviews the ideas. Confirm with your Business Owner, tell your team lead and log in the AI Inventory.'
                  )
                )
              },
              {
                label: 'Case B: Cleared SME quiz',
                body: h('div', null,
                  h('span', { className: 'ag-zone-pill ag-zone-pill--amber', style: { marginBottom: '10px' } }, 'Amber'),
                  h('p', { style: { margin: '8px 0 0' } },
                    h('strong', null, '"Generate quiz questions from a cleared client\'s SME deck": '),
                    'Touches cleared-client confidential material and contributes to a deliverable. Requires a dedicated client Project, AI Review Group approval, SME validation, documented sign-off, designated authority approval and a Use Case Log entry.'
                  )
                )
              },
              {
                label: 'Case C: Free chatbot',
                body: h('div', null,
                  h('span', { className: 'ag-zone-pill ag-zone-pill--red', style: { marginBottom: '10px' } }, 'Red · No exception'),
                  h('p', { style: { margin: '8px 0 0' } },
                    h('strong', null, '"Paste the same SME deck into a free chatbot": '),
                    'Client confidential content in a public, free, personal or unapproved tool is Red and can never be excepted. If this has already happened, report it as an incident within 24 hours.'
                  )
                )
              }
            ]
          })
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
            h('div', { className: 'ag-split-aside', 'aria-label': 'G4: Tool landscape' },
              h('div', { className: 'ag-zone-card ag-zone-card--green' },
                h('span', { className: 'ag-zone-pill ag-zone-pill--green' }, 'Approved (Enabled)'),
                h('p', { style: { margin: 0, fontWeight: 600 } }, 'Claude Enterprise (Learning Design Services & Marketing):'),
                h('ul', { className: 'ag-zone-list' },
                  h('li', null, 'Chat & Projects (dedicated per client)'),
                  h('li', null, 'File uploads with downloadable outputs'),
                  h('li', null, 'Web search (short, focused questions only)')
                )
              ),
              h('div', { className: 'ag-zone-card ag-zone-card--red' },
                h('span', { className: 'ag-zone-pill ag-zone-pill--red' }, 'Switched Off / Not Approved'),
                h('ul', { className: 'ag-zone-list' },
                  h('li', null, 'Claude Code, scheduled tasks, Claude in Chrome, research mode'),
                  h('li', null, 'Excel & PowerPoint add-ins (pending review)'),
                  h('li', null, 'Connectors (M365, Google Analytics, Search Console) & AI agents'),
                  h('li', null, 'Personal/free accounts & public tools (ChatGPT, Gemini, Perplexity)')
                )
              ),
              h(G.Callout, { tone: 'info', title: 'Section 6.5 Change Request' },
                'Ask your team lead to submit a change request for any new tool, feature or connector. Do not use it until approved.'
              )
            ),
            h('div', null,
              h('span', { className: 'ag-eyebrow' }, 'Interactive check · Select a tab'),
              h('h2', { className: 'ag-h2', style: { margin: '4px 0 12px' } }, 'Can I use it?'),
              h(ctx.L2.Tabs, {
                label: 'Can I use it?',
                items: [
                  {
                    label: 'Claude Enterprise chat',
                    body: h('p', { style: { margin: 0 } }, h('strong', null, 'Yes (for approved teams). '), 'Chat, Projects, file uploads and short focused web search are enabled for Learning Design Services and Marketing. Other teams must request access first.')
                  },
                  {
                    label: 'Claude in Chrome',
                    body: h('p', { style: { margin: 0 } }, h('strong', null, 'No — switched off. '), 'Browser extensions and Claude in Chrome are disabled and not approved for use.')
                  },
                  {
                    label: 'Personal Claude account',
                    body: h('p', { style: { margin: 0 } }, h('strong', null, 'No — not permitted. '), 'Personal and free AI accounts are prohibited for company work unless an explicit prior written exception is granted by management and Information Security.')
                  },
                  {
                    label: 'A new connector',
                    body: h('p', { style: { margin: 0 } }, h('strong', null, 'Only after a change request. '), 'Connectors such as Microsoft 365 or Google Analytics are switched off. Ask your team lead to submit a Section 6.5 change request and wait for approval.')
                  }
                ]
              })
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
            lead: 'Expand each of the five governance areas below before continuing.'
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
            lead: 'Recognise suspected AI incidents early and report them immediately—always within 24 hours.'
          }),
          h('div', { className: 'ag-split' },
            h('div', { className: 'ag-split-aside' },
              h(G.Callout, { tone: 'danger', title: 'What counts as an incident?' },
                'Client data in an unapproved tool; Red-zone data or a non-cleared client\'s material in any AI tool (without an approved exception); wrong or harmful AI content delivered to a client or learner; an IP or consent breach; a client complaint about undisclosed AI use; a compromised account; exposed credentials; or an unapproved feature or tool found in use.'
              ),
              h(G.Callout, { tone: 'warn', title: 'Preserve evidence' },
                'Do not delete chats or files yourself—IT Security preserves evidence first. Asking questions never leads to blame.'
              )
            ),
            h(ctx.L2.TimelineStepper, {
              label: 'G7: 24-hour incident response timeline',
              steps: [
                {
                  label: 'Spot it (0h)',
                  title: '1. Spot it — do not wait or delete',
                  body: 'As soon as you suspect an incident, stop using the workflow. Do not delete chats or files yourself, because IT Security preserves evidence first.'
                },
                {
                  label: 'Report (<24h)',
                  title: '2. Report immediately, and always within 24 hours',
                  body: 'Report to your team lead, the AI Governance Owner and Information Security. Do not wait to confirm how serious it is.'
                },
                {
                  label: 'Contain',
                  title: '3. Information Security leads containment',
                  body: 'Information Security leads the technical investigation and containment.'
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
            })
          )
        );
      }
    },

    /* ===================== LESSON 9: Wrap-up (1 min) ===================== */
    {
      id: 's15-wrapup',
      topicId: 't9',
      type: 'content',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 9 · Wrap-up (1 min)',
            title: 'Key takeaways & quick reference card',
            lead: 'Watch the course summary, download the one-page quick card, and note your key governance contacts before taking the assessment.'
          }),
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
          h('div', { className: 'ag-quick-card' },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' } },
              h('div', null,
                h('span', { className: 'ag-eyebrow' }, 'Downloadable resource'),
                h('h2', { className: 'ag-h2', style: { margin: '4px 0 0' } }, 'One-Page Quick Reference Card')
              ),
              h(G.Button, { variant: 'primary', iconBefore: 'download', onClick: downloadQuickCard }, 'Download Quick Card (.txt)')
            ),
            h('div', { className: 'ag-grid-2' },
              h('div', null,
                h('h3', { className: 'ag-h3', style: { margin: '0 0 8px' } }, 'Five key takeaways'),
                h('ul', { className: 'ag-zone-list' },
                  h('li', null, 'Ask three questions: Is the tool approved? What data? Who sees it?'),
                  h('li', null, 'Sort into Green, Amber or Red—not sure = Red.'),
                  h('li', null, 'Use approved tools only, and keep one client per Project.'),
                  h('li', null, 'Review every AI output before it moves on (SME + Amber sign-off).'),
                  h('li', null, 'Report any suspected incident within 24 hours.')
                )
              ),
              h('div', null,
                h('h3', { className: 'ag-h3', style: { margin: '0 0 8px' } }, 'Key contacts'),
                h('ul', { className: 'ag-zone-list' },
                  h('li', null, h('strong', null, 'Team Lead: '), 'First point for questions and Section 6.5 change requests.'),
                  h('li', null, h('strong', null, 'AI Review Group: '), 'Amber approvals and Red alternatives.'),
                  h('li', null, h('strong', null, 'AI Governance Owner: '), 'Head of Operations, eLearning.'),
                  h('li', null, h('strong', null, 'Information Security: '), 'Leads incident response and security reviews.')
                )
              )
            )
          )
        );
      }
    },

    /* ===================== LESSON 10: Assessment (5 min, 8 questions) ===================== */
    {
      id: 's16-q01',
      topicId: 't10',
      type: 'check',
      gate: true,
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q01', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment (Question 1 of 8)',
          screenTitle: 'Assessment: Question 1 of 8',
          screenLead: 'Pass mark: 7 of 8 questions (88%). Select the best answer to continue.',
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
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q02', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment (Question 2 of 8)',
          screenTitle: 'Assessment: Question 2 of 8',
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
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q03', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment (Question 3 of 8)',
          screenTitle: 'Assessment: Question 3 of 8',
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
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q04', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment (Question 4 of 8)',
          screenTitle: 'Assessment: Question 4 of 8',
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
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q06', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment (Question 6 of 8)',
          screenTitle: 'Assessment: Question 6 of 8',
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
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q07', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment (Question 7 of 8)',
          screenTitle: 'Assessment: Question 7 of 8',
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
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'q08', isFinal: true,
          screenEyebrow: 'Lesson 10 · Assessment (Question 8 of 8)',
          screenTitle: 'Assessment: Question 8 of 8',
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
        function handleCardClick(e) {
          var btn = e.target.closest('button');
          if (!btn) return;
          var label = (btn.textContent || '').trim();
          if (label === 'Retake assessment') {
            ctx.resetAssessment();
          } else if (label === 'Review the course') {
            ctx.goTo(0);
          }
        }
        return h('div', { onClick: handleCardClick },
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 10 · Completion',
            title: 'Course complete',
            lead: 'Your progress and assessment score have been recorded.'
          }),
          h(G.CompletionCard, {
            score: finalScore,
            passMark: 88,
            minutes: 30,
            title: finalScore >= 88
              ? 'You have completed AI Governance Training'
              : 'Not passed yet (7 of 8 required)'
          })
        );
      }
    }
  ];

  global.AIGovCourse = {
    title: 'AI Governance Training',
    passMark: 88,
    totalQuestions: 8,
    topics: TOPICS,
    screens: SCREENS
  };
})(window);
