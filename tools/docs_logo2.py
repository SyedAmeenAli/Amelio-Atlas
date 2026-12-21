import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 8 \|.*$",s,re.M)
l=m.group(0)
l=l.replace("Pencil, gradients, PDF export, ","Vector (non-picture) PDF export, ").replace("wordmark/monogram/symbol/emblem starts","illustration start, eyedropper, vector paths in the 3D lab")
s=s.replace(m.group(0),l)
s+="""
### Phase 8: Logo lab pencil, gradients, starts, PDF (20 Dec 2026)
- Pencil tool (key B): drag a freehand line; `src/lib/pencil.ts` simplifies it (Ramer-Douglas-Peucker), keeps sharp turns as corners, gives the rest smooth handles, and closes the shape when the stroke ends near its start. The result is a normal path with editable points.
- Gradients: any shape or text can be Solid, Linear (angle) or Radial with an end colour. Saved in the project, shown in SVG export as real `<linearGradient>`/`<radialGradient>`; the black and white mono exports drop gradients.
- Four new starts: Symbol, Emblem, App icon (gradient rounded square with initials), Gradient wordmark (10 starts in total, with the earlier six; the original brief names Wordmark, Monogram, Symbol, Emblem, App icon).
- PDF export: a 2400 px picture on a 15 cm page, labelled as not vector.
Tested in the embedded browser: App icon start produced a linearGradient and fill url; Radial, Solid and Linear toggles swapped the definitions; a 41-point circle stroke became 16 points and a closed path; a wavy line became 13 points, open; SVG contained gradient markup; Black SVG contained none; the PDF had valid header and trailer, and its decoded image had the cream background and the gradient colour at centre. Not verified: pencil with a real mouse, pen pressure or touch.
Not done: vector PDF (text would need outlining), eyedropper, illustration start, multi-stop gradients, gradients on strokes, pencil smoothing control.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Logo lab PDF is a picture, not vector; gradients have two stops and apply to fills only; pencil tested with scripted pointer events only.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['UI builder: guided auto layout"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Logo lab: pencil, gradient fills, symbol/emblem/app-icon starts, PDF (picture)','Prototype','PDF is raster; two-stop gradients; pencil tested with scripted events'],\n"+a))
