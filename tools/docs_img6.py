import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 7 \|.*$",s,re.M)
s=s.replace(m.group(0),"| 7 | Image studio | Partially implemented, Tested | Brush / eraser / restore on real alpha, layers, full adjustment set (exposure, highlights, shadows, whites, blacks, temperature, tint, vibrance, sharpen, levels, curves), text, crop, PNG export, selections, per-layer masks, 16 blend modes, colour wash, before/after slider | Multi-image layers, adjustment layers as separate items, clarity/dehaze, noise reduction, touch testing |")
s+="""
### Image studio highlights, shadows and sharpen (20 Dec 2026)
New `src/lib/tone.ts`: Exposure (in stops, applied in linear light), Highlights, Shadows, Whites, Blacks, Temperature, Tint, Vibrance, and Sharpen (unsharp mask on brightness only, with radius scaled to output width and a noise threshold). Highlights and Shadows change only bright or dark parts and keep colours (brightness gain; additive in the darkest values so Blacks can lift pure black). Order: tone, then levels/curves, then sharpen, then the stylised effects. Exposure, Highlights, Shadows and Sharpen are also in the simple-mode Tone card; the rest are in the Advanced "Light, colour balance & detail" card. All are listed in Compare and work with the adjustment mask.
Tested on a black-to-white gradient: Shadows +100 lifted 25 to 89 and left 230 alone; Highlights -100 took 230 to 166 and left 25 alone; Exposure +1 took 127 to 174 (one stop in linear light); Whites -100 took white to 217; Blacks +100 lifted 0 to 33 and -100 crushed 13 to 0; Temperature +100 gave R 159 / B 95 from grey 127. Sharpen on a 100/150 hard edge gave visible overshoot beside the edge (72 and 178), no change in flat areas, and a threshold of 30 suppressed it.
Not done: clarity/dehaze, noise reduction, selective colour/HSL, per-channel levels, eyedroppers; sharpen on very large exports not timed; touch; other browsers.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Image studio tone/sharpen: pure-CPU 8-bit; large exports (4000 px) take longer with sharpen on; sharpen radius is scaled to output width; no noise reduction, clarity, dehaze or HSL per colour.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Image studio levels, curves (RGB + channels), histogram, auto levels'"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Image studio exposure, highlights, shadows, whites, blacks, temperature, tint, vibrance, sharpen','Prototype','No clarity/dehaze/noise reduction/HSL; large-export speed not measured'],\n"+a))
