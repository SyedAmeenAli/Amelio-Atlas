import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 7 \|.*$",s,re.M)
s=s.replace(m.group(0),"| 7 | Image studio | Partially implemented, Tested | Brush / eraser / restore on real alpha, layers, adjustments, text, crop, PNG export, selections (4 tools, add/subtract/intersect), adjustment mask, 16 blend modes, colour wash, before/after slider | Per-layer masks, multi-image layers, curves/levels, touch testing |")
s+="""
### Image studio combined selections and before/after slider (19 Dec 2026)
Selections can now be combined: New selection = Replace / Add / Subtract / Intersect (or hold Shift to add, Alt to subtract, Shift+Alt to intersect while dragging); "Undo last part" removes the latest piece; soft edge and invert apply to the whole combined selection. Combined selections feed cut-outs, fills and the adjustment mask, are saved in the project and re-render at export size.
Compare: "Before (toggle)" keeps the original showing; "Compare slider" overlays Before (original photo with the same crop) and After with a draggable divider (left/right or top/bottom), a precise position slider, zoom 1x/2x/4x/8x with a focus that follows the pointer (or X/Y sliders), BEFORE/AFTER labels, and a "What changed" list built from every setting that differs from default plus counts of cut-out, painting and mask steps.
Tested with scripted pointer events: rect A + Shift-add rect B + subtract hole + cut-out gave transparent A and B, opaque hole and outside; intersect left only the overlap; Undo last part went from 4 parts to 3; compare canvases had identical dimensions to the after canvas; dragging moved the clip from 50% to 30% right inset (divider 70%); at 4x both layers had the same transform and origin; top/bottom clip worked; the change list showed "Hue: 0 → 120" and Before pixels were the original colour.
Not verified: touch dragging, keyboard-only use of the divider beyond the position slider, other browsers, large images at 8x zoom performance. Before does not show text, wash, paint or cut-outs by design.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s=s.replace("One selection at a time (no add/subtract), ","Selections can be combined (add/subtract/intersect) but there are no saved selections or channels, ")
s+="\n- Image studio compare: Before excludes text, wash, painting and cut-outs; zoom focus follows the mouse (use the X/Y sliders on touch); touch dragging untested.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="One selection at a time; masks cover the adjustment stack only; no add/subtract; no draggable before/after yet"
assert s.count(a)==1
wr(p,s.replace(a,"Add/subtract/intersect selections; masks cover the adjustment stack only; before/after slider with zoom (touch untested)"))
