import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
sec="""
### Site wizard: per-category copy (20 Dec 2026)
`src/lib/siteCopy.ts` holds sample copy for each of the 16 wizard categories (portfolio, studio, agency, SaaS, startup, e-commerce, fashion, restaurant, real estate, fintech, architecture, event, product launch, editorial, documentation, personal brand). Each has its own About text and points, statistics, process steps, FAQ, testimonials (headed "Sample quotes (replace with real ones)"), call-to-action title and text, work or menu or programme items, contact details and form fields, journal posts, a case study, and where they apply logos, team, pricing plans, a product grid with prices, and a product showcase. `buildSite` now uses these instead of the generic studio copy on every page it creates; the comparison table columns follow the pricing plan names. The Review step lists what must be replaced before publishing (brand and people names, statistics, testimonials, prices and claims, contact details, legal text).
Tested: all 16 categories created through the wizard UI with their default pages (no errors, no "undefined" or "NaN" in the preview; page text lengths 577 to 1,190 characters on Home). SaaS read through page by page (Product, Pricing with three plans and a matching comparison table, FAQ, Contact): copy was specific to the category throughout.
Not done: only Home was read for 15 of the 16 categories, and the other pages for SaaS; the copy is English only and written in a neutral, India-friendly style (rupee prices on shop categories); the stats, quotes, prices and results are invented and are flagged but not watermarked in the exported site; the "What you get" heading on Home is still generic; no tone variants (formal, playful) yet; the legal page stays a placeholder.
"""
wr(p,s+sec)
p='TEST_REPORT.md';wr(p,rd(p)+"\n## Site wizard per-category copy (20 Dec 2026)"+sec.split('(20 Dec 2026)',1)[1])
p='KNOWN_LIMITATIONS.md';wr(p,rd(p).rstrip()+"\n- Site wizard copy: invented sample text per category (stats, quotes, prices, results are not real and must be replaced; the Review step says so). English only, one tone. Only Home was read for 15 of 16 categories.\n")
p='src/pages/Status.tsx';s=rd(p);a="  ['Palette from an image"
assert s.count(a)==1
s=s.replace(a,"  ['Site wizard: per-category copy (16 categories)','Prototype','All 16 created without errors; invented text, flagged for replacement; only some pages read in full'],\n"+a)
wr(p,s)
open('AMELIO_FEATURE_STATUS.md','a',encoding='utf8').write("| Site wizard per-category copy | Prototype | 16 categories; invented sample text |\n")
s=rd('docs/PHASE_LOG.md')
s2=re.sub(r"^(\| 10 \|.*?)per-category wizard copy,? ?",r"\1",s,flags=re.M)
wr('docs/PHASE_LOG.md',s2)
