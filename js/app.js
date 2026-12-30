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

  function hasSubmittedAll(ids, answers, total) {
    return ids.length === total && new Set(ids).size === total &&
      ids.every(function (id) {
        return Object.prototype.hasOwnProperty.call(answers || {}, id) &&
          typeof answers[id] === 'boolean';
      });
  }

  function validPercent(value) {
    return typeof value === 'number' && Number.isFinite(value) &&
      value >= 0 && value <= 100;
  }

  function getCanonicalQuizIds() {
    return Course.screens
      .filter(function (s) { return s.topicId === 't10' && s.type === 'check'; })
      .map(function (s) { return s.id.slice(-3); });
  }

  function newQuizSeed() {
    return Math.floor(Math.random() * 2147483646) + 1;
  }

  function loadCourseState() {
    var state = Storage.loadState();
    var resumeAssessment = Storage.isLMSConnected();
    state.kcResponses = Object.assign({}, state.kcResponses || {});
    state.completedScreens = Object.assign({}, state.completedScreens || {});
    state.gateProgress = Object.assign({}, state.gateProgress || {});
    Course.screens.forEach(function (screen, index) {
      // Earlier lesson pages were passed through the LMS navigation gates.
      // Recover their access if an older build cleared the completion flags.
      if (resumeAssessment && screen.topicId !== 't10' && index < (state.maxReachedIndex || 0)) {
        state.completedScreens[screen.id] = true;
      }
      if (screen.gateOnInteraction) delete state.gateProgress[screen.id];
      // LMS attempts resume; local launches begin with a fresh assessment.
      if (screen.topicId === 't10') {
        if (!resumeAssessment) {
          if (screen.type === 'check') delete state.kcResponses[screen.id.slice(-3)];
          delete state.completedScreens[screen.id];
        }
        return;
      }
      if (screen.type !== 'check' && screen.id !== 's04-zones-sort') return;
      if (resumeAssessment && screen.id === 's04-zones-sort') {
        // Keep in-progress LMS sorting placements across sessions
        return;
      }
      var responseId = screen.id === 's04-zones-sort' ? 'sort-l3' : screen.checkId;
      if (responseId) delete state.kcResponses[responseId];
      // Reset practice presentation without discarding earned navigation access.
      delete state.gateProgress[screen.id];
    });
    if (!resumeAssessment) {
      state.currentIndex = 0;
      state.maxReachedIndex = 0;
      state.completedScreens = {};
      state.gateProgress = {};
      state.kcResponses = {};
      state.videoCompletions = {};
      state.answers = {};
      state.score = null;
      state.passedAssessmentScore = null;
    }
    return state;
  }

  function CourseShell() {
    var savedRef = useRef(null);
    if (!savedRef.current) savedRef.current = loadCourseState();
    var saved = savedRef.current;
    var [quizSeed, setQuizSeed] = useState(saved.quizSeed || newQuizSeed());
    if (Course.shuffleAssessment) Course.shuffleAssessment(quizSeed);
    // Resume from the SCORM bookmark in an LMS. Standalone/local launches
    // always begin at the Launch Page, regardless of browser-stored location.
    var [currentIndex, setCurrentIndex] = useState(Storage.isLMSConnected()
      ? Math.min(Math.max(0, saved.currentIndex || 0), Course.screens.length - 1)
      : 0);
    var [maxReachedIndex, setMaxReachedIndex] = useState(
      Math.min(Math.max(currentIndex, saved.maxReachedIndex || 0), Course.screens.length - 1)
    );
    var [completedScreens, setCompletedScreens] = useState(saved.completedScreens || {});
    var [videoCompletions, setVideoCompletions] = useState(
      Storage.isLMSConnected() ? (saved.videoCompletions || {}) : {}
    );
    var [gateProgress, setGateProgress] = useState(saved.gateProgress || {});
    var [answers, setAnswers] = useState(saved.answers || {});
    var [kcResponses, setKcResponses] = useState(saved.kcResponses || {});
    var [score, setScore] = useState(validPercent(saved.score) ? saved.score : null);
    var canonicalQuizIds = getCanonicalQuizIds();
    var [passedAssessmentScore, setPassedAssessmentScore] = useState(
      (validPercent(saved.passedAssessmentScore) && saved.passedAssessmentScore >= Course.passMark)
        ? saved.passedAssessmentScore
        : (hasSubmittedAll(canonicalQuizIds, saved.answers, Course.totalQuestions) &&
          validPercent(saved.score) && saved.score >= Course.passMark
          ? saved.score
          : null)
    );
    var assessmentPassed = validPercent(passedAssessmentScore) && passedAssessmentScore >= Course.passMark;
    var lmsLearnerName = Storage.getLearnerName ? Storage.getLearnerName() : null;
    var [learnerName, setLearnerName] = useState(lmsLearnerName || (typeof saved.learnerName === 'string' ? saved.learnerName : ''));
    var [completionRecord, setCompletionRecord] = useState(function () {
      if (saved.completionRecord && saved.completionRecord.issuedAt && saved.completionRecord.certificateId) {
        return saved.completionRecord;
      }
      return null;
    });
    function generateCertificateId(isoTimestamp) {
      var year = String(new Date(isoTimestamp).getUTCFullYear() || new Date().getUTCFullYear());
      var token = '';
      try {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
          token = window.crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
        } else if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
          var arr = new Uint32Array(1);
          window.crypto.getRandomValues(arr);
          token = ('00000000' + arr[0].toString(16).toUpperCase()).slice(-8);
        }
      } catch (e) { /* fallback below */ }
      if (!token) {
        token = Math.random().toString(36).slice(2, 10).toUpperCase();
      }
      return 'APT-AIG-' + year + '-' + token;
    }
    function ensureCompletionRecord(existing) {
      if (existing && existing.issuedAt && existing.certificateId) return existing;
      var issuedAt = new Date().toISOString();
      return {
        issuedAt: issuedAt,
        certificateId: generateCertificateId(issuedAt)
      };
    }
    var currentAttemptComplete = hasSubmittedAll(canonicalQuizIds, answers, Course.totalQuestions) && validPercent(score);
    var assessmentResult = assessmentPassed
      ? { status: 'passed', score: passedAssessmentScore, complete: true, isRetained: true }
      : (currentAttemptComplete
        ? { status: score >= Course.passMark ? 'passed' : 'failed', score: score, complete: true, isRetained: false }
        : { status: 'incomplete', score: null, complete: false, isRetained: false });
    var [menuOpen, setMenuOpen] = useState(false);
    var [resumePromptOpen, setResumePromptOpen] = useState(false);
    var [quickCardOpen, setQuickCardOpen] = useState(false);
    var [reviewerMode, setReviewerMode] = useState(false);
    var [recoveryRequired, setRecoveryRequired] = useState(function () {
      return Boolean(saved._corruptOrError || saved._reconcileConflict);
    });
    var [lmsDiag, setLmsDiag] = useState(function () {
      return Storage.getDiagnostics ? Storage.getDiagnostics() : { lifecycleState: 'idle', saveStatus: { ok: true }, scoreCommitted: true, completionCommitted: true };
    });

    useEffect(function () {
      if (!Storage.onStatusChange) return undefined;
      return Storage.onStatusChange(function (snap) {
        setLmsDiag(snap);
      });
    }, []);

    var stageRef = useRef(null);
    var headingFocusRef = useRef(null);
    var popoverRef = useRef(null);
    var quickCardBtnRef = useRef(null);
    var quickCardModalRef = useRef(null);
    var quickCardCloseRef = useRef(null);
    var wasQuickCardOpen = useRef(false);
    var isLMS = Storage.isLMSConnected();
    var reviewerEnabled = reviewerMode && !isLMS;

    var screen = Course.screens[currentIndex];
    var currentTopicIdx = Course.topics.findIndex(function (t) { return t.id === screen.topicId; });
    var currentTopic = Course.topics[currentTopicIdx] || Course.topics[0];

    // Persist state on change (blocked while damaged-record recovery is open)
    useEffect(function () {
      if (recoveryRequired) return;
      Storage.saveState({
        v: 2,
        currentIndex: currentIndex,
        maxReachedIndex: maxReachedIndex,
        completedScreens: completedScreens,
        videoCompletions: videoCompletions,
        gateProgress: gateProgress,
        answers: answers,
        kcResponses: kcResponses,
        score: score,
        passedAssessmentScore: passedAssessmentScore,
        completionRecord: completionRecord,
        learnerName: learnerName,
        quizSeed: quizSeed
      });
    }, [recoveryRequired, currentIndex, maxReachedIndex, completedScreens, videoCompletions, gateProgress, answers, kcResponses, score, passedAssessmentScore, completionRecord, learnerName, quizSeed]);

    // Sync theme changes made by ThemeToggle into localStorage
    useEffect(function () {
      var observer = new MutationObserver(function () {
        var t = document.documentElement.getAttribute('data-theme');
        if (t) Storage.saveTheme(t);
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      return function () { observer.disconnect(); };
    }, []);

    // Scroll stage to top & move focus to the new screen heading. Keeping the
    // heading out of the normal tab sequence still lets keyboard users continue
    // to the page controls with Tab after hearing the screen title.
    useEffect(function () {
      if (stageRef.current) stageRef.current.scrollTop = 0;
      if (headingFocusRef.current) {
        var heading = headingFocusRef.current.querySelector('h1');
        var focusTarget = heading || headingFocusRef.current;
        if (heading) heading.setAttribute('tabindex', '-1');
        focusTarget.focus({ preventScroll: true });
      }
    }, [currentIndex]);

    // Close lesson popover or quick card modal on Escape or outside click
    useEffect(function () {
      if (!menuOpen && !quickCardOpen) return;
      function onKey(e) {
        if (e.key === 'Escape') {
          setMenuOpen(false);
          setQuickCardOpen(false);
          return;
        }
        if (quickCardOpen && e.key === 'Tab' && quickCardModalRef.current) {
          var focusables = Array.from(quickCardModalRef.current.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          ));
          if (focusables.length === 0) return;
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

    // Move focus into Quick Card dialog on open and restore to trigger on close
    useEffect(function () {
      if (quickCardOpen) {
        wasQuickCardOpen.current = true;
        if (quickCardCloseRef.current) {
          quickCardCloseRef.current.focus({ preventScroll: true });
        }
      } else if (wasQuickCardOpen.current) {
        wasQuickCardOpen.current = false;
        if (quickCardBtnRef.current) {
          quickCardBtnRef.current.focus({ preventScroll: true });
        }
      }
    }, [quickCardOpen]);

    // Temporary reviewer shortcuts are available only outside an LMS.
    useEffect(function () {
      if (isLMS) return;
      function onShortcut(e) {
        if (e.ctrlKey && (e.key === '~' || e.key === '`' || e.code === 'Backquote')) {
          e.preventDefault();
          setReviewerMode(function (v) { return !v; });
          return;
        }
        if (reviewerMode && e.ctrlKey && e.key === 'ArrowRight') {
          e.preventDefault();
          goNext();
        } else if (reviewerMode && e.ctrlKey && e.key === 'ArrowLeft') {
          e.preventDefault();
          goBack();
        }
      }
      window.addEventListener('keydown', onShortcut);
      return function () { window.removeEventListener('keydown', onShortcut); };
    }, [reviewerMode, isLMS, currentIndex, gateProgress, videoCompletions, completedScreens, kcResponses]);

    function goTo(index) {
      var clamped = Math.min(Math.max(0, index), Course.screens.length - 1);
      var target = Course.screens[clamped];
      if (clamped !== currentIndex) {
        if (target.gateOnInteraction) {
          setGateProgress(function (prev) {
            var next = Object.assign({}, prev);
            delete next[target.id];
            return next;
          });
        }
        // Practice starts fresh on entry; earned completion remains separate.
        // Preserve in-progress and saved Zone Sorting placements across Back/Return.
        if (target.topicId !== 't10' && target.id !== 's04-zones-sort') {
          var responseId = target.type === 'check' ? target.checkId : null;
          if (responseId) {
            setKcResponses(function (prev) {
              var next = Object.assign({}, prev);
              delete next[responseId];
              return next;
            });
          }
        }
      }
      setCurrentIndex(clamped);
      setMaxReachedIndex(function (prev) { return Math.max(prev, clamped); });
    }

    function goNext(requirement) {
      if (screen.gateUntilAssessmentComplete && assessmentPassed) {
        var resultsIndex = Course.screens.findIndex(function (item) { return item.type === 'completion'; });
        if (resultsIndex >= 0) goTo(resultsIndex);
        return;
      }
      if (reviewerEnabled) {
        if (currentIndex < Course.screens.length - 1) goTo(currentIndex + 1);
        return;
      }
      if (typeof requirement === 'string') {
        var requirements = screen.gateRequirements || [];
        var progress = Object.assign({}, gateProgress[screen.id] || {});
        progress[requirement] = true;
        if (!requirements.every(function (item) { return progress[item]; })) return;
        if (screen.gateVideo && !videoCompletions[screen.id]) return;
        markGateRequirement(requirement);
      } else if (!isScreenGateComplete(screen)) return;
      if (currentIndex < Course.screens.length - 1) {
        goTo(currentIndex + 1);
      }
    }

    function goBack() {
      if (currentIndex > 0) {
        goTo(currentIndex - 1);
      }
    }

    function restartCourse() {
      if (Storage.resetStatus) Storage.resetStatus();
      setCurrentIndex(0);
      setMaxReachedIndex(0);
      setCompletedScreens({});
      setVideoCompletions({});
      setGateProgress({});
      setAnswers({});
      setKcResponses({});
      setScore(null);
      setPassedAssessmentScore(null);
      setQuizSeed(newQuizSeed());
      setResumePromptOpen(false);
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

    function markVideoComplete() {
      var videoScreenId = screen.id;
      setVideoCompletions(function (prev) {
        var next = Object.assign({}, prev);
        next[videoScreenId] = true;
        return next;
      });
      markScreenComplete();
    }

    function updateKCResponse(qId, response) {
      setKcResponses(function (prev) {
        var next = Object.assign({}, prev);
        next[qId] = response;
        if (!recoveryRequired && Storage.setPendingSnapshot) {
          Storage.setPendingSnapshot({
            v: 2,
            currentIndex: currentIndex,
            maxReachedIndex: maxReachedIndex,
            completedScreens: completedScreens,
            videoCompletions: videoCompletions,
            gateProgress: gateProgress,
            answers: answers,
            kcResponses: next,
            score: score,
            passedAssessmentScore: passedAssessmentScore,
            completionRecord: completionRecord,
            learnerName: learnerName,
            quizSeed: quizSeed
          });
        }
        return next;
      });
    }

    function completeKnowledgeCheck(qId, choice) {
      updateKCResponse(qId, { choice: choice, submitted: true });
      markScreenComplete();
    }

    function recordAssessment(qId, isCorrect, totalQuestions, response) {
      if (assessmentPassed) return;
      if (Object.prototype.hasOwnProperty.call(answers, qId) && typeof answers[qId] === 'boolean') return;
      var next = Object.assign({}, answers);
      next[qId] = Boolean(isCorrect);
      var canonicalIds = getCanonicalQuizIds();
      var total = totalQuestions || Course.totalQuestions || canonicalIds.length || 8;
      var correctCount = canonicalIds.filter(function (k) { return next[k] === true; }).length;
      var pct = Math.round((correctCount / total) * 100);
      setAnswers(next);
      if (response) updateKCResponse(qId, response);
      setScore(pct);
      // Only publish the assessment result to the LMS after every canonical question
      // has a submitted boolean response.
      if (hasSubmittedAll(canonicalIds, next, total)) {
        if (pct >= Course.passMark) {
          setPassedAssessmentScore(pct);
          setCompletionRecord(function (prev) { return ensureCompletionRecord(prev); });
        }
        Storage.reportCompletion(pct, Course.passMark);
      }
      markScreenComplete();
    }

    function clearAssessmentAttempt() {
      // Course review must retain a passed attempt, including its answer order.
      if (assessmentPassed) return;
      var seed = newQuizSeed();
      if (Course.shuffleAssessment) Course.shuffleAssessment(seed);
      setQuizSeed(seed);
      setAnswers({});
      setKcResponses(function (prev) {
        var next = Object.assign({}, prev);
        Course.screens.forEach(function (s) {
          if (s.topicId === 't10' && s.type === 'check') delete next[s.id.slice(-3)];
        });
        return next;
      });
      setScore(null);
      setCompletedScreens(function (prev) {
        var next = Object.assign({}, prev);
        Course.screens.forEach(function (s) {
          if (s.topicId === 't10') {
            delete next[s.id];
          }
        });
        return next;
      });
      setGateProgress(function (prev) {
        var next = Object.assign({}, prev);
        Course.screens.forEach(function (s) {
          if (s.topicId === 't10') delete next[s.id];
        });
        return next;
      });
    }

    function reviewCourse() {
      clearAssessmentAttempt();
      goTo(0);
    }

    function resetAssessment() {
      if (assessmentPassed) return;
      clearAssessmentAttempt();
      var firstAssessmentIdx = Course.screens.findIndex(function (s) { return s.topicId === 't10' && s.type === 'check'; });
      if (firstAssessmentIdx >= 0) goTo(firstAssessmentIdx);
    }

    function markGateRequirement(requirement) {
      if (!screen.gateOnInteraction || !requirement) return;
      var requirements = screen.gateRequirements || [];
      var screenProgress = Object.assign({}, gateProgress[screen.id] || {});
      screenProgress[requirement] = true;
      setGateProgress(function (prev) {
        var nextProgress = Object.assign({}, prev);
        nextProgress[screen.id] = Object.assign({}, prev[screen.id] || {});
        nextProgress[screen.id][requirement] = true;
        return nextProgress;
      });
      if (requirements.length && requirements.every(function (item) { return screenProgress[item]; })) {
        setCompletedScreens(function (completed) {
          if (completed[screen.id]) return completed;
          var updated = Object.assign({}, completed);
          updated[screen.id] = true;
          return updated;
        });
      }
    }

    // Build TopicMenu state from maxReachedIndex
    function isKnowledgeCheckComplete(candidate) {
      var checkId = candidate.checkId || (
        candidate.topicId === 't10' && candidate.type === 'check' ? candidate.id.slice(-3) : null
      );
      return Boolean(checkId && kcResponses[checkId] && kcResponses[checkId].submitted);
    }

    function isScreenGateComplete(candidate) {
      // Completed lessons stay open even when their practice UI resets on revisit.
      // Assessment questions still require their saved submitted responses.
      if (candidate.topicId !== 't10' && completedScreens[candidate.id]) return true;
      if (candidate.gateUntilAssessmentComplete) {
        if (assessmentPassed) return true;
        var questions = Course.screens.filter(function (item) {
          return item.topicId === 't10' && item.type === 'check';
        });
        return questions.length === Course.totalQuestions && questions.every(isKnowledgeCheckComplete);
      }
      if (candidate.gateVideo && !videoCompletions[candidate.id]) return false;
      if (candidate.type === 'check') return isKnowledgeCheckComplete(candidate);
      if (candidate.gateOnInteraction) {
        var requirements = candidate.gateRequirements || [];
        return requirements.length > 0 && requirements.every(function (item) {
          return gateProgress[candidate.id] && gateProgress[candidate.id][item];
        });
      }
      return !candidate.gate || Boolean(candidate.gateVideo && videoCompletions[candidate.id]) || Boolean(completedScreens[candidate.id]);
    }

    var topicItems = Course.topics.map(function (t, idx) {
      var firstScreenIdx = Course.screens.findIndex(function (s) { return s.topicId === t.id; });
      var lastScreenIdx = Course.screens.reduce(function (acc, s, si) {
        return s.topicId === t.id ? si : acc;
      }, -1);
      var earlierGateIncomplete = Course.screens.some(function (s, si) {
        return si < firstScreenIdx && !isScreenGateComplete(s);
      });
      var completed = t.id === 't10' ? assessmentPassed : lastScreenIdx !== -1 && (
        maxReachedIndex > lastScreenIdx ||
        (lastScreenIdx === Course.screens.length - 1 && maxReachedIndex >= lastScreenIdx)
      );

      var state = 'todo';
      if (idx === currentTopicIdx) {
        state = 'current';
      } else if (!reviewerEnabled && (firstScreenIdx === -1 || firstScreenIdx > maxReachedIndex + 1 || earlierGateIncomplete)) {
        state = 'locked';
      } else if (completed) {
        state = 'done';
      }
      return { title: t.title, minutes: t.minutes, state: state, completed: completed, firstScreenIdx: firstScreenIdx };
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

    var isGated = !reviewerEnabled && !isScreenGateComplete(screen);
    var isAssessmentQuestion = screen.topicId === 't10' && screen.type === 'check';
    var isFirst = currentIndex === 0;
    var isLast = currentIndex === Course.screens.length - 1;
    var isCover = screen.type === 'cover';
    var isCompletion = screen.type === 'completion';
    var isMidnight = isCover || isCompletion;
    // Viewing every screen is not completion: reserve 100% for a passed assessment.
    var completionPct = assessmentPassed ? 100 : (maxReachedIndex === 0
      ? 0
      : Math.min(99, Math.round((maxReachedIndex / (Course.screens.length - 1)) * 100)));
    var qc = Course.quickCard || {};

    var ctx = {
      goNext: goNext,
      goBack: goBack,
      goTo: goTo,
      startAssessment: function () {
        if (assessmentPassed) return;
        var firstQuestion = Course.screens.findIndex(function (item) {
          return item.topicId === 't10' && item.type === 'check';
        });
        if (firstQuestion >= 0) goTo(firstQuestion);
      },
      markComplete: markScreenComplete,
      markVideoComplete: markVideoComplete,
      completeKnowledgeCheck: completeKnowledgeCheck,
      markGateRequirement: markGateRequirement,
      hasGateRequirement: function (requirement) {
        return Boolean(gateProgress[screen.id] && gateProgress[screen.id][requirement]);
      },
      reviewerEnabled: reviewerEnabled,
      assessmentPassed: assessmentPassed,
      assessmentResult: assessmentResult,
      recordAssessment: recordAssessment,
      updateKCResponse: updateKCResponse,
      resetAssessment: resetAssessment,
      reviewCourse: reviewCourse,
      openQuickCard: function () { setQuickCardOpen(true); },
      answers: answers,
      kcResponses: kcResponses,
      score: assessmentResult.score,
      completionRecord: completionRecord,
      learnerName: learnerName,
      setLearnerName: function (val) { setLearnerName(String(val || '')); },
      isLMSNameLocked: Boolean(lmsLearnerName),
      lmsScoreCommitted: lmsDiag ? (lmsDiag.scoreCommitted || !isLMS) : true,
      lmsCompletionCommitted: lmsDiag ? (lmsDiag.completionCommitted || !isLMS) : true,
      lmsSaveOk: lmsDiag && lmsDiag.saveStatus ? lmsDiag.saveStatus.ok : true,
      lmsWriteBlocked: Boolean(lmsDiag && lmsDiag.writeBlockedReason),
      retryLMSSave: function () { return Storage.retrySave ? Storage.retrySave() : true; },
      openCertificate: function (overrideName) {
        if (!assessmentPassed || !window.AIGovCertificate) return;
        if (Storage.isLMSConnected() && Storage.isCompletionCommitted && !Storage.isCompletionCommitted()) return;
        var activeRecord = completionRecord;
        if (!activeRecord || !activeRecord.issuedAt || !activeRecord.certificateId) return;
        var nameToUse = String(overrideName != null ? overrideName : learnerName).replace(/\s+/g, ' ').trim();
        window.AIGovCertificate.openCertificateModal({
          learnerName: nameToUse,
          issuedAt: activeRecord.issuedAt,
          certificateId: activeRecord.certificateId
        });
      },
      L2: window.AIGovL2
    };

    var showConnErr = lmsDiag && lmsDiag.lifecycleState === 'failed';
    var showSaveErr = lmsDiag && lmsDiag.saveStatus && !lmsDiag.saveStatus.ok;

    return h('div', { className: 'ag-shell' + (isMidnight ? ' ag-shell--cover' : '') },
      (showConnErr || showSaveErr) && h('div', { className: 'ag-lms-banner', role: 'alert' },
        h('span', { className: 'ag-lms-banner-msg' },
          showConnErr
            ? 'Unable to connect to the LMS SCORM 1.2 player. Check your connection and retry.'
            : (lmsDiag.saveStatus.error || 'Your progress hasn\u2019t been saved. Check your connection and retry.')
        ),
        h('button', {
          type: 'button',
          className: 'ag-lms-banner-btn',
          onClick: function () {
            if (showConnErr && Storage.retryConnection) Storage.retryConnection();
            else if (Storage.retrySave) Storage.retrySave();
          }
        }, showConnErr ? 'Retry connection' : 'Retry save')
      ),
      isMidnight && h('div', { className: 'ag-cover-theme-slot' },
        h(G.ThemeToggle, null)
      ),
      !isMidnight && h('header', { className: 'ag-topbar' },
        h('div', { className: 'ag-topbar-left' },
          h('div', { className: 'ag-aptara-lockup' },
            h(ctx.L2.AptaraLogo, null)
          ),
          h('span', { className: 'ag-aptara-divider', 'aria-hidden': 'true' }),
          h(ctx.L2.AIGovLogo, null)
        ),

        h('div', { className: 'ag-topbar-center' },
          h('div', { className: 'ag-lesson-wrap', ref: popoverRef },
            h('button', {
              type: 'button',
              className: 'ag-lesson-trigger',
              'aria-expanded': menuOpen,
              'aria-haspopup': 'true',
              'aria-label': 'Lesson ' + (currentTopicIdx + 1) + ' of ' + Course.topics.length + ': ' + currentTopic.title,
              onClick: function () { setMenuOpen(function (v) { return !v; }); }
            },
              h(G.Icon, { name: 'menu', size: 15 }),
              h('span', { className: 'ag-lesson-trigger-text' },
                'Lesson ' + (currentTopicIdx + 1) + ' of ' + Course.topics.length
              ),
              h(G.Icon, { name: menuOpen ? 'chevronUp' : 'chevronDown', size: 15 })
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
                var isDone = t.completed;
                return h('button', {
                  key: idx,
                  type: 'button',
                  disabled: isLocked,
                  className: 'ag-pop-item' + (isCur ? ' is-current' : '') + (isDone ? ' is-done' : ''),
                  'aria-label': t.title + (isDone ? ', completed' : ''),
                  onClick: function () {
                    if (t.firstScreenIdx >= 0) {
                      goTo(t.firstScreenIdx);
                      setMenuOpen(false);
                    }
                  }
                },
                  h('span', { className: 'ag-pop-dot' },
                    isLocked ? h(G.Icon, { name: 'lock', size: 12 }) : String(idx + 1)
                  ),
                  h('span', { className: 'ag-pop-title' }, t.title),
                  isDone && h('span', { className: 'ag-pop-check', 'aria-hidden': 'true' },
                    h(G.Icon, { name: 'check', size: 14 })
                  ),
                  h('span', { className: 'ag-pop-min' }, t.minutes + 'm')
                );
              })
            )
          )
        ),

        h('div', { className: 'ag-topbar-right' },
          h('button', {
            ref: quickCardBtnRef,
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

      h('main', { id: 'main-stage', className: 'ag-shell-stage' + (isMidnight ? ' ag-shell-stage--cover' : ''), ref: stageRef },
        h('div', {
          key: screen.id,
          className: 'ag-shell-content',
          'data-screen-id': screen.id,
          ref: headingFocusRef,
          tabIndex: -1
        }, screen.render(G, h, ctx))
      ),

      !isMidnight && h('footer', { className: 'ag-dock-row' },
        h('div', { className: 'ag-dock-left' },
          h('button', {
            type: 'button',
            className: 'ag-dock-btn ag-dock-btn--ghost',
            disabled: isFirst || isAssessmentQuestion,
            onClick: goBack
          },
            h(G.Icon, { name: 'chevronLeft', size: 16 }),
            'Back'
          )
        ),
        h('div', { className: 'ag-dock-center' },
          h('span', { className: 'ag-dock-page' },
            (reviewerEnabled ? 'Reviewer · ' : '') +
            String(currentIndex + 1).padStart(2, '0') + ' / ' + Course.screens.length
          ),
          h('div', {
            className: 'ag-dock-bar',
            role: 'progressbar',
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': completionPct,
            'aria-label': 'Course completion ' + completionPct + '%'
          },
            h('span', { className: 'ag-dock-bar-fill', style: { width: completionPct + '%' } })
          ),
          h('span', { className: 'ag-dock-pct' }, completionPct + '%')
        ),
        h('div', { className: 'ag-dock-right' },
          isAssessmentQuestion
            ? h('span', { className: 'ag-dock-ass-label' }, 'Assessment  /  ' + Course.totalQuestions + ' questions')
            : (!isLast && h(React.Fragment, null,
              isGated && h('span', {
                className: 'ag-dock-hint is-gated',
                role: 'status',
                'aria-live': 'polite'
              },
                h(G.Icon, { name: 'lock', size: 12 }),
                (function () {
                  if (screen.gateOnInteraction && screen.gateRequirements && screen.gateRequirements.length > 1) {
                    var prog = gateProgress[screen.id] || {};
                    var labels = { tabs: 'visit all tabs', simulator: 'answer all simulator questions', steps: 'review all steps', cards: 'reveal all cards', accordion: 'review all topics' };
                    var rem = screen.gateRequirements.filter(function (r) { return !prog[r]; }).map(function (r) { return labels[r] || r; });
                    if (rem.length) return 'Remaining: ' + rem.join(', ');
                  }
                  return screen.gateHint || 'Complete the activity to continue';
                })()
              ),
              h('button', {
                type: 'button',
                className: 'ag-dock-btn ag-dock-btn--primary',
                disabled: isGated,
                onClick: goNext
              },
                screen.nextLabel || 'Continue',
                h(G.Icon, { name: 'chevronRight', size: 16 })
              )
            ))
        )
      ),

      quickCardOpen && h('div', {
        className: 'ag-modal-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'AI Governance Quick Reference Card',
        onClick: function (e) { if (e.target === e.currentTarget) setQuickCardOpen(false); }
      },
        h('div', { className: 'ag-modal ag-quickcard-modal', ref: quickCardModalRef },
          h('div', { className: 'ag-modal-head' },
            h('div', null,
              h('span', { className: 'ag-eyebrow' }, 'Always-available reference'),
              h('h2', { className: 'ag-h2', style: { margin: '4px 0 0' } }, 'AI Governance Quick Card')
            ),
            h('button', {
              ref: quickCardCloseRef,
              type: 'button',
              className: 'ag-iconbtn',
              'aria-label': 'Close quick card',
              onClick: function () { setQuickCardOpen(false); }
            }, h(G.Icon, { name: 'x', size: 18 }))
          ),
          h('nav', { className: 'ag-qc-nav', 'aria-label': 'Quick Card sections' },
            h('a', { className: 'ag-qc-jump', href: '#qc-questions' }, '3 Questions'),
            h('a', { className: 'ag-qc-jump', href: '#qc-sixstep' }, '6-Step Check'),
            h('a', { className: 'ag-qc-jump', href: '#qc-never' }, 'Never Excepted'),
            h('a', { className: 'ag-qc-jump', href: '#qc-reporting' }, '24h Reporting')
          ),
          h('div', { className: 'ag-qc-zones', 'aria-label': 'Risk zone symbols' },
            h('span', { className: 'ag-zone-pill ag-zone-pill--green' }, h(G.Icon, { name: 'check', size: 13 }), 'Green · Low risk'),
            h('span', { className: 'ag-zone-pill ag-zone-pill--amber' }, h(G.Icon, { name: 'alert', size: 13 }), 'Amber · Controlled'),
            h('span', { className: 'ag-zone-pill ag-zone-pill--red' }, h(G.Icon, { name: 'shield', size: 13 }), 'Red · Not permitted')
          ),
          h('div', { className: 'ag-grid-2 ag-modal-body' },
            h('div', null,
              h('h3', { id: 'qc-questions', className: 'ag-h3', style: { margin: '0 0 8px' } }, 'Before using AI, ask:'),
              h('ol', { className: 'ag-zone-list' },
                (qc.threeQuestions || []).map(function (q, i) {
                  return h('li', { key: 'q' + i }, q);
                })
              ),
              h('h3', { id: 'qc-sixstep', className: 'ag-h3', style: { margin: '16px 0 8px' } }, '6-Step Check (Appendix A)'),
              h('ol', { className: 'ag-zone-list' },
                (qc.sixSteps || []).map(function (s, i) {
                  return h('li', { key: 's' + i }, s);
                })
              )
            ),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
              h('div', { id: 'qc-never' },
                h(G.Callout, { tone: 'danger', title: 'Never Excepted (Section 19)' },
                  h('ol', { className: 'ag-zone-list' },
                    (qc.neverExcepted || []).map(function (n, i) {
                      return h('li', { key: 'n' + i }, n);
                    })
                  )
                )
              ),
              h('div', { id: 'qc-reporting' },
                h(G.Callout, { tone: 'warn', title: (qc.reporting && qc.reporting.headline) || 'Report immediately (within 24 hours)' },
                  h(React.Fragment, null,
                    h('ol', { className: 'ag-zone-list' },
                      ((qc.reporting && qc.reporting.roles) || []).map(function (r, i) {
                        return h('li', { key: 'r' + i }, r);
                      })
                    ),
                    h('p', { style: { margin: '10px 0 0' } }, (qc.reporting && qc.reporting.evidence) || '')
                  )
                )
              )
            )
          )
        )
      ),

      resumePromptOpen && h('div', {
        className: 'ag-modal-backdrop ag-resume-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'ag-resume-title'
      },
        h('div', { className: 'ag-modal ag-resume-modal' },
          h('span', { className: 'ag-eyebrow' }, 'Saved course progress'),
          h('h2', { id: 'ag-resume-title', className: 'ag-h2', style: { margin: '4px 0 8px' } }, 'Resume where you left off?'),
          h('p', { style: { margin: '0 0 18px', color: 'var(--ink-muted)' } },
            currentTopic
              ? ('Saved at Lesson ' + (currentTopicIdx + 1) + ': ' + currentTopic.title + ' (Screen ' + (currentIndex + 1) + ' of ' + Course.screens.length + '). Resume there or start again from the beginning.')
              : 'You have a saved place in this course. Resume there or start again from the beginning.'
          ),
          h('div', { className: 'ag-resume-actions' },
            h(G.Button, { variant: 'secondary', onClick: restartCourse }, 'Start from beginning'),
            h(G.Button, { variant: 'primary', onClick: function () { setResumePromptOpen(false); } }, 'Resume course')
          )
        )
      ),

      recoveryRequired && h('div', {
        className: 'ag-modal-backdrop ag-resume-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'ag-recovery-title'
      },
        h('div', { className: 'ag-modal ag-resume-modal' },
          h('span', { className: 'ag-eyebrow' }, 'LMS progress recovery'),
          h('h2', { id: 'ag-recovery-title', className: 'ag-h2', style: { margin: '4px 0 8px' } }, 'Saved progress could not be verified'),
          h('p', { style: { margin: '0 0 18px', color: 'var(--ink-muted)' } },
            'Your previously saved LMS data was unreadable or mismatched with your LMS status. Automatic writes are paused so your original record is preserved. Retry reading your saved record, or choose Start fresh to reset.'
          ),
          h('div', { className: 'ag-resume-actions' },
            h(G.Button, {
              variant: 'secondary',
              onClick: function () {
                if (Storage.clearRecoveryBlock) Storage.clearRecoveryBlock(true);
                setRecoveryRequired(false);
                restartCourse();
              }
            }, 'Start fresh'),
            h(G.Button, {
              variant: 'primary',
              onClick: function () {
                var reloaded = Storage.loadState();
                if (!reloaded._corruptOrError && !reloaded._reconcileConflict) {
                  setCurrentIndex(Math.min(Math.max(0, reloaded.currentIndex || 0), Course.screens.length - 1));
                  setMaxReachedIndex(Math.min(Math.max(0, reloaded.maxReachedIndex || 0), Course.screens.length - 1));
                  setCompletedScreens(reloaded.completedScreens || {});
                  setVideoCompletions(reloaded.videoCompletions || {});
                  setGateProgress(reloaded.gateProgress || {});
                  setAnswers(reloaded.answers || {});
                  setKcResponses(reloaded.kcResponses || {});
                  setScore(validPercent(reloaded.score) ? reloaded.score : null);
                  setPassedAssessmentScore(validPercent(reloaded.passedAssessmentScore) ? reloaded.passedAssessmentScore : null);
                  setCompletionRecord(reloaded.completionRecord || null);
                  setRecoveryRequired(false);
                }
              }
            }, 'Retry read')
          )
        )
      )
    );
  }

  ReactDOM.createRoot(document.getElementById('root')).render(h(CourseShell));
})();
