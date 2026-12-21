# Search and discovery
## Global search (Ctrl K, or the search bar)
- Index (MiniSearch, built in the browser on first use): book pages, tasks, glossary, resources, fonts, **effects** (de-duplicated by name), **tools** (16 creative and learning pages) and **reference sites** (54).
- Results are grouped by type with a clear label (BOOK PAGE, EFFECT, FONT, TOOL, REFERENCE SITE, TASK, GLOSSARY, RESOURCE), at most four per type, with type filter chips and counts. Tools get a ranking boost; exact and prefix matches rank first, fuzzy matching only fills gaps.
- Keys: arrows move, Enter opens, Shift+Enter shows all results, Esc closes. Recent searches (last six, clearable) and popular searches show when the box is empty. Empty-result and failed-index states with a retry.
- Effects results open the Effects lab with the search already filled in.
- Not indexed yet: gallery images (they are live from Openverse), colour palettes, patterns, saved boards and projects, UI screens and templates.
## Discover gallery (`#/discover`)
- Two sources: AMELIO's 405 book pages (local, always works) and Openverse (live, openly licensed, anonymous). Categories: Everything, Book pages, Posters, Branding, Typography, App and web UI, Photography, Illustration, Textures, Architecture, 3D, Packaging, Editorial.
- Infinite loading: an IntersectionObserver sentinel 900 px before the end loads the next batch (24 book pages or 20 Openverse images); a Load more button is always there for keyboard users; duplicates are dropped by id; loading is guarded so it cannot loop; after an error automatic loading stops until Retry.
- Layouts: masonry (tiles placed by known aspect ratio so nothing jumps), uniform grid, list. Layout and category are remembered. Filters: category, search text, shape (portrait/landscape/square) and licence use (Openverse only).
- Each tile: image, title, creator, licence, Save. Detail panel: large image in its own proportions, credit, licence link, original source, copy credit, more like this, save to a named board, and links to the tool that fits.
- Boards share the `atlas.boards` store with the Assets page and keep link and credit only.
## Honest limits
- Openverse's anonymous allowance is small (it told me about 1,000 requests a day; during testing I used it up and it blocked this network for about a day). Infinite scrolling uses one request per 20 images. When blocked the gallery says so, keeps showing book pages and stops retrying. A free Openverse key would raise the limit; it is not wired in (see API_SETUP.md).
- Few app screenshots or website designs are openly licensed, so App & web UI and 3D are weak there. The reference sites list on the Assets page covers that.
- No colour, style or industry filters; no dominant-colour palette; no similar-image or lesson links beyond "more like this".
- Opening a tool from a gallery image opens the tool blank; images are not imported.
