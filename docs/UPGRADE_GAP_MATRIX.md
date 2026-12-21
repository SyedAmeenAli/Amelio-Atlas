# Upgrade gap matrix (Phase 0 audit against the master brief and the 4m48s recording)
Recording review: I sampled 24 evenly spaced frames across the 287.6 s video (about every 12 s), not every frame. The brief's own inventory (section 23) was used for what is between those samples.
Status key: DONE this pass · PARTIAL · TODO.

| Module | Existing working feature | Missing / weak | Upgrade | Status | Test |
|---|---|---|---|---|---|
| Whole app | Dark/light editorial UI | Tiny labels (10–11 px), mixed fonts, one long nav list with numeric prefixes | Geist UI font, Instrument Serif headings, Geist Mono labels, 12 px minimum labels, 16 px base; nav grouped Atlas / Learn / Discover / Create / Projects with icon + text | DONE | Visual check; every route renders, no console errors |
| Home | Bubbles, search, stats | Bubbles lack hover descriptions; no “continue where you left off” | Search upgraded (grouped, recents); Discover added to nav | PARTIAL | Search and Discover tested |
| Book | PDF.js reader, find, contents | No links from a page to a tool or template | – | TODO | – |
| Effects lab | 114 live demos, shared timing controls, code | No filters beyond group, no detail view, no presets, no compare | 7 filter facets (device, trigger, material, location, build, difficulty, performance) with live counts, quick filters, detail drawer (how, use, a11y, performance, source, related), compare, saved presets | DONE (114 demos; no new demos added) | Filters, drawer, preset save, compare tested |
| Assets & references | Resources page (128 links) | No image search; screenshot sites not categorised | New page: live Openverse, Wikimedia Commons, Iconify search; licence and credit per result; boards; 54 reference sites with honest status | DONE (needs network) | Live search in all three sources, save to board |
| Image studio | Non-destructive adjustments, presets, crop, text | No brush, eraser, layers | Brush, eraser (real alpha), restore, soft edge, opacity, undo/redo, fixed layer stack with show/hide, strokes saved with project | PARTIAL (no arbitrary layers, no selections, no lasso, no blend modes) | Paint, undo/redo, erase to alpha 0, restore, PNG export alpha |
| Logo lab | Rect, ellipse, polygon, star, line, text, grid, snap, concepts | Align/distribute, grouping, SVG import, text outlines | Union, subtract, intersect, exclude (paper.js), shift-multi-select, convert shape to path; pen tool (corner and curve points, close path), edit points (move points, drag handles, smooth/corner, remove handles), add point, delete point, open/close, undo/redo, SVG and project export | PARTIAL (no align, no groups, no import, booleans skip text and lines) | Pen, close, drag node, smooth, undo, add and delete point, SVG export contains the path; all four booleans, undo, convert, export of compound path |
| Shape lab | 16×16 grid to 3D, GLB/SVG/PNG/JSON | No vector paths, bevel, twist, materials | – | TODO | – |
| Typography | Specimens, controls, source links | Pairing, glyph coverage, glyph workshop | – | TODO | – |
| Colour lab | Roles, contrast, CSS/JSON | Scales, colour-vision preview, gradients, UI previews | – | TODO | – |
| Poster & social | Artboards, layers, export, project JSON | Poster families, carousel workflow, safe areas | – | TODO | – |
| UI/UX builder | Real HTML screens, modes, states | Guided start, flow builder, state switcher beyond populated | – | TODO | – |
| Website builder | Pages, sections, sitemap, export | Guided steps, richer section library | – | TODO | – |
| Illusion lab | 14 studies | More studies | – | TODO | – |
| Client mode | Deck export | Before/after, spec sheets per page | – | TODO | – |
| Assistant | Local tools plus optional model proxy | – | Done in previous pass | DONE | Previous report |
| Saved | Bookmarks | Boards exist only in Assets page | – | PARTIAL | – |

| Discover | Assets page (tabbed search) | No endless visual feed | Infinite masonry gallery with boards and open-in-tool | DONE (rate-limited by Openverse) | Scroll 26→104, detail, save |
| Theme | Light/Dark toggle | No system mode or transition | Light/Dark/Auto, reveal, no flash | DONE | Switch + reload |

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


## Unification pass (this release)
| Requirement | Status | Evidence |
|---|---|---|
| Same shell on every route incl. Home and Gallery | Done | 16 routes, rail + masthead present, both themes |
| Expanded sidebar by default, closeable | Done | Rail visible at first load; collapse button; mobile drawer tested at 390 |
| One theme, Light default, persisted | Done | Persisted across route change and reload |
| Four-font system | Done | Computed-style scan |
| Gallery viewer as centred modal | Done | Esc, focus return, camera unchanged, aspect ratio kept |
| Gallery filters as popover | Done | |
| Dedupe and honest counts | Partly | Metadata-based only; no image fingerprinting |
| 16–28 refs in first view | Done at 1440 and 1920 | 18–20 visible |
| Minimap reflects layout | Done | Layout-derived |
| Old routes redirect | Done | 11 aliases tested |
| Saved as view of Collections | Done | "All saved" tab |
| Studio start tiles without gradients | Done for Logo/Poster/UI starts | |
| Floating blue widget | Not in app | DOM scan; see KNOWN_LIMITATIONS |
| Moodboard Studio (dashboard, templates, canvas, organise, 11 item types, brief, decisions, PNG/PDF/JSON export) | Done | `/moodboard`; see DECISIONS item 11 |
| Trace & Vector (reference import, fade/lock/hide, vector layers, Pen, Pencil, Points, shapes, booleans, symmetry, grid/snap, transparent SVG/PNG/PDF export, project file) | Done, no Auto Trace | `/trace`; see DECISIONS item 12 |

## Creative tools matrix: Logo Studio
| Capability | Status |
|---|---|
| Home, templates (8 categories), recent projects, rename / duplicate / delete | Works |
| Pen, Pencil, Points, shapes, text, booleans, layers, rulers, zoom, undo / redo, autosave | Works (shared Trace & Vector engine) |
| Reference import, fade, lock, delete without affecting vectors | Works |
| Layer roles, variants (symbol, wordmark, black, white) | Works |
| Preview backgrounds, sizes, quality checks, context surfaces | Works (guidance only) |
| Export SVG, PNG (1x to 3x, transparent), PDF (vector), copy SVG, project file, all variants | Works |
| Moodboard image to Logo Studio | Works (one way) |
| Multiple stored artboards, group / ungroup, in-place text editing, Auto Trace, asset library | Not built |

### Logo editor corrective pass: matrix additions
| Capability | Status |
|---|---|
| Proportional fit, fit selection, 100%, 200%, re-fit on inspector toggle | Works |
| First-use panel with four starts | Works |
| Grouped tool rail, shapes flyout incl. rounded rectangle | Works |
| Eyedropper (shapes and text) | Works |
| Group and ungroup (Ctrl+G, Ctrl+Shift+G) | Works (flat) |
| Layer drag reorder, import reference from Layers | Works |
| Contextual inspector, compact layers when nothing selected | Works |
| Text line height, alignment, case, outline text, nested groups, Eraser, multi-artboard | Not built |

| Image Studio | `/image`, `/image/<id>` | Rebuilt: project landing, workspace editor, Adjust/Select & Mask/Layers/History, erase/restore to alpha, text, eyedropper, PNG/JPEG/WebP export | Partial: no gradient, straighten, groups; crop handles, shapes and retouch added |

| UI / UX Studio landing + editor (project model, screens, layers, prototype, flow map, inspect, exports, backup) | Built (block-based) | Free-form positioning, multi-select, groups, assets, overlays, Figma import not built |
