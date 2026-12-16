/* ==========================================================================
   Phase A Prototype — Approved Course Content for P01–P06 (Isolated)
   No SCORM/LMS calls. Test-only prototype data.
   ========================================================================== */

(function (global) {
  'use strict';

  var SCREENS = [
    {
      id: 'P01',
      sourceId: 's00-cover',
      sourceNumber: 'Screen 1 of 26',
      lesson: '1. Welcome',
      title: 'Course Cover',
      gate: false
    },
    {
      id: 'P02',
      sourceId: 's03-zones-overview',
      sourceNumber: 'Screen 4 of 26',
      lesson: '3. The three zones',
      title: 'The three zones: Green, Amber and Red',
      gate: true,
      gateHint: 'Visit all three tabs to continue'
    },
    {
      id: 'P03',
      sourceId: 's06-six-step',
      sourceNumber: 'Screen 7 of 26',
      lesson: '4. Classify your use case',
      title: 'Classify your use case',
      gate: false
    },
    {
      id: 'P04',
      sourceId: 's12-quality-ip',
      sourceNumber: 'Screen 13 of 26',
      lesson: '7. Quality, accessibility, IP and disclosure',
      title: 'Quality, accessibility, IP and disclosure',
      gate: true,
      gateHint: 'Review all five topics to continue'
    },
    {
      id: 'P05',
      sourceId: 's05-zones-kc',
      sourceNumber: 'Screen 6 of 26',
      lesson: '3. The three zones',
      title: 'Applying the highest-zone rule',
      gate: true,
      gateHint: 'Select an answer and submit'
    },
    {
      id: 'P06',
      sourceId: 's20-q05 (with s16-q01 variation)',
      sourceNumber: 'Screen 22 of 26 (and Screen 18 variation)',
      lesson: '10. Final assessment',
      title: 'Final Assessment',
      gate: true,
      gateHint: 'Select all that apply and submit'
    }
  ];

  var ZONES_G1 = [
    {
      tone: 'green',
      badge: 'Green · Low risk',
      summary: 'Internal or non-confidential work, no client or learner data, with human review.',
      examples: 'Brainstorming, internal research, internal emails, grammar corrections, first-draft scripts from non-confidential input.',
      approval: 'Confirm with the Business Owner, check that the tool is approved, inform your team lead and register it in the AI Inventory.'
    },
    {
      tone: 'amber',
      badge: 'Amber · Controlled',
      summary: 'Confidential material from a client cleared for AI; client- or learner-facing final deliverables; material client impact; significant automation.',
      examples: 'AI voice/avatar narration for final courses, quiz generation, processing client SME material.',
      approval: 'Needs AI Review Group approval, a documented human sign-off and final approval by the designated authority.'
    },
    {
      tone: 'red',
      badge: 'Red · Not permitted',
      summary: 'Not permitted unless an applicable policy exception is approved beforehand. Stop immediately and ask the AI Review Group for an alternative.',
      examples: 'Client confidential data in public AI tools, material from a client not cleared, AI-only pass/fail decisions, personal or free AI accounts.',
      approval: 'Never excepted (Section 19): breaking law/contracts, client confidential content in public/free/personal tools, credentials/keys, or real person likeness without written consent.'
    }
  ];

  var DATA_MAP_G3 = [
    {
      tone: 'green',
      badge: 'Green Data',
      items: [
        'Aptara templates and methods',
        'Public or generic content',
        'Anonymised drafts'
      ]
    },
    {
      tone: 'amber',
      badge: 'Amber Data',
      items: [
        'Material from a client cleared on the Client AI-Permission Register',
        'Authorised draft client deliverables'
      ]
    },
    {
      tone: 'red',
      badge: 'Red Data',
      items: [
        'Personal data (learner records, lead lists, HR data) and health data',
        'Credentials, API keys, secrets and tokens',
        'Financial data, client contracts and source code as input',
        'Internal strategy and policy documents',
        'Material from any client not cleared and unauthorised draft deliverables'
      ]
    }
  ];

  var CORE_RULES = [
    {
      num: '01',
      title: 'Highest zone wins',
      tone: 'neutral',
      badge: 'Classification rule',
      body: 'The highest zone of any data a use case touches or any output it produces determines its zone. A Green example is Green only if all its content is Green.'
    },
    {
      num: '02',
      title: 'Not sure = Red',
      tone: 'red',
      badge: 'Uncertainty rule',
      body: 'If a use case cannot be clearly classified, treat it as Red and ask your team lead or the AI Review Group.'
    },
    {
      num: '03',
      title: 'Amber input stays Amber',
      tone: 'amber',
      badge: 'Output inheritance rule',
      body: 'AI output made from Amber material is itself Amber. For example, a meeting summary that includes a cleared client\'s confidential slide is Amber.'
    }
  ];

  var APPENDIX_A_STEPS = [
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

  var QUALITY_TOPICS = [
    {
      id: 'review',
      icon: 'check',
      short: 'Review & Amber sign-off',
      title: '1. Review and Amber sign-off chain (G6)',
      body: 'AI output is a first draft. A named human reviews it before it moves to the next stage. Subject-matter experts (not only instructional designers) validate technical, medical, safety, legal or compliance content. Amber content needs a documented sign-off: reviewer name, date and confirmation that facts were checked against a source of truth, followed by AI Review Group and designated authority approval. Never use AI for final assessment items in certification or compliance-critical courses without SME and instructional design sign-off. AI is not the sole decider for consequential decisions. Keep version history of what AI made and what a human edited.',
      hasChain: true
    },
    {
      id: 'accessibility',
      icon: 'shield',
      short: 'Accessibility (WCAG)',
      title: '2. Accessibility (WCAG)',
      body: 'Check AI-generated images, video and interactions against WCAG requirements—including alt text, captions, colour contrast and keyboard navigation. Always human-review captions and transcripts, and check outputs for stereotyping or bias.'
    },
    {
      id: 'ip',
      icon: 'file',
      short: 'IP and copyright',
      title: '3. IP and copyright',
      body: 'Confirm the tool\'s IP terms before generating client deliverables. Check output for copyright infringement, leaked confidential information and made-up references. Avoid prompts that mimic a living artist, a copyrighted character or branded IP. Record which tools produced which deliverables.'
    },
    {
      id: 'voice',
      icon: 'user',
      short: 'Voice, avatar and likeness',
      title: '4. Voice, avatar and likeness',
      body: 'Never clone a real person\'s voice or likeness without documented, written consent (without it, it is Red and can never be excepted). A fictional AI narrator needs no consent, but you must tell the client it is AI-generated.'
    },
    {
      id: 'disclosure',
      icon: 'alert',
      short: 'Disclosure to clients',
      title: '5. Disclosure to clients',
      body: 'Tell clients the general role of AI at proposal or kick-off, not after delivery. Follow any client-specific disclosure format. When in doubt, disclose. Where Sections 9, 10 and 13 differ, follow the one asking for more disclosure.'
    }
  ];

  var P05_KC = {
    question: 'A meeting summary includes a client\'s confidential slide. Which zone applies?',
    options: [
      {
        text: 'Green, because a meeting summary is an internal document',
        why: 'A Green example is Green only if all its content is Green. Including Amber content raises the zone.'
      },
      {
        text: 'At least Amber (the higher zone applies), and only if the client is cleared',
        correct: true,
        why: 'Correct. The highest zone wins, and AI output made from Amber material is itself Amber—provided the client is cleared on the register.'
      },
      {
        text: 'It depends on how many sentences come from the slide',
        why: 'Volume does not lower the zone; any confidential client material triggers Amber (or Red if not cleared).'
      }
    ]
  };

  var P06_MULTI = {
    eyebrow: 'Question 5 of 8 · Multiple response',
    lead: 'Select all options that apply, then select Submit.',
    question: 'Select all Red-zone data.',
    options: [
      { text: 'Learner completion records', correct: true },
      { text: 'An API key', correct: true },
      { text: 'Aptara\'s own storyboard template', correct: false },
      { text: 'An internal strategy paper', correct: true },
      { text: 'Public or generic content', correct: false }
    ]
  };

  var P06_SINGLE_VARIATION = {
    eyebrow: 'Question 1 of 8 · Single response variation (Screen 18)',
    lead: 'Select the best answer, then select Submit.',
    question: 'How is a use case\'s zone decided?',
    options: [
      { text: 'It takes the highest zone of any data it touches or any output it produces.', correct: true },
      { text: 'By the tool you use.', correct: false },
      { text: 'By the team that owns it.', correct: false },
      { text: 'By the average of its data zones.', correct: false }
    ]
  };

  var QUICK_CARD = {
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
      headline: 'Report immediately (deadline: within 24 hours)',
      roles: [
        'Team Lead (first point for questions & Section 6.5 change requests)',
        'AI Governance Owner (Head of Operations, eLearning)',
        'Information Security (leads containment & evidence preservation)'
      ],
      evidence: 'Do not delete chats or files yourself; IT Security preserves evidence first. Asking questions never leads to blame.'
    }
  };

  global.AIGovProtoData = {
    screens: SCREENS,
    zonesG1: ZONES_G1,
    dataMapG3: DATA_MAP_G3,
    coreRules: CORE_RULES,
    appendixASteps: APPENDIX_A_STEPS,
    qualityTopics: QUALITY_TOPICS,
    p05KC: P05_KC,
    p06Multi: P06_MULTI,
    p06Single: P06_SINGLE_VARIATION,
    quickCard: QUICK_CARD
  };
})(window);
