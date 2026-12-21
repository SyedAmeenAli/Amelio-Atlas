# Poster & Social Studio: rebuild notes

Route: `/poster` (home) and `/poster/<projectId>` (editor). Legacy single project (`poster-project` key) still opens as "Earlier saved poster".

## What was wrong before
- `/poster` opened a StartGate numbered-card page, then one dense 210-line editor with a single saved project, no project list, one bottom-right resize handle, no multi-select, no rotation handle, no in-place text editing, no layer panel (hide/lock/rename/reorder), no text styles, no effects, no page names or drag-reorder.

## What it is now
- **Home** (`PosterHome.tsx`): hero, six format cards, template row, Recent Projects (live thumbnails, rename/duplicate/archive/delete with confirm), template browser, Design Families (linked sets with shared palette, unlink per design), five guided workflows, size table with "Verify dimensions" links, New Design dialog (format, size, custom px 16–8000, carousel page count, template, palette), Open Project (validated JSON import).
- **Editor** (`Poster.tsx`): top bar (back, name, save state, undo/redo, zoom/Fit/100%, size, Preview, Export, More), left tabs Pages / Layers / Add / Templates / Assets, tool rail (select, hand, text, rectangle, ellipse, star, image), viewport-based fit, right inspector Design / Style / Effects, bottom page navigation, Simple/Advanced mode (`atlas.mode.poster`), dismissible quick start.
- **Storage**: IndexedDB `poster-index`, `poster-fams`, `poster-proj:<id>`. Autosave debounced 800 ms. Browser-only, no cloud sync.
- **Shared code**: `PosterBody.tsx` (renderer + live thumbnails), `posterCatalog.ts` (28+ templates, campaign sets), `posterProjects.ts`, `posterExport.tsx`, `posterEdit.ts`, `posterData.ts` (size registry, verified 2026-12-19).

## Tested (scripted events in the in-app browser)
New Design (poster, carousel with 5 pages), open editor, fit zoom, layer select with 4 corner handles, rotation handle present, add headline, edit text in inspector, draw rectangle with the tool, layers list, undo after add-page, autosave then reload restores layers, recent list, duplicate, preview open/Esc, exports PNG/SVG/vector PDF/flattened PDF/WebP (A3 at 150 dpi = 1754×2480), 375 px layout, light/dark shell.

## Known limitations
- Not built: grouping, pen/Bézier tool, rulers and user-drawn guides, masks/blend modes, flip, cloud sync, CMYK/PDF-X, background removal, Figma/PSD import.
- Vector PDF omits shadow and blur. Flattened PDF text is not selectable.
- Verified only with scripted mouse/keyboard events in one embedded browser: no real touch, no other browsers, no screen readers. Drag-and-drop of pages/layers/files and Ctrl+wheel zoom were not exercised.
- Platform sizes come from a web search on 2026-12-19, not from opening each platform page.
