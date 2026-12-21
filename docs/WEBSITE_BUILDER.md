# Website builder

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
