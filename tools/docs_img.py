def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
import re
m=re.search(r"^\| 7 \|.*$",s,re.M);print(m.group(0)[:200] if m else 'no row 7')
s+="""
### Image studio selections, masks and blend modes (19 Dec 2026)
New in `src/pages/ImageStudio.tsx` with `src/lib/selection.ts` and `src/lib/paintLayers.ts`: selection tools (rectangle, ellipse, freehand, colour range/wand with tolerance and touching-only), soft edge, invert, deselect; actions on a selection (cut out to real transparency, keep only selection, restore, fill with colour), all stored as undoable steps; an adjustment mask (limit all tone, colour and texture adjustments to the selection or to everything except it, shown in green); blend modes (16) with opacity for the painting layer and the text, and a colour wash layer (flat or gradient) with its own blend mode and strength. Selections are stored as small descriptions in frame-relative coordinates, so they re-render at export size; wand results are recomputed from the un-adjusted photo. Saved in the project and restored on load.
Tested in the embedded browser with scripted pointer events: rectangle cut-out made alpha 0 inside and left outside opaque; undo restored it; keep-only inverted it; adjustment mask changed brightness only inside the selection and Remove mask restored it; ellipse fill; freehand selection; colour range on a two-colour test image selected only the clicked colour (touching vs everywhere gave different results as expected); multiply and screen gave different pixel values from normal; wash changed pixels and respected its blend; save then page reload then Open saved project restored the cut-out and the mask; export gave a 1050x1400 PNG with alpha 0 in the cut and 255 outside.
Not done or not verified: adding to or subtracting from a selection (a new one replaces the old), a mask on the painting layer or on individual layers (only the adjustment stack is maskable), a multi-image layer system, curves/levels, a draggable before/after slider (still hold-to-compare), touch input, other browsers; soft edges rely on canvas blur (not older Safari). Selections do not follow later crop/rotate changes.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Image studio selections: one selection at a time (no add/subtract), selections do not follow later crop/rotate/flip, adjustment mask only covers the adjustment stack, colour-range works on the un-adjusted photo at up to 1000 px then scales, soft edges need canvas blur support, painting is not cut by photo cut-outs (it is a separate layer).\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Design lessons (12, with live demos)'"
assert s.count(a)==1
s=s.replace(a,"  ['Image studio selections, adjustment mask, blend modes','Prototype','One selection at a time; masks cover the adjustment stack only; no add/subtract; no draggable before/after yet'],\n"+a)
wr(p,s)
