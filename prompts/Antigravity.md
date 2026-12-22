# Redesign Aptara’s AI Governance Training

Implement the following visual redesign across the existing course. Work in a branch and leave publishing to the owner. Treat the supplied 3D launch mockup as a reference for lighting, depth and composition. Use Aptara’s real logo, course title, copy and controls throughout.

## First establish a baseline

Inspect index.html, js/course-data.js (screen definitions and renderKC), js/app.js (shell and learner state), js/l2-components.js, js/scorm.js and css/{tokens,shell,l2-components}.css. Check the actual checkout against this brief. Build a checklist by screen ID, including hidden tabs, expanded panels, dialogs, feedback, resume, passed and failed states. Capture the current layouts first. Keep the locally bundled React 18 UMD setup and component API. Prefer shared tokens and components to per-screen overrides. Move repeated inline layout styles into scoped classes. Leave vendor bundles and SCORM logic intact.

## Design direction

Make the opening memorable and the lessons easy to read. Carry a fine orbital arc and node motif from the cover into step indicators, timelines and the completion emblem. Keep motion away from reading and answer areas. Use real HTML for text and buttons, SVG for diagrams and WebGL only on the cover. Avoid nested decorative cards.

- Keep light and dark themes. In light mode use a cool off-white canvas, white reading surfaces, ink headings and deep teal actions. In dark mode use midnight navy, soft white text and cyan actions with dark labels. Use Aptara brand colours where defined. Reserve green, amber and red for meaningful status with a word and distinct symbol. Avoid green checks for unvisited or merely opened content.
- Start at 16–18px body text, 1.5 line height, 32–40px lesson titles, 60–70 characters per reading line and an 8px spacing scale. Use fluid sizes and allow wrapping. Keep policy references readable but quieter than instructions.
- In the player header keep the active lesson, progress, Quick Card, theme and menu. Reduce repeated lesson labels. Distinguish course progress from question position. Show current, visited and locked menu states separately. Keep Back and Next stable, with a plain-language reason beside a disabled Next. Bind this to the actual remaining gate. Keep the last content line and focus targets clear of the footer. Use one vertical scroll region wherever feasible.
- Make Quick Card a scannable reference with anchored sections and the same zone symbols as the lessons. Preserve close, Escape, focus containment and return. Show the saved lesson in the resume dialog if available. Preserve standalone versus LMS launch behaviour.
- Use 160–240ms transitions for tabs and panels. Respect reduced motion, keyboard navigation, visible focus, 44px touch targets, WCAG AA contrast, 200% zoom and narrow iframe layouts. Do not hide required details behind hover.

## Implement each screen

### Welcome and scope

**s00-cover — AI Governance Training.** Replace the boxed hero-governance.jpg composition with a full-width midnight background. Keep the Aptara logo, “Using AI the Aptara Way”, full title, subtitle, timing, 10 lessons, pass mark and Start course. Give copy 46% of the desktop width and keep the button above the fold. Place the existing four essentials in a quiet strip below. Move the visual caption to readable text if retained as information.

On the right, build a dimensional sphere of fine cyan nodes and sparse connections around a bright inner core. Three tilted, narrow glass rings pass in front of and behind it. Add a soft pool of reflected light. Keep a clear gap from the title at every tilt. Show a local poster immediately, then crossfade to the ready scene. Use locally bundled Three.js if compatible, batched geometry, capped pixel ratio and reduced density on slow devices. Restrict pointer tilt to a few degrees. On Start hover or keyboard focus, align the rings slightly. On activation send a single pulse while calling the existing launch handler exactly once without waiting for animation. Provide Pause, a static reduced-motion and WebGL fallback, and stop animation and dispose resources on exit. Keep the canvas decorative. In short or portrait windows prioritise Start and reduce the image height.

**s01-welcome — Using AI the Aptara Way.** Give the 47-second Wistia introduction a local poster of a learner at a desk and a visible duration. Use four compact icon-and-verb rows for the objectives. Distinguish loading, playable, completed and unavailable states. Keep playback completion tied to the existing player event. Provide retry and the existing external link on failure. Never infer completion from opening a link.

**s02-why-who — Coverage.** Convert the three policy paragraphs into a short left-hand brief with bold lead phrases. On the right keep the four coverage scenarios in a two-by-two grid. Give each a small role or document illustration and an explicit reveal action. Show reviewed count and ensure revealed explanations stay readable at zoom. Avoid checkmarks implying that an answer was correct merely because it was viewed.

### Risk zones and classification

**s03-zones-overview.** Align Green, Amber and Red by decision, examples and required action. Pair each with a distinct labelled symbol repeated throughout the course. In Data Map align equivalent data categories in rows with visible headers. In 3 Core Rules show three numbered principles and highlight how the highest zone wins. Keep tab status and visited state separate.

**s04-zones-sort.** Replace the tiny chip cluster with eight readable, numbered items above three large targets. Show selected, placed and remaining counts. A keyboard or touch user can select an item, then a zone, and move it again before submitting. Keep Check answers near the board and preserve both attempts. On narrow screens use a labelled zone selector per item with the same state. Identify errors with text and icons at the permitted feedback stage.

**s05-zones-kc.** Keep the meeting illustration. Frame the confidential slide within the scene without using a zone colour. Place the question and large radio rows beside it. After submission connect the explanation to the highest-zone rule. Reuse this practice pattern for s09, s11 and s13. Give all four images a consistent crop, background and fallback, with the scenario text available independently.

**s06-six-step.** Keep Practice Simulator and Six-Step Explorer clearly distinct. Turn the simulator’s empty result area into a live summary of selected facts and remaining decisions. Show a zone only when the current logic allows it. Use numbered nodes and a connecting line in the explorer. Preserve all six steps and the separate official 16-question workbook reference. Never imply that practice grants approval.

**s07-next-exceptions.** Align the three zone outcomes as action columns. Give the never-excepted rules a prominent left border and plain heading. Keep Cases A, B and C together in a separate worked-example area with consistent fact, decision and rationale positions. Stack the rules before the cases on smaller displays.

### Tools, data and review

**s08-tools.** Turn the dense tool list into an Enabled versus Switched off comparison with named statuses. Keep the four “Can I use it?” scenarios in an adjacent grid. Distinguish tool approval from use-case clearance. Present the change request path as a clearly labelled next step. Avoid switches that look editable.

**s09-tools-kc.** Use the connector illustration with an unlisted feature in a neutral menu. Retain the question’s uncertainty. In practice feedback point back to the enabled list and change process.

**s10-client-data.** Connect Contract, Register, Dedicated Project, Review and Deliver into a five-stop path. Show the active step, reviewed count and one detail panel. Keep vendor feedback and personal-data warnings visible below, visually distinct by severity and wording. Switch to a vertical sequence when the labels no longer fit.

**s11-client-kc.** Illustrate a register lookup using fictitious entries and no coloured decision stamp. Keep the urgent draft request adjacent to the question. Reveal the policy explanation only after submission.

**s12-quality-ip.** Keep five topic selectors and the reviewed count. Turn Amber sign-off into a labelled sequence of the exact roles in the source. Present WCAG as a checklist, IP as source and rights checks, likeness as consent requirements, and disclosure as a readable example using approved wording only. Keep exceptions and qualifications adjacent to the relevant step.

**s13-quality-kc.** Pair the SME illustration with a small draft quiz document. Keep candidate roles equally prominent before selection. In feedback show the correct review chain using the same design as s12.

**s14-incidents.** Make “Report immediately” the first visual anchor, with “within 24 hours” alongside as the outer limit. Preserve the exact contacts. Show Spot, Report, Contain, Legal notice and Learn as a connected timeline with the responsible party on each step. Visually separate learner actions from actions owned by Security or Legal. Avoid a countdown that suggests waiting is acceptable.

### Wrap-up and assessment

**s15-wrapup.** Give the 52-second recap a distinct poster using the settled core and reuse s01 media states. Show one recognisable Quick Card preview with clearly differentiated Open, Print / Save PDF and Download Plain Text actions. Keep reporting contacts readable without opening the card. Verify print contrast and page breaks.

**s15b-assessment-intro.** Use a centered briefing panel with three aligned figures for 8 questions, 7 of 8 (88%) and 5 minutes. Keep attempt and feedback instructions visible. Give Start assessment primary emphasis and Review Quick Card secondary emphasis. Avoid two competing primary buttons in the panel and footer. Preserve navigation and focus.

### Eight graded screens

Use a single centered template about 720–800px wide. Give the question more weight than the repeated Final Assessment heading. Use a single dynamic “Question n of 8” label and eight-segment progress indicator for every type. Derive position from the shuffled order. Use neutral radio rows for single choice and square checkboxes for multiple response. Make the entire row clickable. Keep Submit visible and the submitted state unambiguous. Preserve answer hiding, locking, scoring, saved responses and advancement rules. Never signal correctness with images, iconography, colour or option length styling. These IDs identify content, not display order.

| Screen | Specific treatment |
| --- | --- |
| s16-q01 | Zone decision rule. Use a clean text question with equally weighted alternatives. Omit the teaching diagram. |
| s17-q02 | Cleared SME deck. Present the meeting and slide facts together in a short scenario block without zone badges. |
| s18-q03 | Free chatbot. Use a neutral transcript excerpt layout with no warning mark or severity hint. |
| s19-q04 | Client register. Let the longer stem wrap naturally above full-width options. Avoid a red missing-entry stamp. |
| s20-q05 | Red-zone data. Add the same progress strip as the single-choice screens. Show “Select all that apply”, five checkboxes and a live selected count without disclosing the correct count. |
| s21-q06 | Voice cloning. Use a small neutral waveform alongside the stem, with no permission cue or autoplay. |
| s22-q07 | Compliance quiz. Align all candidate roles identically. Keep review hierarchy out of the graded view. |
| s23-q08 | Wrong Project. Leave room for long actions with hanging indents and natural row heights. Do not highlight the deadline. Show final-submit guidance only when this is actually the last question, and apply that rule to all questions. |

**s24-completion.** Echo the launch rings as a small static emblem. On pass show the score, pass threshold, recording status and Review the course. On retry use a calm, distinct state with Retake assessment primary and Review secondary. Preserve LMS versus standalone messaging. Never draw a celebratory score from a missing result. Flag the current null-to-100 fallback for separate review before changing any score logic.

## Verify before delivery

Test desktop at 1366×768 and 1920×1080, a 1024×768 iframe, tablet and 390px phone. Check both themes, long option wrapping, focus after navigation, reduced motion, no WebGL, delayed images and blocked Wistia. Check keyboard completion of sorting, tabs and dialogs. Confirm normal gating with reviewer mode off. Test all four practice checks, both sorting attempts, all required visits, media completion, resume, randomised retry, multiple response first and last, 6/8 retry, 7/8 rounded to 88% pass, and 8/8 pass. Verify SCORM bookmarking and reporting in a test LMS where available. Do not claim untested integrations passed.

Return a screenshot index by ID with before and after images, both result states, mobile examples, changed files, dependency sizes, test outcomes and remaining risks. Do not publish.
