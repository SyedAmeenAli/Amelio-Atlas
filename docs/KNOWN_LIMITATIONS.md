# Known limitations (docs copy)

## Final report run (2026-12-22)
See `docs/AMELIO_FULL_IMPLEMENTATION_REPORT.md` section 11 for the prioritised list.
- No lint, unit tests or accessibility tooling in the repository; verification is scripted by hand.
- Not built: Effects reduced-motion filter, single-project import. Global search now covers Templates, Projects and Saved (Client deck results untested).
- Visual defects: blank thumbnail for UI/UX project cards; no thumbnail for Saved template cards; info cards on Encyclopedia, Resources and Glossary have no inner padding.
- Search header shows "120 results" for broad queries (the 120 limit, not a total).
- Resources "distinct addresses" figure is inconsistent (page 108, earlier doc 109, DOM check 101).
- Not verified: Client Mode exports, Effects drawer/compare/preset re-apply, Resources notes, Glossary panel, real touch, other browsers, screen readers, data safety on real existing projects.
- Data lives only in this browser; no sync or backup.

## After the defect-fix round (2026-12-22)
See `docs/AMELIO_FULL_IMPLEMENTATION_REPORT.md` section 13: most listed defects fixed and re-tested; unit tests, reduced-motion filter, single-project import, touch/other browsers/screen reader and real-data checks remain open.


## Second verification round (2026-12-22)
See section 14 of `docs/AMELIO_FULL_IMPLEMENTATION_REPORT.md`. It supersedes earlier "not built" and "not verified" lines for the reduced-motion filter, project import, unit tests, lint, accessibility scan, Firefox/WebKit, browser restart and the Effects, Client Mode and Trash checks. Still open: real devices, real Safari, screen reader, your own stored data.
