import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
p='docs/PHASE_LOG.md';s=rd(p)
m=re.search(r"^\| 11 \|.*$",s,re.M)
s=s.replace(m.group(0),"| 11 | Poster, social, client mode | Partially implemented | 8 layouts, 20 poster families, bleed and crop marks, reference overlay, iteration compare, carousel roles, baseline grid, contrast check, client deck | 5 named families (fashion, architecture, illustrated, motion, International as a separate entry), swipe preview, social-specific carousel exports checks, vector PDF, on-canvas bleed preview |")
s+="""
### Phase 11: poster families, print marks, helpers (20 Dec 2026)
- Families tab (`src/lib/posterFamilies.ts`, `src/components/PosterFamilies.tsx`): 20 original layouts: Swiss modernist, Bauhaus-inspired, Constructivist, Brutalist, Editorial, Luxury minimal, Typographic, Music/event, Cinema/culture, Exhibition, Risograph, Vintage, Geometric, Hospitality, Product launch, Corporate, Infographic, Indian heritage-inspired, Photo-led, Maximal collage. Each has a blank grid and filled example (both previewed), purpose, audience, type hierarchy, grid and margins, font pairing, palette, image direction, composition, print/digital notes, common mistakes and alternatives. Blank grid turns on the column grid and margin guide. Layouts are built from shapes and type only; nothing copies an existing poster.
- Bleed and crop marks (print sizes only): 3 or 5 mm bleed, optional crop marks. Shapes and photos touching the page edge are stretched into the bleed; the page colour fills the bleed; a white slug holds the marks. Works for PNG, JPEG, WebP, SVG and PDF; the PDF gets TrimBox and BleedBox. It is not a PDF/X file and has no colour management or registration colour.
- Reference overlay per page (opacity, scale, position, show, lock, remove), drawn above the design and never exported.
- Baseline grid with adjustable step; contrast ratio for selected text against the page colour (WCAG AA wording; flat backgrounds only).
- Carousel: "Make hook-to-CTA carousel" (Hook, Context, Teach, Example, Call to action), a role per slide, and checks (first is Hook, last is Summary or Call to action, at least 4 slides, one Hook). Roles show in thumbnails' labels.
- Iterations: save a page as an iteration, compare any two (including current) side by side, restore.
- Fixed an existing bug: uploading a small image (under 2 MB, up to 2400 px) failed with "Could not read that image" because the temporary URL was revoked before it was read.
Tested in the embedded browser: 20 families listed; every family applied with both blank and filled previews; contact sheet inspected visually and four overlaps fixed (Brutalist headline, Exhibition dates, Corporate figures, Indian medallion/title); A4 + Music/event with 3 mm bleed and marks exported a 1346x1860 PNG whose slug was white, bleed carried the background and the edge-touching strip, and marks were drawn; SVG had 8 mark lines and the extended viewBox; PDF at 5 mm had MediaBox 657.64x904.25 pt, TrimBox 595.28 wide and a BleedBox; an XML error in the marks markup (attribute without a value) was found by the failing PDF export and fixed; overlay add, opacity, scale, hide, lock and absence from export passed; reference survived save and load; baseline lines drew; contrast read 16.2:1; carousel roles and warnings behaved; compare showed two different pages and restore worked.
Not done: fashion, architecture, illustrated and motion families; International Typographic as a separate entry; swipe preview; on-canvas bleed preview; drag handles for the reference; PDF/X; checking each platform's carousel limits; touch input; real print proofing.
"""
wr(p,s)
p='KNOWN_LIMITATIONS.md';s=rd(p)
s+="\n- Poster bleed/crop marks: approximate print aid, not PDF/X; only shapes and photos touching the edge are extended; gradient backgrounds extend with a slightly stretched gradient; exports are flattened images. Reference overlay is moved with sliders, not by dragging.\n"
wr(p,s)
p='src/pages/Status.tsx';s=rd(p)
a="  ['Website builder: 5-step site wizard"
assert s.count(a)==1
wr(p,s.replace(a,"  ['Poster: 20 families (blank + example), bleed and crop marks, reference overlay, iteration compare, carousel roles','Prototype','Not PDF/X; 5 named families and swipe preview missing'],\n"+a))
