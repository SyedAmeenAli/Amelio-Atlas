import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 9 \|.*$",s,re.M)
s=s.replace(m.group(0),m.group(0).replace("auto layout, constraints, free-position canvas","free-position canvas and nested auto-layout frames").replace("still missing: reusable components/instances, variants, ","now has components, variants and screen-level auto layout with per-block resizing; still missing: "))
s+="""
### Phase 9: guided Auto Layout and constraints in the UI builder (20 Dec 2026)
Size tab: "Auto layout" switch per screen (frame). When on, the screen's blocks sit in a flex container: direction (top to bottom or side by side), wrap, gap, side and top/bottom padding, cross alignment and main spacing, with four presets (Stack, Row, Card grid, Centred column) and plain-language help for the term. Selecting a block shows "Resizing in auto layout": Default, Fill space, Hug content or Fixed width (60 to 600 px), align this block, and pin to top or bottom while scrolling.
Stored per frame (`al`) and per block (`lw`, `lfw`, `lsa`, `lpin`); saved with the project, undoable, applied to the live preview, frames view, HTML export, PNG/PDF export and the clickable prototype. A screen with a sidebar keeps its shell and lays out only the main area.
Tested in the embedded browser on the product listing template: off gave full-width stacked blocks; on gave 16px padding; Row put four blocks side by side; Card grid wrapped at 300px columns; gap 40 gave exactly 40px between blocks; Fixed 400 gave a 400px block while the others reflowed; Hug and Fill changed widths; undo worked; save then reload then Open saved restored the layout and block rules; exported HTML contained the layout; switching to an iPhone-size screen reflowed to one column. Found and fixed: HTML export first ignored the layout.
Not done: nested auto layout inside a block, per-block gap/padding, min and max sizes, constraints for a free-position canvas (there is none yet), the website builder (not connected), touch testing.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- UI builder auto layout works at screen level only (blocks are the unit); no nesting, per-block gap or min/max sizes; website builder does not use it.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Shape lab: bevel"
assert s.count(a)==1
wr(p,s.replace(a,"  ['UI builder: guided auto layout (direction, wrap, gap, padding, fill/hug/fixed, pin)','Prototype','Screen level only; no nesting or free canvas'],\n"+a))
