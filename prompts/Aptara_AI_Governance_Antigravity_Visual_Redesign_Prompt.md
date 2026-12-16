# Aptara AI Governance Training WBT
## Comprehensive visual redesign and learner-experience enhancement
### Antigravity implementation brief — prototype-first, approval-gated

**Project:** Aptara AI Governance Training  
**Current deployed version:** https://salesportal.aptaracorp.com/Innovation_Lab/AI-Governance-Training/index.html  
**Owner / design approver:** Karthik  
**Approach:** Audit → isolated six-screen prototype → explicit design approval → implementation → regression testing → release approval

---

# START HERE — MANDATORY APPROVAL GATE

Act as a senior enterprise product designer, digital learning experience designer, visual designer, accessibility specialist, frontend architect and eLearning QA engineer.

The current WBT is functional, but its visual design is not meeting the desired quality standard. Transform it from a document-oriented, card-heavy compliance interface into a premium, contemporary, purpose-built enterprise digital learning experience.

**IMPORTANT: Do not begin the full-course redesign immediately.**

Your first assignment is to audit the existing implementation and create **six representative, interactive prototype screens** for Karthik's review. The prototype must demonstrate a coherent new design system and be realistic enough to assess typography, visual identity, screen composition, navigation, imagery and interaction behavior.

**Hard stop after Phase A.** Deliver the prototype, review materials and findings, and wait for explicit written approval from Karthik before implementing Phase B or applying changes across the live course. Do not deploy, publish, merge into production, change the production build, or silently propagate prototype design tokens to the existing course. Silence, a successful build, and approval of only one screen are not design approval.

If feedback requests revisions, revise the isolated prototype and resubmit it. Repeat the approval cycle until the six-screen design direction and global shell are explicitly approved.

---

# 1. Context and design assessment

The course currently consists of 26 screens across 10 lessons, including video-based instruction, policy content, interactive risk classification, knowledge checks, a Quick Card and an eight-question final assessment. Verify this inventory against the actual repository before implementation.

The previous live review directly inspected screens 1–20 at an approximately 1363 × 936 CSS-pixel browser viewport. The final six screens and the actual 1920 × 1080 layout were not independently verified. Treat observations below as an audit baseline, not a substitute for a fresh repository and browser review.

Observed issues:

- The overall styling resembles a digitized compliance handbook rather than a modern eLearning product.
- Beige and muted green surfaces, mustard micro-labels, prominent serif headings and monospaced UI metadata make the experience feel dated.
- Screens tend to be top-aligned, creating large unused regions, especially on knowledge checks and assessment questions.
- Other screens feel cramped because of long titles, narrow text columns, excessive nested cards and competing interactions.
- The sorting activity introduced vertical scrolling after feedback appeared.
- The practice simulator and six-step explorer contained multiple layers of bordered containers and displayed scrolling at the tested viewport.
- A case-tab strip wrapped onto two lines.
- Opening all accordion topics on the quality and accessibility screen produced a long scrolling page.
- The footer navigation width and button positions changed when completion instructions disappeared.
- Video panels initially displayed a black rectangle before their thumbnails loaded.
- Risk-related feedback did not always use meaningful semantic colors: a prohibited scenario could appear in a green-tinted revealed card.
- The existing course has few strong visual explanations beyond its videos.

Do not treat the problem as a request to reduce font sizes or merely update the CSS colors. Rethink the compositions, visual storytelling, interaction patterns and design system while retaining the approved course's instructional and technical behavior.

# 2. Non-negotiable requirements

Preserve:

- All approved policy wording, definitions, qualifications, exceptions and reporting obligations. Do not simplify away critical information.
- Existing lesson and screen order, screen IDs and total screen count, unless the owner separately approves a structural change.
- Learning objectives, scenario logic, all question banks, answer keys, feedback, assessment thresholds, retries and results.
- Video assets, Wistia integrations, media gating, and the logic governing Continue availability.
- Existing interactions, keyboard alternatives, visited states and mandatory interaction-completion rules.
- The distinction between the 5-question Practice Simulator, the 6-step Appendix A Explorer and the separate official 16-question AI Risk Tiering Tool.
- Existing SCORM/LMS runtime behavior, bookmarking, resume, completion and scoring where present. Verify the actual implementation; do not invent new LMS behavior.
- Resource download/print behavior, Quick Card content and valid reporting references.
- Aptara logo, existing approved brand assets and relevant course text.
- Existing browser-storage and data-handling architecture. Do not introduce external analytics, AI services, unnecessary network requests, or additional data collection.
- Accessibility, including keyboard operation, focus management and reflow.

Any proposed copy change, instructional restructuring, new third-party dependency, or functional change must be documented separately and approved if it changes intended behavior.

# 3. Visual direction — Modern Enterprise Editorial

The experience should feel sophisticated, trustworthy, authoritative, human-centered, contemporary and visually cohesive. Combine the precision of premium enterprise software with strong editorial learning design.

Do not turn the course into a generic admin dashboard, a document browser, a slide deck or a futuristic AI demonstration.

Avoid excessive glassmorphism, neon glows, heavy gradients, decoration-only charts, generic robot/brain/network imagery, stock-photo filler, gratuitous badges, and excessive bordered cards.

## 3.1 Suggested color system

Use the following palette as a **proposed starting direction**, not as an official Aptara brand standard. First inspect the approved brand assets and existing video style. If a documented brand requirement conflicts, flag it and propose a compatible adjustment.

| Token | Suggested value | Purpose |
|---|---|---|
| Ink / Deep Navy | #142B40 | Strong headings, premium dark surfaces |
| Signature Teal | #007F78 | Primary calls to action, selection and accents |
| Slate | #516578 | Supporting information |
| Soft Canvas | #F4F7FA | Light-mode background |
| Surface | #FFFFFF | Main content surface |
| Green Zone | #16855B | Low-risk governance classification |
| Amber Zone | #B7791F | Controlled-risk classification |
| Red Zone | #B93B42 | Prohibited/stop classification |

Create accessible tonal variants for each semantic color, including background, border, foreground and icon treatments. Validate the final text/background contrast rather than assuming the token values are accessible in every combination.

Keep the existing Synthesia/Wistia videos visually compatible with the course. The teal direction can bridge the current deep green video styling with a more refined interface.

Use Green, Amber and Red meaningfully. Never communicate risk by color alone; accompany it with text, icons and clear required actions. Distinguish answer correctness, selection, visited/completion state and actual risk classification.

## 3.2 Typography

Propose Manrope for display headings and Inter for body/UI, or Inter throughout if that creates a cleaner, more performant result.

- Use a coherent type scale and consistent heading hierarchy.
- Prefer modern, confident sans-serif headings instead of the current dominant serif treatment.
- Use readable body copy, comfortable line height and controlled line lengths (approximately 55–80 characters where practical).
- Avoid tiny UI metadata, excessive uppercase tracking and decorative monospaced text.
- Use responsive typography via clamp() or similar techniques only within sensible min/max bounds.
- Ensure fallback fonts work and use locally available or approved/self-hosted fonts if feasible. Do not create a new external font dependency without confirming it is acceptable.

Starting desktop ranges, to be calibrated against real content:
- Hero: 44–60 CSS px.
- Screen title: 30–42 px.
- Section heading: 22–28 px.
- Body: 16–19 px.
- Small metadata: 13–14 px and readable.

These are design targets, not instructions to enforce fixed sizes at every viewport.

## 3.3 Layout, surfaces and spacing

Establish a centralized token system for type, color, a consistent spacing rhythm (for example 4/8/12/16/24/32/48), radii, shadows, borders, focus, motion and interaction states.

- Give each screen one clear visual focal point.
- Group related information; make peer components visually aligned.
- Avoid excessive nested surfaces, thick outlines and unnecessary separators.
- Use meaningful asymmetry and editorial composition where appropriate.
- Reserve space for the tallest heading, longest copy, and dynamic states.
- Use whitespace intentionally, not as a by-product of top-left alignment.
- Provide consistent content margins and width constraints.
- Make the hierarchy apparent even if the visual is viewed in grayscale.

Create an intentional dark-mode counterpart with a dark navy canvas, distinct elevated surfaces, comfortable contrast and adjusted semantic colors. Do not simply invert the light theme.

# 4. Global shell and learner navigation

Design the shared course shell in the isolated prototype. It must be approved alongside the six screens.

## Header

- Keep Aptara branding visible without dominating the learning stage.
- Maintain a fixed, consistent structural height.
- Make the lesson menu responsive to long titles (truncate responsibly and expose full accessible labels).
- Simplify redundant progress cues while preserving accurate lesson/screen progress.
- Keep Quick Card and theme switch accessible, recognizable and consistently placed.
- Prevent menu overflow and unnecessary width shifts when lesson changes.

## Footer

- Keep Back, screen count, status and Continue in predictable locations.
- Do not shift the Back/Continue coordinates when a completion requirement appears or disappears.
- Provide an appropriately sized, stable region for gating messages.
- Maintain clear enabled/disabled states and explain why Continue is unavailable.
- Keep keyboard focus visible and restore focus appropriately after navigation.
- Avoid automatically drawing an intrusive pointer-mode focus outline around static titles; preserve required keyboard focus indicators.

## Stage

Use a structured, responsive content stage between persistent header/footer. Different screen types should use different compositions, not a single universal card container. Use a content-width system and vertical alignment appropriate to the screen.

Required templates:
1. Editorial hero / milestone
2. Media + learning objectives or resources
3. Policy explanation / comparison
4. Master-detail topic explorer
5. Connected process or timeline
6. Interactive workspace
7. Formative knowledge check
8. Dedicated final assessment

# 5. PHASE A — audit and six-screen interactive prototype

**Scope: prototype only. No production rollout.**

## A1. Inspect and protect the existing implementation

- Identify the framework, project structure, component hierarchy, styles, design tokens, routing, data model, state management, video gating and SCORM/LMS adapters (if present).
- Inventory all 26 actual screens, including assessment questions, completion/results screens, variations and interaction states.
- Capture baseline screenshots at the required desktop viewport sizes and identify overflow using real rendered layout measurements.
- Record current behavior and relevant test cases before changing anything.
- Record the current branch/commit or equivalent baseline. Keep the existing build recoverable.
- Use an isolated branch/worktree or a standalone local prototype entry point appropriate to the repository. Do not overwrite the current production entry point or activate real LMS reporting in the prototype.
- Reuse approved course content and assets locally; use test-only state for interactions and assessment behavior so the prototype cannot submit actual learner records.
- Do not rely on unexplained hardcoded demo text instead of the real course content.

## A2. Create exactly six representative prototype screens

The following six screens are the minimum mandatory prototype set. They cover the major design challenges and different complexity levels. Global navigation must be shared by all six, apart from justified screen-specific cover differences.

| Prototype | Existing screen | Representative design challenge |
|---|---|---|
| P01 | 01 — Course cover | Brand identity, hero composition, premium first impression |
| P02 | 04 — The three zones | Dense policy comparison and semantic visual design |
| P03 | 07 — Classify your use case | Complex multi-state interaction and overflow |
| P04 | 13 — Quality, accessibility, IP and disclosure | Long policy guidance, progressive disclosure |
| P05 | 06 — Applying the highest-zone rule | Scenario-based knowledge check and feedback |
| P06 | 18 — Final assessment, question 1 | Focused assessment and multiple-response selection |

Treat the above screen numbers as the observed current version; reconcile against actual screen IDs if the repository differs. Preserve the six nominated screen types and communicate any mapping change before handoff.

### P01 — Cover (Screen 01)

Build a polished editorial hero that makes the program feel important from the first moment.

- Use a commanding title and prominent Start Course action.
- Use approved Aptara logo and meaningful imagery, for example a professional working with AI in a contemporary workplace.
- Use a refined split composition with typography on one side and a strong contextual visual on the other.
- Present essential course metadata (duration, lessons, pass criteria) clearly and compactly.
- Remove competing grid/dotted backgrounds, decoration-only status pills, excessive metadata styling and duplicate headings.
- Preserve all required course-essential information. If information is moved into a secondary portion of the cover, ensure it remains clearly discoverable.
- Demonstrate light and dark theme treatment and no overflow at standard desktop sizes.

### P02 — Three risk zones (Screen 04)

Give the foundational governance model a memorable visual identity.

- Green: Low risk, proceed subject to the required checks.
- Amber: Controlled risk, obtain the required approvals.
- Red: Stop; not permitted unless an applicable policy exception is approved beforehand.

Retain all precise policy qualifications and zero-exception conditions from the source. The statements above are visual hierarchy labels, not replacements for the policy.

Build the full three-tab prototype:
- **Three Zones (G1):** aligned visual comparison of definition, examples and governance action. Use meaningful zone icons and strongly differentiated but coordinated semantic treatments.
- **Data Map (G3):** visual categories such as documents, public content, cleared client material, personal records, secrets and contracts. Retain the full lists and restrictions.
- **3 Core Rules:** use memorable principle compositions instead of three oversized generic notes. Clearly communicate highest-zone rule, uncertainty rule and Amber input/output rule.

Show default, selected, visited and completed states. Keep tab placement stable. Do not shorten or omit required policy content just to fit.

### P03 — Classify your use case (Screen 07)

This is a priority interaction redesign.

Replace the heavily nested appearance with a cohesive risk assessment workspace. Evaluate a guided one-question-at-a-time simulator versus a balanced compact input/verdict layout; implement the approach that best preserves logic and clarity. Prefer the guided experience if it can preserve all existing interaction behavior.

**Practice Simulator tab**
- Clear question hierarchy, answer positions, visited/completion status and live verdict area.
- If progressive, show current question, completed checks, previous/next controls and remaining progress.
- Reserve space for the longest verdict and next-action explanation.
- Demonstrate awaiting answers, Green, Amber, Red, uncertainty and consent-related states.
- Preserve early Red trigger behavior, highest-zone logic, client clearance, real-person consent and human review rules.
- Preserve Load Example, Reset and manual participation requirements. Test precisely what the current example does and does not satisfy.
- Clearly distinguish simulation from official real-project assessment.

**Six-Step Explorer tab**
- Design a meaningful connected decision pathway or master-detail stepper.
- Make the active step, visited steps and required next action visible.
- Preserve all six questions/rules and outcome details.
- Keep Previous/Next stable and ensure long copy fits or scrolls accessibly in the intended region.
- Preserve the official 16-question workbook notice and ensure it remains legible without creating avoidable overflow.

Demonstrate both tabs and the longest content states, including how gating messaging updates.

### P04 — Quality, accessibility, IP and disclosure (Screen 13)

Replace the long stack of simultaneously expanded accordion panels with a master-detail topic explorer.

- Left/secondary navigation: five governance topics with meaningful icons and visited indicators.
- Main panel: selected topic, structured guidance and relevant visual explanation.
- Show one topic's full guidance at a time, preserving every requirement.
- Keep selection and visited state independent; allow free revisiting in accordance with current course rules.
- Recompose Amber sign-off requirements into an accurate visual approval path where appropriate. Do not falsely imply that approvals are interchangeable, optional or always strictly linear if policy says otherwise.
- Maintain readable paragraph widths and use supporting callouts where they improve comprehension.
- Demonstrate the longest topic, all topics visited, keyboard navigation, focus, and behavior at narrower viewports.

### P05 — Formative knowledge check (Screen 06)

Create a purposeful knowledge-check screen using the actual highest-zone question and original answer choices.

- Build a balanced composition, using a contextual visual or focused centered question card.
- If using a visual, show the workplace situation without giving away the correct answer before submission.
- Use proper single-choice controls, clearly selectable answer rows and consistent hit targets.
- Reserve space for feedback, including the longest corrective explanation, and maintain stable Submit/Continue placement.
- Demonstrate default, selected, correct, incorrect and any retry/terminal states supported by the original behavior.
- Distinguish knowledge-check feedback from Green/Amber/Red risk classification.
- Use real answers and feedback, but isolated prototype state only.

### P06 — Final assessment (Screen 18)

Create a distinctive, distraction-free assessment workspace using the real multiple-response question from the source.

- Prominently indicate Question 1 of 8 and multiple-response instructions without excessive labels.
- Use proper accessible checkbox controls and consistent option rows.
- Provide clear selection, locked/submitted and response-recorded states.
- Reserve space for long questions and answer options; prevent motion or layout changes between question states.
- Keep Submit and Next Question controls consistent with the actual assessment workflow.
- Preserve assessment rules (including when correctness is disclosed). Do not reveal hints, correct options or scoring during the assessment if the source does not do so.
- Demonstrate prototype-only submission and transition behavior; **do not commit learner results or connect the prototype to LMS/SCORM scoring**.
- Include a single-response template variation in the design review notes or same prototype assessment workspace for verification, without expanding the mandatory six-screen set.

## A3. Prototype quality and visual assets

Use polished, representative assets, accurate content, final-quality type, realistic spacing and genuine interactive states. A bare wireframe or static visual mockup is insufficient.

Use contextual workplace photography, curated original illustrations and accurate diagrams as appropriate. Avoid generic glowing AI graphics and inaccurate simulated tools. Use a consistent icon family. Icons must supplement rather than replace necessary labels.

Prefer approved/local assets. If new images are needed, source or generate suitable assets through an approved process. Document provenance, rights/usage constraints, alt text and optimization. Do not transmit confidential course materials to an unapproved external image service.

Motion should be restrained:
- Smooth transitions and selection/feedback reveals.
- Stable layouts with no jerks, unexpected jumps or excessive bouncing.
- Respect prefers-reduced-motion.
- Never make animation necessary to understand a policy rule.

## A4. Prototype testing and review package

Provide Karthik with:

1. **Working preview:** a local URL/entry point and simple instructions to start and open the prototype. Include a prototype-only navigation list allowing direct access to P01–P06 without disturbing production course gating.
2. **Design-system preview:** color tokens, typography scale, spacing, example surfaces, controls, semantic states, icon treatment, navigation shell and both themes.
3. **Before-and-after evidence:** matching screenshots of each nominated screen at the same actual CSS viewport, with clear names (e.g. P03_1920x1080_PracticeSimulator_Amber_Light.png). Label screenshots using the measured viewport, not just the monitor resolution.
4. **Desktop screenshot set:** render all six primary screens at 1920 × 1080, 1600 × 900 and 1366 × 768 target viewports or document the actual available browser-stage dimensions. Include meaningful dynamic states for P02–P06 and dark-mode evidence for all six at the primary desktop size.
5. **Responsive and accessibility evidence:** tablet/mobile checks, zoom/reflow, keyboard operation, focus and reduced-motion checks; identify any open issues.
6. **Audit summary:** current problem, redesign decision, rationale, observed benefit and remaining risk for each screen.
7. **Validation report:** baseline behaviors preserved, tested states, overflow measurements, console errors, any deviations and exact review instructions.
8. **Proposed rollout plan:** list the remaining screen mappings, shared templates, estimated effort/complexity, dependencies and risks. No rollout work yet.

Use the repository's established documentation structure where available; otherwise keep prototype and reports clearly separated from production. Suggested filenames:
- PHASE-A-PROTOTYPE-REVIEW.md
- PHASE-A-TEST-RESULTS.md
- PHASE-A-DESIGN-TOKENS.md
- PHASE-B-PROPOSED-ROLLOUT.md

## A5. Mandatory design sign-off checklist

Ask Karthik to review and explicitly approve these areas:

| Approval area | Owner decision |
|---|---|
| Overall visual direction and brand identity | Pending |
| Palette, typography and light/dark theme | Pending |
| Shared header, progress, lesson navigation and footer | Pending |
| P01 — Cover | Pending |
| P02 — Risk zones | Pending |
| P03 — Simulator and explorer | Pending |
| P04 — Policy topic explorer | Pending |
| P05 — Knowledge check | Pending |
| P06 — Assessment question | Pending |
| Responsive layout and accessibility direction | Pending |

End Phase A with a concise presentation of the prototype and direct question:

**"The six-screen prototype is ready for your review. Do you approve this visual direction and these six screen designs for rollout across the entire course, or would you like revisions first?"**

Then STOP. Do not start Phase B until Karthik explicitly approves the prototype direction and full rollout. If approval is partial or ambiguous, ask for clarification. Record approved changes and any exclusions.

---

# 6. PHASE B — full-course rollout (ONLY AFTER PHASE A APPROVAL)

Apply the approved tokens, shell, components and templates to the complete course. Do not independently change the approved direction. Use the following screen-specific requirements, validated against the actual inventory. Preserve all original instructional information and interaction behavior.

| Screen(s) | Redesign direction |
|---|---|
| 01 — Cover | Adopt approved P01 hero. Preserve course essentials, metadata and Start action. |
| 02 — Using AI the Aptara Way | Balanced media/objectives composition; video as focal point; meaningful objective icons; branded loading placeholder; correct 16:9 aspect ratio; stable navigation before/after video gate. |
| 03 — Why this matters, and who it covers | Clear Who/What/Policy scope structure and practical example tiles; use a balanced scope-to-case layout. Preserve all flip-card content and feedback. Use semantic risk signals accurately. |
| 04 — The three zones | Adopt approved P02 across all three tabs with accurate risk and data classification. |
| 05 — Sorting activity | Purposeful Green/Amber/Red drop zones with selection feedback, accessible assignment alternatives, placed-item counter and stable heights. Reserve feedback space; stress-test partially/fully populated zones and retry/correct/incorrect states. |
| 06 — Highest-zone application | Adopt approved P05 knowledge-check design. |
| 07 — Use-case classification | Adopt approved P03. Reconcile with production state and exact original rules. |
| 08 — Governance pathways and never-excepted rules | Create clear, distinct views for pathways, four zero-exception rules and case comparison. Keep the existing screen count and gating behavior. Prevent awkward wrapped case tabs and preserve all cases and legal/policy qualifications. |
| 09 — Approved tools and switched-off features | Redesign as aligned availability comparisons or a feature matrix. Distinguish enabled/blocked/pending/change request states; prominently state that platform approval is not use-case approval. Preserve eligible teams, restrictions and exceptions. |
| 10 — Unlisted features | Apply formative knowledge-check template. |
| 11 — Client material and personal data | Use a connected five-step workflow, selection/visited indicators and a clear detail area. Supporting model training, feedback, personal data and credentials guidance must remain visible and accurate. |
| 12 — Client AI-Permission Register | Apply formative knowledge-check template. |
| 13 — Quality, accessibility, IP and disclosure | Apply approved P04 master-detail structure with preserved topic completion and approved policy copy. |
| 14 — Compliance-content validation | Apply formative knowledge-check template. |
| 15 — When something goes wrong | Elevate immediate reporting and the always-within-24-hours requirement. Distinguish three reporting roles and the response timeline. Keep incident examples, evidence preservation, accountability and no-blame-for-questions guidance. |
| 16 — Key takeaways and quick reference | Balanced recap video and resource area. Use aligned PDF/text/Quick Card actions and clean reporting-contact presentation. Distinguish this closing milestone visually from the intro. |
| 17 — Assessment introduction | Center a premium assessment milestone. Clearly communicate eight questions, 7 of 8 pass mark, estimated duration and retake instructions. Preserve assessment-start behavior and optional Quick Card access. |
| 18 onward — Assessment questions | Apply approved P06 for single and multiple response. Maintain scoring, response capture, navigation, feedback timing and question-count integrity. Validate the longest questions, options, and all submitted states. |
| Final completion/results screen(s) | Audit actual source. Create an accurate, celebratory-but-professional result layout with score, completion/pass status, appropriate retake/exit actions and a clear next step. Preserve exact pass/fail and tracking behavior. |

## Quick Card and overlays

- Redesign the always-available reference with clear hierarchy, compact grouped sections, sensible reading widths and meaningful semantic indicators.
- Preserve Before Using AI checks, the full six-step list, never-excepted rules and all reporting details.
- Make the dialog keyboard accessible with appropriate focus trap, Escape handling where applicable, accessible heading/label and focus restoration.
- At smaller viewports, use safe, accessible internal scrolling rather than clipping.
- Verify print/save PDF and plain-text download behavior and their full content.

## Implementation discipline

- Build shared components rather than one-off styles repeated across screens.
- Separate visual tokens, layout templates and functional logic.
- Avoid broad CSS overrides likely to break assessment, embedded media or LMS integration.
- Do not add dependencies unless justified; document impact on bundle size, offline/package behavior and data handling.
- Keep changes version-controlled with readable commit messages. Preserve the baseline and rollback ability.
- Do not deploy automatically after implementation. Deliver testing evidence and wait for release approval.

# 7. Responsive design, desktop fit and overflow

Treat screen fit as a layout architecture problem, not a font scaling problem.

- Calculate available stage height from actual browser dimensions minus persistent header/footer. Account for browser chrome, iframe/LMS embedding, safe areas and zoom.
- Use CSS Grid/Flexbox, sensible content-width constraints, fluid gaps and fluid typography with minimum sizes.
- Validate at 1920 × 1080, 1600 × 900 and 1366 × 768. Include actual CSS viewport values in reports; display resolution is not necessarily viewport size.
- Also validate typical tablet and mobile sizes, orientation changes and 200% text/zoom or applicable reflow testing.
- On standard desktops, target complete primary learning content without unnecessary scroll where feasible, including feedback and populated interactive states.
- Where content is intrinsically longer, use a well-defined, accessible scroll region or an approved progressive-disclosure pattern rather than clipping content.
- Never apply overflow:hidden indiscriminately, compress text below readability, remove policy content, shrink the entire stage like a fixed 16:9 slide, or suppress accessible scrolling at smaller sizes.
- Avoid horizontal overflow, footer overlap, clipped buttons, cut-off text, inadvertent nested scrollbars and motion-induced layout shifts.
- Test the longest title, largest paragraph, largest answer combination, longest modal, longest verdict, all topic states, all sort zones, both themes and interaction feedback.
- Capture measured overflow findings and screenshots. Investigate the cause before applying layout fixes.

# 8. Accessibility and interaction quality

Target WCAG 2.2 AA. Verify rather than assume compliance.

- Text contrast, non-text contrast and visible focus.
- Proper headings, landmarks, labels and semantic controls.
- Keyboard order, interactive instructions, tabs, dialogs, radio groups, checkboxes and accessible drag-and-drop alternatives.
- Screen-reader announcements for selection, feedback, progress, errors and completion.
- Appropriate hit targets and no dependency on hover-only behavior.
- Clear risk-zone text and icons alongside color; meaningful visual feedback.
- Accessible video controls, captions/transcripts if present, and preserved existing media access.
- Responsive reflow, zoom, dark-mode contrast and reduced motion.
- Focus restoration and predictable screen transitions.

Use automated accessibility testing plus manual keyboard and representative screen-reader checks where available. Document defects, severity and limitations honestly.

# 9. PHASE C — regression and release readiness

After Phase B implementation, test the full course against the captured baseline, including:

1. All 26 actual screens and every tab, flip, workflow step, question and accordion/master-detail topic.
2. Navigation locks, Back behavior, lesson menu, visited states, progress updates and resume/bookmark behavior when present.
3. Both Wistia videos: loading, play, pause, end, permitted seek behavior and completion unlock. Do not change the approved gating behavior without a separate decision.
4. Sorting: empty/partial/full, item relocation, keyboard alternatives, incorrect/correct results, retry and final feedback.
5. Practice Simulator: every relevant policy trigger, uncertainty, consent condition, reset, example and verdict; distinguish manual interaction completion.
6. Six-Step Explorer and all case tabs.
7. Formative question correctness, wrong answers, feedback, retries and unlock behavior.
8. Assessment: all eight items, single/multiple response, passing and failing test cases, retries, result presentation and test-only LMS/SCORM scoring where applicable.
9. Quick Card, print/PDF, download, references and modal interactions.
10. Light/dark theme, desktop fit, smaller viewports, zoom, font loading, reduced motion, accessibility, console errors, media/resource failures, performance and offline/package compatibility where relevant.

Test using a local or authorized non-production environment and test learners only. Do not submit actual assessment records, alter live completion records or introduce bypasses into production progression.

## Release criteria

- All approved six-screen design principles are consistently implemented.
- Each screen has intentional hierarchy, appropriate whitespace, readable typography and meaningful visuals.
- No unintended clipping, overlapping, horizontal overflow or avoidable scroll at tested desktop stage sizes.
- Functional and policy-content parity maintained.
- Existing completion, scoring and tracking behavior unchanged and tested where present.
- No new critical accessibility issues or console errors.
- Both themes and key interaction states have been checked visually.
- Any residual limitations are clearly documented and approved.

## Final handoff

Provide:
- Before/after contact sheets and screenshots for the complete course.
- Screen-by-screen design change log and template mapping.
- Test results with screenshot references and measured viewport dimensions.
- Functional/SCORM regression results based on actual supported integrations.
- Accessibility findings, remaining issues and any deferred enhancements.
- Build/version details, preview URL, and rollback instructions.

Ask Karthik to approve release after reviewing the test build and report. **Do not update the production URL or publish a new LMS package until explicit release approval is received.**

---

# FINAL INSTRUCTION TO ANTIGRAVITY

Start with Phase A only. Perform the initial audit, establish the proposed design system and build the six representative interactive screens in isolation. Submit the working preview, screenshots, evidence and review checklist for approval.

**Pause at the approval gate. Do not implement the full course redesign until Karthik explicitly authorizes Phase B.**
