/* ==========================================================================
   AI Governance Training — L2 eLearning Components (React 18, zero-build)
   Provides: Tabs, FlipCards, TimelineStepper, DragDrop (accessible)
   ========================================================================== */

(function (global) {
  'use strict';

  var h = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;
  var G = global.AIGov;

  /* ---------- Tabs ---------- */
  function Tabs(p) {
    var items = p.items || [];
    var s = useState(0), active = s[0], setActive = s[1];
    var v = useState(items.length ? { 0: true } : {}), visited = v[0], setVisited = v[1];

    function activate(idx) {
      setActive(idx);
      var next = Object.assign({}, visited);
      next[idx] = true;
      setVisited(next);
      if (p.onComplete && items.every(function (_, i) { return next[i]; })) p.onComplete();
    }

    function onKeyDown(e, idx) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        activate((idx + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        activate((idx - 1 + items.length) % items.length);
      }
    }

    var activeItem = items[active] || {};
    var rightSlot = typeof p.renderRight === 'function' ? p.renderRight(active, activeItem) : activeItem.rightSlot;

    return h('div', { className: 'ag-tabs' },
      h('div', { className: 'ag-tabs-bar' },
        h('div', { className: 'ag-tablist', role: 'tablist', 'aria-label': p.label || 'Topics' },
          items.map(function (item, idx) {
            var selected = idx === active;
            var isVis = !!visited[idx];
            return h('button', {
              key: idx,
              type: 'button',
              role: 'tab',
              id: 'tab-' + idx,
              className: 'ag-tab',
              'aria-selected': selected,
              'aria-controls': 'tabpanel-' + idx,
              tabIndex: selected ? 0 : -1,
              onClick: function () { activate(idx); },
              onKeyDown: function (e) { onKeyDown(e, idx); }
            },
              isVis && h(G.Icon, { name: 'check', size: 14 }),
              item.label
            );
          })
        ),
        rightSlot && h('div', { className: 'ag-tabs-right' }, rightSlot)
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
    var v = useState({}), viewed = v[0], setViewed = v[1];

    function toggle(idx) {
      var nextViewed = Object.assign({}, viewed);
      nextViewed[idx] = true;
      setViewed(nextViewed);
      if (p.onComplete && cards.every(function (_, i) { return nextViewed[i]; })) p.onComplete();
      setFlipped(function (prev) {
        var next = Object.assign({}, prev);
        next[idx] = !next[idx];
        return next;
      });
    }

    var viewedCount = Object.keys(viewed).length;
    var allDone = cards.length > 0 && viewedCount === cards.length;

    return h('div', { className: 'ag-flip-wrap' },
      h('div', { className: 'ed-interactive-bar' },
        h('span', { className: 'ed-interactive-cue' },
          h(G.Icon, { name: 'sliders', size: 14 }),
          'Select each card below to flip and reveal the rule'
        ),
        h('span', { className: 'ed-interactive-count' + (allDone ? ' is-done' : '') },
          allDone && h(G.Icon, { name: 'check', size: 13 }),
          viewedCount + ' of ' + cards.length + ' flipped'
        )
      ),
      h('div', { className: 'ag-flip-grid' + (p.className ? ' ' + p.className : '') },
        cards.map(function (c, idx) {
          var isFlipped = !!flipped[idx];
          var isViewed = !!viewed[idx];
          var toneClass = c.tone ? (' is-tone-' + c.tone) : '';
          return h('button', {
            key: idx,
            type: 'button',
            className: 'ag-flip-btn' + toneClass + (isViewed ? ' is-viewed' : ''),
            'aria-pressed': isFlipped,
            onClick: function () { toggle(idx); }
          },
            h('div', null,
              h('div', { className: 'ag-flip-top' },
                c.art && h('img', { src: c.art, alt: '', className: 'ag-flip-art', 'aria-hidden': 'true' }),
                h('span', { className: 'ag-eyebrow' }, isFlipped ? (c.backLabel || 'Governance reality') : (c.frontLabel || 'Common assumption')),
                h('span', { className: 'ag-flip-status' + (isViewed ? ' is-viewed' : '') },
                  isViewed ? h(G.Icon, { name: 'book', size: 12 }) : null,
                  isViewed ? 'Viewed' : 'Interactive'
                )
              ),
              h('h3', { className: 'ag-flip-title', style: { marginTop: '8px' } }, isFlipped ? c.backTitle : c.frontTitle),
              isFlipped && c.backBody && h('p', { className: 'ag-flip-body', style: { marginTop: '8px' } }, c.backBody),
              !isFlipped && c.frontBody && h('p', { className: 'ag-flip-body', style: { marginTop: '8px' } }, c.frontBody)
            ),
            h('span', { className: 'ag-flip-hint' },
              isFlipped ? 'Flip back' : 'Reveal answer',
              h(G.Icon, { name: 'chevronRight', size: 14 })
            )
          );
        })
      )
    );
  }

  /* ---------- TimelineStepper ---------- */
  function TimelineStepper(p) {
    var steps = p.steps || [];
    var s = useState(0), current = s[0], setCurrent = s[1];
    var v = useState(steps.length ? { 0: true } : {}), visited = v[0], setVisited = v[1];
    var step = steps[current] || {};

    function activate(idx) {
      setCurrent(idx);
      var next = Object.assign({}, visited);
      next[idx] = true;
      setVisited(next);
      if (p.onComplete && steps.every(function (_, i) { return next[i]; })) p.onComplete();
    }

    var visitedCount = Object.keys(visited).length;
    var hasArt = steps.some(function (st) { return Boolean(st.art); });

    return h('div', { className: 'ag-stepper' + (hasArt ? ' ag-stepper--art' : ' ag-stepper--icons') },
      p.heading && h('div', { className: 'ag-stepper-head' },
        h('span', { className: 'ag-eyebrow' }, p.heading),
        h('span', { className: 'ag-stepper-count' }, visitedCount + ' of ' + steps.length + ' reviewed')
      ),
      h('div', { className: 'ag-stepper-nav', role: 'navigation', 'aria-label': p.label || 'Process steps' },
        steps.map(function (st, idx) {
          var isVis = !!visited[idx];
          var isCur = idx === current;
          var isPrevVis = idx > 0 && !!visited[idx - 1];
          return h('button', {
            key: idx,
            type: 'button',
            className: 'ag-step-node' + (isCur ? ' is-current' : '') + (isVis ? ' is-visited' : '') + (isPrevVis ? ' has-prev-done' : ''),
            'aria-current': isCur ? 'step' : undefined,
            onClick: function () { activate(idx); }
          },
            st.art
              ? h('img', { src: st.art, alt: '', className: 'ag-step-art', 'aria-hidden': 'true' })
              : h('span', { className: 'ag-step-circle' },
                h(G.Icon, { name: st.icon || 'check', size: 26 })
              ),
            h('span', { className: 'ag-step-label-row' },
              hasArt && h('span', { className: 'ag-step-badge' },
                (isVis && !isCur) ? h(G.Icon, { name: 'check', size: 12 }) : String(idx + 1)
              ),
              h('span', { className: 'ag-step-label' }, st.label)
            )
          );
        })
      ),
      h('div', { className: 'ag-step-panel', role: 'region', 'aria-live': 'polite' },
        h('div', { className: 'ag-step-panel-top' },
          h('span', { className: 'ag-eyebrow' }, 'Step ' + String(current + 1).padStart(2, '0') + ' / ' + String(steps.length).padStart(2, '0')),
          !p.heading && h('span', { className: 'ag-stepper-count' }, visitedCount + ' of ' + steps.length + ' reviewed')
        ),
        h('div', { className: 'ag-step-panel-body' },
          h('div', null,
            h('h3', { className: 'ag-h3', style: { margin: '4px 0 6px' } }, step.title),
            h('p', { style: { margin: 0, color: 'var(--ink-secondary)' } }, step.body)
          ),
          current < steps.length - 1 && h(G.Button, {
            variant: 'primary',
            iconAfter: 'chevronRight',
            onClick: function () { activate(current + 1); }
          }, 'Next step')
        )
      )
    );
  }

  /* ---------- DragDrop (HTML5 DnD + Keyboard/Click-to-Assign) ---------- */
  function DragDrop(p) {
    var items = p.items || [];
    var zones = p.zones || [];
    var selState = useState(null), selectedId = selState[0], setSelectedId = selState[1];
    var placeState = useState(p.initialPlacements || {}), placements = placeState[0], setPlacements = placeState[1];
    var overState = useState(null), overZone = overState[0], setOverZone = overState[1];
    var subState = useState(Boolean(p.initialSubmitted)), submitted = subState[0], setSubmitted = subState[1];
    var attemptState = useState(p.initialAttempts || 0), attempts = attemptState[0], setAttempts = attemptState[1];
    var touchDragRef = useRef(null);
    var suppressClickRef = useRef(0);
    var bankRef = useRef(null);
    var liveState = useState(''), liveMsg = liveState[0], setLiveMsg = liveState[1];
    var latestPlacements = useRef(placements);

    var unplaced = items.filter(function (it) { return !placements[it.id]; });
    var allPlaced = unplaced.length === 0 && items.length > 0;
    var selectedItemObj = items.filter(function (it) { return it.id === selectedId; })[0];

    useEffect(function () {
      function onEsc(e) {
        if (e.key === 'Escape' && selectedId) {
          setSelectedId(null);
          setLiveMsg('Selection cancelled.');
        }
      }
      window.addEventListener('keydown', onEsc);
      return function () { window.removeEventListener('keydown', onEsc); };
    }, [selectedId]);

    function assign(itemId, zoneId) {
      if (!itemId || submitted) return;
      var itemObj = items.filter(function (item) { return item.id === itemId; })[0];
      if (!itemObj) return;
      var removing = zoneId == null || zoneId === '';
      if (!removing && !zones.some(function (z) { return z.id === zoneId; })) return;

      var prev = latestPlacements.current || {};
      if (removing ? !Object.prototype.hasOwnProperty.call(prev, itemId) : prev[itemId] === zoneId) return;

      var nextPlacements = Object.assign({}, prev);
      if (removing) {
        delete nextPlacements[itemId];
      } else {
        nextPlacements[itemId] = zoneId;
      }

      latestPlacements.current = nextPlacements;
      setSubmitted(false);
      setPlacements(nextPlacements);
      setSelectedId(null);
      if (p.onPlacementChange) p.onPlacementChange(nextPlacements);
      var nextPlaced = Object.keys(nextPlacements).length;
      if (!removing) {
        var zObj = zones.filter(function (z) { return z.id === zoneId; })[0];
        setLiveMsg(itemObj.label + ' placed in ' + (zObj ? zObj.title : zoneId) + '. ' + nextPlaced + ' of ' + items.length + ' placed.');
      } else {
        setLiveMsg(itemObj.label + ' returned to unassigned items. ' + nextPlaced + ' of ' + items.length + ' placed.');
      }
      setTimeout(function () {
        if (bankRef.current && bankRef.current.focus) bankRef.current.focus();
      }, 20);
    }

    function pointerDown(e, itemId) {
      if (submitted || (e.pointerType !== 'touch' && e.pointerType !== 'pen')) return;
      touchDragRef.current = { id: itemId, x: e.clientX, y: e.clientY, moved: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    function pointerMove(e) {
      var drag = touchDragRef.current;
      if (!drag) return;
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 8 && !drag.moved) return;
      drag.moved = true;
      var target = document.elementFromPoint(e.clientX, e.clientY);
      var zone = target && target.closest('[data-drop-zone]');
      setOverZone(zone ? zone.getAttribute('data-drop-zone') : null);
    }

    function pointerUp(e) {
      var drag = touchDragRef.current;
      touchDragRef.current = null;
      setOverZone(null);
      if (!drag || !drag.moved) return;
      suppressClickRef.current = Date.now() + 400;
      var target = document.elementFromPoint(e.clientX, e.clientY);
      var zone = target && target.closest('[data-drop-zone]');
      var bank = target && target.closest('[data-drop-bank]');
      if (zone) assign(drag.id, zone.getAttribute('data-drop-zone'));
      else if (bank) assign(drag.id, null);
      e.preventDefault();
    }

    function selectItem(e, itemId) {
      e.stopPropagation();
      if (submitted || Date.now() < suppressClickRef.current) return;
      setSelectedId(selectedId === itemId ? null : itemId);
    }

    function check() {
      var curMap = latestPlacements.current || placements;
      var curAllPlaced = items.length > 0 && items.every(function (it) { return Boolean(curMap[it.id]); });
      if (!curAllPlaced || submitted) return;
      setSubmitted(true);
      var allRight = items.every(function (it) { return curMap[it.id] === it.zone; });
      var nextAttempts = attempts + 1;
      var done = allRight || nextAttempts >= 2;
      setAttempts(nextAttempts);
      if (p.onAttempt) p.onAttempt(curMap, nextAttempts, done, true);
      if (done && p.onComplete) p.onComplete(allRight);
    }

    function reset() {
      latestPlacements.current = {};
      setPlacements({});
      setSelectedId(null);
      setOverZone(null);
      setSubmitted(false);
      if (p.onAttempt) p.onAttempt({}, attempts, false, false);
    }

    var allCorrect = submitted && items.every(function (it) { return placements[it.id] === it.zone; });
    var finished = submitted && (allCorrect || attempts >= 2);
    var placedCount = items.length - unplaced.length;

    var attemptNum = finished ? attempts : Math.min(2, attempts + 1);
    return h('div', { className: 'ag-dnd' },
      h('div', { className: 'sr-only', 'aria-live': 'polite', 'aria-atomic': 'true' }, liveMsg),
      h('div', { className: 'ed-interactive-bar' },
        h('span', { className: 'ed-interactive-cue' },
          h(G.Icon, { name: 'sliders', size: 14 }),
          selectedItemObj
            ? h('strong', null, 'Selected: ' + selectedItemObj.label + ' — choose a zone or press Escape')
            : (p.prompt || 'Drag items or select an item then choose a zone. You have 2 attempts.')
        ),
        h('div', { className: 'ag-dnd-bar-meta' },
          h('div', {
            className: 'ag-placement-meter',
            role: 'progressbar',
            'aria-label': 'Items placed',
            'aria-valuemin': 0,
            'aria-valuemax': items.length,
            'aria-valuenow': placedCount,
            'aria-valuetext': placedCount + ' of ' + items.length + ' placed'
          },
            h('span', {
              'aria-hidden': 'true',
              style: { transform: 'scaleX(' + (placedCount / Math.max(1, items.length)) + ')' }
            })
          ),
          h('span', { className: 'ed-interactive-count' + (allPlaced ? ' is-done' : '') },
            allPlaced && h(G.Icon, { name: 'check', size: 13 }),
            placedCount + ' / ' + items.length + ' placed · Attempt ' + attemptNum + ' of 2'
          )
        )
      ),

      h('div', {
        ref: bankRef,
        tabIndex: -1,
        className: 'ag-dnd-bank',
        'data-drop-bank': 'true',
        'aria-label': selectedId ? 'Return selected item to unassigned items' : 'Unassigned items',
        onClick: function () { if (selectedId) assign(selectedId, null); },
        onDragOver: function (e) { e.preventDefault(); },
        onDrop: function (e) {
          e.preventDefault();
          e.stopPropagation();
          var id = e.dataTransfer.getData('text/plain');
          assign(id, null);
        }
      },
        unplaced.length === 0
          ? h('span', { style: { color: 'var(--ink-muted)', fontSize: '15px', alignSelf: 'center' } }, selectedId ? 'Select this area to return the selected item to the bank.' : 'All items assigned. Select Check answers below.')
          : unplaced.map(function (it) {
            var isSel = selectedId === it.id;
            return h('button', {
              key: it.id,
              type: 'button',
              draggable: !submitted,
              disabled: submitted,
              className: 'ag-dnd-chip' + (isSel ? ' is-selected' : ''),
              'aria-pressed': isSel,
              onDragStart: function (e) { e.dataTransfer.setData('text/plain', it.id); setSelectedId(it.id); },
              onPointerDown: function (e) { pointerDown(e, it.id); },
              onPointerMove: pointerMove,
              onPointerUp: pointerUp,
              onPointerCancel: function () { touchDragRef.current = null; setOverZone(null); },
              onClick: function (e) { selectItem(e, it.id); }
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
            'data-drop-zone': z.id,
            onDragOver: function (e) { e.preventDefault(); setOverZone(z.id); },
            onDragLeave: function () { setOverZone(null); },
            onDrop: function (e) {
              e.preventDefault();
              e.stopPropagation();
              setOverZone(null);
              var id = e.dataTransfer.getData('text/plain') || selectedId;
              assign(id, z.id);
            }
          },
            h('div', { className: 'ag-dnd-zone-head' },
              z.art && h('img', { src: z.art, alt: '', className: 'ag-dnd-zone-art', 'aria-hidden': 'true' }),
              h('span', { className: 'ag-dnd-zone-titles' },
                h('span', { className: 'ag-dnd-zone-name' }, z.title),
                z.sub && h('span', { className: 'ag-dnd-zone-sub' }, z.sub)
              ),
              h('span', { className: 'ag-dnd-count' }, String(zoneItems.length))
            ),
            !submitted && h('button', {
              type: 'button',
              className: 'ag-dnd-drop-target' + (selectedId ? ' is-ready' : ''),
              disabled: !selectedId,
              'aria-label': selectedId ? 'Place ' + (selectedItemObj ? selectedItemObj.label : 'selected item') + ' in ' + z.title : 'Drop here for ' + z.title,
              onClick: function () { if (selectedId) assign(selectedId, z.id); }
            }, selectedId ? 'Place in ' + z.title : 'Drop here'),
            h('div', { className: 'ag-dnd-placed' },
              zoneItems.map(function (it) {
                return h('div', { key: it.id, className: 'ag-dnd-placed-row' },
                  h('button', {
                    type: 'button',
                    draggable: !submitted,
                    disabled: submitted,
                    className: 'ag-dnd-chip ag-dnd-chip--placed' + (selectedId === it.id ? ' is-selected' : ''),
                    'aria-pressed': selectedId === it.id,
                    title: 'Select to move, or press Delete to remove',
                    onDragStart: function (e) {
                      e.dataTransfer.setData('text/plain', it.id);
                      setSelectedId(it.id);
                    },
                    onPointerDown: function (e) { pointerDown(e, it.id); },
                    onPointerMove: pointerMove,
                    onPointerUp: pointerUp,
                    onPointerCancel: function () { touchDragRef.current = null; setOverZone(null); },
                    onKeyDown: function (e) {
                      if (e.key === 'Delete' || e.key === 'Backspace') {
                        e.preventDefault();
                        assign(it.id, null);
                      }
                    },
                    onClick: function (e) { selectItem(e, it.id); }
                  }, it.label),
                  !submitted && h('button', {
                    type: 'button',
                    className: 'ag-dnd-remove-btn',
                    'aria-label': 'Remove ' + it.label + ' from ' + z.title,
                    onClick: function () { assign(it.id, null); }
                  }, h(G.Icon, { name: 'x', size: 14 }))
                );
              })
            )
          );
        })
      ),

      h('div', { className: 'ag-row' },
        !submitted && h(G.Button, { variant: 'primary', disabled: !allPlaced, onClick: check }, 'Check answers'),
        submitted && !finished && h(G.Button, { variant: 'secondary', onClick: reset }, 'Try again')
      ),

      submitted && h(G.Feedback, { correct: allCorrect },
        allCorrect
          ? (p.feedbackCorrect || 'Correct. Every item is matched to the right governance category.')
          : (!finished ? 'Not quite. You have one attempt remaining. Select Try again to change your answers.'
            : (p.feedbackIncorrect || 'Review the correct answers below.'))
      ),
      finished && !allCorrect && h('div', null,
        h('h3', { className: 'ag-h3' }, 'Correct answers'),
        h('ul', null, items.map(function (item) {
          var zone = zones.filter(function (z) { return z.id === item.zone; })[0];
          return h('li', { key: item.id }, item.label + ': ' + (zone ? zone.title : item.zone));
        }))
      )
    );
  }

  /* ---------- VideoPlaceholder (Wistia embed with states & local poster) ---------- */
  function VideoPlaceholder(p) {
    var videoHostRef = useRef(null);
    var onCompleteRef = useRef(p.onComplete);
    onCompleteRef.current = p.onComplete;

    var stState = useState(p.initialCompleted ? 'completed' : 'loading'), status = stState[0], setStatus = stState[1];
    var retryState = useState(0), retryCount = retryState[0], setRetryCount = retryState[1];
    var trOpenState = useState(false), transcriptOpen = trOpenState[0], setTranscriptOpen = trOpenState[1];
    var timeoutMs = Number(p.timeoutMs) > 0 ? Number(p.timeoutMs) : 12000;

    useEffect(function () {
      if (!p.embedUrl || !p.videoId) return;

      var video = null;
      var completed = Boolean(p.initialCompleted);
      var disposed = false;
      var ready = false;
      setStatus(completed ? 'completed' : 'loading');

      function complete() {
        if (disposed || completed) return;
        completed = true;
        setStatus('completed');
        if (onCompleteRef.current) onCompleteRef.current();
      }
      function onNativeEnd(event) {
        var media = event.target;
        if (!media || media.tagName !== 'VIDEO' || !media.ended ||
          !Number.isFinite(media.duration) || media.duration <= 0) return;
        complete();
      }
      var host = videoHostRef.current;
      if (host) host.addEventListener('ended', onNativeEnd, true);
      function onEnd() {
        complete();
      }

      window._wq = window._wq || [];
      var embedConfig = {
        id: p.videoId,
        options: {
          controlsVisibleOnLoad: true,
          playbar: true,
          playButton: true,
          settingsControl: true,
          playbackRateControl: true,
          volumeControl: true,
          fullscreenButton: true,
          endVideoBehavior: 'default'
        },
        onReady: function (player) {
          if (disposed) return;
          ready = true;
          video = player;
          if (!completed) setStatus('playable');
          video.bind('end', onEnd);
          if (video.state && video.state() === 'ended') onEnd();
        }
      };
      window._wq.push(embedConfig);

      var timer = setTimeout(function () {
        if (!disposed && !ready && !completed) setStatus('unavailable');
      }, timeoutMs);

      if (!document.querySelector('script[data-wistia-e-v1]') || retryCount > 0) {
        var existing = document.querySelector('script[data-wistia-e-v1]');
        if (existing && retryCount > 0) existing.remove();
        var script = document.createElement('script');
        script.src = 'https://fast.wistia.net/assets/external/E-v1.js';
        script.async = true;
        script.setAttribute('data-wistia-e-v1', 'true');
        script.onerror = function () {
          if (!disposed && !ready) setStatus('unavailable');
        };
        document.head.appendChild(script);
      }

      return function () {
        disposed = true;
        clearTimeout(timer);
        if (host) host.removeEventListener('ended', onNativeEnd, true);
        window._wq.push({ revoke: embedConfig });
        if (video && video.unbind) {
          video.unbind('end', onEnd);
        }
      };
    }, [p.videoId, p.embedUrl, retryCount]);

    var statusLabel = status === 'completed'
      ? 'Completed'
      : (status === 'playable' ? 'Ready to play' : (status === 'unavailable' ? 'Player unavailable' : 'Loading video…'));

    return h('div', {
      ref: videoHostRef,
      className: 'ag-video-card ag-video-card--' + status,
      'data-wistia-slot': p.slotId || 'wistia-video'
    },
      p.embedUrl
        ? h('div', { className: 'ag-video-embed' },
          p.posterUrl && h('img', {
            src: p.posterUrl,
            alt: '',
            className: 'ag-video-poster',
            'aria-hidden': 'true'
          }),
          h('div', { className: 'ag-video-loading' },
            h(G.Icon, { name: status === 'unavailable' ? 'alert' : 'play', size: 22 }),
            h('span', { style: { fontWeight: 700 } }, p.title || 'Course video'),
            status === 'unavailable' && h('div', { className: 'ag-video-fallback-actions' },
              h('button', {
                type: 'button',
                className: 'ag-btn ag-btn-secondary',
                onClick: function () { setRetryCount(function (c) { return c + 1; }); }
              }, 'Retry player')
            )
          ),
          h('div', {
            className: 'wistia_embed wistia_async_' + p.videoId + ' videoFoam=true',
            style: { width: '100%', height: '100%', position: 'relative', zIndex: 2 },
            role: 'group',
            'aria-label': p.title || 'Course video'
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
        ),
      h('div', { className: 'ag-video-meta-bar' },
        h('span', { className: 'ag-video-status-pill is-' + status, role: 'status', 'aria-live': 'polite' },
          h(G.Icon, { name: status === 'completed' ? 'check' : (status === 'unavailable' ? 'alert' : 'play'), size: 12 }),
          statusLabel
        ),
        p.duration && h('span', { className: 'ag-video-duration' },
          h(G.Icon, { name: 'clock', size: 12 }),
          p.duration
        ),
        p.transcript && h('button', {
          type: 'button',
          className: 'ag-video-tr-btn',
          'aria-expanded': transcriptOpen,
          onClick: function () { setTranscriptOpen(function (v) { return !v; }); }
        }, transcriptOpen ? 'Hide transcript' : 'Transcript')
      ),
      status === 'unavailable' && h('p', { className: 'ag-video-locked-note', role: 'status', 'aria-live': 'polite' },
        'The video couldn\u2019t load. Select Retry player or read the transcript. If playback remains unavailable, contact your training team for help completing this lesson.'
      ),
      transcriptOpen && p.transcript && h('div', { className: 'ag-video-transcript', role: 'region', 'aria-label': (p.title || 'Video') + ' transcript' },
        h('p', { className: 'ag-video-transcript-body' }, p.transcript),
        h('div', { className: 'ag-video-transcript-gate' },
          p.allowTranscriptCompletion
            ? h('button', {
              type: 'button',
              className: 'ag-btn ag-btn-secondary',
              disabled: status === 'completed',
              onClick: function () { if (onCompleteRef.current) onCompleteRef.current(); }
            }, status === 'completed' ? 'Completed' : 'Confirm transcript review')
            : h('span', { className: 'ag-video-tr-disabled' }, 'Alternative completion via transcript requires policy owner approval.')
        )
      )
    );
  }

  /* ---------- MultiKnowledgeCheck (Multiple-response checkboxes) ---------- */
  function MultiKnowledgeCheck(p) {
    var options = p.options || [];
    var selState = useState(p.initialChosen || {}), chosen = selState[0], setChosen = selState[1];
    var subState = useState(Boolean(p.initialSubmitted)), submitted = subState[0], setSubmitted = subState[1];

    var selectedCount = Object.keys(chosen).filter(function (k) { return chosen[k]; }).length;
    var anyChosen = selectedCount > 0;
    var isCorrect = submitted && options.every(function (o, i) {
      return Boolean(o.correct) === Boolean(chosen[i]);
    });

    function toggle(idx) {
      if (submitted) return;
      var next = Object.assign({}, chosen);
      next[idx] = !next[idx];
      setChosen(next);
      if (p.onSelectionChange) p.onSelectionChange(next);
    }

    function onSubmit(e) {
      e.preventDefault();
      if (!anyChosen) return;
      setSubmitted(true);
      var allRight = options.every(function (o, i) {
        return Boolean(o.correct) === Boolean(chosen[i]);
      });
      if (p.onSubmitResult) p.onSubmitResult(allRight, chosen);
    }

    return h('form', { className: 'ag-kc', onSubmit: onSubmit },
      h('fieldset', null,
        h('legend', null,
          h('span', { className: 'ag-eyebrow' }, p.eyebrow || 'Knowledge check'),
          h('span', { className: 'ag-kc-q' }, p.question),
          h('span', { style: { display: 'inline-block', marginTop: '6px', fontSize: '12px', fontWeight: 700, color: 'var(--ink-secondary)' } },
            selectedCount + ' selected'
          )
        ),
        h('div', { className: 'ag-kc-options' },
          options.map(function (o, i) {
            var isPicked = Boolean(chosen[i]);
            var state = '';
            if (submitted && !p.hideAnswerFeedback) {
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
              submitted && !p.hideAnswerFeedback && o.correct && h('span', { className: 'ag-choice-tag' },
                h(G.Icon, { name: 'check', size: 16 }),
                'Required'
              )
            );
          })
        )
      ),
      submitted
        ? (p.hideAnswerFeedback
          ? h('p', { className: 'ag-kc-recorded', role: 'status' }, 'Response recorded.')
          : h(G.Feedback, { correct: isCorrect }, isCorrect ? p.feedbackCorrect : p.feedbackIncorrect))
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

  /* ---------- AIGovLogo (Light / Dark SVG switcher) ---------- */
  function AIGovLogo(p) {
    var cls = 'ag-aigov-img' + (p && p.large ? ' ag-aigov-img--lg' : '');
    return h('span', { className: 'ag-aigov-lockup' },
      h('img', { src: 'assets/flat/ai-governance-horizontal-on-white.svg', alt: 'AI Governance Training', className: cls + ' ag-aptara-img--light' }),
      h('img', { src: 'assets/flat/ai-governance-horizontal-on-navy.svg', alt: 'AI Governance Training', className: cls + ' ag-aptara-img--dark' })
    );
  }

  /* ---------- DecisionFlow (Interactive 6-Step Appendix A Explorer) ---------- */
  function DecisionFlow(p) {
    var steps = p.steps || [];
    var s = useState(0), active = s[0], setActive = s[1];
    var v = useState(steps.length ? { 0: true } : {}), visited = v[0], setVisited = v[1];
    var cur = steps[active] || {};

    function activate(idx) {
      setActive(idx);
      var next = Object.assign({}, visited);
      next[idx] = true;
      setVisited(next);
      if (p.onComplete && steps.every(function (_, i) { return next[i]; })) p.onComplete();
    }

    return h('div', { className: 'ag-decision', 'aria-label': p.label || 'Decision flow' },
      h('div', { className: 'ag-decision-steps', role: 'list', 'aria-label': 'Decision steps' },
        steps.map(function (st, idx) {
          var isVis = !!visited[idx];
          var isCur = idx === active;
          return h('div', {
            key: st.n || idx,
            role: 'listitem',
            className: 'ag-decision-step' + (isVis ? ' is-visited' : ''),
            'aria-current': isCur ? 'step' : undefined
          },
            h('span', { className: 'ag-flow-num' }, st.n || String(idx + 1)),
            h('span', { style: { flex: 1 } }, st.short || st.q),
            isVis && !isCur && h(G.Icon, { name: 'check', size: 15 })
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
            onClick: function () { activate(Math.max(0, active - 1)); }
          }, 'Previous step'),
          h(G.Button, {
            variant: 'primary',
            disabled: active >= steps.length - 1,
            onClick: function () { activate(Math.min(steps.length - 1, active + 1)); }
          }, 'Next step')
        )
      )
    );
  }

  /* ---------- RiskSimulator (Interactive Appendix A Practice Simulator) ---------- */
  function RiskSimulator(p) {
    var emptyState = {
      toolOk: null,
      redData: null,
      noReview: null,
      likeness: null,
      clientWork: null
    };
    var s = useState(emptyState);
    var state = s[0], setState = s[1];
    var touchedState = useState({}), touched = touchedState[0], setTouched = touchedState[1];
    var stepIdxState = useState(0), stepIdx = stepIdxState[0], setStepIdx = stepIdxState[1];
    var prevModeState = useState(false), previewMode = prevModeState[0], setPreviewMode = prevModeState[1];
    var prevStepState = useState(0), previewStepIdx = prevStepState[0], setPreviewStepIdx = prevStepState[1];
    var completedRef = useRef(false);

    var exampleState = { toolOk: 'yes', redData: 'no', noReview: 'no', likeness: 'no', clientWork: 'yes' };
    var activeData = previewMode ? exampleState : state;

    function notifyToolbar(isPrev, count) {
      window.dispatchEvent(new CustomEvent('aigov-sim-state', {
        detail: { previewMode: isPrev, answeredCount: count }
      }));
    }

    function setField(key, val) {
      if (previewMode) return;
      var next = Object.assign({}, state);
      next[key] = val;
      setState(next);
      var nextTouched = Object.assign({}, touched);
      nextTouched[key] = true;
      setTouched(nextTouched);
      var nextCount = ['toolOk', 'redData', 'noReview', 'likeness', 'clientWork'].filter(function (k) {
        return next[k] !== null;
      }).length;
      notifyToolbar(false, nextCount);
      if (!completedRef.current && p.onComplete && Object.keys(emptyState).every(function (field) { return nextTouched[field]; })) {
        completedRef.current = true;
        p.onComplete();
      }
    }

    var allAnswered = Boolean(activeData.toolOk && activeData.redData && activeData.noReview && activeData.likeness && activeData.clientWork);
    var answeredCount = ['toolOk', 'redData', 'noReview', 'likeness', 'clientWork'].filter(function (k) {
      return activeData[k] !== null;
    }).length;
    var learnerAnsweredCount = ['toolOk', 'redData', 'noReview', 'likeness', 'clientWork'].filter(function (k) {
      return state[k] !== null;
    }).length;

    var zone = 'neutral';
    var title = 'Awaiting answers';
    var triggeredBy = '';
    var reason = 'Answer all five practice questions on the left to see your zone classification. Any explicit Red trigger stops immediately.';
    var action = 'Select an option for each question, or select "Load example" to preview a scenario with a cleared client.';

    if (activeData.toolOk === 'no' || activeData.toolOk === 'unsure') {
      zone = 'red';
      title = 'Red · Stop (Not Permitted)';
      triggeredBy = 'Triggered by Q1: ' + (activeData.toolOk === 'unsure' ? '"Not sure"' : '"No"');
      reason = activeData.toolOk === 'unsure'
        ? '"Not sure" counts as Red under the AI Risk Tiering Tool.'
        : 'The tool is not approved or the client is not cleared on the Client AI-Permission Register.';
      action = 'Stop immediately. Ask the AI Review Group for an approved alternative or submit a Section 6.5 change request.';
    } else if (activeData.redData === 'yes' || activeData.redData === 'unsure') {
      zone = 'red';
      title = 'Red · Stop (Red-Zone Data)';
      triggeredBy = 'Triggered by Q2: ' + (activeData.redData === 'unsure' ? '"Not sure"' : '"Yes"');
      reason = activeData.redData === 'unsure'
        ? '"Not sure" on Red-zone data counts as Red.'
        : 'Use case involves Red-zone data (personal/learner data, credentials/API keys, internal strategy docs or non-cleared client material).';
      action = 'Stop. Remove or anonymise Red-zone data, or ask the AI Review Group for an approved path. Credentials/keys can never be excepted.';
    } else if (activeData.noReview === 'yes' || activeData.noReview === 'unsure') {
      zone = 'red';
      title = 'Red · Stop (Unreviewed Output)';
      triggeredBy = 'Triggered by Q3: ' + (activeData.noReview === 'unsure' ? '"Not sure"' : '"Yes"');
      reason = activeData.noReview === 'unsure'
        ? '"Not sure" on human review counts as Red.'
        : 'The output could reach a client or learner without documented human review.';
      action = 'Add a named human reviewer before any output moves to the next stage.';
    } else if (activeData.likeness === 'no_consent') {
      zone = 'red';
      title = 'Red · Never Excepted';
      triggeredBy = 'Triggered by Q4: "Yes (no consent)"';
      reason = 'Using a real person\'s voice, image or likeness without documented, written consent can never be excepted.';
      action = 'Stop. Obtain documented, written consent first, or use a fictional AI narrator with client disclosure.';
    } else if (allAnswered && (activeData.likeness === 'with_consent' || activeData.clientWork !== 'no')) {
      zone = 'amber';
      title = 'Amber · Controlled Governance';
      triggeredBy = activeData.likeness === 'with_consent'
        ? 'Triggered by Q4: "Yes (written consent)"'
        : ('Triggered by Q5: ' + (activeData.clientWork === 'unsure' ? '"Not sure"' : '"Yes"'));
      reason = activeData.likeness === 'with_consent'
        ? 'Real person\'s voice/likeness with documented written consent is at least Amber.'
        : 'Touches confidential content from a cleared client or produces a client- or learner-facing final deliverable.';
      action = 'Use a dedicated client Project, obtain AI Review Group approval, SME validation, documented human sign-off, designated authority approval and log in the Use Case Log.';
    } else if (allAnswered) {
      zone = 'green';
      title = 'Green · Low Risk';
      triggeredBy = 'All 5 checks passed (no Red or Amber triggers)';
      reason = 'Internal or non-confidential work on an approved tool with human review and no client, learner or likeness triggers.';
      action = 'Confirm with the Business Owner, check that the tool is approved, inform your team lead and register it in the AI Inventory.';
    } else if (answeredCount > 0) {
      var remainingQs = ['toolOk', 'redData', 'noReview', 'likeness', 'clientWork']
        .map(function (k, idx) { return activeData[k] === null ? ('Q' + (idx + 1)) : null; })
        .filter(Boolean);
      triggeredBy = answeredCount + ' of 5 answered · Remaining: ' + remainingQs.join(', ');
      reason = 'No Red trigger detected so far, but all 5 questions must be answered before a Green or Amber verdict can be confirmed.';
      action = 'Complete ' + remainingQs.join(', ') + ' to confirm whether the use case is Green or Amber.';
    }

    var rows = [
      {
        key: 'toolOk',
        label: '1. Is the tool on the register, and for client material, is the client cleared?',
        opts: [{ v: 'yes', l: 'Yes' }, { v: 'no', l: 'No' }, { v: 'unsure', l: 'Not sure' }]
      },
      {
        key: 'redData',
        label: '2. Does it use Red-zone data?',
        opts: [{ v: 'no', l: 'No' }, { v: 'yes', l: 'Yes' }, { v: 'unsure', l: 'Not sure' }]
      },
      {
        key: 'noReview',
        label: '3. Could the output reach a client or learner without documented human review?',
        opts: [{ v: 'no', l: 'No' }, { v: 'yes', l: 'Yes' }, { v: 'unsure', l: 'Not sure' }]
      },
      {
        key: 'likeness',
        label: '4. Does it use a real person\'s voice, image or likeness?',
        opts: [{ v: 'no', l: 'No' }, { v: 'with_consent', l: 'Yes (written consent)' }, { v: 'no_consent', l: 'Yes (no consent)' }]
      },
      {
        key: 'clientWork',
        label: '5. Does it touch confidential content from a cleared client or produce a final deliverable?',
        opts: [{ v: 'no', l: 'No' }, { v: 'yes', l: 'Yes' }, { v: 'unsure', l: 'Not sure' }]
      }
    ];

    var qHeadingRef = useRef(null);
    var activeStepIdx = previewMode ? previewStepIdx : stepIdx;

    function goStep(nextIdx) {
      if (previewMode) setPreviewStepIdx(nextIdx);
      else setStepIdx(nextIdx);
      setTimeout(function () {
        if (qHeadingRef.current && qHeadingRef.current.focus) qHeadingRef.current.focus();
      }, 20);
    }

    var curRow = rows[activeStepIdx] || rows[0];
    var curVal = activeData[curRow.key];
    var factLines = [];
    if (activeData.toolOk === 'yes') factLines.push('Tool registered and client cleared');
    else if (activeData.toolOk) factLines.push('Tool/client check: ' + (activeData.toolOk === 'unsure' ? 'Not sure' : 'No'));
    if (activeData.redData === 'no') factLines.push('No Red-zone data');
    else if (activeData.redData) factLines.push('Red-zone data: ' + (activeData.redData === 'unsure' ? 'Not sure' : 'Yes'));
    if (activeData.noReview === 'no') factLines.push('Human review documented');
    else if (activeData.noReview) factLines.push('Unreviewed output risk: ' + (activeData.noReview === 'unsure' ? 'Not sure' : 'Yes'));
    if (activeData.likeness === 'no') factLines.push('No real person likeness');
    else if (activeData.likeness) factLines.push('Likeness: ' + (activeData.likeness === 'with_consent' ? 'Written consent' : 'No consent'));
    if (activeData.clientWork === 'no') factLines.push('Internal non-confidential work');
    else if (activeData.clientWork) factLines.push('Client/deliverable work: ' + (activeData.clientWork === 'unsure' ? 'Not sure' : 'Yes'));

    var ringR = 58;
    var ringCirc = 2 * Math.PI * ringR;
    var ringOffset = ringCirc * (1 - answeredCount / 5);

    useEffect(function () {
      function onSimAction(e) {
        if (!e || !e.detail) return;
        if (e.detail === 'reset') {
          setPreviewMode(false);
          setState(emptyState);
          setTouched({});
          setStepIdx(0);
          notifyToolbar(false, 0);
        } else if (e.detail === 'example') {
          setPreviewMode(true);
          setPreviewStepIdx(0);
          notifyToolbar(true, learnerAnsweredCount);
        } else if (e.detail === 'return') {
          setPreviewMode(false);
          notifyToolbar(false, learnerAnsweredCount);
        }
      }
      window.addEventListener('aigov-sim-action', onSimAction);
      return function () { window.removeEventListener('aigov-sim-action', onSimAction); };
    }, [learnerAnsweredCount]);

    return h('div', { className: 'ag-sim-wrap' },
      !p.hideToolbar && h('div', { className: 'ag-sim-toolbar' },
        h('button', {
          type: 'button',
          className: 'ag-sim-tool-btn',
          disabled: previewMode || learnerAnsweredCount === 0,
          onClick: function () { window.dispatchEvent(new CustomEvent('aigov-sim-action', { detail: 'reset' })); }
        }, h(G.Icon, { name: 'rotateCcw', size: 15 }), 'Reset'),
        previewMode
          ? h('button', {
            type: 'button',
            className: 'ag-sim-tool-btn ag-sim-tool-btn--return',
            onClick: function () { window.dispatchEvent(new CustomEvent('aigov-sim-action', { detail: 'return' })); }
          }, h(G.Icon, { name: 'chevronLeft', size: 15 }), 'Return to my answers')
          : h('button', {
            type: 'button',
            className: 'ag-sim-tool-btn',
            onClick: function () { window.dispatchEvent(new CustomEvent('aigov-sim-action', { detail: 'example' })); }
          }, h(G.Icon, { name: 'fileText', size: 15 }), 'Load example')
      ),
      previewMode && h('div', { className: 'ag-sim-preview-banner', role: 'status' },
        h('span', null, h('strong', null, 'Example preview: '), 'Cleared-client Amber scenario (read-only · previewing earns no credit).'),
        h('button', {
          type: 'button',
          className: 'ag-sim-tool-btn ag-sim-tool-btn--return',
          onClick: function () { window.dispatchEvent(new CustomEvent('aigov-sim-action', { detail: 'return' })); }
        }, 'Return to my answers')
      ),
      h('div', { className: 'ag-sim' + (previewMode ? ' is-preview' : ''), 'aria-label': 'Interactive AI Risk Tiering Practice Simulator' },
        h('div', { className: 'ag-sim-qpanel' },
          h('div', { className: 'ag-sim-qhead' },
            h('span', { className: 'ag-eyebrow' }, 'Question ' + String(activeStepIdx + 1).padStart(2, '0') + ' / 05'),
            h('div', { className: 'ag-sim-dots', role: 'navigation', 'aria-label': 'Simulator questions' },
              rows.map(function (r, idx) {
                var isAns = activeData[r.key] !== null;
                var isCur = idx === activeStepIdx;
                return h('button', {
                  key: r.key,
                  type: 'button',
                  className: 'ag-sim-dot' + (isCur ? ' is-current' : '') + (isAns ? ' is-answered' : ''),
                  'aria-label': 'Question ' + (idx + 1) + (isAns ? ', answered' : ''),
                  'aria-current': isCur ? 'step' : undefined,
                  onClick: function () { goStep(idx); }
                }, (isAns && !isCur) ? h(G.Icon, { name: 'check', size: 13 }) : String(idx + 1));
              })
            )
          ),
          h('div', { key: curRow.key + (previewMode ? '-prev' : ''), className: 'ag-sim-qbody' },
            h('h3', { ref: qHeadingRef, tabIndex: -1, className: 'ag-sim-qtitle' }, curRow.label.replace(/^\d+\.\s*/, '')),
            h('div', { className: 'ag-sim-radio-list', role: 'radiogroup', 'aria-label': curRow.label },
              curRow.opts.map(function (o) {
                var picked = curVal === o.v;
                return h('label', {
                  key: o.v,
                  className: 'ag-sim-radio-row' + (picked ? ' is-selected' : '') + (previewMode ? ' is-readonly' : '')
                },
                  h('input', {
                    type: 'radio',
                    name: 'sim-' + (previewMode ? 'prev-' : '') + curRow.key,
                    checked: picked,
                    disabled: previewMode,
                    onChange: function () { setField(curRow.key, o.v); }
                  }),
                  h('span', { className: 'ag-sim-radio-circle', 'aria-hidden': 'true' }),
                  h('span', null, o.l)
                );
              })
            )
          ),
          h('div', { className: 'ag-sim-qfoot' },
            h('button', {
              type: 'button',
              className: 'ag-btn ag-btn-secondary',
              disabled: activeStepIdx === 0,
              onClick: function () { goStep(Math.max(0, activeStepIdx - 1)); }
            }, h(G.Icon, { name: 'chevronLeft', size: 16 }), 'Previous question'),
            h('button', {
              type: 'button',
              className: 'ag-btn ag-btn-primary',
              disabled: activeStepIdx >= rows.length - 1 || curVal === null,
              onClick: function () { goStep(Math.min(rows.length - 1, activeStepIdx + 1)); }
            }, 'Next question', h(G.Icon, { name: 'chevronRight', size: 16 }))
          )
        ),
        h('div', { className: 'ag-sim-verdict ag-sim-verdict--' + zone, role: 'region', 'aria-live': 'polite' },
          h('div', { className: 'ag-sim-vtop' },
            h('div', null,
              h('span', { className: 'ag-eyebrow', style: { color: previewMode ? '#FFCF46' : '#71EFCE' } },
                previewMode ? 'Example preview (ungraded)' : 'Practice verdict'
              ),
              h('h3', { className: 'ag-sim-vtitle' },
                zone === 'neutral' ? (answeredCount > 0 ? 'In progress' : 'Awaiting answers') : title
              )
            ),
            h('div', { className: 'ag-sim-ring-wrap', 'aria-hidden': 'true' },
              h('svg', { width: 136, height: 136, viewBox: '0 0 136 136' },
                h('circle', { cx: 68, cy: 68, r: ringR, fill: 'none', stroke: 'rgba(255,255,255,0.16)', strokeWidth: 10 }),
                h('circle', {
                  cx: 68, cy: 68, r: ringR, fill: 'none',
                  stroke: previewMode ? '#FFCF46' : (zone === 'red' ? '#FF8A95' : (zone === 'amber' ? '#FFCF46' : '#58F1CB')),
                  strokeWidth: 10,
                  strokeLinecap: 'round',
                  strokeDasharray: String(ringCirc),
                  strokeDashoffset: String(ringOffset),
                  transform: 'rotate(-90 68 68)',
                  style: { transition: 'stroke-dashoffset 320ms cubic-bezier(.2,.8,.2,1)' }
                })
              ),
              h('span', { className: 'ag-sim-ring-text' }, previewMode ? 'Example' : (answeredCount + ' / 5'))
            )
          ),
          factLines.length > 0 && h('ul', { className: 'ag-sim-facts' },
            factLines.map(function (f, fi) {
              return h('li', { key: fi }, h(G.Icon, { name: 'check', size: 15 }), h('span', null, f));
            })
          ),
          h('div', { className: 'ag-sim-vdesc' },
            triggeredBy && h('span', { className: 'ag-sim-trigger' }, triggeredBy),
            h('p', { style: { margin: triggeredBy ? '8px 0 0' : 0, fontSize: '15px', lineHeight: '22px' } }, reason),
            (zone !== 'neutral' || answeredCount === 5) && h('p', { style: { margin: '8px 0 0', fontSize: '14px', lineHeight: '21px' } },
              h('strong', null, 'Next step: '), action
            )
          )
        )
      )
    );
  }

  /* ---------- TopicExplorer (Master-Detail for Lesson 7 / P04) ---------- */
  function TopicExplorer(p) {
    var topics = p.topics || [];
    var s = useState(0), active = s[0], setActive = s[1];
    var v = useState(topics.length ? { 0: true } : {}), visited = v[0], setVisited = v[1];

    function pick(idx) {
      setActive(idx);
      var next = Object.assign({}, visited);
      next[idx] = true;
      setVisited(next);
      if (p.onComplete && topics.every(function (_, i) { return next[i]; })) p.onComplete();
    }

    var cur = topics[active] || {};
    var visitedCount = Object.keys(visited).length;

    return h('div', null,
      h('p', { style: { margin: '0 0 10px', fontSize: '14px', fontWeight: 600, color: 'var(--ink-muted)' } },
        visitedCount + ' of ' + topics.length + ' topics reviewed'
      ),
      h('div', { className: 'ed-explorer' },
        h('nav', { className: 'ed-explorer-rail', 'aria-label': p.label || 'Governance topics' },
          topics.map(function (t, idx) {
            var isVis = !!visited[idx];
            return h('button', {
              key: t.id || idx,
              type: 'button',
              className: 'ed-explorer-item',
              'aria-current': active === idx ? 'step' : undefined,
              onClick: function () { pick(idx); }
            },
              h(G.Icon, { name: t.icon || 'book', size: 16 }),
              h('span', { style: { flex: 1 } }, t.short || t.title),
              isVis ? h(G.Icon, { name: 'check', size: 15 }) : h(G.Icon, { name: 'chevronRight', size: 15 })
            );
          })
        ),
        h('article', { className: 'ed-explorer-detail', 'aria-live': 'polite' },
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
            h('span', { className: 'ag-eyebrow' }, 'Topic ' + (active + 1) + ' of ' + topics.length),
            h('h2', { className: 'ag-h2', style: { margin: 0 } }, cur.title),
            h('p', { style: { margin: 0, fontSize: '16px', lineHeight: 1.65, color: 'var(--ink)', maxWidth: '68ch' } }, cur.body),
            cur.extra && cur.extra
          ),
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' } },
            h(G.Button, {
              variant: 'secondary',
              disabled: active === 0,
              onClick: function () { pick(Math.max(0, active - 1)); }
            }, 'Previous topic'),
            h(G.Button, {
              variant: 'primary',
              disabled: active >= topics.length - 1,
              onClick: function () { pick(Math.min(topics.length - 1, active + 1)); }
            }, 'Next topic')
          )
        )
      )
    );
  }

  /* ---------- FlatCoverVisual (Flat Editorial Illustration, Zero 3D/WebGL) ---------- */
  function FlatCoverVisual() {
    return h('div', { className: 'ed-flat-cover-art', 'aria-hidden': 'true' },
      h('img', {
        src: 'assets/flat/cover.svg',
        alt: '',
        className: 'ed-flat-cover-img'
      })
    );
  }

  /* ---------- SimToolbarControls (Synced with RiskSimulator via events) ---------- */
  function SimToolbarControls() {
    var st = useState({ previewMode: false, answeredCount: 0 });
    var simState = st[0], setSimState = st[1];

    useEffect(function () {
      function onSimState(e) {
        if (e && e.detail) setSimState(e.detail);
      }
      window.addEventListener('aigov-sim-state', onSimState);
      return function () { window.removeEventListener('aigov-sim-state', onSimState); };
    }, []);

    return h('div', { className: 'ag-sim-toolbar' },
      h('button', {
        type: 'button',
        className: 'ag-sim-tool-btn',
        disabled: simState.previewMode || simState.answeredCount === 0,
        onClick: function () { window.dispatchEvent(new CustomEvent('aigov-sim-action', { detail: 'reset' })); }
      }, h(G.Icon, { name: 'rotateCcw', size: 15 }), 'Reset'),
      simState.previewMode
        ? h('button', {
          type: 'button',
          className: 'ag-sim-tool-btn ag-sim-tool-btn--return',
          onClick: function () { window.dispatchEvent(new CustomEvent('aigov-sim-action', { detail: 'return' })); }
        }, h(G.Icon, { name: 'chevronLeft', size: 15 }), 'Return to my answers')
        : h('button', {
          type: 'button',
          className: 'ag-sim-tool-btn',
          onClick: function () { window.dispatchEvent(new CustomEvent('aigov-sim-action', { detail: 'example' })); }
        }, h(G.Icon, { name: 'fileText', size: 15 }), 'Load example')
    );
  }

  /* ---------- CompletionEmblem (Flat Award SVG badge17.svg) ---------- */
  function CompletionEmblem() {
    return h('img', {
      src: 'assets/flat/badge17.svg',
      alt: '',
      className: 'ed-flat-badge17',
      'aria-hidden': 'true'
    });
  }

  global.AIGovL2 = {
    Tabs: Tabs,
    FlipCards: FlipCards,
    TimelineStepper: TimelineStepper,
    DragDrop: DragDrop,
    VideoPlaceholder: VideoPlaceholder,
    MultiKnowledgeCheck: MultiKnowledgeCheck,
    AptaraLogo: AptaraLogo,
    AIGovLogo: AIGovLogo,
    DecisionFlow: DecisionFlow,
    RiskSimulator: RiskSimulator,
    SimToolbarControls: SimToolbarControls,
    TopicExplorer: TopicExplorer,
    FlatCoverVisual: FlatCoverVisual,
    CompletionEmblem: CompletionEmblem
  };
})(window);
