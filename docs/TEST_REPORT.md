# Test report (docs copy)

## Final report run (2026-12-22, commit c13e626)
Full detail: `docs/AMELIO_FULL_IMPLEMENTATION_REPORT.md`. Screenshots and raw measurements: `docs/screenshots/final/` (`metrics.json`, `routes.json`).

| Check | Command or method | Result |
|---|---|---|
| Typecheck | `npx tsc --noEmit` | clean |
| Build | `npx vite build` | built in 8.69 s |
| Nine pages x light/dark x sidebar expanded/collapsed, 768 px, 375 px | `node tools/report/evidence.mjs` (headless Chrome via DevTools Protocol) | 63 page loads: 0 console errors, 0 failed requests, 0 HTTP >= 400, 0 px horizontal overflow |
| All navigation routes and aliases | `node tools/report/routes.mjs` | 30 routes load, 34 aliases redirect correctly, unknown route shows Not found; /specs, /assistant, /status show Not found |
| My Projects | scripted in built-in browser | trash, undo, restore, duplicate, rename, star, archive persist after reload; permanent delete dialog and Empty Trash verified |
| Saved | scripted | invalid, foreign and mixed JSON imports, export structure, remove, undo, empty verified; saving from Glossary, Resources, Effects, Templates verified |
| Client Mode | scripted | add, remove, undo of a real UI/UX project screen; source project kept |
| Templates | harness | "Use this template" opened a real project in all five studios |
| Global search | scripted | Template, Project and Saved result types appear; first query 568 ms, later 11 to 15 ms |
| Lint, unit tests | none exist in the repository | not run |
Not run: real touch, Safari, Firefox, screen reader, automated accessibility scan, real browser restart, tests against real pre-existing user data, Client Mode exports.

## After the defect-fix round (2026-12-22)
See `docs/AMELIO_FULL_IMPLEMENTATION_REPORT.md` section 13: most listed defects fixed and re-tested; unit tests, reduced-motion filter, single-project import, touch/other browsers/screen reader and real-data checks remain open.


## Second verification round (2026-12-22)
See section 14 of `docs/AMELIO_FULL_IMPLEMENTATION_REPORT.md`. It supersedes earlier "not built" and "not verified" lines for the reduced-motion filter, project import, unit tests, lint, accessibility scan, Firefox/WebKit, browser restart and the Effects, Client Mode and Trash checks. Still open: real devices, real Safari, screen reader, your own stored data.
