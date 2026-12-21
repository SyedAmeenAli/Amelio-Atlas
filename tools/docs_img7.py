import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 7 \|.*$",s,re.M)
s=s.replace(m.group(0),"| 7 | Image studio | Partially implemented, Tested | Brush / eraser / restore on real alpha, extra picture and colour layers (move, size, rotate, opacity, blend, mask, above/behind), full adjustment set, levels + curves + histogram, text, crop, PNG export, selections, per-layer masks, 16 blend modes, colour wash, before/after slider | Adjustment layers as separate items, free-transform handles, clipping groups, clarity/dehaze, noise reduction, touch testing |")
s+="""
### Image studio multi-image layers (20 Dec 2026)
New `src/lib/imageLayers.ts` and a "Pictures & backgrounds" card. Add any number of pictures (PNG, JPEG, WebP, GIF, SVG) or colour/gradient backgrounds. Each layer has: size, rotation, flip, opacity, one of 16 blend modes, a place (above the photo, or behind it so it shows through cut-outs), lock, show/hide, reorder, duplicate, delete, and its own mask made from the current selection (with invert/remove). "Move on canvas" lets you drag a picture directly, with a dashed outline on the selected one; Fit frame, Fill frame and Centre buttons. Positions are stored as fractions of the frame, so the preview and the export match at any size. Layers are saved in the project (picture data included) and appear in the Compare change list.
Tested with scripted events: added a 200x100 red picture to a 400x300 grey photo; drag moved it; opacity 50% gave 160/64/64 from 220/30/30 over 100 grey; multiply gave 86/12/12; Behind keeps it hidden under the opaque photo and a cut-out reveals it; colour background below and red above after Down; mask kept red only inside the selection and Invert flipped it; Hide made a colour layer disappear; rotate 90 made it tall; locked layer ignored a drag; duplicate and delete changed the list; save, reload and Open saved project restored all layers; export 400x300 PNG had red in the centre and grey outside.
Not done: free-transform corner handles (size and angle use sliders), clipping to the layer below, layer groups, per-layer adjustments, drag-and-drop of files straight onto the layer list (dropping on the canvas still replaces the main photo); touch and other browsers untested; very large pictures are not downscaled.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Image studio extra layers: no corner handles for resizing or rotating (sliders only), no per-layer adjustments or clipping groups, large layer pictures are kept at full resolution in memory and in the saved project.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Image studio exposure, highlights"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Image studio extra picture and colour layers (move, size, rotate, opacity, blend, mask)','Prototype','No corner handles, groups or per-layer adjustments; not tested on touch'],\n"+a))
