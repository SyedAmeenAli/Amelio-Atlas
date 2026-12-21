R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
rw('docs/UPGRADE_GAP_MATRIX.md',lambda s:s.replace("| Logo lab | Rect, ellipse, polygon, star, line, text, grid, snap, concepts | No pen/Bézier, booleans, node edit, layers panel | – | TODO | – |","| Logo lab | Rect, ellipse, polygon, star, line, text, grid, snap, concepts | Booleans, align/distribute, grouping, SVG import | Pen tool (corner and curve points, close path), edit points (move points, drag handles, smooth/corner, remove handles), add point, delete point, open/close, undo/redo, SVG and project export | PARTIAL (no booleans, no align, no groups, no import) | Pen, close, drag node, smooth, undo, add and delete point, SVG export contains the path |"))
rw('KNOWN_LIMITATIONS.md',lambda s:s+"""
## Logo lab pen tool
- Cubic Bézier paths only. No boolean operations (union, subtract, intersect), no offset or outline-stroke, no pencil tool, no text-to-outline, no SVG import, no grouping, align or distribute.
- Paths cannot be rotated or resized with number fields (those are hidden for paths); move them by dragging or the arrow keys and reshape them by editing points.
- Tested with simulated mouse events in one browser; not with touch or a pen tablet. Snapping uses the 10-unit grid when Snap is on and also applies to handle-free node moves, not to handles.
""")
rw('src/pages/Status.tsx',lambda s:s.replace("  ['Effects lab filters","  ['Logo lab pen tool and point editing','Prototype','Bézier paths with editable points; no boolean operations yet. Simulated-mouse tested only'],\n  ['Effects lab filters",1))
rw('TEST_REPORT.md',lambda s:s+"\n## Logo lab pen tool\nPen: corner and curve points, close by clicking first point, path appears as one layer; edit points: drag a point, make smooth, undo, add a point on a segment, delete a point; exported SVG contains the path. Simulated pointer events only.\n")
