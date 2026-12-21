import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 7 \|.*$",s,re.M)
s=s.replace(m.group(0),"| 7 | Image studio | Partially implemented, Tested | Brush / eraser / restore on real alpha, layers, adjustments, text, crop, PNG export, selections (4 tools, add/subtract/intersect), per-layer masks (painting, text, wash, adjustments), 16 blend modes, colour wash, before/after slider | Curves/levels, multi-image layers, touch testing |")
s+="""
### Image studio per-layer masks (20 Dec 2026)
New Layer masks card (Advanced): the painting, text, colour wash and adjustment layers can each have their own mask taken from the current selection (single or combined). Per layer: Mask from selection, Invert, Remove, View (green for adjustments, orange for the others). Nothing is deleted; a mask only hides. Masks are stored as selection descriptions, saved in the project, applied at preview and export size, and listed in the Compare "What changed" list. Painting is masked after its strokes are composed (so the eraser and mask work together); text and wash are drawn to a temporary layer, masked, then blended with their blend mode and opacity.
Tested with scripted events on a flat grey test image: wash masked to the left half showed only there; Invert flipped it; painting mask hid the right-hand part of a stroke; text mask left 1065 text pixels on the left and 0 on the right; save, reload and Open saved project restored all masks and the rendering.
Not done or not verified: masks for individual cut-out or paint strokes (cut-outs are already masks of the photo), grayscale/painted masks (masks are selection shapes only, with soft edge), mask for the whole photo layer separate from adjustments, touch, other browsers, export file inspection for masks specifically (export uses the same code path as preview, checked earlier for cut-outs).
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Image studio layer masks: masks are selection shapes with soft edge (no painted greyscale masks), one mask per layer, painting is one layer (not per stroke), masks do not follow later crop/rotate.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="Add/subtract/intersect selections; masks cover the adjustment stack only; before/after slider with zoom (touch untested)"
assert s.count(a)==1
wr(p,s.replace(a,"Add/subtract/intersect selections; masks on painting, text, wash and adjustments (selection-shaped only); before/after slider with zoom (touch untested)"))
