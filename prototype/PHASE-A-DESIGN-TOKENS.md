# Phase A Design Tokens — Modern Enterprise Editorial

Defined in `prototype/css/tokens.css` (isolated from production `css/tokens.css`).

## Color System

| Token | Light Mode (`Paper`) | Dark Mode (`Night Navy`) | Purpose |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F4F7FA` | `#0D1B2A` | Application canvas |
| `--bg-surface` | `#FFFFFF` | `#14263A` | Primary card & panel surface |
| `--bg-subtle` | `#EBF0F5` | `#1B314A` | Secondary rail / recessed surface |
| `--ink-primary` | `#142B40` | `#F1F5F9` | Headings & primary body copy |
| `--ink-secondary` | `#516578` | `#BDCCD9` | Supporting copy & labels |
| `--accent` | `#007F78` | `#2CC5BC` | Signature Teal CTAs & active states |
| `--zone-green` / `-ink` / `-soft` | `#16855B` / `#0F6343` / `#EAF6F1` | `#34D399` / `#6EE7B7` / `rgba(22,133,91,0.18)` | Green Zone (Low risk) |
| `--zone-amber` / `-ink` / `-soft` | `#B7791F` / `#84530D` / `#FEF7EC` | `#F5B942` / `#FCD37A` / `rgba(183,121,31,0.20)` | Amber Zone (Controlled) |
| `--zone-red` / `-ink` / `-soft` | `#B93B42` / `#96262D` / `#FDF1F2` | `#F87171` / `#FCA5A5` / `rgba(185,59,66,0.22)` | Red Zone (Stop / Not permitted) |
| `--feedback-ok-*` | `#0B5563` on `#E7F5F8` | `#7DD3FC` on `rgba(14,116,144,0.22)` | Correct knowledge-check feedback (distinct from Green Zone) |
| `--feedback-err-*` | `#8C2D19` on `#FDF2EF` | `#FDBA74` on `rgba(154,52,18,0.24)` | Incorrect knowledge-check feedback (distinct from Red Zone) |

## Typography & Spacing
- **Display Font:** `Manrope, "Segoe UI", system-ui, sans-serif` (local/system fallback, zero external CDN font dependency)
- **Body / UI Font:** `Inter, "Segoe UI", system-ui, sans-serif`
- **Spacing Scale:** `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`
- **Motion:** Restrained 120–200ms ease transitions; `@media (prefers-reduced-motion: reduce)` zeroes all durations.
