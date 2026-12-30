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

  /* ---------- Assessment randomisation (question and answer order) ----------
     The seed is kept in the learner's saved state, so a resumed attempt keeps
     the same order. A retake gets a new seed and a new order. */
  var QUIZ_SEED = null;

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function hashId(str) {
    var x = 2166136261;
    for (var i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); }
    return x >>> 0;
  }

  function shuffled(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function isQuizScreen(s) { return s.topicId === 't10' && s.type === 'check'; }

  // Answer order for one question: stable for a given seed, so re-renders never reshuffle.
  function quizOptions(qId, options) {
    if (QUIZ_SEED === null) return options;
    return shuffled(options, mulberry32((QUIZ_SEED ^ hashId(qId)) >>> 0));
  }

  // Position of a question in the current (shuffled) order, 1-based.
  function quizNumber(qId) {
    var n = 0, found = 0;
    SCREENS.forEach(function (s) {
      if (isQuizScreen(s)) { n++; if (s.id.slice(-3) === qId) found = n; }
    });
    return found;
  }

  // Reorders the 8 assessment screens in place. Their slots stay the same,
  // so screen indexes, the topic menu and resume keep working.
  function shuffleAssessment(seed) {
    if (!seed || seed === QUIZ_SEED) return;
    QUIZ_SEED = seed;
    var slots = [];
    SCREENS.forEach(function (s, i) { if (isQuizScreen(s)) slots.push(i); });
    var qs = slots.map(function (i) { return SCREENS[i]; })
      .sort(function (a, b) { return a.id < b.id ? -1 : 1; });
    var order = shuffled(qs, mulberry32(seed));
    slots.forEach(function (slot, k) { SCREENS[slot] = order[k]; });
  }

  var QUIZ_TOPICS = {
    q01: { art: 'assets/flat/9.svg', label: 'Risk classification' },
    q02: { art: 'assets/flat/10.svg', label: 'Meeting summary' },
    q03: { art: 'assets/flat/11.svg', label: 'Use of AI tools' },
    q04: { art: 'assets/flat/12.svg', label: 'Client material' },
    q05: { art: 'assets/flat/13.svg', label: 'Data classification' },
    q06: { art: 'assets/flat/14.svg', label: 'Voice and likeness' },
    q07: { art: 'assets/flat/15.svg', label: 'Compliance content' },
    q08: { art: 'assets/flat/16.svg', label: 'Project workflow' }
  };

  function renderQuizRail(h, ctx, qId) {
    var qs = SCREENS.filter(isQuizScreen);
    var curNum = quizNumber(qId);
    var topic = QUIZ_TOPICS[qId] || { art: null, label: 'Assessment' };
    var answeredCount = qs.filter(function (s) {
      var qid = s.id.slice(-3);
      return Boolean((ctx.answers && ctx.answers[qid] !== undefined) || (ctx.kcResponses && ctx.kcResponses[qid] && ctx.kcResponses[qid].submitted));
    }).length;
    return h('aside', { className: 'ed-quiz-rail', 'aria-label': 'Assessment progress and topic' },
      h('div', { className: 'ed-quiz-rail-top' },
        h('span', { className: 'ed-quiz-rail-kicker' }, 'Question ' + curNum + ' of ' + qs.length),
        h('strong', { className: 'ed-quiz-rail-topic' }, topic.label)
      ),
      topic.art && h('div', { className: 'ed-quiz-rail-art-wrap' },
        h('img', { src: topic.art, alt: '', className: 'ed-quiz-rail-art', 'aria-hidden': 'true' })
      ),
      h('div', { className: 'ed-quiz-rail-segs' },
        qs.map(function (s, idx) {
          var qid = s.id.slice(-3);
          var isCur = qid === qId;
          var isAns = Boolean((ctx.answers && ctx.answers[qid] !== undefined) || (ctx.kcResponses && ctx.kcResponses[qid] && ctx.kcResponses[qid].submitted));
          return h('span', {
            key: qid,
            className: 'ed-quiz-seg' + (isCur ? ' is-current' : '') + (isAns ? ' is-answered' : ''),
            title: 'Question ' + (idx + 1) + (isAns ? ' (answered)' : '')
          });
        })
      ),
      h('p', { className: 'ed-quiz-rail-meta' }, answeredCount + ' of ' + qs.length + ' answered · Pass mark 7 of 8 (88%)')
    );
  }

  function renderKC(G, h, ctx, cfg) {
    var opts = cfg.isFinal ? quizOptions(cfg.id, cfg.options) : cfg.options;
    var response = (ctx.kcResponses || {})[cfg.id];
    var totalQuiz = SCREENS.filter(isQuizScreen).length;
    var curQuizNum = cfg.isFinal ? quizNumber(cfg.id) : 0;
    var isLastQuiz = cfg.isFinal && curQuizNum === totalQuiz;
    var eyebrow = cfg.isFinal ? 'Single choice' : cfg.kcEyebrow;
    var lead = cfg.isFinal
      ? (isLastQuiz ? 'Submit your final answer to view your completion card.' : 'Select the best answer to continue.')
      : cfg.screenLead;
    return h('div', {
      key: cfg.id,
      className: cfg.isFinal ? 'ag-assessment-question' : 'ed-kc-practice',
      onSubmitCapture: function (e) {
        if (!cfg.isFinal) return;
        var radios = e.currentTarget.querySelectorAll('input[type="radio"]');
        var picked = -1;
        radios.forEach(function (r, idx) { if (r.checked) picked = idx; });
        if (picked >= 0) {
          var isCorrect = Boolean(opts[picked] && opts[picked].correct);
          if (cfg.isFinal) {
            ctx.recordAssessment(cfg.id, isCorrect, 8, { choice: picked, submitted: true });
          } else {
            ctx.completeKnowledgeCheck(cfg.id, picked, isCorrect);
          }
        }
      }
    },
      h(G.ScreenHeader, {
        eyebrow: cfg.screenEyebrow,
        title: cfg.screenTitle,
        lead: lead
      }),
      cfg.isFinal
        ? h('div', { className: 'ed-quiz-layout' },
          renderQuizRail(h, ctx, cfg.id),
          h('div', { className: 'ed-quiz-main' },
            h(G.KnowledgeCheck, {
              key: cfg.id,
              id: cfg.id,
              eyebrow: eyebrow,
              question: cfg.question,
              options: opts,
              initialChoice: response && response.choice,
              initialSubmitted: Boolean(response && response.submitted),
              maxAttempts: 1,
              initialAttempts: response && response.attempts,
              hideAnswerFeedback: true
            }),
            assessmentNavigation(G, h, ctx, cfg.id)
          )
        )
        : cfg.scenario
          ? h('div', { className: 'ed-kc-layout' },
            cfg.scenario,
            h('div', { className: 'ed-kc-main' },
              h(G.KnowledgeCheck, {
                key: cfg.id,
                id: cfg.id,
                eyebrow: eyebrow,
                question: cfg.question,
                options: opts,
                initialChoice: response && response.choice,
                initialSubmitted: Boolean(response && response.feedbackShown),
                maxAttempts: 2,
                initialAttempts: response && response.attempts,
                // Feedback visibility is separate from terminal completion on attempt 1.
                onSubmitResult: function (choice, done, attempts) {
                  ctx.updateKCResponse(cfg.id, { choice: choice, submitted: done, attempts: attempts, feedbackShown: true });
                  if (done) ctx.markComplete();
                },
                onRetry: function (choice, attempts) {
                  ctx.updateKCResponse(cfg.id, { choice: choice, submitted: false, attempts: attempts, feedbackShown: false });
                },
                hideAnswerFeedback: false
              })
            )
          )
          : h(G.KnowledgeCheck, {
            key: cfg.id,
            id: cfg.id,
            eyebrow: eyebrow,
            question: cfg.question,
            options: opts,
            initialChoice: response && response.choice,
            initialSubmitted: Boolean(response && response.feedbackShown),
            maxAttempts: 2,
            initialAttempts: response && response.attempts,
            // Feedback visibility is separate from terminal completion on attempt 1.
            onSubmitResult: function (choice, done, attempts) {
              ctx.updateKCResponse(cfg.id, { choice: choice, submitted: done, attempts: attempts, feedbackShown: true });
              if (done) ctx.markComplete();
            },
            onRetry: function (choice, attempts) {
              ctx.updateKCResponse(cfg.id, { choice: choice, submitted: false, attempts: attempts, feedbackShown: false });
            },
            hideAnswerFeedback: false
          })
    );
  }

  function assessmentNavigation(G, h, ctx, questionId) {
    var response = (ctx.kcResponses || {})[questionId];
    if (!response || !response.submitted) return null;
    return h('div', { className: 'ag-row ag-assessment-nav' },
      h(G.Button, { variant: 'primary', iconAfter: 'chevronRight', onClick: ctx.goNext },
        quizNumber(questionId) === 8 ? 'View results' : 'Next question')
    );
  }

  var QUICK_CARD = {
    title: 'Aptara eLearning — AI Governance Quick Reference Card',
    subtitle: 'Based on the AI Governance Policy and AI Risk Tiering Tool',
    threeQuestions: [
      'Is the tool approved?',
      'What data is involved?',
      'Who will see the output?'
    ],
    sixSteps: [
      'Is the tool on the register, and for client material, is the client cleared? (No → RED)',
      'Does it use Red-zone data? (Yes → RED)',
      'Could the output reach a client or learner without documented human review? (Yes → RED)',
      'Does it use a real person\'s voice, image or likeness without written consent? (No consent → RED; with consent → at least AMBER)',
      'Does it touch confidential content from a cleared client or produce a final deliverable? (Yes → AMBER)',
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
        'Team Lead (first point for questions and Section 6.5 change requests)',
        'AI Governance Owner (Head of Operations, eLearning)',
        'Information Security (leads incident response and evidence preservation)'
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
      'INCIDENT REPORTING AND CONTACTS:',
      '- ' + QUICK_CARD.reporting.headline + ' to:',
      QUICK_CARD.reporting.roles.map(function (r) { return '  * ' + r; }).join('\n'),
      '- ' + QUICK_CARD.reporting.evidence
    ].join('\n');

    var blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.hidden = true;
    a.href = url;
    a.download = 'Aptara-AI-Governance-Quick-Card.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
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
      'body{font-family:"Inter","IBM Plex Sans","Segoe UI",sans-serif;color:#142B40;background:#F4F7FA;margin:32px;line-height:1.55;}',
      'h1{font-family:"Manrope","Segoe UI",sans-serif;font-size:24px;font-weight:800;margin:0 0 4px;color:#142B40;letter-spacing:-0.015em;}',
      '.sub{color:#516578;font-size:13px;margin:0 0 20px;border-bottom:2px solid #007F78;padding-bottom:10px;}',
      '.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;}',
      '.box{border:1px solid #DCE3EC;border-radius:12px;padding:16px 18px;background:#FFFFFF;}',
      '.box--danger{border-left:4px solid #B93B42;background:#FEF2F2;}',
      '.box--warn{border-left:4px solid #B7791F;background:#FFFBEB;}',
      'h2{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;margin:0 0 8px;color:#007F78;}',
      'ul,ol{margin:0;padding-left:18px;font-size:13px;color:#2E4357;} li+li{margin-top:5px;}',
      '@media print{body{margin:16px;background:#FFFFFF;}}',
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
        return h('div', { className: 'ed-cover-wrap ed-cover-wrap--midnight' },
          h('div', { className: 'ed-midnight-top' },
            h(ctx.L2.AptaraLogo, { large: true }),
            h('span', { className: 'ed-midnight-sep', 'aria-hidden': 'true' }),
            h(ctx.L2.AIGovLogo, { large: true }),
            h('span', { className: 'ed-midnight-sep', 'aria-hidden': 'true' }),
            h('span', { className: 'ed-midnight-tag' }, 'Using AI the Aptara Way')
          ),
          h('section', { className: 'ed-launch-grid', 'aria-label': 'Course introduction' },
            h('div', { className: 'ed-launch-copy' },
              h('span', { className: 'ed-launch-kicker' }, 'Aptara eLearning / Interactive Course'),
              h('h1', { className: 'ed-launch-title' },
                h('span', { className: 'ed-launch-title-accent' }, 'AI Governance'),
                h('br', null),
                'Training'
              ),
              h('p', { className: 'ed-launch-subtitle' },
                'How to apply the AI Governance Policy and the AI Risk Tiering Tool in your everyday work.'
              ),
              h('div', { className: 'ed-launch-meta' },
                h('span', { className: 'ed-launch-plain-item' }, h(G.Icon, { name: 'award', size: 15 }), '25 min + 5 min quiz'),
                h('span', { className: 'ed-launch-dot', 'aria-hidden': 'true' }, '·'),
                h('span', { className: 'ed-launch-plain-item' }, '10 lessons'),
                h('span', { className: 'ed-launch-dot', 'aria-hidden': 'true' }, '·'),
                h('span', { className: 'ed-launch-plain-item' }, 'Pass mark 7 of 8')
              ),
              h('div', { className: 'ed-launch-cta' },
                h('button', {
                  type: 'button',
                  className: 'ed-launch-start ed-launch-start--yellow',
                  onClick: ctx.goNext
                },
                  'Start course',
                  h(G.Icon, { name: 'chevronRight', size: 18 })
                )
              )
            ),
            h(ctx.L2.FlatCoverVisual, {})
          ),
          h('section', { className: 'ed-essentials-strip ed-essentials-strip--quiet', 'aria-label': 'Course essentials' },
            h('div', { className: 'ed-ess-cell' },
              h('span', { className: 'ed-ess-label' }, 'Audience'),
              h('span', { className: 'ed-ess-val' }, 'Staff, contractors and freelancers')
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
              h('span', { className: 'ed-ess-val' }, 'Within 24 hours')
            )
          )
        );
      }
    },
    {
      id: 's01-welcome',
      gateVideo: true,
      topicId: 't1',
      type: 'content',
      gate: true,
      gateHint: 'Watch the introduction video to continue',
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
              videoId: '27btnu391w',
              embedUrl: 'https://fast.wistia.net/embed/iframe/27btnu391w',
              posterUrl: 'assets/flat/cover.svg',
              duration: '0:47',
              onComplete: ctx.markVideoComplete,
              timeoutMs: 12000,
              allowTranscriptCompletion: false,
              transcript: 'Welcome. AI can help us design better training, faster. But it also touches on things we must protect: our clients\u2019 confidential material, learners\u2019 personal data and the accuracy of what we deliver. This course covers how to apply the AI Governance Policy and AI Risk Tiering Tool across Green, Amber, and Red zones, protect client IP, verify human review, and report incidents within 24 hours.',
              title: 'Introduction: Why AI Governance Matters',
              meta: '47 seconds · Policy Section 1',
              segments: [
                {
                  visual: 'Learner at a desk with an AI chat open. Icons float up: client logo, padlock, learner profile, checkmark.',
                  narration: 'Welcome. AI can help us design better training, faster. But it also touches on things we must protect: our clients\' confidential material, learners\' personal data and the accuracy of what we deliver.'
                },
                {
                  visual: 'Policy cover appears, then the Aptara logo.',
                  narration: 'That is why Aptara eLearning has an AI Governance Policy. This short course shows you how to apply it in your everyday work.'
                },
                {
                  visual: 'Green, Amber and Red circles appear, then a tool icon, a Project folder, a warning flag.',
                  narration: 'In about 25 minutes, you will learn how to sort any AI use into Green, Amber or Red, which tools you can use and which are switched off, how to handle client material safely and what to do when something goes wrong.'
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
                  { icon: 'sliders', text: 'Sort any AI use into a zone' },
                  { icon: 'check', text: 'Choose approved tools' },
                  { icon: 'shield', text: 'Protect client and learner data' },
                  { icon: 'flag', text: 'Review, disclose and report correctly' }
                ].map(function (obj, idx) {
                  return h('li', { key: idx, className: 'ag-objectives-item' },
                    h('span', { className: 'ag-objectives-num' }, h(G.Icon, { name: obj.icon, size: 14 })),
                    h('span', null, obj.text)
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
      gateOnInteraction: true,
      gateRequirements: ['cards'],
      gateHint: 'Reveal all four cards to continue',
      render: function (G, h, ctx) {
        return h('div', { className: 'ag-scope-screen' },
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 2 · Policy Sections 1 and 2.4 (2 min)',
            title: 'Why this matters, and who it covers',
            lead: 'The policy helps teams use AI to work faster and better while protecting client IP, learner data, content accuracy and Aptara\'s reputation.'
          }),
          h('div', { className: 'ag-split' },
            h('section', { className: 'ag-ref-panel ag-ref-panel--navy', 'aria-label': 'Policy scope and overlap' },
              h('div', { className: 'ag-ref-section' },
                h('h2', { className: 'ag-ref-heading' }, h(G.Icon, { name: 'user', size: 16 }), 'Who it covers'),
                h('p', { className: 'ag-ref-text' },
                  'It applies to everyone: employees, contractors, freelancers and vendors. Vendors confirm they have read the policy (Section 16). Refresher at each major revision and at least annually.'
                )
              ),
              h('div', { className: 'ag-ref-section' },
                h('h2', { className: 'ag-ref-heading' }, h(G.Icon, { name: 'book', size: 16 }), 'What it covers'),
                h('p', { className: 'ag-ref-text' },
                  'It covers all AI use in company work, whether the tool is company-bought or personally adopted and whether it runs in the cloud, in an app or inside another tool. It covers generative content, translation, AI in learning platforms and internal uses (research, summaries, project management, coding, QA).'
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
                onComplete: function () { ctx.markGateRequirement('cards'); },
                cards: [
                  {
                    art: 'assets/flat/19.svg',
                    frontLabel: 'Example 1',
                    frontTitle: 'AI grammar suggestions',
                    frontBody: 'Using an AI writing assistant to polish phrasing in an internal email.',
                    backLabel: 'Yes — Covered',
                    backTitle: 'Yes, it is covered',
                    backBody: 'AI-powered writing and grammar tools fall under the policy. Make sure the tool is approved and no confidential client or Red-zone data is entered.',
                    tone: 'green'
                  },
                  {
                    art: 'assets/flat/20.svg',
                    frontLabel: 'Example 2',
                    frontTitle: 'Rule-based spellcheck',
                    frontBody: 'Standard dictionary spellcheck built into a word processor.',
                    backLabel: 'No — Not covered',
                    backTitle: 'No, not AI',
                    backBody: 'Traditional rule-based or dictionary spellcheck does not use AI and is outside the scope of the AI Governance Policy.',
                    tone: 'neutral'
                  },
                  {
                    art: 'assets/flat/21.svg',
                    frontLabel: 'Example 3',
                    frontTitle: 'An AI avatar built into an authoring tool',
                    frontBody: 'Generating narration or an on-screen presenter inside an eLearning tool.',
                    backLabel: 'Yes — Covered',
                    backTitle: 'Yes, it is covered',
                    backBody: 'AI features embedded inside another tool are covered. Client- or learner-facing deliverables and AI voice/avatar use require Amber review and disclosure.',
                    tone: 'amber'
                  },
                  {
                    art: 'assets/flat/22.svg',
                    frontLabel: 'Example 4',
                    frontTitle: 'A personal AI app on your own phone used for a client script',
                    frontBody: 'Quickly drafting dialogue on a personal device to save time.',
                    backLabel: 'Yes — Covered and Not Permitted',
                    backTitle: 'Yes, covered—and Red',
                    backBody: 'Personally adopted apps used for company work are covered. Entering client confidential content into a personal or free tool is Red and can never be excepted.',
                    tone: 'red'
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
      gateOnInteraction: true,
      gateRequirements: ['tabs'],
      gateHint: 'Visit all three tabs to continue',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 3 · Policy Sections 4 and 7.1 (5 min)',
            title: 'The three zones: Green, Amber and Red',
            lead: 'One scale for both data and use cases: Green, Amber and Red. Explore the zones, the data map and the three rules using the tabs below.'
          }),
          h(ctx.L2.Tabs, {
            label: 'Three zones overview',
            onComplete: function () { ctx.markGateRequirement('tabs'); },
            items: [
              {
                label: 'Three Zones (G1)',
                body: h('div', { className: 'ag-zone-grid', 'aria-label': 'G1: The three zones' },
                  h('article', { className: 'ag-zone-card ag-zone-card--green' },
                    h('div', { className: 'ag-zone-card-head' },
                      h('div', { className: 'ag-zone-card-head-text' },
                        h('h2', { className: 'ag-zone-card-title' }, 'Green'),
                        h('span', { className: 'ag-zone-pill ag-zone-pill--green' }, h(G.Icon, { name: 'check', size: 13 }), 'Low risk')
                      ),
                      h('img', { src: 'assets/flat/0.svg', alt: '', className: 'ag-zone-shield', 'aria-hidden': 'true' })
                    ),
                    h('p', { style: { margin: 0, fontWeight: 600 } }, 'Internal or non-confidential work, no client or learner data, with human review.'),
                    h('ul', { className: 'ag-zone-list' },
                      h('li', null, h('strong', null, 'Examples: '), 'Brainstorming, internal research, internal emails, grammar corrections, first-draft scripts from non-confidential input.'),
                      h('li', null, h('strong', null, 'Approval: '), 'Confirm with the Business Owner, check that the tool is approved, inform your team lead and register it in the AI Inventory.')
                    )
                  ),
                  h('article', { className: 'ag-zone-card ag-zone-card--amber' },
                    h('div', { className: 'ag-zone-card-head' },
                      h('div', { className: 'ag-zone-card-head-text' },
                        h('h2', { className: 'ag-zone-card-title' }, 'Amber'),
                        h('span', { className: 'ag-zone-pill ag-zone-pill--amber' }, h(G.Icon, { name: 'alert', size: 13 }), 'Controlled')
                      ),
                      h('img', { src: 'assets/flat/1.svg', alt: '', className: 'ag-zone-shield', 'aria-hidden': 'true' })
                    ),
                    h('p', { style: { margin: 0, fontWeight: 600 } }, 'Confidential material from a client cleared for AI; client- or learner-facing final deliverables; material client impact; significant automation.'),
                    h('ul', { className: 'ag-zone-list' },
                      h('li', null, h('strong', null, 'Examples: '), 'AI voice/avatar narration for final courses, quiz generation, processing client SME material.'),
                      h('li', null, h('strong', null, 'Approval: '), 'Needs AI Review Group approval, a documented human sign-off and final approval by the designated authority.')
                    )
                  ),
                  h('article', { className: 'ag-zone-card ag-zone-card--red' },
                    h('div', { className: 'ag-zone-card-head' },
                      h('div', { className: 'ag-zone-card-head-text' },
                        h('h2', { className: 'ag-zone-card-title' }, 'Red'),
                        h('span', { className: 'ag-zone-pill ag-zone-pill--red' }, h(G.Icon, { name: 'shield', size: 13 }), 'Not permitted')
                      ),
                      h('img', { src: 'assets/flat/2.svg', alt: '', className: 'ag-zone-shield', 'aria-hidden': 'true' })
                    ),
                    h('p', { style: { margin: 0, fontWeight: 600 } }, 'Not permitted. Stop immediately and ask the AI Review Group for an alternative.'),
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
                      h('li', null, 'Personal data (learner records, lead lists, HR data) and health data'),
                      h('li', null, 'Credentials, API keys, secrets and tokens'),
                      h('li', null, 'Financial data, client contracts and source code as input'),
                      h('li', null, 'Internal strategy and policy documents'),
                      h('li', null, 'Material from any client not cleared and unauthorised draft deliverables')
                    )
                  )
                )
              },
              {
                label: '3 Core Rules',
                body: h('div', { className: 'ed-principles-grid' },
                  h('article', { className: 'ed-principle-card ed-principle-card--info' },
                    h('span', { className: 'ed-principle-num' }, '01'),
                    h('h3', { className: 'ed-principle-title' }, 'Rule 1 · Highest zone wins'),
                    h('p', { className: 'ed-principle-text' },
                      'The highest zone of any data a use case touches or any output it produces determines its zone. A Green example is Green only if all its content is Green.'
                    )
                  ),
                  h('article', { className: 'ed-principle-card ed-principle-card--red' },
                    h('span', { className: 'ed-principle-num' }, '02'),
                    h('h3', { className: 'ed-principle-title' }, 'Rule 2 · Not sure = Red'),
                    h('p', { className: 'ed-principle-text' },
                      'If a use case cannot be clearly classified, treat it as Red and ask your team lead or the AI Review Group.'
                    )
                  ),
                  h('article', { className: 'ed-principle-card ed-principle-card--amber' },
                    h('span', { className: 'ed-principle-num' }, '03'),
                    h('h3', { className: 'ed-principle-title' }, 'Rule 3 · Amber input stays Amber'),
                    h('p', { className: 'ed-principle-text' },
                      'AI output made from Amber material is itself Amber. For example, a meeting summary that includes a cleared client\'s confidential slide is Amber.'
                    )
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
      gateOnInteraction: true,
      gateRequirements: ['sort-result'],
      gateHint: 'Place all eight items, then check your answers',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 3 · Practice activity',
            title: 'Sort items into Green, Amber or Red',
            lead: 'Place all 8 items and check your answers. You have up to two attempts. Correct answers are shown after your final attempt.'
          }),
          h(ctx.L2.DragDrop, {
            initialPlacements: ((ctx.kcResponses || {})['sort-l3'] || {}).placements,
            initialAttempts: ((ctx.kcResponses || {})['sort-l3'] || {}).attempts,
            initialSubmitted: ((ctx.kcResponses || {})['sort-l3'] || {}).feedbackShown,
            onPlacementChange: function (placements) {
              if (!placements || typeof placements !== 'object') return;
              var cur = (ctx.kcResponses || {})['sort-l3'] || {};
              ctx.updateKCResponse('sort-l3', {
                placements: Object.assign({}, placements),
                attempts: cur.attempts || 0,
                submitted: false,
                feedbackShown: false
              });
            },
            onAttempt: function (placements, attempts, done, feedbackShown) {
              ctx.updateKCResponse('sort-l3', { placements: placements, attempts: attempts, submitted: done, feedbackShown: feedbackShown });
            },
            eyebrow: 'Zone sorting activity',
            prompt: 'Place all 8 items into the correct risk zone:',
            zones: [
              { id: 'green', tone: 'green', title: 'Green', sub: 'Low risk', art: 'assets/flat/0.svg' },
              { id: 'amber', tone: 'amber', title: 'Amber', sub: 'Controlled use', art: 'assets/flat/1.svg' },
              { id: 'red', tone: 'red', title: 'Red', sub: 'Not permitted', art: 'assets/flat/2.svg' }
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
            feedbackCorrect: 'Correct. Templates, public info and generic brainstorming are Green; SME decks from cleared clients are Amber; personal records, API keys, internal strategy papers and non-cleared client material are Red.',
            feedbackIncorrect: 'Some items are in the wrong zone. Remember: Personal data, credentials, internal strategy docs and non-cleared client material are all Red.',
            onComplete: function () {
              ctx.markGateRequirement('sort-result');
            }
          })
        );
      }
    },
    {
      id: 's05-zones-kc',
      topicId: 't3',
      type: 'check',
      checkId: 'kc-l3',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'kc-l3',
          screenEyebrow: 'Lesson 3 · Knowledge check',
          screenTitle: 'Applying the highest-zone rule',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Knowledge check',
          scenario: h('aside', { className: 'ed-scenario-panel' },
            h('span', { className: 'ed-kicker' }, 'Workplace scenario'),
            h('img', {
              src: 'assets/flat/kc-l3-meeting.jpg',
              alt: 'Professionals reviewing a confidential client slide alongside an AI meeting summary',
              className: 'ed-scenario-img'
            }),
            h('p', { className: 'ed-prose', style: { fontSize: '15px', margin: 0 } },
              'You are drafting an internal meeting summary with AI, and one of the source inputs is a slide from a cleared client\'s confidential SME deck.'
            )
          ),
          question: 'A meeting summary includes a client\'s confidential slide. Which zone applies?',
          options: [
            { text: 'Green, because a meeting summary is an internal document', why: 'A Green example is Green only if all its content is Green. Including Amber content raises the zone.' },
            { text: 'At least Amber (the higher zone applies), and only if the client is cleared', correct: true, why: 'Correct. The highest zone wins, and AI output made from Amber material is itself Amber—provided the client is cleared on the register.' },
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
      gateOnInteraction: true,
      gateRequirements: ['tabs', 'simulator', 'steps'],
      gateHint: 'Visit both tabs, answer all simulator questions and review each step to continue',
      render: function (G, h, ctx) {
        var steps = [
          {
            n: '1',
            short: 'Tool and client clearance',
            q: 'Is the tool on the register, and for client material, is the client cleared?',
            detail: 'Check that the platform/feature is on the Approved AI Tools register. If client material is involved, confirm the client is listed on the Client AI-Permission Register.',
            exit: 'If No → RED (Stop)',
            tone: 'red'
          },
          {
            n: '2',
            short: 'Red-zone data check',
            q: 'Does it use Red-zone data?',
            detail: 'Personal data (learner records, HR, lead lists), health data, credentials/API keys, financial data, client contracts, source code as input or internal strategy/policy docs are all Red.',
            exit: 'If Yes → RED (Stop)',
            tone: 'red'
          },
          {
            n: '3',
            short: 'Documented human review',
            q: 'Could the output reach a client or learner without documented human review?',
            detail: 'AI output is always a first draft. Any path where unreviewed AI content could reach a client or learner is prohibited.',
            exit: 'If Yes → RED (Stop)',
            tone: 'red'
          },
          {
            n: '4',
            short: 'Voice, image or likeness',
            q: 'Does it use a real person\'s voice, image or likeness without written consent?',
            detail: 'Cloning or using a real person\'s voice or likeness without documented, written consent is Red and can never be excepted. With written consent, it is at least Amber.',
            exit: 'No consent → RED · With consent → AMBER at least',
            tone: 'amber'
          },
          {
            n: '5',
            short: 'Cleared client / deliverable',
            q: 'Does it touch confidential content from a cleared client or produce a final deliverable?',
            detail: 'Work using confidential content from a cleared client or producing client- or learner-facing final deliverables requires Amber governance, SME review and documented sign-off.',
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
            eyebrow: 'Lesson 4 · Policy Section 4 and Appendix A (4 min)',
            title: 'Classify your use case',
            lead: 'Use the 5-question Practice Simulator to test scenarios, review the 6-step Appendix A Explorer and note how both relate to the separate official 16-question AI Risk Tiering Tool.'
          }),
          h(ctx.L2.Tabs, {
            label: 'Practice Simulator and Six-Step Explorer',
            onComplete: function () { ctx.markGateRequirement('tabs'); },
            items: [
              {
                label: 'Practice Simulator',
                rightSlot: h(ctx.L2.SimToolbarControls, null),
                body: h(ctx.L2.RiskSimulator, {
                  hideToolbar: true,
                  onComplete: function () { ctx.markGateRequirement('simulator'); }
                })
              },
              {
                label: 'Six-Step Explorer (Appendix A)',
                body: h(ctx.L2.DecisionFlow, {
                  label: 'G2: Interactive six-step zone check',
                  steps: steps,
                  onComplete: function () { ctx.markGateRequirement('steps'); }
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
      gateOnInteraction: true,
      gateRequirements: ['tabs'],
      gateHint: 'Visit all three case tabs to continue',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 4 · Policy Sections 6.7, 14 and 19',
            title: 'What happens next, and what can never be excepted',
            lead: 'Each zone triggers a clear governance path. Exceptions to Red require prior approval under Section 19—and four rules can never be excepted.'
          }),
          h('div', { className: 'ag-grid-3' },
            h('div', { className: 'ag-zone-card ag-zone-card--green', style: { padding: '14px 16px', gap: '8px' } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                h('img', { src: 'assets/flat/0.svg', alt: '', className: 'ag-zone-mini-shield', 'aria-hidden': 'true' }),
                h('span', { className: 'ag-zone-pill ag-zone-pill--green' }, 'If Green')
              ),
              h('p', { style: { margin: 0, fontSize: '14px', lineHeight: '20px' } },
                'Confirm with the Business Owner, check that the tool is approved, inform your team lead and register in the AI Inventory. Internal business info or deliverable influence also needs a documented assessment and IT/Information Security review.'
              )
            ),
            h('div', { className: 'ag-zone-card ag-zone-card--amber', style: { padding: '14px 16px', gap: '8px' } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                h('img', { src: 'assets/flat/1.svg', alt: '', className: 'ag-zone-mini-shield', 'aria-hidden': 'true' }),
                h('span', { className: 'ag-zone-pill ag-zone-pill--amber' }, 'If Amber')
              ),
              h('p', { style: { margin: 0, fontSize: '14px', lineHeight: '20px' } },
                'Obtain AI Review Group approval, documented human sign-off, designated authority approval and a Use Case Log entry. Draft client deliverables are Amber only if authorised through the assessment and approval process and recorded in the Client AI-Permission Register. Otherwise, they are Red.'
              )
            ),
            h('div', { className: 'ag-zone-card ag-zone-card--red', style: { padding: '14px 16px', gap: '8px' } },
              h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
                h('img', { src: 'assets/flat/2.svg', alt: '', className: 'ag-zone-mini-shield', 'aria-hidden': 'true' }),
                h('span', { className: 'ag-zone-pill ag-zone-pill--red' }, 'If Red')
              ),
              h('p', { style: { margin: 0, fontSize: '14px', lineHeight: '20px' } },
                'Stop immediately and ask the AI Review Group for an alternative. Any exception under Section 19 must be approved before the activity starts.'
              )
            )
          ),
          h('div', { className: 'ag-grid-2', style: { alignItems: 'stretch' } },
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
            h('section', { className: 'ag-ref-panel' },
              h('span', { className: 'ag-eyebrow' }, 'Case comparison · Select each tab'),
              h('h2', { className: 'ag-h3', style: { margin: '0 0 4px' } }, 'Classify these three cases'),
              h(ctx.L2.Tabs, {
                label: 'Three classification cases',
                onComplete: function () { ctx.markGateRequirement('tabs'); },
                items: [
                  {
                    label: 'Case A: Brainstorm titles',
                    body: h('div', null,
                      h('span', { className: 'ag-zone-pill ag-zone-pill--green', style: { marginBottom: '8px' } }, 'Green'),
                      h('p', { style: { margin: '6px 0 0', fontSize: '15px', lineHeight: '22px' } },
                        h('strong', null, '"Brainstorm course titles in Claude Enterprise": '),
                        'The tool is approved, no client confidential or Red-zone data is entered and a human reviews the ideas. Confirm with the Business Owner, inform your team lead and register it in the AI Inventory.'
                      )
                    )
                  },
                  {
                    label: 'Case B: Cleared SME quiz',
                    body: h('div', null,
                      h('span', { className: 'ag-zone-pill ag-zone-pill--amber', style: { marginBottom: '8px' } }, 'Amber'),
                      h('p', { style: { margin: '6px 0 0', fontSize: '15px', lineHeight: '22px' } },
                        h('strong', null, '"Generate quiz questions from a cleared client\'s SME deck": '),
                        'Touches confidential material from a cleared client and contributes to a deliverable. Requires a dedicated client Project, AI Review Group approval, SME validation, documented sign-off, designated authority approval and a Use Case Log entry.'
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
            eyebrow: 'Lesson 5 · Policy Sections 6.3, 6.4 and 6.5 (3 min)',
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
                h('p', { className: 'ag-ref-text', style: { marginBottom: '6px' } }, 'Claude Enterprise is approved for chat only: chat, Projects, file uploads with downloadable outputs and web search. It is approved for Learning Design Services and Marketing. Other teams must request it first.'),
                h('ul', { className: 'ag-zone-list' },
                  h('li', null, 'Chat and Projects (dedicated per client)'),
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
                  h('li', null, 'The Excel and PowerPoint add-ins (pending review)'),
                  h('li', null, 'Connectors (for example, Microsoft 365, Google Analytics and Search Console) and AI agents'),
                  h('li', null, 'Personal and free accounts, and free or public tools (for example, ChatGPT, Gemini and Perplexity)')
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
              h('div', { className: 'ag-tool-rows' },
                [
                  {
                    art: 'assets/flat/26.svg',
                    name: 'Claude Enterprise chat',
                    badge: 'Yes (approved teams)',
                    tone: 'green',
                    text: 'Chat, Projects, file uploads and short, focused web search are enabled for Learning Design Services and Marketing. Other teams must request access first.'
                  },
                  {
                    art: 'assets/flat/23.svg',
                    name: 'Claude in Chrome',
                    badge: 'No · Switched off',
                    tone: 'red',
                    text: 'Browser extensions and Claude in Chrome are disabled and not approved for company work.'
                  },
                  {
                    art: 'assets/flat/25.svg',
                    name: 'Personal Claude account',
                    badge: 'No · Prohibited',
                    tone: 'red',
                    text: 'Personal and free AI accounts are not permitted unless a prior written exception is granted by management and Information Security.'
                  },
                  {
                    art: 'assets/flat/24.svg',
                    name: 'A new connector',
                    badge: 'After change request',
                    tone: 'amber',
                    text: 'Connectors such as M365 or Google Analytics are switched off. Ask your team lead to submit a Section 6.5 change request and wait for approval.'
                  }
                ].map(function (item, idx) {
                  return h('article', { key: idx, className: 'ag-tool-row' },
                    h('img', { src: item.art, alt: '', className: 'ag-tool-row-art', 'aria-hidden': 'true' }),
                    h('div', { className: 'ag-tool-row-body' },
                      h('div', { className: 'ag-tool-row-head' },
                        h('strong', { className: 'ag-tool-row-name' }, item.name),
                        h('span', { className: 'ag-zone-pill ag-zone-pill--' + item.tone }, item.badge)
                      ),
                      h('p', { className: 'ag-ref-text', style: { margin: 0 } }, item.text)
                    )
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
      checkId: 'kc-l5',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'kc-l5',
          screenEyebrow: 'Lesson 5 · Knowledge check',
          screenTitle: 'Unlisted features and tools',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Knowledge check',
          scenario: h('aside', { className: 'ed-scenario-panel' },
            h('span', { className: 'ed-kicker' }, 'Workplace scenario'),
            h('img', {
              src: 'assets/flat/kc-l5-connector.jpg',
              alt: 'Approved workspace beside a locked unlisted AI connector',
              className: 'ed-scenario-img'
            }),
            h('p', { className: 'ed-prose', style: { fontSize: '15px', margin: 0 } },
              'You notice a new AI connector or browser add-in that could speed up your task, but it does not appear on the enabled list.'
            )
          ),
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
      gateOnInteraction: true,
      gateRequirements: ['steps'],
      gateHint: 'Visit all five workflow steps to continue',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 6 · Policy Sections 5 and 7 (3 min)',
            title: 'Client material and personal data',
            lead: 'Follow the five-step client-material workflow every time. One client, one Project.'
          }),
          h(ctx.L2.TimelineStepper, {
            label: 'G5: Client material workflow',
            onComplete: function () { ctx.markGateRequirement('steps'); },
            steps: [
              {
                label: 'Contract',
                art: 'assets/flat/3.svg',
                title: 'Check the contract for AI clauses',
                body: 'Verify whether the client contract permits, restricts or prohibits AI use before touching any client material.'
              },
              {
                label: 'Register',
                art: 'assets/flat/4.svg',
                title: 'Confirm the client on the Client AI-Permission Register',
                body: 'A client not on the register is not cleared, and its material is Red. Check any conditions on the register entry, for example, no upload of source files or limits on tools.'
              },
              {
                label: 'Dedicated Project',
                art: 'assets/flat/5.svg',
                title: 'Work only in that client\'s dedicated Project',
                body: 'Use that client\'s own Project on the approved platform. Never mix clients in one Project or chat—a campaign with several clients needs one Project per client. Share Projects only inside Aptara.'
              },
              {
                label: 'Review',
                art: 'assets/flat/6.svg',
                title: 'Review the output',
                body: 'Perform required human and SME review and record documented Amber sign-off before anything moves forward.'
              },
              {
                label: 'Deliver',
                art: 'assets/flat/7.svg',
                title: 'Deliver with required disclosure',
                body: 'Deliver only after sign-off and disclosure requirements are met.'
              }
            ]
          }),
          h('div', { className: 'ag-grid-2' },
            h(G.Callout, { tone: 'warn', title: 'Model training and vendor feedback' },
              'Do not use client content to train or improve general AI models without written client authorisation, a contract that allows it and Legal review. Never send conversations containing client material as vendor feedback or bug reports.'
            ),
            h(G.Callout, { tone: 'danger', title: 'Personal data and credentials' },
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
      checkId: 'kc-l6',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'kc-l6',
          screenEyebrow: 'Lesson 6 · Knowledge check',
          screenTitle: 'Client AI-Permission Register',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Knowledge check',
          scenario: h('aside', { className: 'ed-scenario-panel' },
            h('span', { className: 'ed-kicker' }, 'Workplace scenario'),
            h('img', {
              src: 'assets/flat/kc-l6-register.jpg',
              alt: 'Client AI-Permission Register showing an unlisted client warning',
              className: 'ed-scenario-img'
            }),
            h('p', { className: 'ed-prose', style: { fontSize: '15px', margin: 0 } },
              'A project team is under a tight deadline and wants to draft content from client material, but the client is not listed on the Client AI-Permission Register.'
            )
          ),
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
      gateOnInteraction: true,
      gateRequirements: ['accordion'],
      gateHint: 'Review all five topics to continue',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 7 · Policy Sections 8 to 13 (4 min)',
            title: 'Quality, accessibility, IP and disclosure',
            lead: 'Explore each of the five governance areas below—select a topic to review its full requirements.'
          }),
          h(ctx.L2.TopicExplorer, {
            label: 'Governance topics',
            onComplete: function () { ctx.markGateRequirement('accordion'); },
            topics: [
              {
                id: 'review',
                icon: 'check',
                short: '1. Review & Amber sign-off',
                title: '1. Review and Amber sign-off chain (G6)',
                body: 'AI output is a first draft. A named human reviews it before it moves to the next stage. Subject-matter experts (not only instructional designers) validate technical, medical, safety, legal or compliance content. Amber content needs a documented sign-off: reviewer name, date and confirmation that facts were checked against a source of truth, followed by AI Review Group and designated authority approval. Never use AI for final assessment items in certification or compliance-critical courses without SME and instructional design sign-off. AI is not the sole decider for consequential decisions. Keep version history of what AI made and what a human edited.',
                extra: h('div', { 'aria-label': 'Amber approval chain' },
                  h('div', { style: { fontSize: '12px', fontWeight: 700, color: 'var(--ink-2)', marginTop: '6px' } },
                    'Amber Approval & Validation Requirements (not interchangeable):'
                  ),
                  h('div', { className: 'ed-chain' },
                    h('div', { className: 'ed-chain-node' }, h('strong', null, '1. AI Draft + History'), h('span', null, 'Track AI draft vs. human edits')),
                    h('div', { className: 'ed-chain-node' }, h('strong', null, '2. Named Reviewer + SME'), h('span', null, 'SME required for compliance/tech/legal')),
                    h('div', { className: 'ed-chain-node' }, h('strong', null, '3. Documented Sign-off'), h('span', null, 'Name, date & source-of-truth check')),
                    h('div', { className: 'ed-chain-node' }, h('strong', null, '4. Group & Authority'), h('span', null, 'AI Review Group + designated authority'))
                  )
                )
              },
              {
                id: 'wcag',
                icon: 'sliders',
                short: '2. Accessibility (WCAG)',
                title: '2. Accessibility (WCAG)',
                body: 'Check AI-generated images, video and interactions against WCAG requirements—including alt text, captions, colour contrast and keyboard navigation. Always human-review captions and transcripts, and check outputs for stereotyping or bias.'
              },
              {
                id: 'ip',
                icon: 'file',
                short: '3. IP and copyright',
                title: '3. IP and copyright',
                body: 'Confirm the tool\'s IP terms before generating client deliverables. Check output for copyright infringement, leaked confidential information and made-up references. Avoid prompts that mimic a living artist, a copyrighted character or branded IP. Record which tools produced which deliverables.'
              },
              {
                id: 'voice',
                icon: 'user',
                short: '4. Voice, avatar & likeness',
                title: '4. Voice, avatar and likeness',
                body: 'Never clone a real person\'s voice or likeness without documented, written consent (without it, it is Red and can never be excepted). A fictional AI narrator needs no consent, but you must tell the client it is AI-generated.'
              },
              {
                id: 'disclosure',
                icon: 'book',
                short: '5. Disclosure to clients',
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
      checkId: 'kc-l7',
      gate: true,
      gateHint: 'Select an answer and submit',
      render: function (G, h, ctx) {
        return renderKC(G, h, ctx, {
          id: 'kc-l7',
          screenEyebrow: 'Lesson 7 · Knowledge check',
          screenTitle: 'Validating AI-drafted compliance content',
          screenLead: 'Select the best answer to continue.',
          kcEyebrow: 'Knowledge check',
          scenario: h('aside', { className: 'ed-scenario-panel' },
            h('span', { className: 'ed-kicker' }, 'Workplace scenario'),
            h('img', {
              src: 'assets/flat/kc-l7-sme.jpg',
              alt: 'Subject-matter expert reviewing an AI-drafted compliance quiz',
              className: 'ed-scenario-img'
            }),
            h('p', { className: 'ed-prose', style: { fontSize: '15px', margin: 0 } },
              'You used an approved AI tool to generate a first draft of quiz questions for a client\'s mandatory compliance course.'
            )
          ),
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
      gateOnInteraction: true,
      gateRequirements: ['steps'],
      gateHint: 'Visit all five response steps to continue',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 8 · Policy Sections 15, 20 and 2.4 (2 min)',
            title: 'When something goes wrong',
            lead: 'Recognise suspected AI incidents early and escalate without waiting to confirm severity.'
          }),
          h('section', { className: 'ag-incident-strip ag-incident-strip--flat', 'aria-label': 'Immediate reporting instructions' },
            h('div', { className: 'ag-incident-main' },
              h('img', { src: 'assets/flat/8.svg', alt: '', className: 'ag-incident-siren', 'aria-hidden': 'true' }),
              h('div', null,
                h('span', { className: 'ag-zone-pill ag-zone-pill--amber', style: { marginBottom: '6px' } }, 'Deadline: Within 24 hours at the latest'),
                h('h2', { className: 'ag-h2', style: { margin: '4px 0' } }, 'Report immediately'),
                h('p', { className: 'ag-ref-text' },
                  'Notify all three approved roles at once—do not wait to see how serious it is. ',
                  h('strong', null, 'Preserve evidence: '),
                  'Do not delete chats or files yourself—IT Security preserves evidence first. Asking questions never leads to blame.'
                )
              )
            ),
            h('div', { className: 'ag-incident-roles' },
              h('div', { className: 'ag-role-chip' },
                h('strong', null, '1. Team Lead'),
                h('span', null, 'First-line escalation and team coordination')
              ),
              h('div', { className: 'ag-role-chip' },
                h('strong', null, '2. AI Governance Owner'),
                h('span', null, 'Head of Operations, eLearning')
              ),
              h('div', { className: 'ag-role-chip' },
                h('strong', null, '3. Information Security'),
                h('span', null, 'Leads containment and evidence preservation')
              )
            )
          ),
          h(ctx.L2.TimelineStepper, {
            label: 'G7: 24-hour incident response timeline',
            onComplete: function () { ctx.markGateRequirement('steps'); },
            steps: [
              {
                label: 'Spot it (0h)',
                icon: 'flag',
                title: '1. Spot it — pause the workflow',
                body: 'As soon as you suspect an incident, stop using the workflow immediately.'
              },
              {
                label: 'Report (<24h)',
                icon: 'clock',
                title: '2. Report immediately (within 24 hours)',
                body: 'Notify your Team Lead, the AI Governance Owner and Information Security. Asking questions never leads to blame.'
              },
              {
                label: 'Contain',
                icon: 'shield',
                title: '3. Information Security leads containment',
                body: 'Information Security leads the technical investigation, evidence preservation and containment.'
              },
              {
                label: 'Legal notice',
                icon: 'book',
                title: '4. Legal decides on notification',
                body: 'Legal decides whether a client or regulator must be notified.'
              },
              {
                label: 'Learn',
                icon: 'check',
                title: '5. Lessons learned and accountability',
                body: 'Misuse can lead to loss of AI access or disciplinary action up to termination—but asking questions never leads to blame.'
              }
            ]
          }),
          h('details', { className: 'ag-incident-details' },
            h('summary', { className: 'ag-incident-summary' },
              h(G.Icon, { name: 'alertTriangle', size: 15 }),
              'What counts as an incident?'
            ),
            h('p', { className: 'ag-ref-text', style: { margin: '10px 0 0' } },
              'Client data in an unapproved tool; Red-zone data or a non-cleared client\'s material in any AI tool (without an approved exception); wrong or harmful AI content delivered to a client or learner; an IP or consent breach; a client complaint about undisclosed AI use; a compromised account; exposed credentials; or an unapproved feature or tool found in use.'
            )
          )
        );
      }
    },

    /* ===================== LESSON 9: Wrap-up (1 min) ===================== */
    {
      id: 's15-wrapup',
      gateVideo: true,
      topicId: 't9',
      type: 'content',
      gate: true,
      gateHint: 'Play the recap video to the end to continue',
      nextLabel: 'Continue',
      render: function (G, h, ctx) {
        return h(React.Fragment, null,
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 9 · Wrap-up (1 min)',
            title: 'Key takeaways and quick reference',
            lead: 'Watch the 52-second recap, grab the one-page Quick Card and review your reporting contacts before starting the assessment.'
          }),
          h('div', { className: 'ag-welcome-grid' },
            h(ctx.L2.VideoPlaceholder, {
              slotId: 'wistia-video-2',
              videoId: '7kn2o48z4d',
              embedUrl: 'https://fast.wistia.net/embed/iframe/7kn2o48z4d',
              posterUrl: 'assets/flat/badge19.svg',
              duration: '0:52',
              onComplete: ctx.markVideoComplete,
              timeoutMs: 12000,
              allowTranscriptCompletion: false,
              transcript: 'Course summary: Before using any AI tool, ask three questions\u2014is the tool approved, what data is involved, and who will see the output. Follow the 6-step check and the 16-question AI Risk Tiering Tool for real project work. Never place Red-zone data in unapproved tools, always document human review on Amber deliverables, and report any suspected incident immediately and within 24 hours.',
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
                  narration: 'Only use approved tools. Keep each client in its own Project. Do not enter credentials, personal data or material from a client not cleared for AI.'
                },
                {
                  visual: 'Clock showing 24 hours, then a speech bubble.',
                  narration: 'Always review AI output before it moves on. Report any incident within 24 hours. Asking a question will never get you blamed. It is better to be safe than sorry.'
                }
              ]
            }),
            h('aside', { className: 'ag-ref-panel', 'aria-label': 'Review and resources' },
              h('div', { className: 'ag-ref-section' },
                h('h2', { className: 'ag-ref-heading' }, h(G.Icon, { name: 'book', size: 15 }), 'Quick Reference Resources'),
                h('p', { className: 'ag-ref-text', style: { marginBottom: '10px' } },
                  'Keep the 3 Questions, 6-Step Check, Never-Excepted list and 24-hour reporting rules handy.'
                ),
                h('div', { className: 'ag-wrapup-zones', 'aria-label': 'Risk zones quick preview' },
                  h('span', { className: 'ag-zone-pill ag-zone-pill--green' }, 'Green · Low risk'),
                  h('span', { className: 'ag-zone-pill ag-zone-pill--amber' }, 'Amber · Controlled'),
                  h('span', { className: 'ag-zone-pill ag-zone-pill--red' }, 'Red · Not permitted')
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
      gateUntilAssessmentComplete: true,
      topicId: 't10',
      type: 'content',
      gateHint: 'Use Start assessment on this page. Continue unlocks after completing the assessment.',
      nextLabel: 'Continue',
      render: function (G, h, ctx) {
        return h('div', { className: 'ag-ass-intro-grid', 'aria-label': 'Assessment overview' },
          h('section', { className: 'ag-ass-intro-copy' },
            h('span', { className: 'ag-eyebrow' }, 'Lesson 10 / Assessment overview'),
            h('h1', { className: 'ag-display' }, 'Ready for the assessment?'),
            h('p', { style: { margin: 0, fontSize: '16px', lineHeight: '24px', color: 'var(--ink-secondary)', maxWidth: '54ch' } },
              'Check your understanding of the three risk zones, approved tools, client data handling, human review and 24-hour incident reporting.'
            ),
            h('dl', { className: 'ag-ass-stats' },
              h('div', { className: 'ag-ass-stat' }, h('dd', null, '8'), h('dt', null, 'Questions')),
              h('div', { className: 'ag-ass-stat' }, h('dd', null, '7 of 8'), h('dt', null, 'Pass · 88%')),
              h('div', { className: 'ag-ass-stat' }, h('dd', null, '5 min'), h('dt', null, 'Estimated'))
            ),
            h('p', { style: { margin: 0, fontSize: '14px', color: 'var(--ink-muted)' } },
              'Submit each response before moving to the next question. You can retake the assessment if you do not reach the pass mark.'
            ),
            h('div', { className: 'ag-done-actions', style: { marginTop: '4px' } },
              h(G.Button, {
                variant: 'primary',
                iconAfter: 'chevronRight',
                disabled: ctx.assessmentPassed,
                onClick: ctx.startAssessment
              }, 'Start assessment'),
              ctx.openQuickCard && h(G.Button, { variant: 'secondary', iconBefore: 'book', onClick: ctx.openQuickCard }, 'Review Quick Card')
            )
          ),
          h('aside', { className: 'ag-ass-intro-visual', 'aria-hidden': 'true' },
            h('img', { src: 'assets/flat/badge18.svg', alt: '', className: 'ag-ass-intro-core' }),
            h('span', { className: 'ed-launch-kicker' }, 'Using AI the Aptara Way'),
            h('strong', { style: { fontSize: '22px', color: '#FFFFFF' } }, 'Final assessment')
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
            { text: 'It takes the highest zone of any data it touches or any output it produces.', correct: true, why: 'Correct. The highest zone wins, and if you cannot classify it clearly, it is Red.' },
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
            { text: 'At least Amber, because the higher zone applies.', correct: true, why: 'Correct. Client material from a cleared client is Amber, and the highest zone wins.' },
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
            { text: 'A Red use that can never be excepted and an incident to report within 24 hours.', correct: true, why: 'Correct. Client confidential content in a public, free, personal or unapproved tool cannot be excepted and must be reported within 24 hours.' },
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
      checkId: 'q05',
      gate: true,
      gateHint: 'Select all that apply and submit',
      render: function (G, h, ctx) {
        var isLastQuiz = quizNumber('q05') === SCREENS.filter(isQuizScreen).length;
        return h('div', { className: 'ag-assessment-question' },
          h(G.ScreenHeader, {
            eyebrow: 'Lesson 10 · Assessment',
            title: 'Final Assessment',
            lead: isLastQuiz
              ? 'Select all options that apply, then submit to view your completion card.'
              : 'Select all options that apply, then select Submit.'
          }),
          h('div', { className: 'ed-quiz-layout' },
            renderQuizRail(h, ctx, 'q05'),
            h('div', { className: 'ed-quiz-main' },
              h(ctx.L2.MultiKnowledgeCheck, {
                key: 'q05',
                eyebrow: 'Multiple response',
                question: 'Select all Red-zone data.',
                initialChosen: ctx.kcResponses.q05 && ctx.kcResponses.q05.chosen,
                initialSubmitted: ctx.kcResponses.q05 && ctx.kcResponses.q05.submitted,
                hideAnswerFeedback: true,
                options: quizOptions('q05', [
                  { text: 'Learner completion records', correct: true },
                  { text: 'An API key', correct: true },
                  { text: 'Aptara\'s own storyboard template', correct: false },
                  { text: 'An internal strategy paper', correct: true },
                  { text: 'Public or generic content', correct: false }
                ]),
                feedbackCorrect: 'Correct. Personal data, credentials and internal strategy documents are Red. Aptara templates and public content are Green.',
                feedbackIncorrect: 'Not quite. Personal data (learner completion records), credentials (an API key) and internal strategy documents are Red. Aptara templates and public content are Green.',
                onSelectionChange: function (chosen) {
                  ctx.updateKCResponse('q05', { chosen: chosen, submitted: false });
                },
                onSubmitResult: function (isCorrect, chosen) {
                  ctx.recordAssessment('q05', isCorrect, 8, { chosen: chosen, submitted: true });
                }
              }),
              assessmentNavigation(G, h, ctx, 'q05')
            )
          )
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
            { text: 'Delete the chat and say nothing.', why: 'Do not delete chats or files yourself, because IT Security preserves evidence first.' },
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
        var res = ctx.assessmentResult || { status: 'incomplete', score: null, complete: false };
        var isComplete = res.complete && typeof res.score === 'number' && Number.isFinite(res.score);
        var passed = isComplete && res.status === 'passed';
        var isFailed = isComplete && res.status === 'failed';
        var isLMS = Boolean(global.AIGovStorage && global.AIGovStorage.isLMSConnected());
        var lmsSaveOk = !isLMS || (ctx.lmsSaveOk !== false && !ctx.lmsWriteBlocked);
        var lmsSaved = !isLMS || (lmsSaveOk && (passed ? Boolean(ctx.lmsCompletionCommitted) : Boolean(ctx.lmsScoreCommitted)));
        var statusMsg = !isComplete
          ? 'Complete all 8 assessment questions to view your score and completion status.'
          : isFailed
            ? (lmsSaved
              ? ('You scored ' + res.score + '%. You need 7 of 8 correct to pass. Retake the assessment.')
              : 'Your score hasn\u2019t been saved to the LMS yet. Check your connection and retry.')
            : isLMS
              ? (lmsSaved
                ? 'Your progress and assessment score have been recorded in your LMS.'
                : 'Your passing score hasn\u2019t been saved to the LMS yet. Check your connection and retry.')
              : 'Standalone preview: Progress is saved in this browser. Launch from your LMS to record completion and generate your certificate.';

        return h('div', { className: 'ed-cover-wrap ed-cover-wrap--midnight', 'aria-label': 'Course completion summary' },
          h('div', { className: 'ed-midnight-top' },
            h(ctx.L2.AptaraLogo, { large: true }),
            h('span', { className: 'ed-midnight-sep', 'aria-hidden': 'true' }),
            h(ctx.L2.AIGovLogo, { large: true }),
            h('span', { className: 'ed-midnight-sep', 'aria-hidden': 'true' }),
            h('span', { className: 'ed-midnight-tag' }, 'Using AI the Aptara Way')
          ),
          h('section', { className: 'ed-launch-grid' },
            h('div', { className: 'ed-launch-copy' },
              h('span', { className: 'ed-launch-kicker' },
                !isComplete ? 'Assessment status' : (passed ? 'Assessment passed' : 'Assessment result')
              ),
              h('h1', { className: 'ed-launch-title' },
                !isComplete
                  ? h(React.Fragment, null, 'Assessment not', h('br', null), h('span', { className: 'ed-launch-title-accent' }, 'completed.'))
                  : passed
                    ? h(React.Fragment, null, 'Course', h('br', null), h('span', { className: 'ed-launch-title-accent' }, 'complete.'))
                    : h(React.Fragment, null, 'Not passed', h('br', null), h('span', { className: 'ed-launch-title-accent' }, 'yet.'))
              ),
              h('p', { className: 'ed-completion-course-name' }, 'AI Governance Training'),
              h('p', { className: 'ed-launch-subtitle' }, statusMsg),
              h('div', { className: 'ed-launch-meta' },
                isComplete && h(React.Fragment, null,
                  h('span', { className: 'ed-launch-plain-item' }, h(G.Icon, { name: passed ? 'award' : 'alert', size: 15 }), res.score + '%'),
                  h('span', { className: 'ed-launch-dot', 'aria-hidden': 'true' }, '·')
                ),
                h('span', { className: 'ed-launch-plain-item' }, 'Pass mark 88% (7 of 8)'),
                h('span', { className: 'ed-launch-dot', 'aria-hidden': 'true' }, '·'),
                h('span', { className: 'ed-launch-plain-item' }, 'Estimated duration: 30 min')
              ),
              h('div', { className: 'ed-launch-cta', style: { display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' } },
                !isComplete && h('button', { type: 'button', className: 'ed-launch-start ed-launch-start--yellow', onClick: ctx.startAssessment },
                  'Go to assessment',
                  h(G.Icon, { name: 'chevronRight', size: 18 })
                ),
                isFailed && h('button', { type: 'button', className: 'ed-launch-start ed-launch-start--yellow', onClick: ctx.resetAssessment },
                  'Retake assessment',
                  h(G.Icon, { name: 'chevronRight', size: 18 })
                ),
                isComplete && !lmsSaved && h('button', {
                  type: 'button',
                  className: 'ed-launch-start ed-launch-start--yellow',
                  onClick: function () { if (ctx.retryLMSSave) ctx.retryLMSSave(); }
                },
                  'Retry save',
                  h(G.Icon, { name: 'rotateCcw', size: 18 })
                ),
                passed && lmsSaved && ctx.completionRecord && ctx.completionRecord.issuedAt && ctx.completionRecord.certificateId && h(React.Fragment, null,
                  !ctx.isLMSNameLocked && h('label', { className: 'cert-name-field' },
                    h('span', { className: 'sr-only' }, 'Full name for certificate'),
                    h('input', {
                      type: 'text',
                      className: 'cert-name-input',
                      placeholder: 'Enter your full name for certificate',
                      value: ctx.learnerName || '',
                      onChange: function (e) { ctx.setLearnerName(e.target.value); },
                      'aria-label': 'Full name for certificate'
                    })
                  ),
                  h('button', {
                    type: 'button',
                    className: 'ed-launch-start ed-launch-start--yellow',
                    disabled: !String(ctx.learnerName || '').trim(),
                    onClick: function () { ctx.openCertificate(); }
                  },
                    'View / Download Certificate',
                    h(G.Icon, { name: 'award', size: 18 })
                  )
                ),
                passed && (!ctx.completionRecord || !ctx.completionRecord.issuedAt || !ctx.completionRecord.certificateId) && h('p', {
                  className: 'cert-record-error',
                  role: 'alert'
                }, 'Completion date or certificate ID could not be resolved. Your passing score is saved; relaunch from your LMS or contact support.'),
                h('button', {
                  type: 'button',
                  className: 'ed-launch-secondary',
                  onClick: ctx.reviewCourse
                },
                  'Review the course',
                  h(G.Icon, { name: 'chevronRight', size: 18 })
                )
              )
            ),
            isComplete
              ? h(ctx.L2.CompletionEmblem, { passed: passed })
              : h('div', { className: 'ed-flat-cover-art', 'aria-hidden': 'true' },
                h('img', { src: 'assets/flat/badge18.svg', alt: '', className: 'ed-flat-badge17' })
              )
          ),
          h('section', { className: 'ed-essentials-strip ed-essentials-strip--quiet', 'aria-label': 'Course essentials' },
            h('div', { className: 'ed-ess-cell' }, h('span', { className: 'ed-ess-label' }, 'Audience'), h('span', { className: 'ed-ess-val' }, 'Staff, contractors and freelancers')),
            h('div', { className: 'ed-ess-cell' }, h('span', { className: 'ed-ess-label' }, 'Risk zones'), h('span', { className: 'ed-ess-val' }, 'Green · Amber · Red')),
            h('div', { className: 'ed-ess-cell' }, h('span', { className: 'ed-ess-label' }, 'Approved platform'), h('span', { className: 'ed-ess-val' }, 'Claude Enterprise')),
            h('div', { className: 'ed-ess-cell' }, h('span', { className: 'ed-ess-label' }, 'Incident reporting'), h('span', { className: 'ed-ess-val' }, 'Within 24 hours'))
          )
        );
      }
    }
  ];

  global.AIGovCourse = {
    title: 'AI Governance Training',
    passMark: 88,
    totalQuestions: 8,
    shuffleAssessment: shuffleAssessment,
    quickCard: QUICK_CARD,
    topics: TOPICS,
    screens: SCREENS
  };
})(window);
