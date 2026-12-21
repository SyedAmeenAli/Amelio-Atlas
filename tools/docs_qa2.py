def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
sec="""
### Phase 12: keyboard alternatives for canvas tools (20 Dec 2026)
Audit found that canvas objects could not be selected without a pointer: Poster and Logo lab had a Layers list, but only in Advanced mode; the Whiteboard had none; the Shape lab grid cells were pointer-only.
- **Poster and Logo lab:** the Layers list now shows in Simple mode too, as a labelled group with a hint (arrow keys move, [ and ] reorder, Delete removes).
- **Whiteboard:** new Objects list (shapes and connectors, Ctrl/Shift for several) with a Delete selected button.
- **Shape lab:** the grid is keyboard operable: one tab stop, arrow keys move between cells, Space or Enter toggles the cell (symmetry applies), each cell announces row, column and filled/empty.
Tested with real key presses in the embedded browser: Shape grid Space/arrows toggled cells (0,0) and (2,1) and focus ended on (2,1); Whiteboard list selected a shape and ArrowRight/ArrowDown moved it by 2 and 1 units; Poster layer list selected the headline and three ArrowRight presses moved x from 108 to 111.
Not done: UI builder was only checked for an existing block list, not with a full keyboard-only build; Image studio layer list already existed; no screen reader was used; reading order and announcements are unverified.
"""
p='docs/PHASE_LOG.md';s=rd(p);wr(p,s+sec)
p='TEST_REPORT.md';s=rd(p);wr(p,s+sec)
p='KNOWN_LIMITATIONS.md';s=rd(p);wr(p,s.rstrip()+"\n- Keyboard access: object lists exist for Poster, Logo lab, Whiteboard and Image studio layers, and the Shape lab grid is keyboard operable. Whiteboard connector endpoints, Logo lab pen nodes and Poster resize/rotate handles still need a pointer (values can be typed in the inspector). Not verified with a screen reader.\n")
p='src/pages/Status.tsx';s=rd(p);a="  ['Phase 12 QA pass"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Keyboard alternatives (Poster/Logo layers in Simple mode, Whiteboard objects, Shape grid)','Prototype','Tested with real key presses in one browser; no screen reader; pen nodes and resize handles still pointer-only'],\n"+a))
