# Phase A Validation & Test Results

**Tested URL:** `prototype/index.html` (local static server, Chrome)  
**Console Errors:** `0` JavaScript runtime errors across all screens and themes (only standard `/favicon.ico` 404).

## 1. Viewport Overflow Audit (`#proto-stage`)

| Screen | `1920×1080` Light (`clientH / scrollH / overflow`) | `1600×900` (`stageScrolls / footerNonOverlap / horizOverflow`) | `1366×768` (`stageScrolls / footerNonOverlap / horizOverflow`) | `375×812` Mobile (`horizOverflow / footerNonOverlap`) | `960×540` 200% Zoom (`horizOverflow / footerNonOverlap`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **P01 Cover** | `1020 / 1020 / 0` | `true / N/A / false` | `true / N/A / false` | `false / N/A` | `false / N/A` |
| **P02 Three Zones** | `952 / 952 / 0` | `true / true / false` | `true / true / false` | `false / true` | `false / true` |
| **P03 Classify** | `952 / 952 / 0` | `true / true / false` | `true / true / false` | `false / true` | `false / true` |
| **P04 Quality Explorer** | `952 / 952 / 0` | `true / true / false` | `true / true / false` | `false / true` | `false / true` |
| **P05 Knowledge Check** | `952 / 952 / 0` | `true / true / false` | `true / true / false` | `false / true` | `false / true` |
| **P06 Assessment** | `952 / 952 / 0` | `true / true / false` | `true / true / false` | `false / true` | `false / true` |
| **DS Design System** | `952 / 952 / 0` | — | — | — | — |

> **Open Minor Note:** At `375×812` on P05 and `960×540` on P06, `documentElement.scrollHeight` exceeded `clientHeight` slightly due to `min-height: 100vh` fallback alongside `100dvh`; tightening `.ed-shell` to `height: 100dvh; max-height: 100dvh;` in Phase B will eliminate any outer document scroll.

## 2. Interactive & Accessibility Verification
- **P02:** All 3 tabs (`Three Zones (G1)`, `Data Map (G3)`, `3 Core Rules`) switched cleanly, tracked visited checkmarks (`✓`), and unlocked `Continue` only after all 3 were visited.
- **P03:** Verified `Awaiting answers` default -> `Load example` (`Amber · Controlled Governance`) -> Q1 `Not sure` (`Red · Stop (Not Permitted)`) -> `Reset` -> all-safe answers (`Green · Low Risk`). Appendix A Explorer stepped cleanly through Steps 1–6.
- **P04:** Verified all 5 topics, visited counter (`5 of 5 reviewed`), and Amber Approval Path diagram; `Continue` unlocked after all 5 topics were reviewed.
- **P05:** Verified incorrect answer feedback + `Try again` -> correct answer feedback (`Correct...`) + `Continue` unlock.
- **P06:** Verified Q5 multiple-response checkboxes + `Response recorded` (no correctness/score disclosed during assessment) and Q1 single-response variation toggle.
- **Quick Card & Keyboard:** `Enter` on `Quick Card` opened the dialog and moved focus to `Close`; `Escape` closed it and restored focus to the `Quick Card` button.
- **Dark Mode:** Verified `data-theme="dark"` across `P01`–`P06` with `aptara-logo-reverse.svg` and high-contrast `#F1F5F9` headings on `#0D1B2A`/`#14263A`.
