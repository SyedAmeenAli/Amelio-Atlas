# Known limitations
- No WebGL in the browser used for testing: the 3D preview was never seen rendering; 2D grid, SVG/PNG and GLB export were tested.
- Not tested: mobile layout, screen readers, Safari/Firefox, reduced-motion in a real OS setting, keyboard-only pass on every page.
- Book pages are 120 dpi WebP; small print may need the original PDF (linked per page).
- Search covers the first 5,000 characters per page.
- Font weights: variable axis exposed for weight only. No glyph/script coverage claims.
- Logo concepts are procedural, not AI; there is no trademark check.
- Image studio exports at the chosen longest side only; no colour-profile handling.
- Resource statuses reflect one scripted check on 2026-12-17.
- Effects lab: hover/animation states of the 47 newer buttons were hand-checked on about six of them; the rest are untested visually. The rotating gradient border relies on CSS @property (Chromium, Safari 16.4+, Firefox 128+). The blinds and clock-wipe transitions use animated registered custom properties inside masks and were checked only in Chromium.

## Poster & social studio
- Exports are RGB. No CMYK, bleed, crop marks or colour profiles, so it is not print-ready for a press.
- PDF pages are flattened JPEG images: text is not selectable and files can be large at 300 dpi.
- Browser canvas limits cap raster exports (about 16,000 px a side or 60 megapixels); the app reduces the size and says so. A1 at 300 dpi is reduced. SVG is not limited.
- Social specs change. They were read from official pages through search results on 2026-12-19; the pages were not opened. Check docs/SOCIAL_SIZES.md and the live page before production.
- The Story safe zone is Meta's carousel-ad guidance, not a rule for organic Stories. TikTok has no drawn safe zone and no verified static-image spec.
- Text is wrapped by canvas measurement; rotated text resizing is approximate. No multi-select, grouping, snapping between objects, or inline text editing (edit in the inspector).
- Not tested on touch devices, Safari, Firefox or with a screen reader.

## UI / UX builder
- Layout is a vertical stack of blocks, not a free canvas. There is no drag-to-move, resize handles, align or distribute; reorder with Move up/down. Responsive behaviour comes from CSS media queries, not per-breakpoint editing.
- Not built: date picker, drawer, popover, tooltip, mega menu, dropdown menu. Modal is a static visual, with no focus trap.
- Component states can be forced per block (hover, focus, error and so on); where a state does not apply it is not offered.
- Contrast view is approximate: text over images or gradients, SVG text and disabled controls are skipped; backgrounds above 50% opacity count as opaque.
- Safe-area values and device sizes are common starting points, not official specifications. Touch-target thresholds (44 px, 24 px) are recommendations and the WCAG 2.2 AA minimum respectively.
- PNG and PDF are made by drawing the HTML in an SVG foreignObject: very large pages are scaled down to canvas limits, and the PDF is a flattened image. The HTML export is the real deliverable. Its only script switches tabs and segmented controls.
- Sample copy, products and figures are placeholders. Image areas are labelled placeholders; no photos are included.
- Not tested on touch devices, Safari, Firefox or with a screen reader.

## Website builder
- Structure and design playground, not a CMS. Copy, prices, names and figures are placeholders; images are labelled placeholders. Forms do not send anything.
- Hero compositions built: split, full-bleed, minimal, typographic, wordmark, editorial, circular, orbit, gallery, collage. Not built: video, 3D, image-sequence, cursor-reactive. No focal-point or crop control (there are no real images).
- Sections stack vertically on each page (drag or button reorder). No free canvas, no multi-column layout editing.
- “Blank” sections keep their structure with bracketed placeholder labels; the Wireframe view is a greyscale, monospace restyle, not a separate set of drawings.
- Static export is plain HTML and CSS plus one small script that switches tabs and segmented controls. No sitemap.xml (needs a real domain), no meta images, no analytics, no build step.
- Checks cover slugs, one h1 per page, call-to-action targets, orphan pages and navigation size. They do not check text contrast or images; run the UI builder’s Contrast view on single screens.
- Not tested on touch devices, Safari, Firefox or with a screen reader.

## Optical-illusion lab
- 14 studies. Not built from the spec: forced-perspective scene, Escher-like spaces, lenticular, shadow and scale illusions, negative-space illusions beyond the illusory triangle and Rubin vase.
- Effects are perceptual and vary between people, screens, brightness and viewing distance. Strengths were not tested with viewers; the principle notes describe accepted explanations and say where explanations are debated.
- Anamorphic type is a scale-transform simulation of the geometry, not a perspective render of a real floor or mirror.
- Motion aftereffect is the only study that shows continuous motion for long (8 to 30 s). It starts only on a click and has a caution. Kinetic squares and moiré motion start paused. Under reduced-motion settings the animated studies stay still; the aftereffect test remains available because the user starts it explicitly.
- Nothing flashes or strobes. Not tested with a screen reader beyond text labels on each figure.

## Client mode
- Works from the 11 UI-builder screens and the pages of the 4 starter websites. Individual components and your own edited builder projects cannot yet be sent to it.
- Explanations are assembled from one written note per section type. They are sensible defaults, not analysis of the client’s business, and must be edited before sending. The jargon avoided is limited to what the notes cover; edited text is not checked.
- Alternatives are the same: one alternative per section type, not tailored.
- PDF pages are flattened pictures (text cannot be selected or searched). The HTML presentation has selectable text; printing it from a browser gives a text PDF.
- Technical appendix numbers come from measuring the design in a hidden browser frame at its device width: sizes, touch targets, text contrast (WCAG AA). They are not a full accessibility audit.
- No comments, approvals or version history from the client; no password-protected sharing; the exported file is simply a file.
- Not tested on touch or in Safari or Firefox.

## PDF.js book viewer
- The 114 MB PDF is opened with range requests, but PDF.js begins with an ordinary request and cancels it once it learns the server supports ranges. On a local server the whole file may arrive before the cancel; on a real host this should be far smaller, but I did not measure it. Hosting must send `Accept-Ranges` and `Content-Range` (the Vite preview does). Without range support the browser downloads the whole PDF before the first page appears.
- The first page of a session takes noticeably longer than later pages while the document opens. Rendering was tested in the in-app browser, which does not deliver animation frames, so I used a timer shim to run it; timing in a normal browser was not measured.
- The PDF has no outline and its 154 links are all external, so the Contents list comes from the atlas page manifest, not from the PDF.
- In-page find highlights whole text fragments, not exact words. Whole-book find searches the extracted text, not the PDF itself, so counts can differ slightly.
- Copying text works from the transparent text layer; text order follows the PDF’s reading order, which for poster-style pages can be odd.
- Not tested in Safari or Firefox, on touch devices or with a screen reader. The text layer is exposed to assistive technology but its reading order was not reviewed.

## Assistant and AI
- Only text tasks exist. No image generation, image understanding, segmentation or glyph assistance.
- The model path was tested against a local stand-in that returns canned text, not a real Anthropic or OpenAI-compatible service. Prompt quality, answer accuracy, page-citation accuracy and cost were not evaluated.
- With a model on, the user's input and up to six page excerpts (1,500 characters each) go to the provider. Nothing is sent when no provider is configured or when “Use the AI model” is off.
- “Ask the book” without a model is ranked text search, not an answer. “Explain a page” without a model shows the page’s own text and glossary matches. The brief and concept tools without a model are templates and keyword rules, not creative output.
- Pages that are mostly picture have little text, so answers about them are thin.
- Rate limiting is in memory per server process and per address; it is a courtesy limit, not abuse protection. Do not expose the proxy publicly without authentication.
- Static hosting has no proxy, so the page shows “No AI model connected”.

## Upgrade pass 1
- Assets search needs internet. Openverse limits anonymous use (100 requests a minute, 1,000 a day when I checked); the page shows its message when limited. Thumbnails are hotlinked from providers.
- Licence filters narrow results but each file’s licence must still be read; the credit text is a helper, not legal advice.
- Reference sites marked “address listed” were not re-checked in this build; some may have moved.
- Effect tags (device, trigger, look, difficulty, cost) are editorial rules applied to the 114 demos. They are not measured on devices.
- The Effects lab still has 114 demos, not thousands. Growing it needs new, original, tested demos or properly licensed ones; no placeholders were added.
- Image studio paint and cut-outs are tied to the current framing. JPEG export turns transparency black. Large strokes lists redraw the whole stack, so very long sessions may slow down.
- Items in docs/UPGRADE_GAP_MATRIX.md marked TODO (logo pen and booleans, 3D shape paths, poster families, flow builder, guided website start, colour scales, glyph workshop, home bubble copy and others) are not built yet.

## Logo lab pen tool
- Cubic Bézier paths only. Booleans work on rectangles, ellipses, polygons, stars and paths only (not text or lines; text-to-outline is missing). Combined results with holes or separate pieces are one “compound” path that cannot have its points edited. No offset or outline-stroke, no pencil tool, no text-to-outline, no SVG import, no grouping, align or distribute.
- Paths cannot be rotated or resized with number fields (those are hidden for paths); move them by dragging or the arrow keys and reshape them by editing points.
- Tested with simulated mouse events in one browser; not with touch or a pen tablet. Snapping uses the 10-unit grid when Snap is on and also applies to handle-free node moves, not to handles.

- Boolean engine: paper.js 0.17 (MIT), loaded on first use (about 350 KB, 128 KB gzipped). Subtract cuts every upper shape from the lowest selected one. Dragging a multi-selection moves only the main shape. Tested with simulated mouse events in one browser.

## Usability pass (search, Discover, theme)
- Openverse's anonymous allowance runs out quickly under infinite scrolling; once blocked the gallery shows book pages only until the allowance resets. See docs/SEARCH_AND_DISCOVERY.md.
- Search does not yet index colour palettes, patterns, boards, projects, templates or app screens.
- Reduced-motion theme behaviour and Firefox/Safari were not tested.
- Align and group: rotation is ignored when measuring shapes; moving a group moves the shapes, but text and groups are not treated as one object for rotation or resize.
- Tool start screens, Simple/Advanced modes and plain-language hints on every control are NOT done yet (docs/USABILITY_AUDIT.md items 7–11).

- Start screens: example tiles are colour cards, not previews; going back to the start screen discards unsaved work after one confirmation; Colour, Typography, Illusion, Effects and Client mode have none.

- Simple/Advanced hides whole panels only. Shift-click selection still works with Align and group hidden. Colour, Typography, Effects, Illusion and Client mode have no modes.

- Control hints: matched by label text, so a renamed label loses its hint; the generic Size hint is vague; Colour lab and Client mode have none; hints are English only.

- Home: Continue working lists tools with a saved project only; it links to the tool, and you then choose Open saved project. It does not open the project directly. No hover tooltip on touch screens.

- Lessons: 7 only. Case-study facts were checked by web search summaries on 19 Dec 2026, not against primary full texts; Apple and Material target sizes are secondary-sourced. Templates do not preload into the tools.

- Lessons: 12. 60-30-10 has no primary source. Colour-blind view is an approximation. Apple/Material sizes secondary-sourced.

- Whiteboard: single user, no live collaboration; no stamps, voting, rotation or alignment tools; text wrapping is estimated (about 0.55 em per character) so long words can overflow; exports use that same wrapping.

- Flow-to-screen links open the template screen only; the UI builder holds one project, so earlier edits to a screen are not what the link opens, and nothing is synced back to the board.

- Discover: colour/style/industry are search words, not image analysis. Pexels and Unsplash need the user's own free keys (stored in this browser) and are untested against the live services. Unsplash demo keys are limited to about 50 requests an hour.

- UI builder frames: one shared theme; Undo clears on frame switch; links are per block; PNG/PDF/HTML exports cover the active frame only (the prototype export covers all); no components, variants or auto layout yet.

- UI builder components: single-block components only; variants change properties not structure; no nesting, auto layout or constraints.

- Effects lab Phase 4: 3D and generative demos are Canvas 2D, not WebGL. The spectral orb microphone mode is untested; it only asks for permission when you press its button. No Venom button (no verified reference). Lens, dock, tilt and repulsion respond to pointer movement; on touch, repulsion works on drag, the others stay at rest. Hover-only demos are tagged as such. Navigation/footer demos have no separate responsive variants yet.

- Image studio selections: one selection at a time (no add/subtract), selections do not follow later crop/rotate/flip, adjustment mask only covers the adjustment stack, colour-range works on the un-adjusted photo at up to 1000 px then scales, soft edges need canvas blur support, painting is not cut by photo cut-outs (it is a separate layer).

- Image studio compare: Before excludes text, wash, painting and cut-outs; zoom focus follows the mouse (use the X/Y sliders on touch); touch dragging untested.

- Image studio layer masks: masks are selection shapes with soft edge (no painted greyscale masks), one mask per layer, painting is one layer (not per stroke), masks do not follow later crop/rotate.

- Image studio levels/curves: levels are all-colours only (curves do have per-channel), 8-bit tables (no HDR), histogram is a 300 px sample of the picture before levels/curves, no sampling eyedroppers.

- Image studio tone/sharpen: pure-CPU 8-bit; large exports (4000 px) take longer with sharpen on; sharpen radius is scaled to output width; no noise reduction, clarity, dehaze or HSL per colour.

- Image studio extra layers: no corner handles for resizing or rotating (sliders only), no per-layer adjustments or clipping groups, large layer pictures are kept at full resolution in memory and in the saved project.

- Font library: previews of non-bundled families need an internet connection (Fontsource CDN via jsdelivr); the catalogue is a 20 Dec 2026 snapshot and will age; script filters use declared subsets only; no designer/foundry fields; library fonts preview as static weights without variable axes.

- Colour lab: contrast uses WCAG 2.x only (no APCA); CMYK values are a naive conversion; colour-vision simulation is an approximation; mood generator is a small keyword table; mesh gradients are stacked radial gradients; palettes are not yet pushed into the other tools.

- Active palette: copied into each tool on Apply, not live-linked; whiteboard, illusion lab and client mode do not use it; poster recolour only maps colours that came from a known palette.

- Shape lab: bevel, materials, lighting and shadows could not be seen rendered (no WebGL in the test browser); meshes and exports were checked numerically. Diagonally touching cells may give odd outlines. STL not checked in a slicer; GLB not checked in an external viewer.

- UI builder auto layout works at screen level only (blocks are the unit); no nesting, per-block gap or min/max sizes; website builder does not use it.

- Logo lab PDF is a picture, not vector; gradients have two stops and apply to fills only; pencil tested with scripted pointer events only.

- Image studio: noise reduction and dehaze were tested on synthetic images, not real photos; bilateral noise reduction may take seconds at full export size; layer handles are mouse-tested only; no adjustment layers or clipping groups.

- Adjustment layers apply to everything beneath them in the stack; they cannot be clipped to one layer, and each re-processes the whole canvas (slow with many on large photos).

- Website section library: guidance text is general, not tailored to the chosen site category; mega menu has no Escape-to-close script; no category/goal wizard yet.

- Site wizard: generated copy is placeholder (headline, three offers, proof label per category); the guide's drawer pattern has no live preview; wizard answers are not saved apart from the generated site.

- Poster bleed/crop marks: approximate print aid, not PDF/X; only shapes and photos touching the edge are extended; gradient backgrounds extend with a slightly stretched gradient; exports are flattened images. Reference overlay is moved with sliders, not by dragging.

- Image studio clipping groups are a checkbox per layer (no Alt-click gesture); the base is always the nearest unclipped layer beneath in the same stack.
- Phase 12 QA: tested only in one embedded Chromium-based browser with scripted events. Not tested in Safari or Firefox, with a screen reader, on real touch devices, or with an operating-system reduced-motion setting. No frame-rate profiling. Canvas-based tools have a labelled canvas but no full layer-list alternative in every tool. Contrast was measured on text over flat colours; text over images and user-chosen colours was not. Flashing and high-frequency patterns were not audited demo by demo. Search has no entry for terms the book does not contain (for example 'bento').
- Keyboard access: object lists exist for Poster, Logo lab, Whiteboard and Image studio layers, and the Shape lab grid is keyboard operable. Whiteboard connector endpoints, Logo lab pen nodes and Poster resize/rotate handles still need a pointer (values can be typed in the inspector). Not verified with a screen reader.
- Vector PDF (Poster, Logo lab): text becomes outlines (not selectable, no embedded fonts); only the elements those tools emit are converted and anything else is skipped and named in the export message; checked with PDF.js only, not Acrobat or a print workflow; no PDF/X. Eyedropper: native screen picking is Chromium-only and untested here; page picking is pointer-only.
- Palette from an image: clusters a 96 px copy (small details can be missed). The print check is a rule of thumb plus a naive CMYK conversion, not an ICC proof; no spot colours or soft proof. Untested on huge files, CMYK JPEGs and HEIC.
- Site wizard copy: invented sample text per category (stats, quotes, prices, results are not real and must be replaced; the Review step says so). English only, one tone. Only Home was read for 15 of 16 categories.
- Vector 3D: overlapping SVG shapes are extruded separately (not merged), strokes are not extruded, gradients extrude in a fallback grey. The 3D view was verified by mesh data and GLB, not visually (no WebGL in the test browser). Node editing happens in the Logo lab, not the Shape lab. Four illustration starters only.

## Master redesign
- Design Systems and Templates pages do not exist (they were never built); the nav does not list them.
- 12 lessons, 5 case studies, 6 trends, 9 curated boards. Other Rules topics link to encyclopedia pages matched by title, which can be loosely related.
- Instrument Serif has no italic file; italic is synthesised by the browser.
- Gallery tested with scripted pointer/wheel events only; real touch, trackpad inertia and very large collections were not tested. Open-image sources need internet; without it only book pages show.
- No notifications or profile menu (nothing functional behind them).
- Industry/colour/format filters on open images depend on what the source APIs return, so results can be thin.
- Tested in one browser; other browsers, screen readers and print were not tested.


## Unification pass
- **Blue floating widget.** The app contains no fixed or sticky overlay other than the Gallery container, no iframes and no shadow hosts, and `document.body` holds only `#root`. A hit-test at the widget's position returned only app elements. It is injected by the browser pane or an extension, outside this page, so it cannot be removed from the app code.
- **No image fingerprinting.** Near-duplicates are caught by source, creator, title stem and shape. Two different files of the same picture from different sources can still both appear.
- **Content depends on live APIs.** Openverse limits anonymous requests (HTTP 429 seen during testing); Wikimedia Commons is the fallback. Topic mix varies between sessions.
- **Theme pill is in the rail footer**, not the masthead, so the masthead stays uncluttered.
- Tested with scripted events in one embedded browser. Not tested: WebGL (unavailable there), real touch, Safari/Firefox, a screen reader, printing.

## Moodboard Studio
- Boards are saved in this browser only (localStorage plus IndexedDB for uploads). Clearing site data deletes them; JSON export is the backup. No cross-device sync and no share link.
- Website links are saved as links only: there is no scraping and no page screenshot or preview. The card says "no page preview captured".
- PDF export opens the browser print dialog ("Save as PDF"); page breaks follow the browser. PNG export is capped at 8000 px on the longest side; images from other sites that block cross-origin drawing appear as labelled empty boxes.
- "Open in Studio" links open the studio only; no colour, font or image context is passed across.
- Canvas is mouse, touch and keyboard (arrow keys, Delete, Ctrl+Z/Y/D/A, +/-/0); no screen-reader announcement of drag positions. On phones the first-use walkthrough is hidden and the canvas is small, so Organise mode is the better view there.
- Camera position is not remembered between visits.

## Trace & Vector
- There is no Auto Trace (image to vector in one click). You trace by hand with Pen, Pencil and Points; Pencil converts a freehand stroke into an editable path and Simplify reduces points.
- Layers cannot be grouped or nested yet. Layer types are reference and vector only; there is no guides layer, eyedropper tool or eraser (the colour "Pick" button appears only in browsers that provide the EyeDropper API).
- Projects, references and recent colours are stored in this browser (localStorage plus IndexedDB). Clearing site data deletes them; the project file export is the backup. Save failures are shown with a Retry.
- Images over 25 MB are refused. Bitmaps over 3000 px keep the original but display a smaller preview. Remote Moodboard/Gallery images can only be opened when the other site allows cross-origin reads; otherwise the user is told to download the image and import it.
- Moodboard hand-off is one way per click: "Open in Trace & Vector" copies the image, and "Add SVG" in the export dialog adds the result as a new logo/asset item. There is no live link, and Logo Studio cannot import the traced SVG back (it has no SVG import). Poster, UI and Website studios do not receive Trace output.
- Boolean operations work on rectangles, ellipses, polygons, stars and paths, not text. Text is exported as live `<text>` in SVG with the font embedded and as outlines in vector PDF; PNG uses the embedded font.
- Symmetry mirrors at drawing time by adding real copies; editing one copy later does not update the other.
- Touch: pan and pinch zoom are implemented but only tested with scripted events. The first-use walkthrough is smaller on phones and Points precision is limited by finger size.

## Logo Studio (added after Trace & Vector)
- One artboard per project. Logo variants are generated from layer roles and recolouring (black, white) rather than stored as separate artboards, so a variant cannot be hand-tuned on its own (for example a simplified small-size mark) without duplicating the project.
- There is no group / ungroup. Layers with roles are the grouping mechanism. Text is edited in the properties panel, not in place on the canvas.
- No Auto Trace (automatic bitmap-to-vector). Tracing is manual over a reference layer, because an automatic tracer was not built and a weak one would mislead.
- No asset library or separate font-licence panel. Fonts come from the bundled catalogue with their licences recorded in the project notes; the colour eyedropper depends on the browser's EyeDropper support.
- Template previews and "In context" surfaces (business card, dark header, app icon, social avatar) are simple drawn surfaces, not photographs or print proofs. Quality checks are rules of thumb (stroke thickness, tiny detail, tight spacing, contrast, colour count). They do not check trademark availability, uniqueness or print suitability.
- Projects live in this browser only (localStorage plus IndexedDB for reference images). Clearing site data removes them; the Project file export is the backup.
- Moodboard to Logo Studio is one-way per click ("Open in Logo Studio" copies the image as a reference). Palette and typography import from Moodboard, and adding variants back as Moodboard assets, are not implemented beyond the existing "Add SVG" button in the export dialog.
- Tested with scripted events in one embedded browser. Real touch, other browsers, screen readers and printing were not tested.

## Logo editor corrective pass
- Groups are flat (shared group id). There is no nested group tree with expand and collapse, and layer rows are not nested under groups.
- Text has family, weight, size and tracking only. Line height, alignment and case controls, in-place canvas text editing and convert-text-to-outlines are not built.
- No Eraser tool. Delete removes whole objects; points are removed in the Points tool.
- The Eyedropper samples the colour of shapes and text on the artboard. It does not sample pixels of a reference image (use the system Pick button for that where the browser supports it).
- Multiple artboards per project (Primary, Horizontal, App icon and so on) are not built; variants are generated at export and preview time from layer roles.
- Phone top bar is tall (about 200 px) because it wraps into rows; it is usable but not yet compact.
- Shift-click multi-select was verified with a scripted event because the test tool did not deliver the Shift modifier on clicks.

## Image Studio (rework)
- Not built, so not shown: gradient tool, straighten (free-angle rotate), group layers, Navigator panel, estimated export size.
- Crop, Shapes and Retouch are built (see decision 16). Crop hides painting, cut-outs and shapes while you crop, and strokes and cut-outs follow the new frame afterwards (they are stored relative to the cropped frame). Heal and Clone work on the adjusted photo only, not on brush painting or shapes. Shape property edits (colour, width) are not separate undo steps; create, move, resize, delete, duplicate and reorder are. Shapes are not listed in the Layers tab.
- Undo/redo cover strokes and cut-outs only. Adjustment sliders have per-control reset and Reset all, not a step history.
- Project actions are Open, Rename, Duplicate and Delete (with an in-app confirmation). There is no Archive.
- Poster Studio is a link only. No image data is handed to Poster, Moodboard or Gallery from the editor.
- WebP export needs a browser that encodes WebP; otherwise the export dialog falls back honestly. Tested only in one embedded Chromium browser with scripted and real-mouse input; no real touch, other browsers, screen reader or printer.
- The masthead overflows the viewport by 2 px at exactly 1024 px width (existing, not part of the studio).

## UI / UX Studio
- It is a block-based editor, not a free-form canvas: blocks stack in order (or follow the screen's auto layout). There is no drag-positioning, resizing handles, rotation, multi-select or marquee, group/ungroup, rulers, guides, shape or pen tools, lock, nested layers or per-element token links. Drag-and-drop works for adding a component from Add and for reordering in Layers.
- No image upload or asset library: components use built-in placeholder art. The "Assets" idea from the brief is not built.
- Interactions are click/tap to go to a screen, with an instant, fade or slide transition. No overlays, hover or drag triggers, conditions or variables.
- Import accepts only project JSON exported by this studio (and the earlier single-project format). Figma, HTML/CSS and image import are not supported and the dialog says so.
- Export: HTML, CSS, design tokens JSON, PNG, PDF (a flattened image, text not selectable), a clickable HTML prototype and a project backup JSON. No SVG, no production code, no Figma export.
- Projects live in this browser (IndexedDB) on this device. No sync, sharing or comments. Download a backup.
- Checks (contrast, targets, alt text, labels, overflow) are automated guidance, not a compliance certificate.
- Tested only in one embedded Chromium browser with scripted and real-mouse input; no real touch, other browsers or screen reader.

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
Fixed: blank UI/UX previews (Projects, Templates), missing Saved template previews, unpadded info cards, search showing the cap as a count, Resources address count, duplicate effect names, removed pages now redirect, masthead overflow at 1009 px, three.js out of the main bundle. Still open: no unit tests, lint or accessibility tooling; reduced-motion filter and single-project import not built; Effects drawer/compare/preset re-apply, real touch, other browsers, screen readers and real-data migration not verified. See `docs/AMELIO_FULL_IMPLEMENTATION_REPORT.md` section 13.


## Second verification round (2026-12-22)
See section 14 of `docs/AMELIO_FULL_IMPLEMENTATION_REPORT.md`. It supersedes earlier "not built" and "not verified" lines for the reduced-motion filter, project import, unit tests, lint, accessibility scan, Firefox/WebKit, browser restart and the Effects, Client Mode and Trash checks. Still open: real devices, real Safari, screen reader, your own stored data.
