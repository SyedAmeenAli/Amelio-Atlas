import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 11 \|.*$",s,re.M)
s=s.replace(m.group(0),"| 11 | Poster, social, client mode | Partially implemented | 25 poster families, bleed and crop marks, reference overlay, iteration compare, carousel roles and swipe preview, baseline grid, contrast check, client deck | Per-platform carousel limit checks, vector PDF, on-canvas bleed preview, animated motion export |")
s+="""
### Phase 11: missing families and swipe preview (20 Dec 2026)
- Five families added, making 25: Fashion, Architecture (line-drawn plan with ticks and a data table), Illustrated (flat shapes), Motion poster (a designed key frame with echo copies and a trail; no animation is exported), International Typographic Style (modular 6 by 8 grid). Each has a blank grid, filled example and the full guidance set.
- Swipe preview (Page area, shown when there is more than one page): a phone frame with the next slide peeking in, drag to swipe (20% threshold), arrow buttons, dots, left and right arrow keys, slide counter and role.
Tested: 25 families listed; the five new ones inspected on a contact sheet and one overlap (facts over the circle in the International layout) fixed; swipe: hidden with one page, drag left advanced, drag right went back, a small drag stayed, buttons reached the end and disabled Next, dots and keys worked; screenshot showed slide 4 with the next peeking. Drag was driven by scripted pointer events, not a real finger.
Not done: animation of the motion poster, per-platform swipe behaviour, touch device testing.
"""
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="Poster: 20 families (blank + example), bleed and crop marks, reference overlay, iteration compare, carousel roles','Prototype','Not PDF/X; 5 named families and swipe preview missing'"
assert s.count(a)==1
wr(p,s.replace(a,"Poster: 25 families (blank + example), bleed and crop marks, reference overlay, iteration compare, carousel roles, swipe preview','Prototype','Not PDF/X; motion poster is a still frame'"))
