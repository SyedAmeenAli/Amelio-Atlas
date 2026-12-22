# AMELIO ATLAS: full implementation, design and quality report

Report date: 2026-12-22. Build reported on: commit `c13e626` (main). Written by Claude after re-running what could be re-run; everything else is labelled.

## How to read this report

Status labels used for every feature:

- **Working and verified**: I exercised it in a running browser during this report and saw the result.
- **Implemented but not fully verified**: the code exists and the earlier build session reported testing it (`docs/NINE_PAGE_TEST_REPORT.md`), but I did not re-run it for this report.
- **Partially implemented**, **Not implemented**, **Known issue**.

A visible control is never treated as proof that a feature works.

**What "I tested" means here.** Two kinds of run, both scripted, neither a human on a device:

1. A Chrome DevTools Protocol harness I wrote (`tools/report/cdp.mjs`, `tools/report/evidence.mjs`, `tools/report/routes.mjs`) driving headless Google Chrome against the built site served by `vite preview` on port 4173. It seeded a clean, empty profile through the real UI, captured screenshots and measurements, and visited every navigation route.
2. Scripted clicks, key presses and DOM reads in the built-in browser pane, used for the interaction tests in section 6.

**Not done at all, for any page:** real touch devices, Safari, Firefox, Edge, a screen reader, automated accessibility scanning (no axe or Lighthouse run), a real browser restart, or any test against the user's own existing project data. See section 12.

---

## 1. Executive summary

### Original state
AMELIO ATLAS was a Vite + React 19 + TypeScript single-page site (hash routing) with the 405-page encyclopedia, learning pages, and creative studios (Logo, Image, UI/UX, Poster, Shape & Vector, Trace, Moodboard, Whiteboard). Several of the nine pages in the redesign brief were thin or inconsistent: Templates and My Projects covered only some studios, Whiteboard and Shape had a single save slot, Saved was a flat list, Client Mode held one deck, and deletion used native `confirm()` dialogs in 18 places (per the earlier session's audit, `docs/NINE_PAGE_REDESIGN_AUDIT.md`).

### What changed
- The nine pages were rebuilt on one shared component layer: `src/nine.css` (31 distinct `n9-*` class names) plus shared helpers `src/lib/feedback.tsx` (toasts, AMELIO dialogs), `src/lib/trash.ts` (30-day Trash), `src/lib/projectsHub.ts`, `src/lib/savedLib.ts`, `src/lib/templateCatalog.ts`, `src/lib/clientDecks.ts`.
- Whiteboard and Shape now keep many projects (`board-index`, `shape-index`); the old single-slot saves are still listed.
- Since the nine-page commit, global search was extended to Templates, Projects and Saved (`c13e626`), and Client Specs, Assistant and Build Status were removed (`9285d57`).
- Native `alert`/`confirm`/`prompt` calls: a source search (`grep -rnE "\b(alert|confirm|prompt)\(" src`) finds none.

### What works now (verified by me this session)
All 30 navigation routes load without a console error; 34 legacy aliases redirect correctly; the nine pages render without horizontal overflow at 1440, 768 and 375 px in both themes; creating a project from a template works in all five template studios; My Projects rename, star, archive, duplicate, trash, undo, restore and permanent delete work and persist across reload; Saved import (invalid, foreign, mixed files), export, remove, undo, empty and saving from four other pages work; Client Mode slide add, remove and undo work without touching the source project; the new search result types appear.

### What remains incomplete
See section 11. The main ones: no reduced-motion filter on Effects; no single-project import; Project and Saved thumbnails are blank for some record types; three info cards have no inner padding; Effects, Resources, Glossary and Encyclopedia detail interactions and the Client Mode exports were not re-verified; nothing was tested on a real device; no unit tests, lint or accessibility tooling exist in the repository.

### Biggest improvements
One consistent design layer across nine pages; one real project list across eight studios; recoverable deletion (Trash with Undo, 30 days) everywhere I tested; honest status wording on Resources; real data counts on every page.

### Most important outstanding problems
1. Everything lives in this browser's storage only (section 5). Clearing site data removes projects, Saved items and decks. There is no sync and no backup.
2. No automated test suite exists. All verification is manual or scripted by hand.
3. The nine-page build has never been tested against a user's real, pre-existing project data (section 5).

### Overall completion assessment (by tested functionality)
- Navigation, routing, persistence of projects and Saved, deletion behaviour, template creation, search: **solid in what I tested**.
- Effects, Resources, Glossary, Encyclopedia detail behaviour and Client Mode exports: **implemented, only partly re-verified**.
- Cross-browser, touch, assistive technology: **unverified**.

My assessment: **ready for testing, not ready for release** (section 12).

---

## 2. Report on the nine redesigned pages

Evidence common to all nine: screenshots in `docs/screenshots/final/` (names `NN-page-{light|dark}-{expanded|collapsed}.jpg`, `…-tablet-768-light.jpg`, `…-mobile-375-{light|dark}.jpg`), measurements in `docs/screenshots/final/metrics.json`. In that run there were **0 console errors, 0 failed requests and 0 HTTP responses ≥ 400** across 63 page loads (the harness only observes errors during page loads, not during later interactions). Horizontal overflow measured as `scrollWidth - innerWidth` was **0 px** for every page at 1440, 768 and 375 px in the themes tested.

Fonts actually rendered on text on each page (measured from computed styles): DM Sans, Archivo and IBM Plex Mono only. One exception: `Archivo Black` appears once on My Projects inside a Poster template thumbnail (artwork font from the AMELIO font library, not UI).

### 2.1 Effects Lab (`#/effects`)
Files: `src/pages/Effects.tsx`, `src/pages/EffectsLab.tsx`, `src/pages/effectsExtra.tsx`, `src/pages/effectsP4.tsx`, `src/lib/effectMeta.ts`.

- Original problems: demo list without a shared control strip, search, saved presets or detail view (per earlier audit).
- Design/layout/typography: large Archivo headline with accent word, mono counters, control strip (duration, easing, intensity, reduced motion), search, category chips with counts, Filters button, demo cards.
- Components: `n9-*` classes (23 distinct in `EffectsLab.tsx`), toast and dialog helpers.
- Features present and preserved: all 165 demos kept (screen shows "165 working demos · 163 unique names · 10 categories").
- Filtering: category chips with counts that sum to 165 (Buttons 67, Transitions 46, Text 9, Cards 6, Navigation 8, Footers 4, Loaders 6, Hairlines 6, Materials 9, 3D & generative 4).
- Data/persistence: presets in `localStorage` `atlas.fxpresets` (entries gained `pid`, `ts`, `tags`).
- Integration: "Save … with the current settings" creates a preset that appears in Saved → Effects. **Working and verified** (Effects count went 0 → 1; Open link is `#/effects?preset=<pid>`).
- Responsive: no overflow at 768 and 375; tablet layout reviewed visually (screenshot `01-effects-lab-tablet-768-light.jpg`).
- Statuses:
  - Control strip, counts, chips render: **Working and verified** (screenshots, counts arithmetic).
  - Saving a preset to Saved: **Working and verified**.
  - Search box, Filters panel, detail drawer, compare, per-demo bookmark, control-detection ("each demo only responds to values it uses"): **Implemented but not fully verified**.
  - Reduced-motion switch present: **Implemented but not fully verified**. Reduced-motion *filter* the brief asked for: **Not implemented**.
  - Opening `#/effects?preset=<pid>`: route loads; I did not verify that the saved settings are re-applied to the controls: **Not verified**.
- Known issue: two effect names appear twice with different implementations ("Outline to fill", "Cube turn").

### 2.2 Studio Templates, All (`#/templates`)
Files: `src/pages/Templates.tsx`, `src/lib/templateCatalog.ts`, `src/components/Previews.tsx`.

- Original problems: studio lists were separate and incomplete.
- Changes: one catalogue computed at runtime from the real studio lists: **102 templates** (Poster 43, UI/UX 18, Logo 19, Whiteboard 6, Shape 16; 43+18+19+6+16 = 102). The reference image showed 54; the real count differs because it is computed, not drawn.
- Features: search, sort (Featured), "Saved only", studio chips with counts, preview, favourite (`atlas.tplfav`), "Use this template".
- Working and verified: "Use this template" in **each of the five studios** created and opened a real project (landed on `#/poster/…`, `#/uibuilder/…`, `#/logo/…`, `#/board/…`, `#/shape/…`); the created projects appeared in My Projects; saving a template shows it in Saved → Templates.
- Implemented but not fully verified: Preview dialog, sort options, "Saved only" filter, search box behaviour.
- Known issue: Saved shows template favourites as text-only cards (no thumbnail) in the screenshot `08-saved-light-collapsed.jpg`.

### 2.3 Studio Templates, Whiteboard filter (`#/templates?studio=Whiteboard`)
- **Working and verified:** it is the same page and component as 2.2 with the studio chip "Whiteboard 6" selected. The result line reads "6 of 102 templates · Whiteboard", the four visible cards show real flow, brainstorm, flowchart and sitemap previews. There is no separate route or component (`#/templates?studio=Whiteboard` renders the h1 "Start with a strong structure.").
- Using a Whiteboard template created a Whiteboard project and opened `#/board/<id>`: **Working and verified**.

### 2.4 Encyclopedia (`#/explore`)
Files: `src/pages/Explore.tsx`, `src/nine.css` (`en-*` rules).

- Changes: 21 section cards (front matter 1, Parts I–XII 12, client playbook 1, appendices 6, end matter 1 = 21) with page collages, physical PDF page ranges and printed folios shown separately, "405 PDF pages · 21 sections", "Open the reader".
- Working and verified: counts and chip arithmetic; the page renders in both themes and both sidebar states.
- Implemented but not fully verified: section page opening, search over page titles and excerpts, Book Reader hand-off from a section.
- Known issue: the "The book" stat card text sits flush against the card border (no inner padding) in `04-encyclopedia-dark-expanded.jpg`.

### 2.5 Resources (`#/resources`)
Files: `src/pages/Resources.tsx`, `src/lib/data.ts` (A.resources).

- Changes: 129 records (reference 77, website 34, repository 18). Status wording reports only what was checked: Checked 68, Checked on GitHub 18, Unverified 34, Not reached by script 9 (68+18+34+9 = 129). The page states that nothing is an endorsement and that licences are never assumed.
- Features: search, category and sort selects, type and status chips, Saved only, Details drawer, Open site, per-resource bookmark, personal note (`atlas.resnotes`).
- Working and verified: bookmark from the page appears in Saved → Resources; search finds a saved resource.
- Implemented but not fully verified: drawer, notes typing/persistence, filters, link copy.
- Known issue (count): the header says "108 distinct addresses", computed as distinct stored URL strings (`src/pages/Resources.tsx:31`). The earlier session's doc says 109. My attempt to confirm from the rendered links found 113 cards with an "Open site" link and 101 distinct hrefs, which does not reproduce 108. **Not verified**; the figure should be rechecked.
- Known issue (visual): "Reading the status" card text touches the card border (no inner padding).
- Reference comparison: the reference card shows a "Book p.321" button; the real card shows Details and Open site only (any Book link is not on the card).

### 2.6 Glossary (`#/glossary`)
- Changes: 151 terms in four groups (Visual design 50, Typography 41, UI and interaction 30, Web, motion and 3D 30; sum 151) with A to Z jump, term panel, favourites (`atlas.glossfav`, key `group::term`), copy, "Open PDF page 318". Definitions are the book's own wording.
- Working and verified: favouriting a term (A/B test) puts it in Saved → Glossary; its Open link is `#/glossary?term=A%2FB%20test`.
- Implemented but not fully verified: term panel, A to Z jump behaviour, copy, Saved only filter, related-concept links.
- Known issue (visual): the "In the book" card text touches the border.

### 2.7 My Projects (`#/projects`)
Files: `src/pages/Projects.tsx`, `src/lib/projectsHub.ts`, `src/lib/trash.ts`.

- Changes: one list across eight studios (Poster, UI/UX, Logo, Whiteboard, Shape, Image, Trace, Moodboard) with tabs (All, Starred, Archived, Trash), studio chips with counts, search, sort, grid/list toggle, thumbnails, card menu (Rename, Duplicate, Archive/Unarchive, Move to Trash).
- **Working and verified** (all in the built-in browser, no native dialog was invoked):
  - Move to Trash: counts change (All 1 → 0, Trash 0 → 1) and a toast with Undo appears; Undo restores the same project (name unchanged).
  - Restore from the Trash tab; Duplicate creates "… copy" (All 1 → 2).
  - Rename via the inline field with real key presses (Enter commits); the new name survived a reload.
  - Star and Archive/Unarchive persisted across reload (Starred 1, Archived 1 after reload).
  - Delete permanently opens an AMELIO dialog ("Delete “…” permanently? … It cannot be undone."), focus starts on Cancel, Cancel keeps the item, confirming removes it; Empty Trash opens a second dialog and empties.
- Not verified: Import Project (**Not implemented**: no studio defines a portable single-project file), list-view layout, sort options, 30-day Trash purge (not time-testable), Trace and Moodboard restore from Trash (asset blobs), Image Studio.
- Known issue (visual): the UI/UX "Onboarding" project card shows a blank grey thumbnail (`07-my-projects-dark-expanded.jpg`). Other card types show real previews.
- Reference comparison: the reference shows "Import Project", photographic thumbnails and a "Sort: Recent" control; the real page has Sort but no Import.

### 2.8 Saved (`#/saved`)
Files: `src/pages/Saved.tsx`, `src/lib/savedLib.ts`.

- Changes: tabs with real counts (All, Pages, References, Resources, Effects, Palettes, Font pairings, Templates, Glossary), search, sort, Open and Remove per card, "Recently removed", Export JSON and Import JSON.
- **Working and verified:**
  - Saving from Glossary, Resources, Effects and Templates, and via stored bookmarks and palettes, each increments the right tab.
  - Import: invalid JSON → "That file is not valid JSON, so nothing was imported."; a foreign JSON → "This file does not look like an AMELIO Saved export…"; a mixed file (one valid palette, one valid page, one invalid palette, one non-existent page) → preview "Add 2 items … 1 pages 1 palettes", Cancel / Add to Saved; adding raised All 0 → 2.
  - Export JSON produced a valid JSON object with keys `app, kind, v, exported, note, data`.
  - Remove → toast with Undo → Undo restored the same item; removing both then "Empty" opened an AMELIO dialog ("Empty Recently removed (2)? … cannot be undone") and emptied it.
- Not verified: Pages and References tabs with real collection references, per-tab empty states beyond the main one, duplicate skipping on re-import (the preview text claims it).
- Known issue (visual): template cards have no thumbnail.

### 2.9 Client Mode (`#/client`)
Files: `src/pages/ClientMode.tsx`, `src/lib/clientDecks.ts`, `src/lib/clientDeck.ts`.

- Changes: several decks (`client-decks`; the old single `client-deck` is read once), deck details form (client, project, prepared by, date, accent colour, technical appendix), slide list with reorder/duplicate/remove, preview, Notes / Options / Export tabs, real UI/UX project screens as slides, full-screen presenting.
- **Working and verified:** adding a screen from a real UI/UX project to the deck (Slides 2 → 3); removing it (3 → 2) with an Undo toast and no confirmation dialog; Undo (back to 3); removing again; the source UI/UX project was still present afterwards in My Projects. Removing a slide does not delete its project.
- Implemented but not fully verified: Present full screen with arrows and Esc, Notes editing, deck new/rename/duplicate/delete, the HTML / PDF / PNG / Markdown exports, and the claim that private notes never appear in exports. **I did not test any export.**
- Known issues: a slide whose source project was later deleted shows "source not found" until removed (reported by the earlier session, not re-tested); the PDF and PNG exports are flattened pictures (reported, not re-tested).

---

## 3. Shared design system audit

Measured by reading computed styles and stylesheet custom properties in the running site (`metrics.json`).

- **Fonts:** Archivo (display, titles), DM Sans (body), IBM Plex Mono (labels, counters). Tokens: `--font-display`, `--font-body`, `--font-mono`. Rendered text on all nine pages uses only those three (counts of text elements per page are in `metrics.json` under `fonts`). `Archivo Black` appears once, inside artwork.
- **Type scale (tokens):** `--t-xs` 12px, `--t-sm` 14px, `--t-md` 16px, `--t-lg` 20px, `--t-xl` clamp(26px,3vw,38px), `--t-2xl` clamp(40px,5.6vw,76px). Responsive headline via `clamp`. Body line-height token 1.55, tight 1.05.
- **Light theme:** bg `#F8F0E7`, text `#171513`, card `#FBF7F0`, border `#BFB6AA`, accent `#F04E18`, accent soft `#F6D0B7`, danger `#B53D2A`, focus `#2448C8`, highlight `#FFD21E`.
- **Dark theme:** bg `#171513`, text `#F3EBDF`, card `#1F1D1A`, border `#3A3631`, accent `#F25A26`, accent soft `#4A2A1C`, danger `#E0705E`, focus `#8FA8FF`.
- **Tokens:** 73 custom properties found on `:root` / theme blocks (`src/tokens.css`, `src/styles.css`). Spacing `--s1`…`--s7` = 4, 8, 12, 16, 24, 40, 64 px. Radii `--r1` 8px, `--r2` 14px; the nine-page layer uses `--n9-r: 14px`, `--n9-gap: 20px`.
- **Buttons, cards, chips, tabs:** `.n9-btn` (with `.n9-pri`, `.n9-sm`), `.n9-card`, pill chips with mono counts, `.n9-tabs`. Defined once in `src/nine.css` and used by seven of the eight page files (counts of `n9-*` uses per file: Templates 43, Explore 48, Resources 64, Glossary 48, Projects 59, Saved 49, ClientMode 104; Effects uses them through `EffectsLab.tsx`).
- **Icons:** the in-house icon set `src/components/Icons.tsx` (`Icon`).
- **States:** `:focus-visible` rules exist in `src/nine.css` (11 occurrences); hover states are defined per component. Focus rings use `--focus`.
- **Animation:** short transitions on cards/borders; toasts and dialogs animate.
- **Reduced motion:** `@media(prefers-reduced-motion:reduce)` rules exist in `src/nine.css` (two blocks), `src/styles.css`, and other stylesheets. I did not toggle the OS setting to verify behaviour: **Not verified**.
- **Do all nine pages share components and tokens?** Yes, by code inspection and by rendered fonts. Inconsistencies found: aside info cards on Encyclopedia, Resources and Glossary have no inner padding; Effects still carries 26 hard-coded hex colours and 33 inline style objects in `Effects.tsx` (demo artwork, expected); Templates and Projects each have one hard-coded hex colour.
- The Shape Lab and other studios use their own prefixed stylesheets (`shapelab.css`, `poster.css`, …) that reuse the same tokens; they are not part of the nine pages.

---

## 4. Navigation and routing audit

Method: `tools/report/routes.mjs` parsed `to:'…'` entries from `src/lib/nav.ts` and visited each in headless Chrome, then visited every alias in `ALIASES`; result file `docs/screenshots/final/routes.json`.

- **Canonical routes:** 30 navigation routes (sidebar plus top zones). All 30 loaded, none showed the Not-found state, none threw a console error. `/discover` has no `<h1>` (a design choice of that page, not an error).
- **Aliases / redirects:** 34 legacy paths (for example `/create/logo` → `/logo`, `/whiteboard` → `/board`, `/gallery` → `/discover`) all redirect to the expected canonical route (the address bar is replaced; ids and queries kept).
- **Unknown routes:** `/no-such-page` shows a Not found page (`h1` "Not found").
- **Removed routes:** `/specs`, `/assistant`, `/status` now show Not found. They were deleted deliberately (commit `9285d57`) and have no redirect. Any old bookmark to them will land on Not found.
- **Whiteboard Templates:** a filter state of `/templates` (`?studio=Whiteboard`), not a separate page: **verified** (section 2.3).
- **Sidebar:** expanded and collapsed states render correctly after reload (screenshots `*-dark-collapsed.jpg`, `*-light-collapsed.jpg`). State is persisted in `localStorage` key `atlas.nav.collapsed` (group open/closed state in `atlas.nav.groups`). The harness set the key and reloaded each page, so reading it at load is verified; clicking the collapse button was not scripted by me.
- **Active highlighting:** the current page is highlighted in the expanded sidebar and top zone on every expanded screenshot I viewed (Effects, Templates, Encyclopedia, Resources, Glossary, Projects, Client Mode). In the one collapsed screenshot I viewed (Saved, light) no icon in the narrow rail was visibly highlighted, so active highlighting in the collapsed rail is **Not verified**.
- **Broken links:** none found among the 30 routes. Individual in-page links were not crawled.
- **Duplicate destinations:** the nav still contains two entries that reach related content (Encyclopedia and Book reader are distinct pages). I did not find two entries pointing at the same route.

---

## 5. Data integrity and persistence

**Everything is stored in the browser that created it. There is no database, no cloud, no sync and no backup.** Switching devices or browsers loses access to the data; clearing site data deletes it. Saved export carries metadata only (no project files, images or uploads).

| Data | Store | Key(s) |
|---|---|---|
| Effect presets | localStorage | `atlas.fxpresets` |
| Template favourites | localStorage | `atlas.tplfav` |
| Glossary favourites | localStorage | `atlas.glossfav` (`group::term`) |
| Resource notes | localStorage | `atlas.resnotes` |
| Bookmarks, resource bookmarks, palettes, font pairings, recent | localStorage | `atlas.v1` |
| Collections | localStorage | `atlas.boards` |
| Project flags (star, archive), view, current deck | localStorage | `atlas.proj.flags`, `atlas.proj.view`, `atlas.client.cur` |
| Poster, UI/UX, Image, Shape, Whiteboard projects | IndexedDB `atlas`/`kv` | `poster-index`, `poster-proj:<id>`, `ui-index`, `ui-proj:<id>`, `image-index`, `image-proj:<id>`, `shape-index`, `shape-proj:<id>`, `board-index`, `board-proj:<id>`, legacy `*-project` |
| Logo, Trace, Moodboard | localStorage | `atlas.trace.v1`, `atlas.mb.v1` (assets in IndexedDB `traceasset:<id>`, `mbasset:<id>`) |
| Trash (30 days) | IndexedDB | `atlas-trash` |
| Client decks | IndexedDB | `client-decks` (old single `client-deck` read once, kept) |
| Encyclopedia, Resources, Glossary, Effects, Templates definitions | built into the site | `data/*.json`, `src/lib/*` (read-only) |

**Survives:** a page refresh (verified for project rename, star, archive and Saved counts after reload). Closing and reopening the browser: **Not verified** (my runs did not restart a real browser; IndexedDB and localStorage normally persist, but I did not test it). Switching devices: not supported.

**Existing user data.** I did not test against the user's own pre-existing projects, so migration safety for real data is **Not verified**. What I did observe: the earlier build session reports that old keys are read where they were and are never rewritten, and the older single-slot Shape save migrates into a new id on first edit (I verified that migration in the previous turn in a synthetic record). In the profile I used, no records were lost, duplicated or corrupted by the flows I ran. Test data I created (projects, Saved items, a client slide, a deck slide) was removed through the app's own delete flows, and the headless Chrome profile used for screenshots was temporary and deleted afterwards.

**Record counts and how each was obtained**

| Item | Count | How calculated |
|---|---|---|
| Effects | 165 demos, 163 unique names, 10 categories | page header; category chips sum 67+46+9+6+8+4+6+6+9+4 = 165 |
| Templates | 102 | runtime catalogue; chips 43+18+19+6+16 |
| Encyclopedia | 405 PDF pages, 21 sections | `data/book-pages.json` length 405 (checked); section chips 1+12+1+6+1 = 21 |
| Resources | 129 (77 / 34 / 18) | header and chips; status chips sum to 129 |
| Resources, distinct addresses | page says 108, doc says 109, DOM check 101 | **discrepancy, not resolved** |
| Glossary | 151 terms in four groups | chips 50+41+30+30 |
| Projects | depends on the browser; 8 studio types | seeded profile showed 5 projects (one per template studio) |
| Saved | 8 item types | tab list |
| Client decks | 1 default deck ("My first deck") in a fresh profile | observed |

Trash holds full snapshots including asset blobs (earlier session's note), so a large Trash uses real browser storage.

---

## 6. All interactions and deletion behaviour

Run in the built-in browser unless stated. "Native dialogs" was checked by replacing `window.alert/confirm/prompt` with recorders before each flow (none fired) and by the source search (none in `src`).

| Action | Where | Result |
|---|---|---|
| Create | template → project in 5 studios | **works** |
| Edit / Save | studios autosave (Shape verified last turn); not re-tested for the other four | partly verified |
| Rename | My Projects (inline field, Enter) | **works**, persists after reload. A synthetic Enter event did not commit, real key presses did |
| Duplicate | My Projects | **works** ("… copy") |
| Favourite | Templates, Glossary, Resources, Effects → Saved | **works** (4 sources) |
| Archive / Unarchive | My Projects | **works**, persists after reload |
| Delete (ordinary) | My Projects, Saved, Client slide | **works**: Trash/Recently removed plus Undo toast |
| Restore | Trash tab, Undo toast | **works**; restored item is the same record (name intact) |
| Delete permanently | My Projects Trash, Saved | **works** with an AMELIO dialog; focus on Cancel; Cancel keeps item |
| Empty Trash / Empty recently removed | both | **works** with an AMELIO dialog |
| Import | Saved JSON | **works** (3 cases); project import **Not implemented** |
| Export | Saved JSON | **works** (structure checked); Client Mode exports **Not verified** |
| Undo | toasts in 4 places | **works** |
| Search | global search, Templates/Glossary/Resources boxes | global **works**; page-level boxes **Not verified** |
| Filter / Sort | chips counts verified arithmetically; sort controls **Not verified** | partly verified |

Confirmations requested by the brief:
- No browser-native `alert()`, `confirm()` or `prompt()`: **confirmed** by source search and by recorders in flows.
- Ordinary deletion is recoverable where supported: **confirmed** for the three places tested. Where it is not recoverable (permanent delete, empty) an AMELIO dialog says so.
- Undo restores the exact item: **confirmed** for projects, Saved items and slides.
- Removing a slide does not delete its source project: **confirmed** (section 2.9).
- Errors in clear language: the three Saved import errors read as plain sentences. Other error states (storage full, blocked clipboard) were **not triggered**.
- No raw exceptions or broken popups: none seen in flows; headless runs logged zero console errors.

**Interactions that do not work or are incomplete:** project import and the reduced-motion filter (not built); synthetic keyboard events do not commit the rename field (this is a limit of my script, since real keys work).

---

## 7. Cross-page integrations

| Integration | Data transferred | Editable after? | Tested |
|---|---|---|---|
| Effects Lab → Saved | preset (name, duration, easing/intensity values) | preset listed with Open | **Verified** saving and listing; re-applying on open **not verified** |
| Templates → My Projects | a new copy of the template in the studio | yes, it is a normal project | **Verified** for all five studios |
| Templates → Saved | template key | n/a | **Verified** |
| Encyclopedia → Book Reader | section → pages | read only | Reader loads; a section hand-off **not verified** |
| Resources → Encyclopedia | "Book p." references | n/a | **Not verified** (card shows none) |
| Glossary → learning pages / Book | "Open PDF page 318", Saved term link | n/a | link href seen; click-through **not verified** |
| Studios → My Projects | one entry per project via `listAll()` | yes | **Verified** (5 studios) |
| Studios → Saved | none (Saved holds bookmarks, presets, favourites, not projects) | n/a | by design |
| My Projects → Client Mode | UI/UX project screens as slides | slide notes yes; the screen itself stays in the project | **Verified** add/remove |
| Palettes → Colour Lab | Saved palette Open goes to `/colour` | not verified that the palette loads | **Not verified** |
| Font pairings → Typography | Open goes to `/typography?font=<heading>` | not verified | **Not verified** |
| Global search → everything | Templates, Projects, Saved, Client decks | n/a | Template, Project (Shape) and Saved result types **verified**; Client deck results **not verified** |

---

## 8. Testing evidence

Commands run (from `C:/amelio_atlas`), results:

| Command | Result |
|---|---|
| `npx tsc --noEmit` | exit 0, no output (clean), run after the search change |
| `npx vite build` | "✓ built in 8.69s" (the last of several builds this session; earlier ones 7–10 s) |
| `node tools/report/evidence.mjs` | completed: 9 pages × 7 view/theme variants, "console errors 0 failed 0 http>=400 0" |
| `node tools/report/routes.mjs` | 30 routes, 34 aliases (0 bad), unknown route → Not found |
| `npm run lint` | **no lint script exists** in `package.json`. Not run |
| unit / integration tests | **none exist** in the repository. Not run |

- **Browser tests:** scripted, one engine (Chromium via Chrome headless and the built-in pane). Not run: Safari, Firefox, Edge, mobile browsers.
- **Desktop:** 1440×900, both themes, both sidebar states. **Tablet:** 768×1024, light. **Mobile:** 375×812, light and dark (viewed `09-client-mode-mobile-375-light.jpg`: stacked, readable, no overflow). Only the overflow numbers were checked for the other mobile pages, not each screenshot.
- **Theme switching:** the harness set `atlas.theme` to light/dark and confirmed `data-theme` was applied on every page; the in-app toggle was not clicked by me.
- **Accessibility:** no automated scan. Manual checks: the permanent-delete dialog moved focus to Cancel; headings exist on all pages; `aria-label`s exist on icon buttons (`Save …`, `More actions for …`, `Remove … from this deck`). Screen reader, full keyboard-only walkthrough, contrast measurement: **Not verified**.
- **Console errors / failed requests:** zero in the evidence run (page loads only).
- **Performance:** see section 10.

---

## 9. Visual review

Screenshots (63 images) are in `docs/screenshots/final/`; they come from the running built site, not mockups. Seeded content for the screenshots: five template-created projects (one per studio), one template favourite, two bookmarked book pages (131, 152) and one test palette ("Report test palette"), all seeded through the real UI or by writing the documented localStorage keys. Reference images were the pack's blurry, upscaled concept art; they are layout direction, not pixel targets.

**What matches the references:** Archivo headline with an orange last phrase and mono eyebrow; expanded sidebar with orange active item and theme switch (Light / Dark / Auto) at the foot; pill filter chips with counts; card grids with mono tags; "Everything you've made."-style page titles; Whiteboard as a chip state of Templates.

**What differs:**
- Reference My Projects has "Import Project" and photographic thumbnails; the real page has neither (no import; real previews).
- Reference Resources cards show a "Book p." button; real cards show Details and Open site.
- Template count 102 vs 54 in the reference; the real count comes from data.

**Visually weak or defective (seen in the screenshots):**
- Info cards on Encyclopedia ("The book"), Resources ("Reading the status") and Glossary ("In the book") have text flush against the border.
- UI/UX project card in My Projects has a blank thumbnail; Saved template cards have no thumbnail and leave empty space.
- Client Mode preview and the long slide strip are busy; the cover slide preview has large empty areas (it is a title slide).
- Tablet header: the AMELIO logo sits very close to the top edge at 768 px (cosmetic).
- Effects demo cards at first view are large and low in information density.

**Not seen:** overcrowding on Resources and Glossary (spacing felt adequate); typography inconsistencies beyond the above (rendered families are consistent); missing imagery beyond the thumbnails noted.

---

## 10. Performance and technical health

Measured with the CDP harness against `vite preview` on localhost, so numbers are best-case (no network, warm disk cache). They describe the document load, not time to a fully rendered page, and the router lazy-loads each page after that.

- Initial document: First Contentful Paint 24 to 64 ms; `load` event 14 to 65 ms across the nine pages and all variants (`metrics.json`).
- Search: first query "poster" took 568 ms (builds the MiniSearch index), second and third queries 15 ms and 11 ms (built-in pane, one run each).
- Build output: `dist` is 148 MB, of which 109 MB is the encyclopedia PDF (`dist/source`), 24 MB page images and 3.5 MB thumbnails. Largest JS: `index-*.js` 1,328 KB, `pdf.worker.min` 1,244 KB, `pdf-*.js` 492 KB, `browser-*.js` 380 KB, `paper-full-*.js` 348 KB; 73 files in `assets/`. The main bundle is a single 1.3 MB chunk.
- DOM size, memory heap, unnecessary re-renders, leaks, animation frame rate, large dataset behaviour (Effects renders 165 demos): **not measured** (`performance.memory` returned nothing in headless mode).
- Dependencies: the nine-page work added no new package (checked with `git diff` of `package.json` against `74cb6a2`: unchanged). Dependencies are `fontkit`, `minisearch`, `paper`, `pdfjs-dist`, `react`, `react-dom`, `three`.
- Broken imports: none (tsc and build clean).
- Issues found: search result header shows "120 results" for three different queries, which equals the limit passed from `SearchPage.tsx` (`search(v,120)`); I infer from the code that the number is a cap rather than a count, but I did not isolate it with a query that has fewer than 120 matches. The PDF viewer was fixed earlier this session (re-measure loop); the fix was verified for four pages.
- Security/accessibility concerns: none found, but no security review or automated accessibility scan was performed. All data is client-side only.

---

## 11. Remaining work and priorities

**Defects**

| Priority | Issue | Affected page | User impact | Required fix | Status |
|---|---|---|---|---|---|
| P1 | No test suite, lint or accessibility tooling in the repo | all | regressions go unnoticed | add unit tests for stores (trash, saved import, hub), a Playwright smoke suite, an axe check | **Partly addressed**: repeatable scripts now in `tools/report/` (`fixes`, `features`, `features2`, `widths`, `routes`, `evidence`); no unit tests, lint or axe yet |
| P1 | Never tested against real pre-existing user data | Projects, Saved, Client | data-risk unknown | run the build against an exported copy of a real profile and diff the records | Open |
| P2 | Blank thumbnail for UI/UX projects; none for Saved templates (root cause also blanked every UI/UX preview on Templates) | My Projects, Saved, Templates | looks broken | load the `.uit` preview style globally; pass components to the thumbnail; add Saved template previews | **Fixed, verified in headless Chrome** |
| P2 | Info cards lack inner padding | Encyclopedia, Resources, Glossary | text touches border | add padding to the aside card class | **Fixed (computed padding 14px 16px on all three)** |
| P2 | Search header count is the 120-result cap | Search | misleading count | return total hits separately from the displayed slice | **Fixed** ("Showing 120 of 576 results"; verified for 4 queries) |
| P2 | Effects, Resources, Glossary detail behaviour and Client Mode exports not re-verified | those pages | unknown defects | scripted tests for drawers, notes, exports (and private-note exclusion) | **Partly verified** (see section 13); Effects drawer and preset re-apply still not verified |
| P2 | Real touch, Safari, Firefox, screen reader untested | all | unknown defects | device and browser pass | Open |
| P3 | Resources "distinct addresses" figure inconsistent (108 / 109 / DOM 101) | Resources | minor trust issue | recompute and document the rule | **Fixed**: count now normalises scheme, `www.`, trailing slash and case; page shows 97. The earlier 108/109 figures were not reproducible and should be considered wrong |
| P3 | Duplicate effect names ("Outline to fill", "Cube turn") | Effects | confusing labels | rename one of each pair | **Fixed** (renamed "Thin stroke to fill" and "Cube hinge"); header now reads 165 demos with all names unique |
| P3 | Old `/specs`, `/assistant`, `/status` show Not found | routing | broken old bookmarks | optional redirect to Start or Home | **Fixed**: redirect to `/explore`, `/search`, `/start`; routes script: 37 aliases, 0 bad |
| P3 | Masthead overflows at 1009 px | shell | cosmetic | collapse the masthead meta text below 1100 px | **Reproduced (16 px) then fixed**; 9 pages x 6 widths (820, 900, 1009, 1100, 1280, 1440) = 54 checks, 0 px overflow |
| P3 | Single 1.3 MB main chunk | all | slower first load on real networks | route-level code splitting | **Partly fixed**: three.js no longer in the main chunk (main `index-*.js` 1,328 KB to 798 KB). `pdf.worker` 1.2 MB is still large (loaded only by the Book reader) |

**Not built (brief items, not defects):** Effects reduced-motion filter; project import; global search coverage of Client deck results was implemented but not tested; cloud sync and backups were never in scope.

**Future ideas (not defects):** a real server-backed sync, shareable read-only decks, thumbnails generated for every studio type.

---

## 12. Final release assessment

- **Overall status:** ready for testing; not ready for release.
- **Pages ready for real use now (in what I tested):** My Projects, Saved, Templates (all and Whiteboard filter), navigation and routing.
- **Pages needing more verification before I would call them done:** Effects Lab, Resources, Glossary, Encyclopedia (detail views and hand-offs), Client Mode (presenting and all exports).
- **Known data risks:** browser-only storage (no backup); Trash stores full snapshots and can use significant space; real-data migration untested; no cloud or device-to-device access.
- **Known functionality gaps:** reduced-motion filter, project import, Book links on Resources cards, thumbnails for two record types.
- **Safe with existing project data?** I cannot say yes. The nine-page work reads the existing keys without rewriting them (per the earlier session and my synthetic migration check), and nothing was lost in my runs, but I did not test real data. Export what matters (Saved → Export JSON; keep project files) before opening a build on a profile that holds important work.
- **Why not release:** no automated tests, no real device or alternate-browser testing, unverified detail features on four pages, and visible visual defects (blank thumbnails, unpadded cards).

### Release recommendation
Use this build for testing and review. Do not release it as finished until items 1 to 4 below are done.

### The ten most important remaining actions
1. Test the build against a copy of real pre-existing browser data (all eight studios, Saved, decks) and confirm nothing is lost or rewritten.
2. Add an automated smoke and interaction test suite (Playwright) covering the flows listed in section 6.
3. Verify Client Mode presenting and all four exports, including that private notes are excluded.
4. Run real touch, Safari, Firefox and a screen reader through the nine pages.
5. Run an automated accessibility scan and fix findings (contrast, focus order, labels).
6. Give UI/UX project cards and Saved template cards real thumbnails.
7. Add inner padding to the Encyclopedia, Resources and Glossary info cards.
8. Fix the search result count so it reports total matches, not the 120 cap.
9. Re-verify Effects drawer/compare/presets, Resources notes and Glossary panel, then reconcile the Resources "distinct addresses" number.
10. Decide whether to build the reduced-motion filter and project import, or remove them from the brief.

---

## 13. Defect-fix round (2026-12-22, after this report was first issued)

All fixes were made in app code only where a real defect existed, rebuilt (`npx tsc --noEmit` clean, `npx vite build` built) and re-tested in headless Chrome against the built site (`tools/report/fixes.mjs`, `widths.mjs`, `routes.mjs`, `features2.mjs`). The 63 screenshots in `docs/screenshots/final/` were regenerated after the fixes (`node tools/report/evidence.mjs`: 0 console errors, 0 failed requests, 0 HTTP >= 400).

| Defect | Fix (files) | Evidence |
|---|---|---|
| UI/UX project thumbnail blank | `src/pages/Projects.tsx` passes `comps`, `al`, `cw`, `ch` to `UiThumb`; `src/nine.css` now carries the `.uit` preview rules | Project card shows the rendered Onboarding screen (`docs/screenshots/fixed-projects.png`) |
| Same root cause, not in the first report: every UI/UX template preview on `/templates` was blank | `.uit` rules lived only in `src/uistudio.css`, which loads with the UI/UX Studio pages; the iframe scaled from its centre and sat outside its box | Reproduced in the in-app browser (iframe offset 139 px), fixed by the shared rule |
| Saved template cards had no thumbnail | `src/pages/Saved.tsx` renders the template preview (`Prev` exported from `src/pages/Templates.tsx`) | `docs/screenshots/fixed-saved.png` |
| Info cards without padding | `src/nine.css` `.rs-how, .gl-how, .en-stat` | Computed padding `14px 16px` on all three pages |
| Search count was the cap | `src/lib/search.ts` new `searchWithTotal`; `src/pages/SearchPage.tsx` | "a": Showing 122 of 1069; "design": 120 of 576; "poster": 120 of 125; nonsense word: 0 results |
| Resources distinct-address count | `src/pages/Resources.tsx` normalised count | Page shows 97 |
| Duplicate effect names | `src/pages/effectsExtra.tsx` | 165 demos, all names unique |
| Removed pages gave Not found | `src/lib/nav.ts` ALIASES | 37 aliases, 0 bad |
| Masthead overflow at 1009 px | `src/masthead.css` breakpoint 1000 to 1100 | 54 width checks, 0 px overflow |
| three.js in main bundle | new `src/lib/shapeOutline.ts` (pure outline code); `shape3d.ts` re-exports it; `shapeProjects.ts` imports the pure file | `vite build`: main chunk 798 KB (was 1,328 KB) |

### Previously unverified, now tested (headless Chrome, scripted)
- Effects: search "shimmer" narrows to 1 of 165; the Filters panel opens with facet counts; choosing "Mobile phone" shows 115 of 165. **Working and verified.** The detail drawer, compare and re-applying a saved preset: still **Not verified**.
- Resources: Details opens a dialog; typing a note and leaving the field saves it (`atlas.resnotes` = `{"gh-115":"report test note"}`) and it is restored after a reload. **Working and verified.** (The note saves on blur, not on each keystroke.)
- Glossary: selecting a term opens a panel with definition, Copy, Save, Book page and related terms. **Working and verified** (panel text only; copy and related links not clicked).
- Templates: the Preview opens a dialog with the template. **Working and verified** for one Poster template.
- Client Mode exports, with a private note `SECRETPRIVATE777` typed into the deck: HTML (1.2 MB) and Markdown do not contain it; JSON does (documented behaviour); PDF is a valid `%PDF-1.4` file (1.3 MB) and PNG is a ZIP (1.4 MB). The PDF and PNG are flattened images, so a text search of them proves little; the private text is not drawn on slides by design. **Working and verified** for file generation and for HTML/MD private-note exclusion. I did not open the PDF or the ZIP contents visually.

### Still not verified or not built
- Not built: the Effects reduced-motion filter; single-project import. These are feature gaps, not defects, and were left alone.
- Not verified: real touch, Safari, Firefox, screen reader, automated accessibility scan, a real browser restart, safety on the user's real stored data, Effects drawer/compare/preset re-apply, Client deck search results, collapsed-sidebar active highlight, 30-day Trash purge.
- The numbers in sections 8 and 10 (build output size, FCP) were measured before this fix round; the main chunk size is the only one re-measured.


## 14. Second round: the unverified items (2026-12-22)

Built with `vite build` and tested against the built site. All events are scripted; nothing below is a real phone, real Safari or a screen reader.

### Defects found by testing, now fixed
| Defect | Fix |
|---|---|
| A saved effect preset did not re-apply when opened | The page removed `?preset=` before reading it (`EffectsLab.tsx`) |
| Saved palette and font pairing "Open" loaded nothing | `savedLib.ts` links now carry the names; `Colour.tsx` and `Typography.tsx` read them |
| Current page scrolled out of view in the sidebar | `App.tsx` scrolls it into view |
| Full browser storage: change lost with no message | One notice in `main.tsx` |
| First-visit tour covered the theme buttons in the phone menu | Tour hidden while the menu is open |
| UI / UX Studio page overflowed 15 px on a phone | Decorative glow clipped |
| Boards page called a hook conditionally | Moved above the early return |
| Accessibility scan: contrast (including unreadable sample-poster text in dark theme), tab and list roles, unfocusable code box, names that did not match visible text | Colour, role and label fixes |

### Built
- **Reduced motion filter** (Effects, "Motion"): frame comparison found 17 of 165 previews move by themselves with the switch off, and none with it on (`tools/report/fxmotion.mjs`).
- **Import project** (My Projects): Poster, UI / UX, Shape, Whiteboard, Trace, Logo and Moodboard files. Image Studio has no project file. Moodboard exports do not contain uploaded files, and the import says so.

### Now verified (scripted)
Effects detail drawer, focus return, preset save and re-apply, compare; Client deck search, new/rename/duplicate/delete, Present arrows and Esc; all 11 slides of the PDF and PNG export looked at (private note absent, public note present); Saved re-import skips duplicates; Trash 30-day purge; Trace and Moodboard restore with uploaded files; data kept after closing and reopening the browser; theme buttons; page search boxes; reduced motion at system level (no running CSS or Web animations on 8 pages); Book links; Image Studio opens an upload.

### Test tooling added
`npm run check` (types, lint, 12 unit tests): 0 type errors, 0 lint errors, 79 lint warnings (mostly hook dependency notes, not reviewed one by one). `npm run a11y` (axe-core, 31 pages, both themes). `npm run browsers` (Firefox, WebKit, emulated iPhone 13 and Pixel 7). On this Windows machine the Firefox build only starts when installed with `PLAYWRIGHT_BROWSERS_PATH=0`.

Browser results (`docs/browser-checks.json`): 31 routes, no missing headings, no horizontal overflow, and every scripted flow passing in all four profiles. The phone profiles were re-run alone after timing out while other checks ran on the same machine.

### Still open
- Not verified: real touch devices, real Safari, screen reader, your own stored projects.
- Accessibility scan (`docs/a11y-scan.json`) still reports: the Colour Lab table's sample pairs (they show pass and fail on purpose) and buttons whose visible text is part of a picture preview. An automated scan finds only some problems.
- WebKit logs a blocked-script message on UI / UX Studio. The preview code has no scripts; I believe the test tool causes it but did not confirm that.
- Image Studio's top bar wraps to two rows at 1440 px with the sidebar open.
