import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 10 \|.*$",s,re.M)
s=s.replace(m.group(0),m.group(0).replace("Section library with wireframes, category and goal wizard, responsive preview, sitemap view","Category and goal wizard, navigation-pattern guide, CMS/data mapping, image-direction samples").replace("Starters, pages, sections, preview, HTML export","Starters, pages, sections, section library (wireframe, filled, phone views and guidance), sitemap, preview, HTML export"))
s+="""
### Phase 10: section library (20 Dec 2026)
New Library tab in the website builder (`src/components/SectionLibrary.tsx`, `src/lib/sectionInfo.ts`). 20 sections grouped as Navigation, Opening, Explain, Proof, Decide and Act/close, searchable. Choosing one shows a blank wireframe, a filled example and a 393 px phone view, rendered live with the site's theme, plus eight guidance lines (purpose, copy, hierarchy, type, grid and spacing, image direction, interaction, on a phone) and the existing why-it-works and accessibility notes. The hero has its ten compositions selectable. "Add filled example" and "Add blank" insert after the selected section (undoable).
Three sections were missing from the brief's list and are new: Announcement bar, Process / how it works, and Mega menu (built on details and summary, so it works from the keyboard without scripts).
Tested in the embedded browser: 20 items, three iframes per section, process rendered 4 steps in all views, wireframe showed bracketed labels, search for "pric" found Pricing, adding Process, Mega menu and an editorial hero grew the page from 8 to 11 sections and undo took it to 10; mega menu blank used bracketed brand text; the phone view and guidance rendered correctly in screenshots.
Not done: category and goal wizard, a navigation-pattern explainer (header, sidebar, tabs, bottom nav, drawer, breadcrumbs), CMS and data mapping, image-direction sample pictures, mega-menu Escape-to-close and mobile accordion behaviour in the exported page (CSS stacks it; no script), per-section copy generated for the site's category. The sitemap view and section inventory export already existed.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Website section library: guidance text is general, not tailored to the chosen site category; mega menu has no Escape-to-close script; no category/goal wizard yet.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Image studio: adjustment layers"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Website builder: section library (20 sections, wireframe/filled/phone views, guidance)','Prototype','No category wizard or navigation-pattern guide yet'],\n"+a))
