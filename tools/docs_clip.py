import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 7 \|.*$",s,re.M)
if m:
    row=m.group(0)
    s=s.replace(row,row.replace("clipping groups, ","").replace("clipping groups","").replace("Clipping groups, ",""))
s+="""
### Phase 7: clipping groups (20 Dec 2026)
Any layer in the Image studio (picture, colour or adjustment) now has "Clip to the layer below". A clipped layer shows only where the layer beneath it has pixels, and its blend mode and opacity work inside that shape. Several clipped layers can sit on one base. An adjustment layer that is clipped grades only the base's pixels. The base's own blend and opacity apply to the whole group. Hiding the base hides its clipped layers. If nothing clippable lies beneath in its stack, the layer clips to the photo and anything behind it. Rows are labelled "clipped"; the setting saves with the project.
Tested with synthetic images: a green colour layer clipped to a red disc picture showed green only inside the disc (corner stayed blue); a clipped Black & white adjustment greyed only the disc (68,68,68 vs 34,68,204 at the corner); multiply on a clipped colour layer gave about (10,55,19) in the disc and left the corner untouched; hiding the base removed both clipped layers; save, reload and Open saved project kept the clipped state.
Not done: dragging to clip (Alt-click between layers), clipping a group of layers to a shared base as one object, clipping to text or to the photo's own cut-out as an explicit option, touch input.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Image studio clipping groups are a checkbox per layer (no Alt-click gesture); the base is always the nearest unclipped layer beneath in the same stack.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Image studio: adjustment layers"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Image studio: clipping groups (clip any layer to the one beneath)','Prototype','Checkbox only; no Alt-click gesture'],\n"+a))
