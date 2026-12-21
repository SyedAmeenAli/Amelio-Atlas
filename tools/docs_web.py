R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
rw('src/pages/Status.tsx',lambda s:s.replace("['Website builder','Not started','The UI builder can compose landing-page screens, but there is no multi-page site builder'],",
"['Website builder (pages, sections, heroes, sitemap, static export)','Prototype','4 starter sites, 14 page sections and 10 hero compositions, page goals and calls to action, nav and footer built from the page list, wireframe view, sitemap, inventory and checks. Exports a static HTML/CSS site (ZIP, fonts included), sitemap SVG, section CSV, Markdown and JSON, all opened and checked. Not built: video, 3D, image-sequence and cursor-reactive heroes; a CMS; working forms; real images. Contrast was not run on the website starters. Not tested on touch, other browsers or with a screen reader'],"))
rw('AMELIO_FEATURE_STATUS.md',lambda s:s.replace("| A–Z index, website builder, AI features | Not started | |",
"| Website builder | Prototype | 4 starters, 14 sections, 10 hero compositions, sitemap, checks, static site ZIP export. See docs/WEBSITE_BUILDER.md |\n| A–Z index, AI features | Not started | |"))
rw('docs/BUILD_PLAN.md',lambda s:s.replace("Done: poster/social studio and UI/UX builder (prototypes). Next (in order): A–Z index page; website builder; UI/UX","Done: poster/social studio, UI/UX builder and website builder (prototypes). Next (in order): A–Z index page; UI/UX"))
rw('docs/INFORMATION_ARCHITECTURE.md',lambda s:s.replace("Not built yet: A–Z index page, website builder, optical-illusion lab. Poster & social studio (/poster) and UI / UX builder (/uibuilder) are prototypes.","Not built yet: A–Z index page, optical-illusion lab. Poster & social studio (/poster), UI / UX builder (/uibuilder) and Website builder (/website) are prototypes."))
open(R+'KNOWN_LIMITATIONS.md','a',encoding='utf8').write("""
## Website builder
- Structure and design playground, not a CMS. Copy, prices, names and figures are placeholders; images are labelled placeholders. Forms do not send anything.
- Hero compositions built: split, full-bleed, minimal, typographic, wordmark, editorial, circular, orbit, gallery, collage. Not built: video, 3D, image-sequence, cursor-reactive. No focal-point or crop control (there are no real images).
- Sections stack vertically on each page (drag or button reorder). No free canvas, no multi-column layout editing.
- “Blank” sections keep their structure with bracketed placeholder labels; the Wireframe view is a greyscale, monospace restyle, not a separate set of drawings.
- Static export is plain HTML and CSS plus one small script that switches tabs and segmented controls. No sitemap.xml (needs a real domain), no meta images, no analytics, no build step.
- Checks cover slugs, one h1 per page, call-to-action targets, orphan pages and navigation size. They do not check text contrast or images; run the UI builder’s Contrast view on single screens.
- Not tested on touch devices, Safari, Firefox or with a screen reader.
""")
open(R+'docs/WEBSITE_BUILDER.md','w',encoding='utf8').write("""# Website builder

Route: `/website`. Source: `src/lib/siteKit.ts` (14 page sections and hero styles), `src/lib/siteTemplates.ts` (starter sites, resolve, checks), `src/pages/WebsiteBuilder.tsx`. It shares the component engine and theme of the UI builder (`src/lib/uiKit.ts`), so sections also appear there.

## Model
A site has a name, a theme and pages. Each page has a name, slug (file name), goal, primary and secondary call to action (label and target page), a navigation flag and an ordered list of sections. The navigation bar and footer are generated from the page list. Sections whose text is `@primary` or `@secondary` take the page’s call-to-action labels, and their buttons link to the chosen target pages.

## Features
- 4 starter sites (design studio, software product, local venue, blank).
- 10 hero compositions with controls for split ratio, alignment, headline size and width, button style and motion (fade, rise; both stop under reduced-motion).
- 14 page sections: about, features/services, product showcase, portfolio, case study, pricing, testimonials, team, logos, statistics, comparison, FAQ, call to action, contact (plus the 35 UI components). Each can be added as a completed example or as a blank with placeholder labels.
- Views: design, wireframe, sitemap (generated diagram with navigation and call-to-action links), section inventory table; desktop, tablet and mobile preview with working links between pages.
- Page checks: duplicate or invalid slug, empty page, exactly one h1, missing call to action or target, orphan page, no home page, navigation over 7 items.
- Exports: static site ZIP (one HTML file per page, `styles.css`, fonts, `sitemap.md`, `README.txt`), sitemap SVG, section inventory CSV, structure Markdown, project JSON. Save and load in the browser.

## Tests run
All 4 starters opened page by page with no errors and one h1 per page. All 10 heroes inserted. Nav links switched pages in the preview. Drag reorder, undo and blank sections worked. A duplicate slug raised the expected warnings. The ZIP, SVG, CSV, Markdown and JSON from the Software product starter were opened in Python (balanced tags, every internal link resolves, fonts and CSS present), then the extracted site was served locally and the Pricing page rendered with its embedded fonts. The first comparison table had misaligned headers; fixed.
""")
print('ok')
