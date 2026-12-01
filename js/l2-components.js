/* ==========================================================================
   AI Governance Training — L2 eLearning Components (React 18, zero-build)
   Provides: Tabs, FlipCards, TimelineStepper, DragDrop (accessible)
   ========================================================================== */

(function (global) {
  'use strict';

  var h = React.createElement;
  var useState = React.useState;
  var G = global.AIGov;

  /* ---------- Tabs ---------- */
  function Tabs(p) {
    var items = p.items || [];
    var s = useState(0), active = s[0], setActive = s[1];

    function onKeyDown(e, idx) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActive((idx + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActive((idx - 1 + items.length) % items.length);
      }
    }

    return h('div', { className: 'ag-tabs' },
      h('div', { className: 'ag-tablist', role: 'tablist', 'aria-label': p.label || 'Topics' },
        items.map(function (item, idx) {
          var selected = idx === active;
          return h('button', {
            key: idx,
            type: 'button',
            role: 'tab',
            id: 'tab-' + idx,
            className: 'ag-tab',
            'aria-selected': selected,
            'aria-controls': 'tabpanel-' + idx,
            tabIndex: selected ? 0 : -1,
            onClick: function () { setActive(idx); },
            onKeyDown: function (e) { onKeyDown(e, idx); }
          }, item.label);
        })
      ),
      items.map(function (item, idx) {
        return h('div', {
          key: idx,
          role: 'tabpanel',
          id: 'tabpanel-' + idx,
          'aria-labelledby': 'tab-' + idx,
          className: 'ag-tabpanel',
          hidden: idx !== active
        }, item.body);
      })
    );
  }

  /* ---------- FlipCards ---------- */
  function FlipCards(p) {
    var cards = p.cards || [];
    var s = useState({}), flipped = s[0], setFlipped = s[1];

    function toggle(idx) {
      setFlipped(function (prev) {
        var next = Object.assign({}, prev);
        next[idx] = !next[idx];
        return next;
      });
    }

    return h('div', { className: 'ag-flip-grid' + (p.className ? ' ' + p.className : '') },
      cards.map(function (c, idx) {
        var isFlipped = !!flipped[idx];
        return h('button', {
          key: idx,
          type: 'button',
          className: 'ag-flip-btn',
          'aria-pressed': isFlipped,
          onClick: function () { toggle(idx); }
        },
          h('div', null,
            h('span', { className: 'ag-eyebrow' }, isFlipped ? (c.backLabel || 'Governance reality') : (c.frontLabel || 'Common assumption')),
            h('h3', { className: 'ag-flip-title', style: { marginTop: '8px' } }, isFlipped ? c.backTitle : c.frontTitle),
            isFlipped && c.backBody && h('p', { className: 'ag-flip-body', style: { marginTop: '8px' } }, c.backBody),
            !isFlipped && c.frontBody && h('p', { className: 'ag-flip-body', style: { marginTop: '8px' } }, c.frontBody)
          ),
          h('span', { className: 'ag-flip-hint' }, isFlipped ? 'Select to flip back' : 'Select to reveal')
        );
      })
    );
  }

  /* ---------- TimelineStepper ---------- */
  function TimelineStepper(p) {
    var steps = p.steps || [];
    var s = useState(0), current = s[0], setCurrent = s[1];
    var step = steps[current] || {};

    return h('div', { className: 'ag-stepper' },
      h('div', { className: 'ag-stepper-nav', role: 'navigation', 'aria-label': p.label || 'Process steps' },
        steps.map(function (st, idx) {
          return h('button', {
            key: idx,
            type: 'button',
            className: 'ag-step-btn',
            'aria-current': idx === current ? 'step' : undefined,
            onClick: function () { setCurrent(idx); }
          },
            h('span', { className: 'ag-step-num' }, String(idx + 1)),
            h('span', null, st.label)
          );
        })
      ),
      h('div', { className: 'ag-step-panel', role: 'region', 'aria-live': 'polite' },
        h('h3', { className: 'ag-h3' }, step.title),
        h('p', { style: { margin: '8px 0 0' } }, step.body)
      )
    );
  }

  /* ---------- DragDrop (HTML5 DnD + Keyboard/Click-to-Assign) ---------- */
  function DragDrop(p) {
    var items = p.items || [];
    var zones = p.zones || [];
    var selState = useState(null), selectedId = selState[0], setSelectedId = selState[1];
    var placeState = useState({}), placements = placeState[0], setPlacements = placeState[1];
    var overState = useState(null), overZone = overState[0], setOverZone = overState[1];
    var subState = useState(false), submitted = subState[0], setSubmitted = subState[1];

    var unplaced = items.filter(function (it) { return !placements[it.id]; });
    var allPlaced = unplaced.length === 0 && items.length > 0;

    function assign(itemId, zoneId) {
      if (!itemId) return;
      setSubmitted(false);
      setPlacements(function (prev) {
        var next = Object.assign({}, prev);
        if (zoneId) {
          next[itemId] = zoneId;
        } else {
          delete next[itemId];
        }
        return next;
      });
      setSelectedId(null);
    }

    function check() {
      setSubmitted(true);
      var allRight = items.every(function (it) { return placements[it.id] === it.zone; });
      if (p.onComplete) p.onComplete(allRight);
    }

    function reset() {
      setPlacements({});
      setSelectedId(null);
      setSubmitted(false);
    }

    var allCorrect = submitted && items.every(function (it) { return placements[it.id] === it.zone; });

    return h('div', { className: 'ag-dnd' },
      h('div', null,
        h('span', { className: 'ag-eyebrow' }, p.eyebrow || 'Categorise'),
        h('p', { style: { margin: '6px 0 0', fontWeight: 600 } }, p.prompt || 'Drag each item into the matching category, or select an item and then select a category.')
      ),

      h('div', {
        className: 'ag-dnd-bank',
        'aria-label': 'Unassigned items',
        onDragOver: function (e) { e.preventDefault(); },
        onDrop: function (e) {
          e.preventDefault();
          var id = e.dataTransfer.getData('text/plain');
          assign(id, null);
        }
      },
        unplaced.length === 0
          ? h('span', { style: { color: 'var(--ink-muted)', fontSize: '15px', alignSelf: 'center' } }, 'All items assigned. Select Check answers below.')
          : unplaced.map(function (it) {
            var isSel = selectedId === it.id;
            return h('button', {
              key: it.id,
              type: 'button',
              draggable: true,
              className: 'ag-dnd-chip' + (isSel ? ' is-selected' : ''),
              'aria-pressed': isSel,
              onDragStart: function (e) { e.dataTransfer.setData('text/plain', it.id); setSelectedId(it.id); },
              onClick: function () { setSelectedId(isSel ? null : it.id); }
            }, it.label);
          })
      ),

      h('div', { className: 'ag-dnd-zones' },
        zones.map(function (z) {
          var zoneItems = items.filter(function (it) { return placements[it.id] === z.id; });
          var toneClass = z.tone ? (' ag-dnd-zone--' + z.tone) : '';
          return h('div', {
            key: z.id,
            className: 'ag-dnd-zone' + toneClass + (overZone === z.id ? ' is-over' : ''),
            onDragOver: function (e) { e.preventDefault(); setOverZone(z.id); },
            onDragLeave: function () { setOverZone(null); },
            onDrop: function (e) {
              e.preventDefault();
              setOverZone(null);
              var id = e.dataTransfer.getData('text/plain') || selectedId;
              assign(id, z.id);
            }
          },
            h('button', {
              type: 'button',
              className: 'ag-dnd-zone-btn',
              onClick: function () { if (selectedId) assign(selectedId, z.id); }
            },
              h('span', null, z.title),
              selectedId
                ? h('span', { style: { fontSize: '13px', color: 'var(--charter)' } }, 'Place here')
                : h('span', { className: 'ag-dnd-count' }, String(zoneItems.length))
            ),
            h('div', { className: 'ag-dnd-placed' },
              zoneItems.map(function (it) {
                return h('button', {
                  key: it.id,
                  type: 'button',
                  className: 'ag-dnd-chip',
                  title: 'Select to move back to bank',
                  onClick: function () { assign(it.id, null); }
                },
                  h('span', { style: { flex: 1 } }, it.label),
                  h(G.Icon, { name: 'x', size: 14 })
                );
              })
            )
          );
        })
      ),

      h('div', { className: 'ag-row' },
        h(G.Button, { variant: 'primary', disabled: !allPlaced, onClick: check }, 'Check answers'),
        h(G.Button, { variant: 'secondary', onClick: reset }, 'Reset')
      ),

      submitted && h(G.Feedback, { correct: allCorrect },
        allCorrect
          ? (p.feedbackCorrect || 'Correct. Every item is matched to the right governance category.')
          : (p.feedbackIncorrect || 'Not quite. Review the items and try moving any mismatched cards.')
      )
    );
  }

  /* ---------- VideoPlaceholder (Wistia embed) ---------- */
  function VideoPlaceholder(p) {
    return h('div', {
      className: 'ag-video-card',
      'data-wistia-slot': p.slotId || 'wistia-video'
    },
      p.embedUrl
        ? h('div', { className: 'ag-video-embed' },
          h('iframe', {
            src: p.embedUrl,
            title: p.title || 'Course video',
            className: 'ag-video-iframe',
            allow: 'autoplay; fullscreen',
            allowFullScreen: true
          })
        )
        : h('div', { className: 'ag-video-stage' },
          h('span', { className: 'ag-video-badge' },
            h(G.Icon, { name: 'play', size: 14 }),
            p.badge || 'Wistia Video Placeholder'
          ),
          h('h2', { className: 'ag-video-title' }, p.title),
          h('p', { className: 'ag-video-note' },
            p.description || 'Insert your Wistia embed code or iframe here once the video is published.'
          ),
          p.meta && h('span', {
            style: { fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--ink-muted)' }
          }, p.meta)
        )
    );
  }

  /* ---------- MultiKnowledgeCheck (Multiple-response checkboxes) ---------- */
  function MultiKnowledgeCheck(p) {
    var options = p.options || [];
    var selState = useState({}), chosen = selState[0], setChosen = selState[1];
    var subState = useState(false), submitted = subState[0], setSubmitted = subState[1];

    var anyChosen = Object.keys(chosen).some(function (k) { return chosen[k]; });
    var isCorrect = submitted && options.every(function (o, i) {
      return Boolean(o.correct) === Boolean(chosen[i]);
    });

    function toggle(idx) {
      if (submitted) return;
      setChosen(function (prev) {
        var next = Object.assign({}, prev);
        next[idx] = !next[idx];
        return next;
      });
    }

    function onSubmit(e) {
      e.preventDefault();
      if (!anyChosen) return;
      setSubmitted(true);
      var allRight = options.every(function (o, i) {
        return Boolean(o.correct) === Boolean(chosen[i]);
      });
      if (p.onSubmitResult) p.onSubmitResult(allRight);
    }

    return h('form', { className: 'ag-kc', onSubmit: onSubmit },
      h('fieldset', null,
        h('legend', null,
          h('span', { className: 'ag-eyebrow' }, p.eyebrow || 'Knowledge check'),
          h('span', { className: 'ag-kc-q' }, p.question)
        ),
        h('div', { className: 'ag-kc-options' },
          options.map(function (o, i) {
            var isPicked = Boolean(chosen[i]);
            var state = '';
            if (submitted) {
              if (o.correct) state = 'is-correct';
              else if (isPicked) state = 'is-incorrect';
            }
            return h('label', {
              key: i,
              className: 'ag-choice' + (isPicked ? ' is-chosen' : '') + (state ? ' ' + state : '')
            },
              h('input', {
                type: 'checkbox',
                checked: isPicked,
                disabled: submitted,
                onChange: function () { toggle(i); }
              }),
              h('span', { className: 'ag-choice-mark', 'aria-hidden': 'true' }, String.fromCharCode(65 + i)),
              h('span', { className: 'ag-choice-text' }, o.text),
              submitted && o.correct && h('span', { className: 'ag-choice-tag' },
                h(G.Icon, { name: 'check', size: 16 }),
                'Required'
              )
            );
          })
        )
      ),
      submitted
        ? h(G.Feedback, { correct: isCorrect }, isCorrect ? p.feedbackCorrect : p.feedbackIncorrect)
        : h('div', { className: 'ag-kc-actions' },
          h(G.Button, { variant: 'primary', type: 'submit', disabled: !anyChosen }, 'Submit')
        )
    );
  }

  /* ---------- AptaraLogo (Light / Dark SVG switcher) ---------- */
  function AptaraLogo(p) {
    var cls = 'ag-aptara-img' + (p && p.large ? ' ag-aptara-img--lg' : '');
    return h('span', { className: 'ag-aptara-lockup' },
      h('img', { src: 'assets/aptara-logo.svg', alt: 'Aptara', className: cls + ' ag-aptara-img--light' }),
      h('img', { src: 'assets/aptara-logo-reverse.svg', alt: 'Aptara', className: cls + ' ag-aptara-img--dark' })
    );
  }

  /* ---------- DecisionFlow (Interactive 6-Step Appendix A Explorer) ---------- */
  function DecisionFlow(p) {
    var steps = p.steps || [];
    var s = useState(0), active = s[0], setActive = s[1];
    var cur = steps[active] || {};

    return h('div', { className: 'ag-decision', 'aria-label': p.label || 'Decision flow' },
      h('div', { className: 'ag-decision-steps', role: 'navigation', 'aria-label': 'Decision steps' },
        steps.map(function (st, idx) {
          return h('button', {
            key: st.n || idx,
            type: 'button',
            className: 'ag-decision-btn',
            'aria-current': idx === active ? 'step' : undefined,
            onClick: function () { setActive(idx); }
          },
            h('span', { className: 'ag-flow-num' }, st.n || String(idx + 1)),
            h('span', { style: { flex: 1 } }, st.short || st.q)
          );
        })
      ),
      h('div', { className: 'ag-decision-detail', role: 'region', 'aria-live': 'polite' },
        h('div', null,
          h('span', { className: 'ag-eyebrow' }, 'Step ' + (cur.n || (active + 1)) + ' of ' + steps.length),
          h('h3', { className: 'ag-h3', style: { margin: '8px 0 12px' } }, cur.q),
          cur.detail && h('p', { style: { margin: '0 0 16px', fontSize: '16px', lineHeight: '24px', color: 'var(--ink)' } }, cur.detail),
          cur.exit && h('span', { className: 'ag-zone-pill ag-zone-pill--' + (cur.tone || 'red') }, cur.exit)
        ),
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', paddingTop: '12px', borderTop: '1px solid var(--line)' } },
          h(G.Button, {
            variant: 'secondary',
            disabled: active === 0,
            onClick: function () { setActive(Math.max(0, active - 1)); }
          }, 'Previous step'),
          h(G.Button, {
            variant: 'primary',
            disabled: active >= steps.length - 1,
            onClick: function () { setActive(Math.min(steps.length - 1, active + 1)); }
          }, 'Next step')
        )
      )
    );
  }

  /* ---------- RiskSimulator (Interactive Appendix A Practice Simulator) ---------- */
  function RiskSimulator() {
    var emptyState = {
      toolOk: null,
      redData: null,
      noReview: null,
      likeness: null,
      clientWork: null
    };
    var s = useState(emptyState);
    var state = s[0], setState = s[1];

    function setField(key, val) {
      setState(function (prev) {
        var next = Object.assign({}, prev);
        next[key] = val;
        return next;
      });
    }

    var allAnswered = Boolean(state.toolOk && state.redData && state.noReview && state.likeness && state.clientWork);
    var answeredCount = ['toolOk', 'redData', 'noReview', 'likeness', 'clientWork'].filter(function (k) {
      return state[k] !== null;
    }).length;

    var zone = 'neutral';
    var title = 'Awaiting answers';
    var triggeredBy = '';
    var reason = 'Answer all five practice questions on the left to see your zone classification. Any explicit Red trigger stops immediately.';
    var action = 'Select an option for each question, or select "Load example" to preview a cleared-client scenario.';

    if (state.toolOk === 'no' || state.toolOk === 'unsure') {
      zone = 'red';
      title = 'Red · Stop (Not Permitted)';
      triggeredBy = 'Triggered by Q1: ' + (state.toolOk === 'unsure' ? '"Not sure"' : '"No"');
      reason = state.toolOk === 'unsure'
        ? '"Not sure" counts as Red under the AI Risk Tiering Tool.'
        : 'The tool is not approved or the client is not cleared on the Client AI-Permission Register.';
      action = 'Stop immediately. Ask the AI Review Group for an approved alternative or submit a Section 6.5 change request.';
    } else if (state.redData === 'yes' || state.redData === 'unsure') {
      zone = 'red';
      title = 'Red · Stop (Red-Zone Data)';
      triggeredBy = 'Triggered by Q2: ' + (state.redData === 'unsure' ? '"Not sure"' : '"Yes"');
      reason = state.redData === 'unsure'
        ? '"Not sure" on Red-zone data counts as Red.'
        : 'Use case involves Red-zone data (personal/learner data, credentials/API keys, internal strategy docs, or non-cleared client material).';
      action = 'Stop. Remove or anonymise Red-zone data, or ask the AI Review Group for an approved path. Credentials/keys can never be excepted.';
    } else if (state.noReview === 'yes' || state.noReview === 'unsure') {
      zone = 'red';
      title = 'Red · Stop (Unreviewed Output)';
      triggeredBy = 'Triggered by Q3: ' + (state.noReview === 'unsure' ? '"Not sure"' : '"Yes"');
      reason = state.noReview === 'unsure'
        ? '"Not sure" on human review counts as Red.'
        : 'Output could reach a client or learner without documented human review.';
      action = 'Add a named human reviewer before any output moves to the next stage.';
    } else if (state.likeness === 'no_consent') {
      zone = 'red';
      title = 'Red · Never Excepted';
      triggeredBy = 'Triggered by Q4: "Yes (no consent)"';
      reason = 'Using a real person\'s voice, image or likeness without documented, written consent can never be excepted.';
      action = 'Stop. Obtain documented, written consent first, or use a fictional AI narrator with client disclosure.';
    } else if (allAnswered && (state.likeness === 'with_consent' || state.clientWork !== 'no')) {
      zone = 'amber';
      title = 'Amber · Controlled Governance';
      triggeredBy = state.likeness === 'with_consent'
        ? 'Triggered by Q4: "Yes (written consent)"'
        : ('Triggered by Q5: ' + (state.clientWork === 'unsure' ? '"Not sure"' : '"Yes"'));
      reason = state.likeness === 'with_consent'
        ? 'Real person\'s voice/likeness with documented written consent is Amber at least.'
        : 'Touches cleared-client confidential content or produces a client/learner-facing deliverable.';
      action = 'Use a dedicated client Project, obtain AI Review Group approval, SME validation, documented human sign-off, designated authority approval, and log in the Use Case Log.';
    } else if (allAnswered) {
      zone = 'green';
      title = 'Green · Low Risk';
      triggeredBy = 'All 5 checks passed (no Red or Amber triggers)';
      reason = 'Internal or non-confidential work on an approved tool with human review and no client, learner or likeness triggers.';
      action = 'Confirm with your Business Owner, check the tool is approved, tell your team lead, and register in the AI Inventory.';
    } else if (answeredCount > 0) {
      triggeredBy = answeredCount + ' of 5 questions answered';
      reason = 'No Red trigger detected so far, but all 5 questions must be answered before a Green or Amber verdict can be confirmed.';
      action = 'Complete the remaining questions to confirm whether the use case is Green or Amber.';
    }

    var rows = [
      {
        key: 'toolOk',
        label: '1. Is the tool on the Approved Register (and client cleared if client material)?',
        opts: [{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }, { v: 'unsure', l: 'Not sure' }]
      },
      {
        key: 'redData',
        label: '2. Does it use Red-zone data (learner PII, API keys, strategy docs)?',
        opts: [{ v: 'no', l: 'No' }, { v: 'yes', l: 'Yes' }, { v: 'unsure', l: 'Not sure' }]
      },
      {
        key: 'noReview',
        label: '3. Could output reach a client or learner without documented human review?',
        opts: [{ v: 'no', l: 'No' }, { v: 'yes', l: 'Yes' }, { v: 'unsure', l: 'Not sure' }]
      },
      {
        key: 'likeness',
        label: '4. Does it use a real person\'s voice, image or likeness?',
        opts: [{ v: 'no', l: 'No' }, { v: 'with_consent', l: 'Yes (written consent)' }, { v: 'no_consent', l: 'Yes (no consent)' }]
      },
      {
        key: 'clientWork',
        label: '5. Does it touch cleared-client content or produce a final deliverable?',
        opts: [{ v: 'no', l: 'No' }, { v: 'yes', l: 'Yes' }, { v: 'unsure', l: 'Not sure' }]
      }
    ];

    return h('div', { className: 'ag-sim', 'aria-label': 'Interactive AI Risk Tiering Practice Simulator' },
      h('div', { className: 'ag-sim-questions' },
        rows.map(function (r) {
          return h('div', { key: r.key, className: 'ag-sim-row' },
            h('span', { className: 'ag-sim-label' }, r.label),
            h('div', { className: 'ag-sim-opts' },
              r.opts.map(function (o) {
                return h('button', {
                  key: o.v,
                  type: 'button',
                  className: 'ag-sim-btn',
                  'aria-pressed': state[r.key] === o.v,
                  onClick: function () { setField(r.key, o.v); }
                }, o.l);
              })
            )
          );
        })
      ),
      h('div', { className: 'ag-sim-verdict ag-sim-verdict--' + zone, role: 'region', 'aria-live': 'polite' },
        h('div', null,
          h('span', { className: 'ag-eyebrow' }, 'Practice Simulator Verdict'),
          h('div', { style: { marginTop: '10px' } },
            h('span', { className: 'ag-zone-pill ag-zone-pill--' + zone }, title)
          ),
          triggeredBy && h('span', { className: 'ag-sim-trigger' }, triggeredBy),
          h('p', { style: { margin: '12px 0 0', fontWeight: 600, fontSize: '15px', lineHeight: '22px' } }, reason),
          h('p', { style: { margin: '10px 0 0', fontSize: '14px', lineHeight: '21px', color: 'var(--ink-muted)' } },
            h('strong', { style: { color: 'var(--ink)' } }, 'Next step: '),
            action
          )
        ),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '12px', borderTop: '1px solid var(--line)' } },
          h(G.Button, {
            variant: 'secondary',
            onClick: function () {
              setState({ toolOk: 'yes', redData: 'no', noReview: 'no', likeness: 'no', clientWork: 'yes' });
            }
          }, 'Load example'),
          h(G.Button, {
            variant: 'secondary',
            disabled: answeredCount === 0,
            onClick: function () { setState(emptyState); }
          }, 'Reset')
        )
      )
    );
  }

  global.AIGovL2 = {
    Tabs: Tabs,
    FlipCards: FlipCards,
    TimelineStepper: TimelineStepper,
    DragDrop: DragDrop,
    VideoPlaceholder: VideoPlaceholder,
    MultiKnowledgeCheck: MultiKnowledgeCheck,
    AptaraLogo: AptaraLogo,
    DecisionFlow: DecisionFlow,
    RiskSimulator: RiskSimulator
  };
})(window);
