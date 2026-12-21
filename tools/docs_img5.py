import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 7 \|.*$",s,re.M)
s=s.replace(m.group(0),"| 7 | Image studio | Partially implemented, Tested | Brush / eraser / restore on real alpha, layers, adjustments, levels + curves + histogram, text, crop, PNG export, selections (add/subtract/intersect), per-layer masks, 16 blend modes, colour wash, before/after slider | Multi-image layers, adjustment layers as separate items, sharpen/highlights/shadows/white-black sliders, touch testing |")
s+="""
### Image studio levels and curves (20 Dec 2026)
New `src/lib/curves.ts` and `src/components/CurveEditor.tsx`. Levels: input black, midtones (gamma), input white, output black, output white, with an Auto levels button (clips 0.5% at each end, also in the simple Tone card) and Reset. Curves: all colours, red, green and blue; click to add a point, drag to move, double-click or Delete to remove, arrow keys nudge a focused point; monotone cubic interpolation so curves never overshoot; 8 presets (S-curve, lift shadows, faded blacks, brighten/darken midtones, invert, cross-process, warm highlights). Histogram of the picture before levels/curves. Everything becomes one 256-entry table per channel applied before the stylising effects, so it also works with adjustment masks, export and the Compare change list (Curves: none -> edited).
Tested on a 60..180 grey gradient: auto levels stretched it to 0..255; levels 100-200 gave 0/51/204 (exact); midtones 2.0 gave 114 from 120; output white 100 gave 71 from 180; S-curve and invert preset changed values as expected; adding a point by drag, keyboard nudge and double-click delete worked and delete restored the original; red-only curve changed only the red channel.
Fix found while testing: the editor read stale points during very fast event sequences; it now keeps the latest points in a ref.
Not done: per-channel levels (levels are all colours), highlights/shadows/whites/blacks sliders, sharpen, curves on a mask separate from the layer masks, touch, other browsers.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Image studio levels/curves: levels are all-colours only (curves do have per-channel), 8-bit tables (no HDR), histogram is a 300 px sample of the picture before levels/curves, no sampling eyedroppers.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Image studio selections, adjustment mask, blend modes'"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Image studio levels, curves (RGB + channels), histogram, auto levels','Prototype','Levels are all-colours; no eyedroppers; no sharpen or highlights/shadows sliders yet'],\n"+a))
