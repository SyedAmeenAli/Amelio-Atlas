# Test report — upgrade pass 1 (Chrome-based in-app browser, localhost preview)
| Area | Result |
|---|---|
| Type check and production build | Pass |
| All 23 routes render, no script errors | Pass |
| Nav groups and 23 links | Pass |
| Assets: Openverse photos, Commons, Iconify live search; save to board; board persisted | Pass (needs network). Found and fixed an Openverse 401 caused by asking for more than 20 per page |
| Assets: reference list (54), category and text filter | Pass (counts only) |
| Effects: filters change counts, quick filters, details drawer, save preset, compare two | Pass |
| Image studio: brush, undo, redo, eraser to alpha 0, restore, painting vs photo targets, cursor ring, PNG export alpha | Pass (synthetic pointer events; not tested with real mouse, touch or pen) |
Not tested: Safari, Firefox, touch devices, screen readers, narrow-screen drawer in the new pages beyond one screenshot, large images, the Anthropic path of the Assistant.

## Logo lab pen tool
Pen: corner and curve points, close by clicking first point, path appears as one layer; edit points: drag a point, make smooth, undo, add a point on a segment, delete a point; exported SVG contains the path. Simulated pointer events only.

## Logo lab boolean operations
Circle plus square, shift-selected from Layers: union gave 16 points, intersect 8 points, subtract and exclude gave compound paths; each undone back to the original three layers; compound path moved with the arrow keys and exported as a path with fill-rule evenodd; star converted to a 10-point editable path. Simulated events only.

## Usability pass
See docs/USABILITY_TEST_REPORT.md. Build and type check pass. Discover: 26→104 items by scrolling, unique ids, detail panel, save to board, layout persistence. Search: grouped results, filters, recents, no-result and effect deep link. Theme: Light, Dark, Auto, reload persistence. Align and group: align left across mixed sizes, group select, group drag, ungroup. Top bar at 375 px fixed after a failing screenshot.

Start screens: see docs/USABILITY_TEST_REPORT.md.

## Phase 12 QA pass (20 Dec 2026)
What was run, in one embedded Chromium-based browser with scripted events (no Safari, no Firefox, no touch hardware, no screen reader, no real users):
- **Route crawl, desktop:** all 27 routes plus an unknown route, with `window.onerror`, unhandled rejections and `console.error` captured. No errors except Three.js logging that WebGL is unavailable (Shape lab shows its fallback message). Audited per route: images without alt (0), buttons/links/inputs without an accessible name (0), duplicate ids (0), a main landmark on every route, skip link present.
- **Tool pages after the start screen:** Poster, Logo, Shape, UI builder, Whiteboard and Website builder re-audited with a blank project open: 0 unnamed controls, no unlabelled SVG or canvas.
- **Fixed:** /book had no h1 (visually hidden h1 added); /specs had two h1 (the sample preview heading is now h2); no-result search page showed only "0 results" (now explains and links to Task finder, Discover, Glossary, Explore); tag text contrast (white on coloured fill, 2.9:1 → darker fill); nav glyph contrast; small targets (selects 28 px minimum, ranges 24 px, checkboxes 18 px, 40 px on coarse pointers); sideways scroll at 375 px on /specs, /typography and /status.
- **Responsive:** 375 px and 768 px, all main routes and the tool pages with a blank project open: no horizontal overflow after the fixes. Mobile menu button present at 375 px.
- **Search:** exact (kerning, typography), typo (tyopgraphy, glasmorphism found Glassmorphism), multi-word (golden ratio, 117 hits for "bento grid"), no result (zzqqxx), and Ctrl+K palette: open, type, ArrowDown, Enter navigated to the page, Escape closed.
- **Performance:** a fresh load of Home transfers about 164 KB over 16 requests, 2 font files, no PDF request; the 3D, PDF.js and tool code load only on their routes. The Effects page renders 165 live demos; `content-visibility:auto` now lets the browser skip off-screen cards (page height 33,370 → 29,742 px estimated; scroll layout checked). Frame-rate and render-time numbers were not measured: the test pane stops animation frames when hidden.
- **Reduced motion and keyboard:** CSS reduced-motion rules and a visible 3 px focus ring are present; the Effects lab has its own reduced-motion preview switch. Not tested with an operating-system setting or a real keyboard-only run through every tool.

### Phase 12: keyboard alternatives for canvas tools (20 Dec 2026)
Audit found that canvas objects could not be selected without a pointer: Poster and Logo lab had a Layers list, but only in Advanced mode; the Whiteboard had none; the Shape lab grid cells were pointer-only.
- **Poster and Logo lab:** the Layers list now shows in Simple mode too, as a labelled group with a hint (arrow keys move, [ and ] reorder, Delete removes).
- **Whiteboard:** new Objects list (shapes and connectors, Ctrl/Shift for several) with a Delete selected button.
- **Shape lab:** the grid is keyboard operable: one tab stop, arrow keys move between cells, Space or Enter toggles the cell (symmetry applies), each cell announces row, column and filled/empty.
Tested with real key presses in the embedded browser: Shape grid Space/arrows toggled cells (0,0) and (2,1) and focus ended on (2,1); Whiteboard list selected a shape and ArrowRight/ArrowDown moved it by 2 and 1 units; Poster layer list selected the headline and three ArrowRight presses moved x from 108 to 111.
Not done: UI builder was only checked for an existing block list, not with a full keyboard-only build; Image studio layer list already existed; no screen reader was used; reading order and announcements are unverified.

## Vector PDF and eyedropper (20 Dec 2026)
**Vector PDF.** Poster & social and Logo lab can export PDF pages made of PDF drawing commands instead of a flattened JPEG (`src/lib/vectorPdf.ts`, loaded only on export). It converts the SVG those two tools produce: rectangles with rounded corners, ellipses, polygons, lines, paths (arcs and quadratics become Béziers), linear and radial gradients (PDF shading patterns), opacity, even-odd fills, strokes with caps, joins and dashes, clip paths, rotated groups, and images (JPEG pass-through, or Flate with a soft mask when the picture has transparency; the black-and-white slider is baked into the picture). Text is converted to outlines with fontkit (OFL fonts from the bundled woff2 files, variable weights, kerning and ligatures; ligatures off when letter-spacing is used), so fonts are not embedded and the text is not selectable. Bleed, crop marks and TrimBox/BleedBox carry over.
Tested by rendering each PDF with PDF.js and comparing it with the browser's own rendering of the SVG: Swiss modernist poster (mean difference 0.7 of 255; only text edges differ), the Logo lab emblem and gradient wordmark (visually identical; gradient text and underline match), and an A4 Music/event poster with 3 mm bleed, crop marks, a rotated rounded black-and-white photo (mean difference 1.5 of 255, TrimBox and BleedBox present, one image object). File sizes: 3 KB logo, 26 KB poster without photo.
Fixed on the way: the Poster "Sample photos" buttons added only the credit line, never the photo (two adds in one handler used the same stale state); they now add both in one step.
**Eyedropper.** A floating Eyedropper on Poster, Logo, Shape, Image, UI, Whiteboard, Website, Colour, Typography and Illusion pages. "From screen" uses the browser's native EyeDropper (Chrome/Edge only). "From the page" works everywhere: it reads canvas pixels (Image studio), renders the artwork SVG to a canvas and reads the pixel (Poster, Logo and other SVG), reads picture pixels, then falls back to CSS background colours. Type a hex to add one. Picked colours (last 16) persist in `atlas.picked`, show white/black contrast with an AA/AAA label, and can be copied or applied to the last colour box you clicked, in any tool.
Tested: Poster red bar read back as #D52B1E exactly; Image studio synthetic picture read back #DC1E1E (disc) and #2244CC (corner) exactly; a CSS swatch read as its computed colour; typed #abc normalised to #AABBCC; Apply changed a selected poster object's Fill from #111111 to #d52b1e; the list survived navigation between tools.
Not done: the native screen eyedropper could not be exercised in the test browser (it needs a person to click and is Chromium-only); picking from the page needs a pointer (the hex box, Apply and Copy are keyboard operable); fonts are outlines, not embedded; filters other than the black-and-white slider, masks, patterns and blend modes are skipped and reported; vector PDF is not wired into the Whiteboard, UI builder or Website builder; not opened in Acrobat, Preview or a print RIP; no PDF/X.

## Palette from an image (20 Dec 2026)
Colour lab has a new card, "Palette from an image" (`src/lib/extract.ts`, `src/components/ImagePalette.tsx`). Choose an image (read in the browser only, never uploaded) or a bundled sample. The picture is shrunk to 96 px, pixels are grouped into 5-bit colour bins, and a seeded weighted k-means runs in OKLab (k-means++ start, 14 passes), so the same image always gives the same result. Clusters closer than a small perceptual distance are merged, clusters under 1.5 % are dropped, and each swatch is the real pixel colour nearest its cluster centre. Options: 3 to 10 colours, ignore white, ignore black. Swatches are tagged Dominant, Vibrant, Muted, Light or Dark (each at most once, with lightness and chroma thresholds), with share of sampled pixels and contrast against white and black.
Actions: use a swatch as the base colour, send it to the Eyedropper list, copy hex, copy CSS variables, or fill all ten Colour lab roles from the image (background and text from the light and dark swatches, accent from the most vivid, then nudged to meet 7:1 text and 4.5:1 accent contrast; success, warning and danger stay standard). Undo restores the previous palette.
Print check: each swatch shows a naive CMYK figure and a rule-of-thumb flag. Colours whose OKLCH chroma exceeds a hue-dependent ceiling for coated CMYK are marked "likely to print duller" or "near the edge: proof it", with a print-safer hex (chroma pulled back, hue and lightness kept) you can copy.
Tested: a 200 x 200 synthetic image of 50 % #2244CC, 30 % #DC1E1E, 15 % #F0C814 and 5 % white returned exactly #2244CC, #DC1E1E and #F0C814 with shares 52 / 32 / 15 % (white ignored, so shares are of the remaining pixels); a first run showed a 1 % blended-edge ghost swatch and wrong Dark/Light tags, both fixed; the bundled photo gave six greys and warm greys, and the slider reduced it to 3 swatches; "Fill the ten roles" changed the roles and the contrast panel reported all targets met; print check flagged the vivid blue and red and left the pale cream as fine.
Not done: the print check is not an ICC conversion and does not know your paper or press (the ceilings are rules of thumb, the CMYK numbers a naive conversion); no Pantone or spot-colour matching; no soft-proof preview; extraction works on a 96 px copy so tiny details and thin lines can be missed; images with transparency ignore transparent pixels; not tested on very large (50 MP+) files, CMYK JPEGs or HEIC; roles from nearly grey images give a grey accent by design; no mesh gradients.

## Site wizard per-category copy (20 Dec 2026)
`src/lib/siteCopy.ts` holds sample copy for each of the 16 wizard categories (portfolio, studio, agency, SaaS, startup, e-commerce, fashion, restaurant, real estate, fintech, architecture, event, product launch, editorial, documentation, personal brand). Each has its own About text and points, statistics, process steps, FAQ, testimonials (headed "Sample quotes (replace with real ones)"), call-to-action title and text, work or menu or programme items, contact details and form fields, journal posts, a case study, and where they apply logos, team, pricing plans, a product grid with prices, and a product showcase. `buildSite` now uses these instead of the generic studio copy on every page it creates; the comparison table columns follow the pricing plan names. The Review step lists what must be replaced before publishing (brand and people names, statistics, testimonials, prices and claims, contact details, legal text).
Tested: all 16 categories created through the wizard UI with their default pages (no errors, no "undefined" or "NaN" in the preview; page text lengths 577 to 1,190 characters on Home). SaaS read through page by page (Product, Pricing with three plans and a matching comparison table, FAQ, Contact): copy was specific to the category throughout.
Not done: only Home was read for 15 of the 16 categories, and the other pages for SaaS; the copy is English only and written in a neutral, India-friendly style (rupee prices on shop categories); the stats, quotes, prices and results are invented and are flagged but not watermarked in the exported site; the "What you get" heading on Home is still generic; no tone variants (formal, playful) yet; the legal page stays a placeholder.

## Phase 8 leftovers (20 Dec 2026)
**Vector paths in the Shape lab.** A new "Vector path (SVG)" source next to "Grid drawing". Bring in an SVG file (3 MB limit), paste SVG or bare path data, pick one of seven built-in original shapes (heart, star, arrow, leaf, drop, bolt, ring), or press the new "Extrude in 3D" button in the Logo lab. The SVG is walked by the same code as the vector PDF export (`svgToShapes` in `src/lib/vectorPdf.ts`): transforms, arcs and curves are flattened with a length-based step, text becomes outlines with the bundled fonts, filled areas are kept, strokes and lines are skipped with a warning. Each shape's loops are grouped into outlines and holes by nesting (`src/lib/vector3d.ts`), fitted to a 16-unit box, and extruded with the existing pipeline (`extrudeLoops`, shared with the grid): height, bevel, soft corners, taper and twist, materials, lighting, STL and GLB export all work unchanged. New for vector art: "Layer relief" (each shape stands higher than the one below, so a mark on a disc shows as relief) and "Keep the artwork's colours" (vertex colours, exported to GLB as COLOR_0). The SVG button exports the source SVG when in vector mode. The grid tool, presets, text-to-grid, brush and symmetry are untouched.
**Illustration starters.** The Logo lab start screen has four more examples tagged "illustration", all built from editable shapes and Bézier paths in the active palette: Mountains at dusk, Hills and sun (curved paths), Botanical stem, Night skyline. Opening one explains how to recolour and reshape it.
Tested: all four illustrations opened with the expected shape counts (5, 6, 9, 16) and were checked by eye; Heart, Star, Ring and Arrow extruded (ring and a pasted square with a square hole keep their holes: 114 and 384 vertices respectively); twist changes the mesh; invalid text gives a clear message; text-only SVG gives outlines (4,350 triangles for "Ab" after the adaptive flattening fix, from 70,980 before); Logo lab Emblem sent to the Shape lab (9 outlines in 3 shapes), layer relief changed the height 3.0 to 4.2 to 6.0 as set; GLB exported with COLOR_0 vertex colours and reloaded; switching back to the grid tool left it unchanged.
Not done: the 3D view itself could not be looked at (the test browser has no WebGL), so the shapes were verified through mesh statistics, bounding boxes and the exported GLB, not by eye; overlapping shapes are extruded separately and not merged (STL of an overlapping logo has internal faces); gradients take no colour (shapes with gradient fill are extruded in the fallback grey); no node editing inside the Shape lab itself (edit in the Logo lab and send again); no real pencil or illustration drawing tool beyond the pen and pencil already in the Logo lab; illustrations are four fixed starters, not a library; no Phase 8 animation or turntable export.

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

## Design Systems and Templates (scripted events, one embedded browser)
- Templates: 50 cards (computed), studio chips with counts, search (empty state works), "Use" opened Poster, UI/UX, Website, Shape, Whiteboard and Logo with no start screen and a working "Back to Templates"; Quote card loaded its real text.
- Design Systems: 5 anatomy parts, 8 systems with noopener links, 2 case-study links; builder edits changed the exported CSS and saved to storage; invalid hex flagged and not saved; text=background showed FAIL rows; dark preview; JSON export parsed; new, duplicate and delete worked.
- Not tested: clipboard copy and file download in a real desktop browser, real touch, screen readers.

## Editorial homepage (scripted events, one embedded browser)
- Rendered at 1440, 1024, 768 and 375 wide; full-page screenshots compared with the reference. No horizontal overflow at 375 or 1440. No sidebar. All 5 font families load. 6 images load.
- All 26 distinct links on the page open a real page (none "Not found"). Menu opens (32 links) and closes with Escape. Footer counts: 12 lessons, 5 case studies, 124 open fonts, 405 book pages, all computed.
- Console: no errors from the homepage (WebGL errors come from the 3D lab in this browser, which has no WebGL).
- Not done: pixel-level overlay against the reference, real touch, other browsers, screen reader pass, Lighthouse.

## Shared masthead + Gallery sidebar (2026-12-21). Scripted events in one embedded browser (no real touch, WebGL, other browsers or screen reader)
- Sidebar: opens expanded at 1440 (280 px). Close → grid columns 0/1440, canvas widens 1160→1440, side panel inert, reopen tab present; reopen → 280/1160. The Colour=Blue filter chip and world position were preserved across close/reopen. Persisted in `atlas.gx.side`.
- Pan (synthetic pointer events): left −120, right +120, up −90, down +90, diagonal (+70,+60) each moved the world by the drag amount; document scrollY stayed 0. A real mouse drag (900,650)→(600,450) moved the world to (−318,−201) with no card opened and no page scroll.
- Zoom: buttons 80→100→80; Ctrl+wheel at a cursor changed the scale 0.8→1.32 with the anchored world point drifting by <0.1 px; plain wheel pans; Fit 24 %; Reset 100 % at (40,24); minimap click jumped the view; minimap hide/show and enlarge work. (Rapid synchronous button spam is not a valid clamp test; the clamp is now 15–400 %.)
- Open/save: Save on a card added to the Moodboard (12→13) without opening the drawer; open showed title, counter 1/46, Prev/Next, attribution, Copy link, related; Escape closed. Saved view and Recently Added list real saved items. The test save was removed again (12 kept). Search "grid" returned 14+ real results and opening still worked after it; Clear all removed the filters and kept all 12 saved.
- Header: 11 routes checked (/, discover, rules, create, resources, typography, book/3, collections, systems, templates, trends): one masthead each, no MENU pill/button, no old topbar; active link correct (Archive now owns /resources and /book). Rail only on non-Home/Gallery routes. Mobile 375: Home and Gallery show the four links on a second row and no pill; rail pages show an unlabelled hamburger that opens the real rail drawer (29 links) and closes.
- Tablet 768: Filters button; drawer opens at left 0 (320 px) with scrim; Escape, scrim tap and close button each close it; no horizontal overflow or page scroll.
- Regression: Dark theme works on rail pages (masthead and page turn dark), Gallery/Home stay paper; the rail collapses to icons; document scroll works on rail pages with a sticky masthead and rail; console shows only the environmental WebGL errors.
- Not covered: real touch/pinch, Safari/Firefox, screen reader, a live sweep of Pexels/Unsplash (need keys).

## Editorial pages (2026-12-21) — tests actually run
Environment: one embedded browser, scripted events. No real touch, no screen reader, no other browsers, no printer, no WebGL.
- Build: `tsc --noEmit` and `vite build` pass.
- Collections (1440): created a test collection, deleted it through the overflow menu confirm; saved data identical before and after (Brand identity 12, Poster ideas 0, Moodboard 0); no horizontal overflow.
- Boards: 6 boards at first, 9 after Load more; category Web & UI → 2; search "grain" → 1; "zzzz" → empty state; favourite toggled and restored; detail page: 8 references, connections list real lessons/trends/cases; Copy to my Collections copied 8, second copy reported 8 skipped; the test collection was then removed.
- Trends: 17 entries; Typography tab → 2; List 8 rows; Timeline ordered by start year; page 2 shows 9–16 of 17; search "bauhaus" → 1; newest-first puts Glassmorphism first; status filter Historical → 7; detail has Observed / Interpretation / Prediction / Apply / Related / Sources.
- Design Rules: hub shows 6 native + 8 classic lessons; search "contrast" and "line length" return the right lessons; on Visual Hierarchy opening all five factors marks Understand, "Focus: with" marks Observe, a slider marks Experiment (readout "Title is 2.6× the body size", contrast ratio computed), a wrong answer does not mark Practise, three correct answers do, an Apply link marks Apply. All six lessons render and their sliders change the preview. Test progress was cleared afterwards.
- Case Studies: 5 studies; Tube map has all sections, a 99-word summary, 4 story steps, the comparison toggles (side by side / geographic / schematic / callouts) work; no "Not documented" text anywhere; other studies 82–95 words and 4 steps.
- Responsive: 375, 768 and 1440 widths have no horizontal overflow on any of the new pages; dark theme applies to rule lessons.
- Console: only the environmental WebGL errors.
### Content inventory and source manifest
- Trends: 17 entries, each with 1+ source URLs (mostly Wikipedia article pages; see `lib/trends.ts`, `lib/trends2.ts`), reviewed 2026-12-21. Observed lines paraphrase the listed article; Interpretation is AMELIO's own; no statistics.
- Case studies: 5, sources listed per study in `lib/cases.ts`.
- Rules: 6 native lessons (+ W3C WCAG and Wikipedia pages cited in `rulesData.tsx`), 8 classic lessons.
- Images: no new third-party images. Cover art is generated original SVG. Header photo is the existing licensed `public/img/arch-intro.webp` (see ASSET_SOURCES.md).
### Known limitations
- Trends has 17 real entries, not 1,000; the schema, paging and views are ready for more. Entry detail has no Examples or Mistakes sections yet (no sourced data).
- Only 6 of the 15 topic groups in the Design Rules brief have a native lesson; the rest link to classic lessons or encyclopedia pages (by title match).
- Case studies use original illustrations, not photographs; only Tube map has a visual comparison.
- Collections "updated" dates appear only for items saved after timestamps were added (older saves show no date).
- The Light/Dark/Auto pill is still at the bottom of the sidebar and in the Home footer, not inside the masthead.
- Verified in one embedded browser only; keyboard activation relies on native buttons/links and was not separately tested key by key.

## Unbounded gallery canvas corrective patch (2026-12-21)
Cause: pan was never clamped, but the layout was two fixed 4-column contact sheets, the minimap framed only that finite block, and Fit produced ~29%. Changes: clusters ("islands") placed in 2D by masonry of islands (book pages grouped by topic in the title, other sources by gallery category), each with a lead image spanning two columns; deliberate first camera at 65% (50% on narrow screens) starting inside the first island; Fit only on request; Reset returns to the first camera; camera saved in `atlas.canvas.cam` and restored only if it still overlaps loaded content; minimap is a local window over loaded references ∪ viewport (re-centres, no world-edge frame, click and drag to move); prefetch only while the view is within 800 px of loaded content. No world width/height and no pan clamp exist.
Tests (1440×900, scripted pointer events in one embedded browser): initial camera 60,40 at 65%. Drags of 2,000 px: left ×3 (60→−5940), right ×2, up ×3 (40→−5960), down ×2, diagonal both ways: every drag moved the world exactly 2,000 px; document scrollY stayed 0. Panning ~10,000 px beyond content showed an empty plane, the viewport rectangle moved in the minimap, and the reference count stayed 46+ (no loading in empty space). Reset → 60,40 at 65%; Fit → 17.5% (only when pressed); Ctrl+wheel zoomed 65%→107% around the cursor; clicking a card opened details, closing kept the camera; Save added one item without opening details (test save removed; saved count back to 12); minimap click moved the camera; no horizontal overflow.
Not tested: real touch/pinch, trackpad, Arrange mode after this patch (code unchanged), Centre on selected (not implemented), other browsers.
Data: unchanged; counts come from loaded records; further records load only from the existing Openverse/Wikimedia/Pexels/Unsplash search pagination and stop when exhausted.


## Unification pass: browser tests
Environment: embedded browser pane, scripted events. Build: `tsc --noEmit` clean, `vite build` OK.

| Test | Result |
|---|---|
| Rail + masthead on 16 routes, light and dark | Pass |
| Horizontal overflow on those routes | None at 1440; none at 768 or 390 |
| Low-contrast text (ratio < 3) | Home panels in dark failed, fixed; re-check after fix not re-run on all routes |
| Fonts in use | Archivo, DM Sans, IBM Plex Mono, Instrument Serif only |
| Theme persists across route change and reload | Pass |
| Alias redirects (11) | Pass |
| `/` focuses Gallery search; `Ctrl K` opens global search | Pass |
| Gallery first view | 18–20 refs at 1440 and 1920, nothing under the toolbar |
| Viewer: wide image keeps aspect ratio, Esc closes, focus returns to card, canvas width and camera unchanged | Pass |
| Viewer on 768 wide: portrait book page inside its frame | Fixed after first test showed it overflowing; re-checked |
| Mobile 390: rail becomes a drawer via the masthead button | Pass |
| Not covered | 1024 width, keyboard-only walkthrough of every studio, real touch, screen reader |

## Moodboard Studio (scripted browser test, one embedded browser)
Passed: nav placement under Create; dashboard empty state; create Website board (14 empty sections); add colour (RGB input converts to #F04E18, rgb(240, 78, 24), hsl(15, 88%, 52%)), palette, note, link (invalid URL rejected), font (Archivo, live specimen), Gallery/Collections picker (2 test items, creator/licence kept, duplicates refused, originals unchanged), image upload (kept in IndexedDB, not in JSON), file upload, label, section; drag, resize, undo, zoom, fit; search by HEX and type filter; brief, decision and checklist persist; reload keeps everything including the uploaded image; PNG (4880x5144, board only), JSON and print-sheet exports; duplicate, archive, rename, delete with confirm; dark theme; 390 px width with no horizontal overflow.
Not tested: real touch, other browsers, screen readers, an actual printer or PDF save, Safari/Firefox font loading, boards with hundreds of items.

## Trace & Vector (scripted browser test, one embedded browser)
Passed: nav placement under Create; start screen with three choices; image import from the start screen (PNG, JPEG, WebP) with the reference created as "Reference Image 01", fitted and faded to 35%; text file refused with a clear message; hostile SVG sanitised (script, onload/onclick, foreignObject and the external image link all removed from the stored file); lock persisted across reload; hide persisted; real-mouse Pen path closed on the first point; Points tool entered by double-click, node drag, Smooth, undo and redo checked against stored node data; rectangle and ellipse tools; Union of three shapes into one compound path; Pencil (41 samples became 9 editable points) with vertical symmetry adding a mirrored copy; Layers and History tabs; SVG export with the reference hidden contained one `<g>` and one `<path>`, no `<image>`; 2x PNG export was 2000 x 1500 with alpha 0 at the corner and centre and only stroke pixels opaque; project file export and re-open (layers, paths and the reference image restored); Add SVG to a Moodboard created a new item and left the other 26 untouched; Moodboard image to Trace & Vector (JPEG kept at 640 px, board unchanged); Logo Studio to Trace & Vector (SVG reference at 35%); Dark and Light; 375 px (bottom tool bar, bottom-sheet panel with Close button, no horizontal overflow); 768 px slide-over panel. `tsc` and `vite build` clean.
Fixed during testing: class names collided with `styles.css` (`tr-*` renamed `tv-*`); first fit ran before the canvas had a size; walkthrough card covered the canvas and swallowed a click; double-click on a path was retargeted by pointer capture; Layers tab overflowed horizontally; panel could not be closed on phones.
Not tested: Auto Trace (not built), real touch and pinch, other browsers, screen readers, large (20 MB+) images, printing a PDF, Safari/Firefox font embedding.
Test data left in the preview browser only (not in the zips): several "trace" projects and a "cafe-sketch trace" SVG item on the "Café Niloufer — Website copy" moodboard. They can be deleted from the Trace & Vector start screen and the Moodboard.

## Logo Studio (embedded browser, scripted events plus real mouse for drawing)
Passed:
- `/logo` Home renders: eyebrow, title, description, New Logo, Import & Trace, 18 template previews built from live vectors and fonts, lesson links. No console errors.
- New Logo dialog: empty name refused with a message; "Stacked lockup" with name and brand created a project with Symbol, Wordmark and Tagline layers and 5 editable objects (3 ellipses, 2 live text).
- Reload: project persisted, Home shows a recent card with a real vector thumbnail, date, Open / Rename / Duplicate / Delete; reopening restored all 5 objects.
- Preview tab: variants (As drawn, Symbol only, Wordmark only, Black, White), 5 backgrounds, sizes down to 16 px, clear-space overlay, quality checks, four context surfaces.
- Export all variants (SVG): five files; symbol-only has no text; black is only #000000, white only #ffffff; none contain `<image>`.
- White-variant PNG: corner alpha 0, 58,183 opaque pixels, every one white.
- Import & Trace from Home with a PNG: project with a faded (35%) locked reference layer; hand-drawn ellipse landed on Symbol; deleting the reference layer then exporting SVG gave a 458-byte file with an ellipse and no `<image>`.
- Moodboard hand-off path: an image record with `to:'logo'` created a logo project with a reference layer and opened `/logo/<id>`.
- `/logo/classic` opens the earlier Logo Lab.
- Responsive: 375 px (dialog 347 px wide, bottom-sheet inspector, Preview tab) and 768 px had no horizontal overflow on Home or editor. Dark theme renders; theme restored to Light.
Not tested: real touch, other browsers, screen readers, printing, very large reference images.

## Logo editor corrective pass (embedded browser, real mouse for drawing where noted)
- Blank logo (1200 x 1200): artboard 74% of canvas shorter side, centre offset 0 px / 0 px, zoom chosen by fit (37% at this window), checkerboard only inside the artboard with a soft shadow.
- Title is the entered name; empty falls back to Untitled Logo. No "Logo Studio" prefix beside it.
- Empty state: Start building your mark with Draw with Pen, Add text, Import image to trace, Start with a shape and the 35% trace tip. Draw with Pen activated Pen; overlay disappeared on first object.
- Real mouse: Pen straight segment, Pen drag Bézier, close on first point (3 nodes, curved, closed); Shapes flyout with rounded rectangle, ellipse, polygon, star; Text placement; Ctrl+G, click-selects-whole-group, Ctrl+Shift+G (no grp left); Eyedropper sampled #171513 from text.
- Scripted: Pencil 41 samples gave 12 nodes; layer drag reorder; Shift multiselect via PointerEvent; reference import (35% default), lock, hide, remove with all 7 vectors unchanged; SVG export with hidden reference has no image element.
- Inspector: shape selected shows only shape fields; nothing selected shows Nothing selected plus layers; no reference box without a reference.
- Simple tools: Select, Hand, Pen, Pencil, Shapes, Text, Eyedropper; Advanced adds Points and shows a confirmation that artwork is unchanged.
- Responsive: 375 px (bottom tool strip, no overflow), 768 px (slide-over inspector, artboard 74%, no overflow). No console errors.
- Not tested: real touch and pinch, other browsers, screen readers, printing.

## Image Studio rework (browser tests)
Real-mouse or key input unless marked scripted. Embedded Chromium at 1024x768, plus 375 px emulation.
- Landing: three start paths, six task cards, Recent projects with real thumbnails and dates, New canvas dialog (preset 1080x1350, Paper background created an exact 1080x1350 project with colour 248,240,231). Rename, Duplicate and Delete use in-app dialogs (scripted clicks). No floating Eyedropper badge on any image route.
- Upload (file input): a 933x1400 JPEG opened at its real size. A race that showed the default sample instead was found and fixed (stale image load).
- Remove-background workflow: Colour range click on the wall, Cut out; wall alpha 0, door and handle alpha 255. Reload restored the cut-out. PNG export at full size had 13.5% fully transparent pixels. Export on a project with an erased region: PNG and WebP keep alpha (alpha 0 at the erased pixel); JPEG fills white and says so.
- Brush, Eraser (real alpha), Restore, Undo (Ctrl+Z), eyedropper (read #556771 / rgb(85,103,113) and Copy), Text tool, Simple/Advanced toast ("Your image has not changed"), Before/After menu.
- Fit: artboard centred in the scroll area (within 7 px) and about 74% to 90% of it; zoom is relative to fit.
- Responsive: 375 px has no page-level horizontal overflow; the tool strip scrolls inside itself; inspector opens as a bottom sheet. Dark theme checked after the ink-wipe.
- Not tested: tablet 768 px slide-over in detail, real touch, Safari/Firefox.

## Image Studio: Crop handles, Shapes, Retouch (browser tests)
Real-mouse drags and keys unless marked scripted. 1024x768 Chromium; 375 px emulation for the layout check.
- Crop: with the Free ratio, dragging the south-east handle changed the output (571 x 916 from 933 x 1400). With the 1:1 ratio the corner handle stayed square (764 x 764 after Enter). Enter returned to Move. PNG export was 764 x 764, matching the on-screen result. Reload kept the crop.
- Shapes: drew a rectangle by drag, resized it from a corner handle, moved it by dragging its body, drew an arrow, Ctrl+Z removed only the arrow. After reload the rectangle was still there and the PNG export contained the same colour at the same pixel.
- Retouch: Heal on a bright speck in the photo (max red near it 151 to 81, the surrounding value). Clone from a set source point (target pixel 90,108,118 became 158,177,184, the source colour). Soften stroke recorded. History lists Heal, Clone and Soften strokes; reload and export kept them. No console errors. A first heal test failed because it was run on brush paint; heal and clone only repair photo pixels, by design.
- Layout: the 11-tool rail first pushed the stage taller than the window; fixed by compacting it. 375 px: no page-level overflow and all eleven tools reachable in the scrolling strip.
- Not tested: touch input for handles, ratio-lock edge handles beyond the corner case, long soften/heal strokes for speed on very large images.

## UI / UX Studio (landing + editor)
Run in the real app (localhost build), one embedded browser, scripted events plus some real clicks.
- Home: hero with live device previews, four workflow cards, tabs (Recent, Templates, UI Kits, Components, Flows) with real data. New project dialog created a project from the Travel template and opened `/uibuilder/<id>`.
- Blank-screen fix: opened a three-screen project, added a Checkout template screen (rendered 188 characters of content), then a blank screen (showed "This screen is empty" and the Add a component button; Layers said "No layers yet"). Clicking Add then a tile put blocks on it and the prompt disappeared. Switching back to screen 1 rendered its own blocks.
- Layers: selected a layer, edited its text in the inspector (canvas updated), hid a layer (gone from canvas), moved a layer down, renamed by double-click. Autosave went Unsaved changes then Saved.
- Prototype: linked a block to the Checkout screen with a slide transition; the interactions list showed it. Preview followed the link on click and played the slide class; header showed the new screen name. Flow map drew 3 screens, a labelled arrow, Start badge, dead-end note.
- Persistence: reloaded; title, all 3 screens, their block counts and the link were intact.
- Inspect: Checks listed "cannot be reached from the start screen" and "no empty/loading/error state"; Contrast checked 19 text items, none failing; Responsive rendered phone, tablet and desktop with a fits/overflows label; Measure and Annotated opened.
- Exports: proto (3 screens, transitions, script), project JSON (v2, 3 frames, 1 link, start 1), HTML, PNG, PDF, tokens, CSS all produced files with sensible sizes.
- Import: the exported JSON, fed to Import Design, opened as a new project with the same 3 screens. A broken file was rejected with the honest "supported / not supported" text.
- Home actions: Duplicate, Rename and Delete (with confirmation) worked. The Flows tab created an Onboarding flow (3 linked screens) and opened it in the flow map.
- 375 px: no page-level overflow. Bug found and fixed: the top-bar select class collided with the Preview device frame and clipped it.
- Not tested: touch, other browsers, screen reader, very large projects, light theme sweep, drag-and-drop from Add by real mouse (click-to-add was tested), the quick-start list click targets.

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
