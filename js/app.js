/* ==========================================================================
   AI Governance Training — WBT Course Shell Runtime (React 18 + window.AIGov)
   ========================================================================== */

(function () {
  'use strict';

  var G = window.AIGov;
  var Course = window.AIGovCourse;
  var Storage = window.AIGovStorage;
  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;

  if (!G || !Course) {
    throw new Error('AIGov design system bundle or AIGovCourse manifest failed to load.');
  }

  Storage.init();

  function CourseShell() {
    var saved = useRef(Storage.loadState()).current;
    var [currentIndex, setCurrentIndex] = useState(
      Math.min(Math.max(0, saved.currentIndex || 0), Course.screens.length - 1)
    );
    var [maxReachedIndex, setMaxReachedIndex] = useState(
      Math.min(Math.max(currentIndex, saved.maxReachedIndex || 0), Course.screens.length - 1)
    );
    var [completedScreens, setCompletedScreens] = useState(saved.completedScreens || {});
    var [answers, setAnswers] = useState(saved.answers || {});
    var [score, setScore] = useState(saved.score);
    var [menuOpen, setMenuOpen] = useState(false);
    var [quickCardOpen, setQuickCardOpen] = useState(false);
    var [reviewerMode, setReviewerMode] = useState(false);

    var stageRef = useRef(null);
    var headingFocusRef = useRef(null);
    var popoverRef = useRef(null);

    var screen = Course.screens[currentIndex];
    var currentTopicIdx = Course.topics.findIndex(function (t) { return t.id === screen.topicId; });
    var currentTopic = Course.topics[currentTopicIdx] || Course.topics[0];

    // Persist state on change
    useEffect(function () {
      Storage.saveState({
        currentIndex: currentIndex,
        maxReachedIndex: maxReachedIndex,
        completedScreens: completedScreens,
        answers: answers,
        score: score
      });
    }, [currentIndex, maxReachedIndex, completedScreens, answers, score]);

    // Sync theme changes made by ThemeToggle into localStorage
    useEffect(function () {
      var observer = new MutationObserver(function () {
        var t = document.documentElement.getAttribute('data-theme');
        if (t) Storage.saveTheme(t);
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      return function () { observer.disconnect(); };
    }, []);

    // Scroll stage to top & move focus to main content on screen transition
    useEffect(function () {
      if (stageRef.current) stageRef.current.scrollTop = 0;
      if (headingFocusRef.current) headingFocusRef.current.focus({ preventScroll: true });
    }, [currentIndex]);

    // Close lesson popover or quick card modal on Escape or outside click
    useEffect(function () {
      if (!menuOpen && !quickCardOpen) return;
      function onKey(e) {
        if (e.key === 'Escape') {
          setMenuOpen(false);
          setQuickCardOpen(false);
        }
      }
      function onDocClick(e) {
        if (menuOpen && popoverRef.current && !popoverRef.current.contains(e.target)) {
          setMenuOpen(false);
        }
      }
      window.addEventListener('keydown', onKey);
      document.addEventListener('mousedown', onDocClick);
      return function () {
        window.removeEventListener('keydown', onKey);
        document.removeEventListener('mousedown', onDocClick);
      };
    }, [menuOpen, quickCardOpen]);

    // Reviewer shortcut: Ctrl+~ (or Ctrl+`) unlocks all screens & topics; Ctrl+Arrows step screens
    useEffect(function () {
      function onShortcut(e) {
        if (e.ctrlKey && (e.key === '~' || e.key === '`' || e.code === 'Backquote')) {
          e.preventDefault();
          setReviewerMode(function (v) { return !v; });
          return;
        }
        if (reviewerMode && e.ctrlKey && e.key === 'ArrowRight') {
          e.preventDefault();
          setCurrentIndex(function (idx) {
            var next = Math.min(idx + 1, Course.screens.length - 1);
            setMaxReachedIndex(function (prev) { return Math.max(prev, next); });
            return next;
          });
        } else if (reviewerMode && e.ctrlKey && e.key === 'ArrowLeft') {
          e.preventDefault();
          setCurrentIndex(function (idx) { return Math.max(idx - 1, 0); });
        }
      }
      window.addEventListener('keydown', onShortcut);
      return function () { window.removeEventListener('keydown', onShortcut); };
    }, [reviewerMode]);

    function goTo(index) {
      var clamped = Math.min(Math.max(0, index), Course.screens.length - 1);
      setCurrentIndex(clamped);
      setMaxReachedIndex(function (prev) { return Math.max(prev, clamped); });
    }

    function goNext() {
      if (currentIndex < Course.screens.length - 1) {
        goTo(currentIndex + 1);
      }
    }

    function goBack() {
      if (currentIndex > 0) {
        goTo(currentIndex - 1);
      }
    }

    function markScreenComplete(newScore) {
      setCompletedScreens(function (prev) {
        var next = Object.assign({}, prev);
        next[screen.id] = true;
        return next;
      });
      if (typeof newScore === 'number') {
        setScore(newScore);
        Storage.reportCompletion(newScore, Course.passMark);
      }
    }

    function recordAssessment(qId, isCorrect, totalQuestions) {
      var next = Object.assign({}, answers);
      next[qId] = Boolean(isCorrect);
      var correctCount = Object.keys(next).filter(function (k) { return next[k]; }).length;
      var total = totalQuestions || Course.totalQuestions || 8;
      var pct = Math.round((correctCount / total) * 100);
      setAnswers(next);
      setScore(pct);
      Storage.reportCompletion(pct, Course.passMark);
      markScreenComplete();
    }

    function resetAssessment() {
      setAnswers({});
      setScore(null);
      setCompletedScreens(function (prev) {
        var next = Object.assign({}, prev);
        Course.screens.forEach(function (s) {
          if (s.topicId === 't10' && s.type === 'check') {
            delete next[s.id];
          }
        });
        return next;
      });
      var firstAssessmentIdx = Course.screens.findIndex(function (s) { return s.topicId === 't10'; });
      if (firstAssessmentIdx >= 0) goTo(firstAssessmentIdx);
    }

    // Build TopicMenu state from maxReachedIndex
    var topicItems = Course.topics.map(function (t, idx) {
      var firstScreenIdx = Course.screens.findIndex(function (s) { return s.topicId === t.id; });
      var lastScreenIdx = Course.screens.reduce(function (acc, s, si) {
        return s.topicId === t.id ? si : acc;
      }, -1);

      var state = 'todo';
      if (idx === currentTopicIdx) {
        state = 'current';
      } else if (lastScreenIdx !== -1 && maxReachedIndex > lastScreenIdx) {
        state = 'done';
      } else if (!reviewerMode && (firstScreenIdx === -1 || firstScreenIdx > maxReachedIndex + 1)) {
        state = 'locked';
      }
      return { title: t.title, minutes: t.minutes, state: state, firstScreenIdx: firstScreenIdx };
    });

    function handleTopicClick(e) {
      var btn = e.target.closest('.ag-menu-item');
      if (!btn || btn.disabled) return;
      var items = Array.from(e.currentTarget.querySelectorAll('.ag-menu-item'));
      var idx = items.indexOf(btn);
      if (idx >= 0 && topicItems[idx] && topicItems[idx].firstScreenIdx >= 0) {
        goTo(topicItems[idx].firstScreenIdx);
        setMenuOpen(false);
      }
    }

    var isGated = !reviewerMode && Boolean(screen.gate && !completedScreens[screen.id]);
    var isFirst = currentIndex === 0;
    var isLast = currentIndex === Course.screens.length - 1;
    var completionPct = Math.min(100, Math.round(((maxReachedIndex + 1) / Course.screens.length) * 100));

    var ctx = {
      goNext: goNext,
      goBack: goBack,
      goTo: goTo,
      markComplete: markScreenComplete,
      recordAssessment: recordAssessment,
      resetAssessment: resetAssessment,
      answers: answers,
      score: score,
      L2: window.AIGovL2
    };

    return h('div', { className: 'ag-shell' },
      h('header', { className: 'ag-topbar' },
        h('div', { className: 'ag-topbar-left' },
          h('div', { className: 'ag-aptara-lockup' },
            h(ctx.L2.AptaraLogo, null)
          ),
          h('span', { className: 'ag-aptara-divider', 'aria-hidden': 'true' }),
          h('span', { className: 'ag-topbar-course' }, Course.title),
          h('div', { className: 'ag-lesson-wrap', ref: popoverRef },
            h('button', {
              type: 'button',
              className: 'ag-lesson-trigger',
              'aria-expanded': menuOpen,
              'aria-haspopup': 'true',
              onClick: function () { setMenuOpen(function (v) { return !v; }); }
            },
              h('span', { className: 'ag-lesson-trigger-text' },
                (currentTopicIdx + 1) + '. ' + currentTopic.title
              ),
              h(G.Icon, { name: menuOpen ? 'chevronUp' : 'chevronDown', size: 16 })
            ),
            menuOpen && h('div', {
              className: 'ag-lesson-popover',
              role: 'dialog',
              'aria-label': 'Course lessons'
            },
              h('div', { className: 'ag-pop-head' },
                h('span', null, 'Course Lessons (10)'),
                h('span', null, completionPct + '% complete')
              ),
              topicItems.map(function (t, idx) {
                var isLocked = t.state === 'locked';
                var isCur = t.state === 'current';
                var isDone = t.state === 'done';
                return h('button', {
                  key: idx,
                  type: 'button',
                  disabled: isLocked,
                  className: 'ag-pop-item' + (isCur ? ' is-current' : '') + (isDone ? ' is-done' : ''),
                  onClick: function () {
                    if (t.firstScreenIdx >= 0) {
                      goTo(t.firstScreenIdx);
                      setMenuOpen(false);
                    }
                  }
                },
                  h('span', { className: 'ag-pop-dot' },
                    isDone
                      ? h(G.Icon, { name: 'check', size: 13 })
                      : (isLocked ? h(G.Icon, { name: 'lock', size: 12 }) : String(idx + 1))
                  ),
                  h('span', { className: 'ag-pop-title' }, t.title),
                  h('span', { className: 'ag-pop-min' }, t.minutes + 'm')
                );
              }),
              h('div', {
                style: {
                  marginTop: '6px',
                  padding: '8px 10px 4px',
                  borderTop: '1px solid var(--line)',
                  fontSize: '12px',
                  color: 'var(--ink-muted)',
                  display: 'flex',
                  justifyContent: 'space-between'
                }
              },
                h('span', null, Storage.isLMSConnected() ? 'SCORM 1.2' : 'Local preview'),
                h('span', null, reviewerMode ? 'Reviewer ON (Ctrl+~)' : 'Ctrl+~ to unlock all')
              )
            )
          )
        ),

        h('div', { className: 'ag-topbar-right' },
          h('div', {
            className: 'ag-seg-bar',
            role: 'progressbar',
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': completionPct,
            'aria-label': 'Course completion ' + completionPct + '%'
          },
            topicItems.map(function (t, idx) {
              var cls = 'ag-seg' + (t.state === 'done' ? ' is-done' : (t.state === 'current' ? ' is-current' : ''));
              return h('span', { key: idx, className: cls, title: (idx + 1) + '. ' + t.title });
            })
          ),
          h('span', { className: 'ag-pct-pill', title: 'Overall course progress' },
            completionPct + '% complete'
          ),
          h('button', {
            type: 'button',
            className: 'ag-topbar-help',
            'aria-haspopup': 'dialog',
            'aria-expanded': quickCardOpen,
            onClick: function () { setQuickCardOpen(true); }
          },
            h(G.Icon, { name: 'book', size: 14 }),
            'Quick Card'
          ),
          h(G.ThemeToggle, null)
        )
      ),

      h('main', { id: 'main-stage', className: 'ag-shell-stage', ref: stageRef },
        h('div', {
          key: screen.id,
          className: 'ag-shell-content',
          ref: headingFocusRef,
          tabIndex: -1
        }, screen.render(G, h, ctx))
      ),

      h('nav', { className: 'ag-float-dock', 'aria-label': 'Screen navigation' },
        h('button', {
          type: 'button',
          className: 'ag-dock-btn ag-dock-btn--ghost',
          disabled: isFirst,
          onClick: goBack
        },
          h(G.Icon, { name: 'chevronLeft', size: 16 }),
          'Back'
        ),
        h('span', {
          className: 'ag-dock-status' + (isGated ? ' is-gated' : (reviewerMode ? ' is-reviewer' : ''))
        },
          isGated
            ? 'Complete activity'
            : (reviewerMode
              ? ('Reviewer · ' + (currentIndex + 1) + ' / ' + Course.screens.length)
              : ((currentIndex + 1) + ' / ' + Course.screens.length))
        ),
        h('button', {
          type: 'button',
          className: 'ag-dock-btn ag-dock-btn--primary',
          disabled: isLast || isGated,
          onClick: goNext
        },
          isLast ? 'Complete' : 'Continue',
          !isLast && h(G.Icon, { name: 'chevronRight', size: 16 })
        )
      ),

      quickCardOpen && h('div', {
        className: 'ag-modal-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'AI Governance Quick Reference Card',
        onClick: function (e) { if (e.target === e.currentTarget) setQuickCardOpen(false); }
      },
        h('div', { className: 'ag-modal' },
          h('div', { className: 'ag-modal-head' },
            h('div', null,
              h('span', { className: 'ag-eyebrow' }, 'Always-available reference'),
              h('h2', { className: 'ag-h2', style: { margin: '4px 0 0' } }, 'AI Governance Quick Card')
            ),
            h('button', {
              type: 'button',
              className: 'ag-iconbtn',
              'aria-label': 'Close quick card',
              onClick: function () { setQuickCardOpen(false); }
            }, h(G.Icon, { name: 'x', size: 18 }))
          ),
          h('div', { className: 'ag-grid-2' },
            h('div', null,
              h('h3', { className: 'ag-h3', style: { margin: '0 0 8px' } }, 'Before using AI, ask:'),
              h('ul', { className: 'ag-zone-list' },
                h('li', null, h('strong', null, '1. '), 'Is the tool approved?'),
                h('li', null, h('strong', null, '2. '), 'What data is involved?'),
                h('li', null, h('strong', null, '3. '), 'Who will see the output?')
              ),
              h('h3', { className: 'ag-h3', style: { margin: '16px 0 8px' } }, '6-Step Check (Appendix A)'),
              h('ul', { className: 'ag-zone-list' },
                h('li', null, 'Tool approved & client cleared? (No → Red)'),
                h('li', null, 'Red-zone data? (Yes → Red)'),
                h('li', null, 'Output without human review? (Yes → Red)'),
                h('li', null, 'Real person voice/likeness without consent? (Red)'),
                h('li', null, 'Cleared client or final deliverable? (Amber)'),
                h('li', null, 'Otherwise → Green (Not sure = Red)')
              )
            ),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
              h(G.Callout, { tone: 'danger', title: 'Never Excepted (Section 19)' },
                '1. Breaking the law or client contract. ' +
                '2. Client confidential content in public/free/personal tools. ' +
                '3. Credentials, API keys or secrets in any AI tool. ' +
                '4. Real person\'s voice or likeness without written consent.'
              ),
              h(G.Callout, { tone: 'warn', title: '24-Hour Incident Reporting' },
                'Report immediately (always within 24 hours) to your Team Lead, AI Governance Owner (Head of Operations, eLearning), and Information Security. Do not delete chats or files.'
              )
            )
          )
        )
      )
    );
  }

  ReactDOM.createRoot(document.getElementById('root')).render(h(CourseShell));
})();
