# Phase B Proposed Rollout Plan (Pending Phase A Approval)

> **Status:** Proposal only — no Phase B work has started. Rollout begins only after explicit approval of the Phase A prototype.

## Shared Templates & Effort Estimate

| Template | Prototype Source | Target Production Screens | Complexity |
| :--- | :--- | :--- | :--- |
| **1. Editorial Hero** | `P01` | `s00-cover` (Screen 1) | Low |
| **2. Media + Objectives / Resources** | `P01` / Split layout | `s01-welcome` (Screen 2), `s15-wrapup` (Screen 16) | Medium (preserve Wistia embeds & media gating) |
| **3. Policy Comparison & Tabs** | `P02` | `s02-why-who` (3), `s03-zones-overview` (4), `s07-next-exceptions` (8), `s08-tools` (9) | Medium |
| **4. Interactive Workspace** | `P03` | `s04-zones-sort` (5), `s06-six-step` (7) | Medium–High (preserve DnD/keyboard sorting & 5-Q simulator) |
| **5. Connected Process / Timeline** | `P03` Tab 2 | `s10-client-data` (11), `s14-incidents` (15) | Medium |
| **6. Master-Detail Topic Explorer** | `P04` | `s12-quality-ip` (13) | Low (direct port of `P04`) |
| **7. Formative Knowledge Check** | `P05` | `s05-zones-kc` (6), `s09-tools-kc` (10), `s11-client-kc` (12), `s13-quality-kc` (14) | Low (direct port of `P05`) |
| **8. Final Assessment & Milestone** | `P06` | `s15b-assessment-intro` (17), `s16-q01`–`s23-q08` (18–25), `s24-completion` (26) | Medium (preserve `quizSeed` shuffling, `hideAnswerFeedback`, SCORM 2004 scoring) |

## Dependencies & Risks
- **SCORM 2004 4th Edition & Resume:** Must preserve `js/scorm.js` (`API_1484_11` + `API`), `cmi.suspend_data`, `quizSeed`, and `gateRequirements` compatibility.
- **Offline Packaging:** Keep zero external CDN dependencies (local React 18 UMD in `vendor/`, system sans-serif fallbacks).
- **Regression Gate (Phase C):** Full 26-screen regression + SCORM 2004 zip rebuild only after Phase B sign-off.
