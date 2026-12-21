import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 8 \|.*$",s,re.M)
s=s.replace(m.group(0),m.group(0).replace("shape bevel/twist/materials/lighting, ","").replace("grid-to-3D shape lab","grid-to-3D shape lab with bevel, soft corners, taper, twist, materials, lighting, STL and GLB"))
s+="""
### Phase 8: Shape lab bevel, materials, lighting (20 Dec 2026)
New `src/lib/shape3d.ts` traces the outline of the filled cells (with holes), optionally rounds corners, extrudes with a real bevel, then applies taper and twist, with smoothed normals. The old one-box-per-cell look stays as "Blocks".
- Shape card: surface style, height, bevel, colour, live triangle and size count. Advanced: bevel smoothness, soft corners, taper, twist.
- Material: six presets (matt clay, gloss plastic, brushed metal, polished gold, frosted and clear glass), roughness, metalness, gloss coat, transparency, wireframe.
- Light: four presets, light direction, height and strength, fill, reflections (room environment map), shadow on/off, ground (grid, shadow only, none), background colour. Camera: isometric, front, side, top, auto-rotate.
- Save and open (IndexedDB `shape-project`); new STL export, re-read with STLLoader and triangle count compared; GLB export kept.
Tested in the embedded browser: ring bevel 0 gave 256 triangles, 0.3 gave 1,024, smoothness 8 gave 2,304, soft corners 13,824, twist and taper rebuilt the mesh; Blocks gave 1,104; material, light and camera controls changed their values; STL file size matched 84 + 50 x 34,560 triangles; GLB re-imported with 1 mesh; save, clear, open restored mesh and gold colour.
Not verified: the embedded browser has no WebGL, so I could not look at the rendered 3D view, shadows, glass or lighting. The geometry, controls and exports were checked; the appearance was not. Not done: vector path or pen input into the 3D lab, Boolean ops there, pencil, gradients, PDF export, wordmark/monogram/symbol/emblem starts. Cells that only touch at a corner may produce odd outlines.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Shape lab: bevel, materials, lighting and shadows could not be seen rendered (no WebGL in the test browser); meshes and exports were checked numerically. Diagonally touching cells may give odd outlines. STL not checked in a slicer; GLB not checked in an external viewer.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Active palette shared"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Shape lab: bevel, soft corners, taper, twist, materials, lighting, STL export','Prototype','3D appearance not visually verified (no WebGL in test browser)'],\n"+a))
