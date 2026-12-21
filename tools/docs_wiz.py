import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 10 \|.*$",s,re.M)
s=s.replace(m.group(0),m.group(0).replace("Category and goal wizard, navigation-pattern guide, CMS/data mapping, image-direction samples","CMS/data mapping, image-direction sample pictures, wizard copy tailored beyond placeholders").replace("section library (","guided site wizard, navigation guide, section library ("))
s+="""
### Phase 10: site wizard and navigation guide (20 Dec 2026)
- Wizard tab (`src/components/SiteWizard.tsx`, `src/lib/siteWizard.ts`): five steps. Category (16: portfolio, studio, agency, SaaS, startup, e-commerce, fashion, restaurant/hospitality, real estate, fintech, architecture, event, product launch, editorial, documentation, personal brand), goal (7: enquiries, sales, bookings, sign-ups, information, show my work, fill an event), pages (11 page types, each with why it exists and when to skip it; the category pre-ticks a sensible set), visual direction (6: warm editorial, clean product, bold type, calm minimal, dark technical, playful, setting accent, fonts, corners, mode and hero layout), then name and review. Review lists the pages and gives plain warnings (goal has no matching page, more than 8 pages, selling without legal pages, case study without a work page). "Create this site" builds editable pages, sections, main buttons pointing at the goal's page, and the theme; it replaces the site and is undoable.
- Nav guide tab (`src/components/NavGuide.tsx`): nine patterns (header, sticky, mega menu, sidebar, tabs, bottom navigation, breadcrumbs, drawer, footer), each with a live example in the site's theme, when to use, when to avoid, item counts, phone behaviour and accessibility. A small adviser takes the page count and "mostly phone visitors" and suggests patterns. Where a matching section exists, "Add to this page" inserts it.
- Fixed a false warning: legal and case-study pages that are reachable from the footer were reported as orphans.
Tested in the embedded browser: 16 categories, Next disabled until a category is chosen, restaurant pre-selected the bookings goal and Home, About, FAQ, Contact; adding Legal and choosing Dark technical then creating gave five page tabs, dark background #14130F, accent #6A93F9, full-width hero, brand "Saffron Table", main button "Book now"; e-commerce with legal and shop pages ticked warned about missing legal pages; the guide listed nine patterns, suggested a mega menu at 14 pages and a bottom bar for phone-first, rendered eight live examples, and adding a mega menu grew the page from 8 to 9 sections.
Not done: drawer preview (needs script), sticky behaviour in the preview, copy written per category beyond headline, offers and proof labels, CMS and data mapping, image-direction samples, the wizard saving its answers separately from the site.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Site wizard: generated copy is placeholder (headline, three offers, proof label per category); the guide's drawer pattern has no live preview; wizard answers are not saved apart from the generated site.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Website builder: section library"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Website builder: 5-step site wizard (16 categories, 7 goals, 11 page types, 6 looks) and navigation-pattern guide','Prototype','Placeholder copy; no CMS/data mapping'],\n"+a))
