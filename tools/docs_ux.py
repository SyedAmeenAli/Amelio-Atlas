R='C:/amelio_atlas/'
def w(p,t):open(R+p,'w',encoding='utf8').write(t)
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
import shutil;shutil.copy(R+'docs/reference-analysis/REFERENCE_MANIFEST.md',R+'docs/REFERENCE_MANIFEST.md')
w('docs/SEARCH_AND_DISCOVERY.md',"""# Search and discovery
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
""")
w('docs/THEME_SYSTEM.md',"""# Theme system
- Modes: Light, Dark, Auto (follows the device). Control sits in the top bar on every page. Choice is stored in localStorage `atlas.theme` (older values `light` and `dark` still work).
- No wrong-theme flash: a small inline script in `index.html` sets `data-theme` before the app loads.
- Colours come from CSS variables (`--bg`, `--fg`, `--card`, `--bd`...) switched by `[data-theme=dark]`; no component is duplicated for dark mode.
- Transition: where the browser supports the View Transitions API, a circular reveal grows from the button you pressed (650 ms). Otherwise a 300 ms colour fade. With reduced motion on, the switch is immediate.
- Auto mode listens for the device changing between light and dark.
- Artwork inside tools (posters, photographs, logo canvases) keeps its own colours; only the app chrome changes.
- Tested: switch Light, Dark, Auto; reload keeps the choice; the view-transition API exists in the test browser. Not tested: reduced-motion behaviour (the test browser cannot set it), Firefox and Safari, a real first-load flash check on slow devices.
""")
w('docs/UX_SIMPLIFICATION_PLAN.md',"""# UX simplification plan (status)
| Area | Done | Next |
|---|---|---|
| Navigation | Grouped Atlas / Learn / Discover / Create / Projects with icons and labels; Discover gallery added | Collapsible rail; mobile bottom bar; breadcrumbs |
| Search | Live grouped results, type filters, recent and popular, retry, effects/tools/references indexed | Palettes, patterns, boards and projects in the index; virtualised long lists |
| Discover | Infinite masonry/grid/list gallery, filters, boards, open-in-tool | Colour, style and industry filters; related lessons; open-licence API key |
| Theme | Light/Dark/Auto with reveal, no flash | Per-tool accent variants (not needed yet) |
| Logo lab | Pen, edit points, booleans, align and distribute, group | Start screen with concept directions; Simple/Advanced split; offset path, pencil, text to outlines |
| Image studio | Brush, eraser, restore, layer show/hide | Start screen; crop and resize tools; Simple/Advanced split; blend modes, selections |
| All other tools | unchanged | First-use start screens, Simple/Advanced modes, plain-language hints on every technical control |
Rule followed: no existing function removed; the 114 effects are untouched.
""")
w('docs/USABILITY_AUDIT.md',"""# Usability audit
Method: heuristic walkthrough by me of the running app plus your recording (24 sampled frames) and your own comments. Not user research.
| # | Problem | Route | Severity | Status |
|---|---|---|---|---|
| 1 | Labels 10–11 px; mixed fonts | all | High | Fixed in pass 1 |
| 2 | Long numbered menu | nav | High | Fixed in pass 1 (groups, icons) |
| 3 | No way to browse visually; only typed search | Home | High | Discover gallery added |
| 4 | Search showed one flat list without type labels | search | Medium | Fixed (grouped, labelled) |
| 5 | Theme was a single Light/Dark toggle, no system mode | top bar | Low | Fixed |
| 6 | Top bar broke on phones | top bar | Medium | Fixed after testing at 375 px |
| 7 | Tools open straight into a full interface with no starting point | Logo, Image, Poster, UI, Website, Shape | High | **Open** |
| 8 | Technical controls (tracking, feather, easing, roughness) lack plain explanations | most tools | High | **Open** (Image studio and Effects have some hints) |
| 9 | No Simple/Advanced split | most tools | High | **Open** |
| 10 | Home bubbles have no description | Home | Medium | **Open** |
| 11 | Logo lab: many controls at once on the right | Logo | Medium | Open (cards help, no hiding yet) |
""")
w('docs/EDITOR_WORKFLOWS.md',"""# Editor workflows (what exists today)
**Logo lab (vector).** Draw rectangle, ellipse, polygon, star, line, text. Pen tool (P): click for corners, drag for curves, click the first point to close, Enter to finish. Edit points (A): drag points and handles, make smooth or corner, remove handles, delete point; Add point (+): click a path. Shift-click to select several shapes, then Union, Subtract, Intersect, Exclude, or Convert shape to path. Align left/centre/right/top/middle/bottom (to each other, or to the canvas for one shape or with To canvas), Spread across/down for three or more, Group and Ungroup (click a member to select the group; dragging moves the group; Delete removes it). Undo/redo, grid and snap, clear-space and size tests, export SVG, black SVG, PNG 1024, project JSON; project saves to the browser.
**Image studio.** Adjustments, presets, crop, text, brush, eraser (real transparency), restore, undo/redo, layer show/hide, PNG export, project save.
**Not built from the brief:** pencil, offset path, outline stroke, artboards, join/split paths, Figma-style frames, components, auto layout, prototype links, selections and blend modes.
""")
w('docs/USABILITY_TEST_REPORT.md',"""# Usability test report
No real users were tested. These are my own task walkthroughs in the browser, done with scripted clicks, so they show whether a path works, not whether a beginner would find it.
| Task | Result |
|---|---|
| Search “glass”, see grouped results, open one | Works: grouped by type, arrows and Enter work, recents saved. “glass” returned book pages, a task, a resource but no effect named glass (none exists among the 114 names) |
| Search “button hover” then open an effect | Works; the Effects lab opens with the effect name in its search box |
| Open Discover, scroll, load more, no duplicates, open image, save to board | Works: 26 items grew to 104 by scrolling; items unique by id; detail panel and save to Moodboard work |
| Filter by category and layout | Layout and category switch and persist; category “Posters” could not be checked live because Openverse had blocked this network |
| Switch Light, Dark, Auto; reload | Works and persists |
| Logo: draw, pen, booleans, align, group, drag group | Works with simulated mouse events |
| Image studio: brush, erase, restore, export | Passed in the earlier pass |
| Colour palette task, UI screen task, carousel task, spec task | **Not walked through in this pass** |
Open friction I noted: tools still open into full interfaces; control hints are uneven; home bubbles undescribed.
""")
rw('docs/UPGRADE_GAP_MATRIX.md',lambda s:s.replace("| Home | Bubbles, search, stats | Bubbles lack hover descriptions; no “continue where you left off” | – | TODO | – |","| Home | Bubbles, search, stats | Bubbles lack hover descriptions; no “continue where you left off” | Search upgraded (grouped, recents); Discover added to nav | PARTIAL | Search and Discover tested |")+"\n| Discover | Assets page (tabbed search) | No endless visual feed | Infinite masonry gallery with boards and open-in-tool | DONE (rate-limited by Openverse) | Scroll 26→104, detail, save |\n| Theme | Light/Dark toggle | No system mode or transition | Light/Dark/Auto, reveal, no flash | DONE | Switch + reload |\n")
rw('KNOWN_LIMITATIONS.md',lambda s:s+"""
## Usability pass (search, Discover, theme)
- Openverse's anonymous allowance runs out quickly under infinite scrolling; once blocked the gallery shows book pages only until the allowance resets. See docs/SEARCH_AND_DISCOVERY.md.
- Search does not yet index colour palettes, patterns, boards, projects, templates or app screens.
- Reduced-motion theme behaviour and Firefox/Safari were not tested.
- Align and group: rotation is ignored when measuring shapes; moving a group moves the shapes, but text and groups are not treated as one object for rotation or resize.
- Tool start screens, Simple/Advanced modes and plain-language hints on every control are NOT done yet (docs/USABILITY_AUDIT.md items 7–11).
""")
rw('src/pages/Status.tsx',lambda s:s.replace("  ['Logo lab pen tool and point editing'","  ['Discover gallery (infinite masonry, boards, open-in-tool)','Prototype','Book pages always; Openverse images need internet and may be rate-limited'],\n  ['Global search upgrade','Prototype','Grouped results, filters, recents; effects, tools and reference sites indexed'],\n  ['Theme Light/Dark/Auto with reveal','Prototype','Reduced-motion path untested'],\n  ['Logo lab align, distribute, group','Prototype','Simulated-mouse tested; no rotation-aware bounds'],\n  ['Logo lab pen tool and point editing'",1))
rw('AMELIO_FEATURE_STATUS.md',lambda s:s.rstrip()+"\n| Discover gallery | Prototype | docs/SEARCH_AND_DISCOVERY.md |\n| Global search upgrade | Prototype | grouped, filterable |\n| Theme system | Prototype | docs/THEME_SYSTEM.md |\n| Logo align/distribute/group | Prototype | docs/EDITOR_WORKFLOWS.md |\n| Tool start screens, Simple/Advanced, control hints | Not implemented | docs/USABILITY_AUDIT.md 7-11 |\n")
rw('TEST_REPORT.md',lambda s:s+"\n## Usability pass\nSee docs/USABILITY_TEST_REPORT.md. Build and type check pass. Discover: 26→104 items by scrolling, unique ids, detail panel, save to board, layout persistence. Search: grouped results, filters, recents, no-result and effect deep link. Theme: Light, Dark, Auto, reload persistence. Align and group: align left across mixed sizes, group select, group drag, ungroup. Top bar at 375 px fixed after a failing screenshot.\n")
w('API_SETUP.md',"# API setup\nSee SETUP_REQUIRED.md for the optional text-model proxy. The Assets and Discover pages need no key, but Openverse limits anonymous use to a small daily allowance. Registering a free Openverse API client gives a higher limit; it would have to be added through a server-side proxy so the secret stays out of the browser. This is not built. Unsplash and Pexels keys are not used.\n")
