# Decisions
1. **Framework unchanged.** Vite + React + TypeScript SPA kept; no rewrite. Every new feature is additive.
2. **Fonts.** Geist (UI), Instrument Serif (headings), Geist Mono (labels). All three are already bundled in `public/fonts`, so no network font loading. Bricolage Grotesque, Plus Jakarta Sans and JetBrains Mono remain bundled because the Typography page offers them as specimens. Geist is bundled in 400 and 700 only, so 500/600 map to those.
3. **Image sources without keys.** Openverse (anonymous, 20 results per page maximum), Wikimedia Commons and Iconify all allow browser requests without a key, so the Assets page needs no server. Unsplash and Pexels need keys and attribution flows and are listed as references only. Nothing is stored except link, credit and thumbnail address.
4. **No “millions of images”.** The Assets page is a live search over those sources, not a bundled library. Counts shown are the source’s own result counts.
5. **Effects count stays honest.** 114 working demos; tags are editorial rules in `src/lib/effectMeta.ts`, flagged as such in the UI. No placeholder effects were added to grow the number.
6. **Eraser design.** Strokes are vectors in frame-relative coordinates; the eraser cuts the photo through an alpha mask or removes paint from the painting layer. Trade-off: strokes do not follow later crop or rotation changes. This is stated in the UI.
7. **Reference sites.** The screenshot’s eight ambiguous tabs get no invented address; they link to a web search. The rest show “address listed” because I did not re-check them.
8. **Order of work.** Foundation, discovery and the most-asked editing gap (eraser) first; pen tool, booleans, 3D shape paths and the larger builder redesigns are next.

## Vector PDF text as outlines
Text is turned into outlines (fontkit) rather than embedding subset fonts: it renders identically everywhere and needs no font-subsetting code, at the cost of selectable text and slightly larger files. fontkit is loaded only when exporting.

## Master redesign (editorial shell, flat gallery canvas)
- **One shell, tokens in CSS.** Light and dark tokens from the brief live in `src/styles.css` (bg #F5F0E8 / #171614, accent #F05222). Orange fills are used for the active nav item and primary buttons; orange *text* uses a darker `--terra` so it keeps 4.5:1 contrast.
- **Three fonts only:** Instrument Serif (headings), Geist (UI), IBM Plex Mono (labels). The files existed but had no `@font-face`; they are now declared. Instrument Serif ships no italic file, so italic is browser-synthesised.
- **Gallery is a flat 2D canvas**, never 3D: one unrotated world div with `translate()+scale()`. Dragging empty space or a card pans; moving a card needs the explicit Arrange toggle. Wheel pans, Ctrl/Cmd+wheel and pinch zoom. Only cards inside the viewport are rendered.
- **Honest content.** Trends tag every field Observed / Interpretation / Prediction (always "None"); case studies tag fields Sourced / Analysis / Not documented. Counts on Home and Rules are computed from the data, not typed. There are 12 lessons, 5 case studies and 6 trends, and the pages say so.
- **Search covers what is indexed:** book pages, effects, fonts, tools, glossary, resources, reference sites, plus (new) every navigation page, lessons, case studies, trends, curated boards, your collections and your saved studio projects.
- **Notifications and profile were left out** because nothing in a local-only app would make them functional.
- **Theme requests are last-wins.** The view-transition callback now reads the newest requested mode, which fixed a race where rapid toggling could leave the page in the wrong theme.
- **Design Systems and Templates routes did not exist**, so nothing was "preserved"; they are not faked in the nav.

## Design Systems and Templates (2026-12-21)
- Templates is a catalogue of starters the studios already ship (poster, UI/UX, website, logo, whiteboard, shape). "Use" sets the start intent and opens the studio, the same path as its start screen. Counts are computed. Poster previews are simplified SVG drawings of the real layout; UI/website previews list sections; others have none.
- Design Systems has four tabs: what a system is, eight public systems as links only (not audited; two link to in-app case studies), a token builder (colour, type scale, space, radius; light and derived dark; WCAG contrast table; CSS and JSON export; saved in `atlas.dsystems`), and AMELIO's own tokens read live from the page.
- Not done: exporting a component library, importing tokens, pushing a system into the UI/UX studio theme.

## Editorial homepage (2026-12-21)
- `#/` renders without the sidebar or top bar (App.tsx early return); its own masthead has a Menu panel listing every route, a search button and the theme switch for the other pages. The homepage is always the paper look and ignores dark mode.
- Fonts: Archivo is only available here as Archivo Black (the 900 weight), so the hero uses that. Instrument Serif has no italic file (synthesised). DM Sans, IBM Plex Mono and Caveat are local files.
- No verified client projects exist in the repository, so "Selected / Recent" shows three encyclopedia pages labelled "From the encyclopedia". Add real work to `src/lib/work.ts` and it replaces them. The reference's Nila / Charminar / Blue Meter items were not used.
- "From the Atlas" uses the four real boards Brand identity, Poster and print, Grain paper and material, and Depth and 3D, with real page counts. Boards named "Cultural Design" and "Product & Industrial" do not exist, so they were not invented.
- Featured learning uses real lessons (Type scale, Colour proportions, Grids and margins, Button and touch target size) with their own titles, not the reference's example titles.
- Tote bag and moon-dunes pictures are original SVG illustrations, not photographs.

## Shared masthead and editorial Gallery (2026-12-21)
- One `Masthead` component (`src/components/Masthead.tsx`, `src/masthead.css`) serves every route. It has text links only (Explore, Learn, Create, Archive) with an orange underline on the active section, plus a quiet icon-only search button (Ctrl K still works). **There is no MENU pill anywhere.** The old `header.topbar`, Home's `.hp-menubtn` and its `Menu` dialog were deleted. On phones the four links drop to a second row. The only icon-style control is an unlabelled hamburger on rail pages below 1000 px; it opens the real rail drawer.
- Discoverability that the Home menu used to give moved to a footer sitemap on Home (all routes) plus the theme switch. On rail pages the theme switch moved to the bottom of the rail.
- Home and Gallery render without the global rail (paper look, they ignore dark mode); other routes keep the rail expanded by default and closeable (collapse-to-icons).
- Gallery (`Discover.tsx`, `gallery.css`): fixed, full-height layout under the masthead. The References sidebar is 280 px, expanded by default, with an arrow-tab to close and a left-edge arrow-tab to reopen (state in `atlas.gx.side`). Under 1000 px it is a slide-over (Filters button; Escape, close button or scrim tap closes).
- Filters: Topic and Medium both choose the category (one at a time, stated in the UI); Colour/Era/Style add words to the search because Openverse and Wikimedia do not tag those. Era is therefore approximate and labelled so. Source includes licence use. "Clear all" resets filters and search only; saved boards are untouched.
- Canvas keeps the flat world `translate(x,y) scale(k)`; zoom 15–400 %, cursor-anchored. Toolbar zoom, fit, reset, hand/arrange tools and the Canvas/Grid/Feed/List switch are all wired. The minimap collapses and resizes. Saved / Recently Added read the real `atlas.boards` (Recently Added sorts by a save timestamp; older saves without one sort by order).
- The page does not scroll behind the canvas: `body:has(.gx){overflow:hidden}` applies only on the Gallery.

## Editorial pages: Collections, Curated Boards, Trends & Insights, Design Rules, Case Studies (2026-12-21)
- Shared system in `src/editorial.css` (`.ed-*`): paper tokens, Archivo / Instrument Serif / DM Sans / IBM Plex Mono, orange full stop, no italic or script headings. `src/components/Art.tsx` generates original flat SVG cover art from a seed, so no card shows a borrowed or fake image.
- Collections: kept the `atlas.boards` / `atlas.colmeta` / `atlas.colorder` data. Cards use the user's real saved thumbnails (or generated art when empty), item counts and an "updated" date only when saved items carry a timestamp.
- Curated Boards: editorial layer in `lib/curated.ts` (`BMETA`): category, lead page, cover layout, intro, notice, connections. Boards are read-only; "Copy to my Collections" dedupes by id and never edits the board.
- Trends & Insights: 17 real entries (6 earlier + 11 new in `lib/trends2.ts`). The count shown is `TRENDS.length`. Entry status (Historical / Established / Contemporary observation) is in `TMETA`. Capacity for 1,000+ comes from paging, search and data-driven views, not placeholder entries. Examples and Mistakes sections appear only when a source supports them, so they are not shown yet.
- Design Rules: new native lesson engine (`RuleHub.tsx`, `rulesData.tsx`) at `/rules` and `/rules/:id`. Six native lessons (Visual Hierarchy, Contrast, Spacing & Proximity, Grids & Alignment, Balance & Composition, Repetition & Rhythm) with original HTML/CSS demos and live computed readouts. The other 8 older lessons stay at `/learn/:id` and are labelled "Classic". Progress: `atlas.rules.progress`; a step is recorded only after a real action.
- Case Studies: story layer in `lib/cases2.ts`; unknown fields are omitted instead of "Not documented" panels. Tube map has an original, labelled, fictional recreation (geographic vs schematic).
- Sidebar: brand "AMELIO® DESIGN ATLAS" and an X that collapses the rail on desktop (closes the drawer on mobile).

## Gallery canvas: unbounded world (2026-12-21)
No world rectangle or pan clamp. Layout is island-based; first camera is deliberate (65%); Fit and Reset are explicit; minimap is a camera-following local window without an outer world frame. Clusters for 138+ loaded items depend on category/title matching, so islands are uneven in size.

## Report run decisions (2026-12-22)
- The report was produced with a dependency-free DevTools Protocol harness (`tools/report/*.mjs`) instead of adding a test framework, so `package.json` is unchanged. A proper Playwright suite is the recommended next step.
- Defects found while reporting were recorded, not fixed, so the report describes the build as delivered.
- Global search reads Projects and Saved live from browser storage at query time so results are never stale.
