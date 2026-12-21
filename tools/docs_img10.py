import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 7 \|.*$",s,re.M)
s=s.replace(m.group(0),m.group(0).replace("Adjustment layers as separate items, free-transform handles, clipping groups, clarity/dehaze, noise reduction, touch testing","Adjustment layers as separate items, clipping groups, non-uniform (stretch) transform, touch testing"))
s+="""
### Phase 7: clarity, dehaze, noise reduction, layer handles (20 Dec 2026)
`src/lib/denoise.ts`. Advanced "Light, colour balance & detail" card gains Clarity (-100 to 100, large-radius local contrast weighted to midtones; negative softens), Dehaze (-100 to 100, dark-channel estimate; negative adds haze), Noise reduction brightness (edge-preserving 5x5 bilateral) and colour (chroma-only blur). Order: noise reduction, tone, curves, dehaze, clarity, sharpen. All are in Compare, Reset, saved projects and export.
Picture layers in "Move on canvas" now show four corner handles (drag to scale about the centre) and a rotate handle above the top edge (Shift snaps to 15 degrees). Locked or hidden layers show no handles.
Tested with synthetic images in the embedded browser: a noisy two-tone image went from luma deviation 14.4 to 3.9 with the edge kept; colour speckle 23.1 to 4.6; Clarity +100 raised deviation from 14.4 to 28.9 and -100 dropped it to 2.6; Dehaze +60 darkened 80 to 55 and added contrast; -60 lifted 80 to 108; dragging a corner scaled a layer from 180 to 300 px; dragging the rotate handle with Shift gave 90 degrees. Found while testing: my first rotate test was wrong (target off-canvas), not the feature.
Not done: adjustment layers as separate stackable items, clipping groups, stretch (non-uniform) handles, handle hit areas tuned for touch, real-photo quality comparison (synthetic images only), large-photo speed measurement (bilateral filter is slow at 12 MP).
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Image studio: noise reduction and dehaze were tested on synthetic images, not real photos; bilateral noise reduction may take seconds at full export size; layer handles are mouse-tested only; no adjustment layers or clipping groups.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Logo lab: pencil"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Image studio: clarity, dehaze, noise reduction, layer corner and rotate handles','Prototype','Synthetic-image tests; no adjustment layers; mouse only'],\n"+a))
