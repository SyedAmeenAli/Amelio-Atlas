import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 6 \|.*$",s,re.M)
s=s.replace(m.group(0),m.group(0).replace("Extract palette from an image, send palette to other tools, print/profile workflow","Extract palette from an image, print/profile workflow"))
s+="""
### Palettes into the other tools (20 Dec 2026)
New `src/lib/activePalette.ts` and `src/components/PaletteApply.tsx`. In the Colour lab, "Use in other tools" stores the current palette (10 roles, light and dark) as the active palette (localStorage `atlas.palette.active`); "Clear" removes it. Each tool copies what it needs into its own project only when you press Apply, so later palette changes never silently alter saved work.
- Poster and social: the palette list gains "Active: name" and "Active (dark): name"; a new "Recolour pages to this palette" button maps every colour that came from a built-in or active palette (background, ink, accent, alternate) on every page, shapes and text to the chosen palette, leaves white, black and photos alone, reports how many colours changed, and is one undo step.
- UI builder and Website builder: Theme tab shows the palette strip, a contrast summary and "Apply palette to this theme" / "Remove palette colours". The theme gained an optional palette override (background, surface, text, muted text, border, strong border, accent, success, danger), so the live preview, HTML/CSS export and saved projects all use it. Switching light/dark re-applies the matching variant.
- Logo lab: new shapes and concept starters use the palette; fill and canvas get palette swatches.
- Image studio: Colour lab palette card with duotone from palette, accent wash, accent gradient wash, text colours, and brush and fill swatches.
Tested with scripted events: active palette stored with 10+10 roles; UI builder preview changed from background #F6F2EA / accent #B94E35 to #E9F1F4 / #2448C8, dark switch gave #0B1316 / #6A93F9, Remove restored defaults; poster recolour changed 6 colours, then undo restored them; image studio duotone and wash moved the mean pixel colour toward blue (134,130,128 to 131,144,161 to 75,92,143); logo swatches changed the selected fill; website builder preview background became #E9F1F4.
Not done: whiteboard, illusion lab and client mode do not read the palette; UI/website themes take the palette's colours but not its fonts; "Remove palette colours" leaves the accent; poster recolour only maps colours that came from a palette, not arbitrary custom colours; no live link (changing the Colour lab afterwards needs another Apply); touch and other browsers untested.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Active palette: copied into each tool on Apply, not live-linked; whiteboard, illusion lab and client mode do not use it; poster recolour only maps colours that came from a known palette.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Colour lab: 10-role"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Active palette shared with poster, UI builder, website builder, logo lab and image studio','Prototype','Copied on Apply, not live-linked; whiteboard, illusion lab, client mode not connected'],\n"+a))
