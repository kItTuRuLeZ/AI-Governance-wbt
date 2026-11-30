# AI Governance Training — 60-Minute Module Outline & Storyboard (Draft)

> **Status:** Draft with `[PLACEHOLDER]` copy for rapid prototyping. Templates and interactions may evolve when the finalized storyboard is supplied.
>
> **Content & Length Budgets (per `design-system/README.md`):**
> - **Total seat time:** 60 min across 7 topics (Topics 0–6)
> - **Screen titles:** Takeaway-framed, sentence case, <= 10 words, no full stop
> - **Lead sentence:** <= 30 words
> - **Body copy:** <= 120 words per screen; max 3 content blocks per screen after `ScreenHeader`
> - **Voice:** Calm, precise, accountable colleague ("you" for learner, "we" for organisation commitments); no emoji, no exclamation marks

---

## Seat-Time & Topic Map

| # | Topic | Seat Time | Screens | Core Components & L2 Interactions |
| --- | --- | --- | --- | --- |
| 0 | Welcome and objectives | 3 min | 3 | `Cover`, `ScreenHeader`, `Checklist` / `TimelineStepper` |
| 1 | Why AI needs governance | 6 min | 4 | `ScreenHeader`, `KeyTerm`, `Callout`, `FlipCards`, `KnowledgeCheck` |
| 2 | Classifying AI risk | 12 min | 5 | `RiskTierBadge`, `RiskMatrix`, `Tabs`, `ScenarioCard`, `KnowledgeCheck` |
| 3 | Roles and accountability | 10 min | 4 | `RoleCard`, `RevealAccordion`, `DragDrop` (RACI), `KnowledgeCheck` |
| 4 | Data, privacy and fairness | 12 min | 5 | `Callout`, `Tabs`, `FlipCards`, `ScenarioCard`, `KnowledgeCheck` |
| 5 | Monitoring and incidents | 7 min | 3 | `Checklist`, `DragDrop` (Triage), `ScenarioCard` |
| 6 | Final assessment and completion | 10 min | 11 | 10 × `KnowledgeCheck` (80% pass mark), `CompletionCard` |
| **Total** | **7 Topics** | **60 min** | **35 screens** | **~1.7 min average per screen** |

---

## Screen-by-Screen Storyboard

### Topic 0 · Welcome and objectives (3 min)
1. **`s00-cover` — Cover (`Cover`)**
   - Title: `AI Governance Training`
   - Tagline: `How we decide, document and answer for our use of AI.`
   - Meta: `60 min` · `7 topics` · `Pass mark: 80%`
2. **`s01-objectives` — What you will be able to do (`ScreenHeader` + `Checklist` / objectives)**
   - Lead: `By the end of this 60-minute module, you can apply our AI governance policy to everyday tool choices.`
   - Objectives: Classify AI use cases by risk tier; Identify the named owner and RACI duties; Spot data privacy and bias risks early; Escalate AI incidents within 24 hours.
3. **`s02-how-to-navigate` — How this module works (`ScreenHeader` + `TimelineStepper`)**
   - Lead: `Move at your own pace, switch between Paper and Night themes anytime, and complete each check to unlock the next topic.`
   - Steps: `1. Read & explore` · `2. Practise` · `3. Check` · `4. Assess (80%)`.

### Topic 1 · Why AI needs governance (6 min)
4. **`s03-accountability` — Buying a tool doesn’t transfer accountability (`ScreenHeader` + `KeyTerm` + `Callout`)**
   - Lead: `When an AI system shapes a decision, our organisation remains responsible for the outcome.`
   - KeyTerm: `Human oversight` · Callout (`policy`, `POL-AI-01.1`): AI register requirement.
5. **`s04-myths-realities` — Three assumptions that create hidden risk (`ScreenHeader` + `FlipCards`)**
   - Lead: `Select each card to compare common assumptions about AI tools with our governance reality.`
   - 3 FlipCards: Vendor responsibility, "Public tool = harmless", "Set and forget".
6. **`s05-lifecycle` — Governance follows the full AI lifecycle (`ScreenHeader` + `TimelineStepper`)**
   - Lead: `Review starts before procurement and continues as long as a system is live.`
   - 4 Steps: `Intake & register` · `Risk & privacy review` · `Human-in-the-loop launch` · `Ongoing monitoring`.
7. **`s06-kc-t1` — Check your understanding (`KnowledgeCheck`, gated)**
   - Question: Why must third-party AI features be logged in the AI register before launch?

### Topic 2 · Classifying AI risk (12 min)
8. **`s07-risk-tiers` — Not every AI system carries the same risk (`ScreenHeader` + `RiskTierBadge` × 4)**
   - Lead: `We match the level of review and control to the potential impact on people’s rights, safety and finances.`
9. **`s08-risk-matrix` — Likelihood and impact set the review path (`ScreenHeader` + `RiskMatrix`)**
   - Lead: `Select any cell in the matrix to see how likelihood and impact combine into a risk tier.`
10. **`s09-controls-by-tier` — Controls scale with the risk tier (`ScreenHeader` + `Tabs`)**
    - Lead: `Select each tier tab to inspect the minimum documentation and sign-off required before launch.`
    - 3 Tabs: `Minimal` · `Limited` · `High`.
11. **`s10-scenario-risk` — Practice: Vendor pilot for customer triage (`ScenarioCard`)**
    - Situation: A support team wants to pilot an automated triage tool affecting priority queues for 1,200 callers a day.
12. **`s11-kc-t2` — Check your understanding (`KnowledgeCheck`, gated)**
    - Question: Which tier applies to a tool that screens job applicants?

### Topic 3 · Roles and accountability (10 min)
13. **`s12-named-owners` — Every AI system has one named owner (`ScreenHeader` + `RoleCard` × 3)**
    - Lead: `Clear RACI boundaries prevent gaps between the team building a tool and the team using it.`
    - Roles: `Business owner (Accountable)`, `Technical lead (Responsible)`, `Governance & legal (Consulted)`.
14. **`s13-raci-duties` — What each role signs off before launch (`ScreenHeader` + `RevealAccordion`)**
    - Lead: `Open each section to review the concrete sign-off duties before production deployment.`
15. **`s14-dnd-roles` — Practice: Match the duty to the role (`ScreenHeader` + `DragDrop`, gated)**
    - 4 governance duties matched to `Business owner`, `Technical lead`, or `Governance & legal`.
16. **`s15-kc-t3` — Check your understanding (`KnowledgeCheck`, gated)**
    - Question: Who holds final accountability for pausing an AI system when accuracy drifts?

### Topic 4 · Data, privacy and fairness (12 min)
17. **`s16-prompt-hygiene` — Keep sensitive data out of unapproved prompts (`ScreenHeader` + `Callout kind="watch"`)**
    - Clause: `POL-AI-04.2` — No PII, source code, or confidential contracts in unapproved external tools.
18. **`s17-privacy-tabs` — Data rules across the workflow (`ScreenHeader` + `Tabs`)**
    - 3 Tabs: `Collection & minimisation` · `Prompting & retention` · `Fairness & bias testing`.
19. **`s18-bias-flip` — Where bias enters an AI workflow (`ScreenHeader` + `FlipCards`)**
    - 3 FlipCards: `Historical data`, `Proxy variables`, `Automation bias`.
20. **`s19-scenario-fairness` — Practice: Skewed error rates in credit review (`ScenarioCard`)**
    - Situation: A pre-launch test shows 12% higher false-rejection rates for one regional group.
21. **`s20-kc-t4` — Check your understanding (`KnowledgeCheck`, gated)**
    - Question: What is the first step before using customer support transcripts to fine-tune an internal model?

### Topic 5 · Monitoring and incidents (7 min)
22. **`s21-drift-checklist` — Governance continues after launch (`ScreenHeader` + `Checklist`)**
    - Lead: `Models drift as real-world inputs change. Spot checks and clear escalation keep small errors from compounding.`
23. **`s22-dnd-triage` — Practice: Route each event to the right response (`ScreenHeader` + `DragDrop`, gated)**
    - 4 operational events matched to `Log & pause immediately` vs. `Schedule routine review`.
24. **`s23-scenario-incident` — Practice: Refund chatbot gives outdated policy (`ScenarioCard`)**
    - Situation: Roughly 200 chats a day quote a retired 30-day refund window.

### Topic 6 · Final assessment and completion (10 min)
25–34. **`s24-q01` through `s33-q10` — Final assessment (`KnowledgeCheck` × 10, gated)**
    - 10 scenario- and policy-based questions covering all 5 core topics (pass mark: `80%`).
    - Each submission updates the learner's real score and persists via SCORM 1.2 / `localStorage`.
35. **`s34-completion` — Module complete (`CompletionCard`)**
    - Displays final percentage score, `80%` pass threshold, and `60` min credit.
