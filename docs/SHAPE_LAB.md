# Shape & Vector Lab

Route: `#/shape` (home) and `#/shape/<id>` (editor). One route for all three modes; Grid Builder, Vector Mode and 3D Studio are tabs inside one project, not separate routes.

## Audit of the previous Shape Lab (before this rebuild)
- Working: grid with brush/eraser, symmetry, presets, text to grid, flip/rotate/invert, 3D from the grid (smooth outline or blocks), materials, lights, SVG/PNG/GLB/STL/JSON export, SVG/path import to 3D.
- Partial: one project only (single IndexedDB key `shape-project`), whole-grid history snapshots, radial symmetry was ×4 only, no project home, vector input was paste-only.
- Missing: multi-project home, vector editing, Booleans, pattern/module tools, save states, tracing.
- Reused: `lib/shape3d.ts` (outlines, extrusion), `lib/vector3d.ts`, `lib/booleanOps.ts` (paper.js), `lib/vectorPdf.ts` `svgToShapes`, the three.js exporters and validators, the font library (`A.fonts`).

## What changed
- `src/pages/ShapeHome.tsx`: hero, six shortcuts, Recent Projects (real thumbnails drawn from each project's document, rename, duplicate, archive/restore, delete with confirmation), 16 starter templates in the 12 requested categories (real editable cells or vector paths, "Use template" makes a copy), Explore Tools, New Project dialog, empty state. Handles Logo-lab hand-off (`shape-vector-handoff`) and Start-page presets.
- `src/pages/ShapeLab.tsx`: editor. Tabs Grid Builder / Vector Mode / 3D Studio; left tool rail per mode; 2D / Split / 3D view; right inspector Shape / 3D / Style / Export; Simple/Advanced (`atlas.mode.shape`).
- `src/components/ShapeStage.tsx`: the three.js viewport (orbit, fit, camera presets, ortho/perspective, material, lights, shadows, exports). Renders only while visible.
- `src/lib/shapeProjects.ts`: document model (`SDoc` v2), IndexedDB store (`shape-index`, `shape-proj:<id>`), migration of the old single save, SVG builders, grid to vector tracing, vector to grid rasterising, material and lighting libraries.
- `src/lib/shapePresets.ts`: presets, transforms, symmetry, patterns, modules, templates.
- `src/shapelab.css`, `docs/SHAPE_LAB.md`.

## How the modes relate
One project holds a grid, a vector layer and the 3D settings. "3D source" (grid or vector) chooses what the 3D view extrudes, so 3D always shows the shape you drew. Grid to Vector traces the cells into editable outline shapes and keeps the grid. Draw vectors into grid rasterises the vector layer into cells (asks before replacing a drawing, undoable).

## Grid Builder
Sizes 8, 16, 24, 32, 48, 64 and custom 4 to 64 per side; resize offers keep / scale / clear. Tools: brush, eraser, flood fill, line, filled rectangle, pick, stamp, hand. A stroke is one undo step; strokes interpolate between pointer samples. Symmetry none / vertical / horizontal / both / radial ×4 / radial ×8 with mirror (radial only on square grids; the axes are drawn). Flip, rotate (square), invert, trim and fit, half/double size, clear. Twelve presets. Text to Shape (font, threshold, padding, invert; result is ordinary cells; settings saved). Pattern Generator (repeat, mirror, rotational, alternating-invert, half-drop, offset; columns, rows, gaps; seam preview; use as grid or download SVG). Modular System (nine modules plus modules saved from the current grid; rotate, mirror, size; ghost preview; honours symmetry).

## Vector Mode
Select/move, node edit (drag nodes and Bézier handles, click an edge to add a node, delete node, corner/smooth toggle, open/close path), pen (click, click-drag for curves, click the first node to close, Enter/double-click to finish, Esc cancels), pencil (simplified and smoothed), rectangle, ellipse, polygon, star, line. Fill, stroke, width, opacity, flip, scale, order, duplicate, hide, lock. Union / subtract / intersect / exclude through paper.js (subtract: the lowest selected shape is cut by those above it). SVG import (filled shapes).

## 3D Studio
Extrude depth, bevel (clamped to half the depth, with a message), roundness, bevel segments, taper, twist, layer relief and per-shape colours for vector sources, smooth or block surface, perspective/orthographic, camera presets, auto-rotate. 14 materials with different shader settings (matte clay, gloss plastic, brushed metal, polished gold, silver, frosted and clear glass, ceramic, painted metal, stone, concrete, rubber, paper, wireframe). Eight lighting presets plus angle/height/intensity/fill. Shadow on/off, softness, strength; environment reflection; ground and background.

## Persistence
Autosave 800 ms after the last change. The label shows Saving…, Saved, Unsaved changes, or Save failed with Retry; it says Saved only after IndexedDB confirmed the write. The old single-slot `shape-project` is listed as "Earlier saved shape" and opens as before; the first edit saves a copy under a new id and the original key is left untouched.

## Exports
PNG (scale 1 to 8, transparent or solid), SVG, JSON project, 3D PNG, GLB, STL. GLB is re-imported with GLTFLoader and STL is re-read with STLLoader (triangle count compared) before the file is offered. Empty sources are refused with a message.

## Tested (in-app browser, scripted pointer events)
Home render and recents; new project; template create; drawing with symmetry (one undo step); resize with keep; text, pattern and module dialogs; presets; Grid → Vector; rectangle/ellipse creation; subtract; pen with curve handle, close, node drag; vector as 3D source; all six exports; rename/duplicate/archive/delete; reload restores; legacy migration; light theme; 375 px layout has no horizontal overflow.

## Known limits (not built, stated honestly)
- No ambient occlusion (not rendered, so no control). No region/lasso selection in the grid. Grid is single-colour (cells are filled or empty).
- Compound shapes (from Booleans, holes, imports) can be moved, styled and combined, but not node-edited. Rounded-corner radius is not offered for rectangles (they are plain paths).
- Curves in imports and Booleans are flattened for 3D. Vector to grid loses curve detail.
- Colour in GLB uses the single material colour (or per-shape colours when enabled); STL has no colour.
- Touch, other browsers and screen readers were not tested; pointer events and ARIA labels are implemented. The viewport is best on desktop; phones are for review and light edits.
- Test projects made while building live in the tester's browser only.
