import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
sec="""
### Phase 8 leftovers: vector paths in the 3D lab and illustration starters (20 Dec 2026)
**Vector paths in the Shape lab.** A new "Vector path (SVG)" source next to "Grid drawing". Bring in an SVG file (3 MB limit), paste SVG or bare path data, pick one of seven built-in original shapes (heart, star, arrow, leaf, drop, bolt, ring), or press the new "Extrude in 3D" button in the Logo lab. The SVG is walked by the same code as the vector PDF export (`svgToShapes` in `src/lib/vectorPdf.ts`): transforms, arcs and curves are flattened with a length-based step, text becomes outlines with the bundled fonts, filled areas are kept, strokes and lines are skipped with a warning. Each shape's loops are grouped into outlines and holes by nesting (`src/lib/vector3d.ts`), fitted to a 16-unit box, and extruded with the existing pipeline (`extrudeLoops`, shared with the grid): height, bevel, soft corners, taper and twist, materials, lighting, STL and GLB export all work unchanged. New for vector art: "Layer relief" (each shape stands higher than the one below, so a mark on a disc shows as relief) and "Keep the artwork's colours" (vertex colours, exported to GLB as COLOR_0). The SVG button exports the source SVG when in vector mode. The grid tool, presets, text-to-grid, brush and symmetry are untouched.
**Illustration starters.** The Logo lab start screen has four more examples tagged "illustration", all built from editable shapes and Bézier paths in the active palette: Mountains at dusk, Hills and sun (curved paths), Botanical stem, Night skyline. Opening one explains how to recolour and reshape it.
Tested: all four illustrations opened with the expected shape counts (5, 6, 9, 16) and were checked by eye; Heart, Star, Ring and Arrow extruded (ring and a pasted square with a square hole keep their holes: 114 and 384 vertices respectively); twist changes the mesh; invalid text gives a clear message; text-only SVG gives outlines (4,350 triangles for "Ab" after the adaptive flattening fix, from 70,980 before); Logo lab Emblem sent to the Shape lab (9 outlines in 3 shapes), layer relief changed the height 3.0 to 4.2 to 6.0 as set; GLB exported with COLOR_0 vertex colours and reloaded; switching back to the grid tool left it unchanged.
Not done: the 3D view itself could not be looked at (the test browser has no WebGL), so the shapes were verified through mesh statistics, bounding boxes and the exported GLB, not by eye; overlapping shapes are extruded separately and not merged (STL of an overlapping logo has internal faces); gradients take no colour (shapes with gradient fill are extruded in the fallback grey); no node editing inside the Shape lab itself (edit in the Logo lab and send again); no real pencil or illustration drawing tool beyond the pen and pencil already in the Logo lab; illustrations are four fixed starters, not a library; no Phase 8 animation or turntable export.
"""
wr(p,s+sec)
s=rd(p)
s=s.replace("| Vector (non-picture) PDF export, illustration start, eyedropper, vector paths in the 3D lab |","| |") 
s=re.sub(r"^(\| 8 \|.*?)\| Illustration start, vector paths in the 3D lab \|$",r"\1| Node editing inside the 3D lab, merging overlapping shapes for printing, a larger illustration library, turntable export, checking the 3D view by eye |",s,flags=re.M)
s=s.replace("vector PDF export (Logo lab) and a page eyedropper;","vector PDF export (Logo lab), a page eyedropper, SVG and logo extrusion in the 3D lab, illustration starters;",1)
wr(p,s)
p='TEST_REPORT.md';wr(p,rd(p)+"\n## Phase 8 leftovers (20 Dec 2026)"+sec.split('(20 Dec 2026)',1)[1])
p='KNOWN_LIMITATIONS.md';wr(p,rd(p).rstrip()+"\n- Vector 3D: overlapping SVG shapes are extruded separately (not merged), strokes are not extruded, gradients extrude in a fallback grey. The 3D view was verified by mesh data and GLB, not visually (no WebGL in the test browser). Node editing happens in the Logo lab, not the Shape lab. Four illustration starters only.\n")
p='src/pages/Status.tsx';s=rd(p);a="  ['Site wizard: per-category copy"
assert s.count(a)==1
s=s.replace(a,"  ['Vector paths in the 3D lab (SVG, Logo lab handoff, layer relief, colours)','Prototype','Verified by mesh statistics and GLB; the 3D view could not be seen (no WebGL in the test browser); overlapping shapes not merged'],\n  ['Illustration starters (Logo lab)','Prototype','Four editable starters from shapes and Bézier paths'],\n"+a)
wr(p,s)
open('AMELIO_FEATURE_STATUS.md','a',encoding='utf8').write("| Vector paths in 3D lab | Prototype | SVG to extrusion, layer relief, colours; not seen visually |\n| Illustration starters | Prototype | 4 editable examples |\n")
