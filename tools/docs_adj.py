import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 7 \|.*$",s,re.M)
l=m.group(0).replace("Adjustment layers as separate items, clipping groups","Clipping groups, adjustment layers that affect only part of the stack by clipping to one layer").replace("full adjustment set,","full adjustment set, stackable adjustment layers,")
s=s.replace(m.group(0),l)
s+="""
### Phase 7: adjustment layers (20 Dec 2026)
`src/lib/adjLayer.ts`. "+ Adjustment layer..." in Pictures & backgrounds adds a stack item (◐) from seven presets (brightness and contrast, black and white, warm, cool, faded film, punchy colour, blank). Each has its own brightness, contrast, saturation, hue, black and white, sepia, exposure, highlights, shadows, whites, blacks, temperature, tint, vibrance, clarity, dehaze, sharpen, levels and its own curves editor, plus opacity and a mask (from a selection). In the compositor it re-grades a copy of everything beneath it in stack order (photo, painting, colour or picture layers below it) and blends that back, so the pixels underneath are never changed. Move it Up or Down to choose what it affects; Hide shows the original again. Saved with the project and included in export.
Tested in the embedded browser with a synthetic image: Black and white turned a red patch to grey 68; opacity 50 gave 133,54,54; brightness 150 raised grey 100 to 152; reset returned the original; with a blue picture layer, the adjustment below it left the picture blue (30,30,220) and above it greyed the picture (52); Hide restored the colours; a rectangle mask limited the effect to the left half; save, reload, Open saved restored the layer and its mask; the exported 400x300 PNG had the same pixels.
Not done: clipping an adjustment to a single layer, a per-layer histogram, adjustment layers behind the photo, multiple masks, speed measurement with many adjustment layers on large photos (each one re-processes the whole canvas).
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Adjustment layers apply to everything beneath them in the stack; they cannot be clipped to one layer, and each re-processes the whole canvas (slow with many on large photos).\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Image studio: clarity"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Image studio: adjustment layers (stackable, masked, with curves)','Prototype','No clipping to one layer; synthetic-image tests'],\n"+a))
