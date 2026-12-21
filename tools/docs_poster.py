import re
R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
rw('src/pages/Status.tsx',lambda s:s.replace("['UI/UX builder, website builder, poster/social editors','Not started','Only the hero calculator and the book’s template pages exist'],",
"['Poster & social studio (templates, social/print sizes, carousel, export)','Prototype','8 original templates, 15 social and 10 print presets with source notes, carousel pages, drag/resize/snap, 124 fonts, uploads. PNG/JPEG/WebP/SVG/PDF/ZIP exports checked as valid files at 320×400. Social sizes were read from official pages through search, not opened in a browser: see docs/SOCIAL_SIZES.md. No CMYK, bleed or crop marks; PDF pages are flattened images. Not tested on touch or with a screen reader'],\n['UI/UX builder, website builder','Not started','Only the hero calculator and the book’s template pages exist'],"))
rw('AMELIO_FEATURE_STATUS.md',lambda s:s.replace("| A–Z index, UI/UX builder, website builder, poster/social, AI features | Not started | |",
"| Poster & social studio | Prototype | 8 templates, 25 size presets, carousel, PNG/JPEG/WebP/SVG/PDF/ZIP exports verified valid (small canvas). See docs/SOCIAL_SIZES.md |\n| A–Z index, UI/UX builder, website builder, AI features | Not started | |"))
rw('AMELIO_GAPS_AND_CONFLICTS.md',lambda s:s.replace("- Brief asks for verified Instagram/social sizes: not built, because sizes must first be verified from official documentation.",
"- Social sizes: built, from official help pages as reported by web search on 2026-12-19 (pages not opened in a browser). Official pages disagree in places (Instagram 3:4 vs 4:5, LinkedIn 628 vs 627, X old vs new, YouTube 1280×720 vs 3840×2160). Each preset carries its note and source. Re-check before production."))
rw('docs/BUILD_PLAN.md',lambda s:s.replace("Next (in order): A–Z index page; poster/social studio (verify sizes from official docs first); UI/UX","Done: poster/social studio (prototype). Next (in order): A–Z index page; UI/UX"))
rw('docs/INFORMATION_ARCHITECTURE.md',lambda s:s.replace("Not built yet: A–Z index page, UI/UX builder, website builder, poster/social studio, optical-illusion lab.","Not built yet: A–Z index page, UI/UX builder, website builder, optical-illusion lab. Poster & social studio is a prototype at /poster."))
open(R+'KNOWN_LIMITATIONS.md','a',encoding='utf8').write("""
## Poster & social studio
- Exports are RGB. No CMYK, bleed, crop marks or colour profiles, so it is not print-ready for a press.
- PDF pages are flattened JPEG images: text is not selectable and files can be large at 300 dpi.
- Browser canvas limits cap raster exports (about 16,000 px a side or 60 megapixels); the app reduces the size and says so. A1 at 300 dpi is reduced. SVG is not limited.
- Social specs change. They were read from official pages through search results on 2026-12-19; the pages were not opened. Check docs/SOCIAL_SIZES.md and the live page before production.
- The Story safe zone is Meta's carousel-ad guidance, not a rule for organic Stories. TikTok has no drawn safe zone and no verified static-image spec.
- Text is wrapped by canvas measurement; rotated text resizing is approximate. No multi-select, grouping, snapping between objects, or inline text editing (edit in the inspector).
- Not tested on touch devices, Safari, Firefox or with a screen reader.
""")
open(R+'docs/SOCIAL_SIZES.md','w',encoding='utf8').write("""# Social and print sizes in the Poster studio

Source of truth: `src/lib/posterData.ts`. Method: official help pages were searched on 2026-12-19 and the figures were taken from the search results for those pages. The pages themselves were not opened in a browser, so treat every row as "reported" and check the live page before production.

| Preset | Size | Status | Source and note |
|---|---|---|---|
| Instagram feed 4:5 | 1080×1350 | conflict | help.instagram.com/1631821640426723. Feed range 1.91:1 to 4:5; another page says 3:4 is the tall limit. 4:5 is inside both |
| Instagram feed 1:1 | 1080×1080 | reported | same page |
| Instagram feed 1.91:1 | 1080×566 | reported | same page |
| Instagram Story / Reel 9:16 | 1080×1920 | reported | facebook.com/business/help/2222978001316177 (1080×1920 recommended, 600×1067 min). Safe zone 14% top, 20% bottom is Meta's carousel Stories ad guidance, applied as an assumption |
| Facebook 1:1, 4:5 | 1080×1080, 1080×1350 | reported | facebook.com/business/ads-guide/update/image. 1440×1800 is also recommended for 4:5 |
| LinkedIn 1.91:1 | 1200×628 | conflict | LinkedIn ad spec says 628, other pages 627 |
| LinkedIn 1:1, 4:5 | 1200×1200, 720×900 | reported | linkedin.com/help/lms/answer/a426534 |
| X 1:1, 16:9, 4:5 | 1080×1080, 1920×1080, 1440×1800 | reported | help.x.com creative ad specs. Older pages gave 1200×1200 and 1200×628 |
| Pinterest 2:3 | 1000×1500 | reported | help.pinterest.com/en/article/review-pin-specs (old page) |
| YouTube thumbnail | 1280×720 | conflict | support.google.com/youtube/answer/72431 suggests 3840×2160, minimum width 640. 1280×720 comes from Google Ads specs |
| TikTok 9:16 | 1080×1920 | reported | Video ad spec (min 540×960). No static-image spec verified. No safe zone drawn |
| A6, A5, A4, A3, A2, A1 | ISO 216 | standard | Paper sizes, not platform specs |
| US Letter, Tabloid, 18×24, 24×36 in | | standard | Common US sizes |

Rows marked "conflict" have a note in the app explaining which value was chosen. Nothing here is a guarantee that a platform will accept or will not crop an image.
""")
print('ok')
