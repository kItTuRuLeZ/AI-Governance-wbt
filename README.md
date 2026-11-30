# AI Governance Training — HTML5 WBT Course Shell

Self-paced 60-minute HTML5 Web-Based Training (WBT) shell built on top of `../design-system/components/`.

## Folder Structure

- `index.html` — Entry point with pre-paint theme detection (`Paper` / `Night`) and React 18 UMD runtime.
- `css/shell.css` — 3-part stage layout (`CourseHeader`, 960px scrolling stage, `NavFooter`), Cover layout, and `TopicMenu` drawer.
- `js/scorm.js` — SCORM 1.2 persistence adapter with automatic `localStorage` fallback for standalone browser preview.
- `js/course-data.js` — 7-topic course manifest and screen definitions (edit or expand screens here).
- `js/app.js` — `CourseShell` React component handling navigation, gating, topic progress, focus management, and theme persistence.
- `vendor/` — Local copy of `bundle.css` and `bundle.js` from `../design-system/components/`.

## Previewing Locally

Open `index.html` in a browser (or serve the folder with any static server, e.g. `npx serve .` or VS Code Live Server).

## Offline SCORM Packaging

1. Download `react.production.min.js` and `react-dom.production.min.js` (React 18) into `vendor/` and update the two `<script>` tags in `index.html` to point to `vendor/`.
2. Download Source Serif 4, IBM Plex Sans, and IBM Plex Mono `.woff2` files if your LMS blocks Google Fonts.
3. Add an `imsmanifest.xml` pointing to `index.html` and zip the folder.
