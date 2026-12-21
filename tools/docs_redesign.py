def app(p,t):
    s=open(p,encoding='utf8').read().rstrip('\n')+'\n\n'+t.strip('\n')+'\n';open(p,'w',encoding='utf8').write(s)
app('DECISIONS.md','''
## Master redesign (editorial shell, flat gallery canvas)
- **One shell, tokens in CSS.** Light and dark tokens from the brief live in `src/styles.css` (bg #F5F0E8 / #171614, accent #F05222). Orange fills are used for the active nav item and primary buttons; orange *text* uses a darker `--terra` so it keeps 4.5:1 contrast.
- **Three fonts only:** Instrument Serif (headings), Geist (UI), IBM Plex Mono (labels). The files existed but had no `@font-face`; they are now declared. Instrument Serif ships no italic file, so italic is browser-synthesised.
- **Gallery is a flat 2D canvas**, never 3D: one unrotated world div with `translate()+scale()`. Dragging empty space or a card pans; moving a card needs the explicit Arrange toggle. Wheel pans, Ctrl/Cmd+wheel and pinch zoom. Only cards inside the viewport are rendered.
- **Honest content.** Trends tag every field Observed / Interpretation / Prediction (always "None"); case studies tag fields Sourced / Analysis / Not documented. Counts on Home and Rules are computed from the data, not typed. There are 12 lessons, 5 case studies and 6 trends, and the pages say so.
- **Search covers what is indexed:** book pages, effects, fonts, tools, glossary, resources, reference sites, plus (new) every navigation page, lessons, case studies, trends, curated boards, your collections and your saved studio projects.
- **Notifications and profile were left out** because nothing in a local-only app would make them functional.
- **Theme requests are last-wins.** The view-transition callback now reads the newest requested mode, which fixed a race where rapid toggling could leave the page in the wrong theme.
- **Design Systems and Templates routes did not exist**, so nothing was "preserved"; they are not faked in the nav.
''')
app('TEST_REPORT.md','''
## Master redesign test run
Environment: one embedded Chromium-like browser pane at 1440x900 and 375x812, scripted events (no real touch, trackpad, WebGL, other browsers, screen reader or printer). `tsc --noEmit` exit 0; `vite build` succeeded.

| Area | What was done | Result |
|---|---|---|
| Route sweep | 36 hashes opened (all nav routes, detail routes, an unknown one) | all rendered a heading; unknown route shows "Not found"; 0 uncaught errors |
| Gallery canvas | pointer pan on empty space and on a card; Ctrl+wheel zoom at cursor (80% to 132%); plain wheel pan; Fit (19%); Reset; Arrange drag moves only the card and saves to `atlas.canvas.pos`; two-pointer pinch (1x to 2x); `+` key; minimap click; card opens detail with Attribution, Related, Copy link, Copy credit, Save | all passed (scripted) |
| Collections | create, duplicate-name rejection, rename, duplicate, delete with confirm, cover, tags, reorder item, remove item, copy curated board in, favourite | all passed |
| Search | queries for lesson, case, trend, board, collection, project; nonsense query | each returned the right group; empty state for nonsense |
| Sidebar | collapse to rail (real click), rail tooltip on hover, expand, group toggle persisted, mobile drawer opens, closes by link, X, Escape | passed (drawer slide animation not observable in a hidden pane; verified by class and state) |
| Theme | Light/Dark/Auto; four rapid toggles | found and fixed a race; final state now matches the stored value |
| Studios | Poster, Logo, Website start screens to blank editor; UI/UX and Image open | opened, 0 errors (editor internals were tested in earlier phases) |
| Mobile 375 px | Home, nav, theme switch | no horizontal overflow; switch fits after a CSS fix |
Bugs found this run: theme race, Eyedropper tray covered the sidebar collapse button (moved to bottom right), theme switch squeezed on phones.
''')
app('KNOWN_LIMITATIONS.md','''
## Master redesign
- Design Systems and Templates pages do not exist (they were never built); the nav does not list them.
- 12 lessons, 5 case studies, 6 trends, 9 curated boards. Other Rules topics link to encyclopedia pages matched by title, which can be loosely related.
- Instrument Serif has no italic file; italic is synthesised by the browser.
- Gallery tested with scripted pointer/wheel events only; real touch, trackpad inertia and very large collections were not tested. Open-image sources need internet; without it only book pages show.
- No notifications or profile menu (nothing functional behind them).
- Industry/colour/format filters on open images depend on what the source APIs return, so results can be thin.
- Tested in one browser; other browsers, screen readers and print were not tested.
''')
app('ASSET_SOURCES.md','''
## Master redesign additions
- Fonts (bundled, offline): Instrument Serif (SIL OFL 1.1), Geist (SIL OFL 1.1), IBM Plex Mono (SIL OFL 1.1).
- Trends and case-study facts are summarised from Wikipedia, GOV.UK design principles, the GOV.UK Design System, and standardsmanual.com; every URL is listed on its page with a review date (2026-12-21). No text is copied wholesale and no images from those sites are used.
- Home and curated boards use pages of the AMELIO Design Encyclopedia (own work).
- Open images in the gallery come from Openverse and Wikimedia Commons at run time; each card shows creator, licence and source. Third-party reference screenshots supplied with the brief were research only and are not used in the product.
''')
app('docs/PHASE_LOG.md','''
## Master UI/UX redesign
Stage A shell, tokens, fonts, nav, icons. Stage B Inspiration Gallery canvas, Collections, Trends, Curated Boards. Stage C Design Rules, Case Studies, Home. Stage D/E Create hub, My Projects. Stage F search index, studio-to-lesson links. Stage G route sweep, gallery, collections, search, sidebar, theme, mobile tests; three bugs fixed.
''')
app('docs/UPGRADE_GAP_MATRIX.md','''
## Master redesign brief vs this build
| Brief item | Status |
|---|---|
| Light/dark/system tokens, three fonts | Done |
| Sidebar: groups, collapse to rail, tooltips, mobile drawer | Done |
| Global search over real content | Done (coverage listed in DECISIONS.md) |
| Home editorial hero and entry points | Done; "continue" shows only if you have a real last lesson, project or page |
| Inspiration Gallery flat infinite canvas, minimap, zoom, fit, filters | Done; image details, attribution, copy link, save |
| Collections CRUD, cover, tags, reorder | Done |
| Trends, Curated Boards, Case Studies | Done at small, honest scale (6 / 9 / 5) |
| Design Rules | Done; 12 full lessons |
| Typography, Colour, Resources | Existing tools restyled by the new tokens; not rebuilt page by page |
| Logo, Image, UI/UX, Website, Poster studios | Existing editors kept; hub adds related-rule links |
| Effects Lab | Existing; not reorganised in this pass |
| Design Systems, Templates pages | Not built |
| Notifications, profile | Deliberately omitted |
''')
