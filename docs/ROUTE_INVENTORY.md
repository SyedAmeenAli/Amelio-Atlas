# Route inventory

Every route renders the same shell: masthead (Explore / Learn / Create / Archive, search, theme), a persistent left rail, then the page. Routes are hash routes (`#/path`). `src/lib/nav.ts` is the single registry; `ALIASES` there redirects old paths with `location.replace`.

| Zone | Canonical route | Page | Aliases that redirect here |
|---|---|---|---|
| Home | `/` | Home | |
| Explore | `/discover` | Inspiration Gallery | `/gallery`, `/references`, `/inspiration` |
| Explore | `/collections` | Collections (tabs: Collections, All saved) | `/library` |
| Explore | `/boards` | Curated Boards | `/curated` |
| Explore | `/trends` | Trends & Insights | |
| Learn | `/rules` | Design Rules | `/design-rules` |
| Learn | `/cases` | Case Studies | `/case-studies` |
| Learn | `/typography` | Typography | `/type` |
| Learn | `/colour` | Colour | `/color`, `/colour-theory` |
| Learn | `/systems` | Design Systems | `/design-systems` |
| Create | `/create` | Studio hub | `/studio`, `/more` |
| Create | `/logo` | Logo Studio | `/create/logo` |
| Create | `/image` | Image Studio | `/create/image` |
| Create | `/uibuilder` | UI / UX Studio | `/ui`, `/uiux`, `/create/ui-ux`, `/create/uiux` |
| Create | `/uibuilder/<projectId>` | UI / UX Studio editor (one project; "not found" state if missing) | none |
| Create | `/poster` | Poster Studio | `/create/poster` |
| Create | `/shape` | Shape & Vector Lab | `/create/shape`, `/create/shapes` |
| Create | `/effects` | Effects & Motion Lab | `/create/effects` |
| Create | `/templates` | Templates | |
| Create | `/board` | Whiteboard | `/whiteboard`, `/create/whiteboard` |
| Archive | `/explore` | Encyclopedia sections | `/encyclopedia` |
| Archive | `/book`, `/resources`, glossary, task finder, client specs, assistant, start, status | Reference tools | |
| My work | projects, `/saved` (palettes and pairings), client mode | | |

Tested in the browser (scripted hash changes): 11 aliases resolve and show the right page.

## Moodboard Studio (added)
| Group | Route | Purpose | Notes |
|---|---|---|---|
| Create | `/moodboard` | Dashboard of project moodboards | Alias `/create/moodboard`, `/moodboards`. One Create item; no masthead item; Collections and Curated Boards are untouched. |
| Create | `/moodboard/templates` | Template picker (structure only) | Website, Brand identity, Mobile app, Product, Poster, Social, Interior, Portfolio, Blank |
| Create | `/moodboard/<id>` | Editor (Canvas and Organise modes) | Full-height workspace like the studios |
| Create | `/trace` | Trace & Vector start screen: three start choices, preset dialog, project list, open project file | Alias `/create/trace`, `/trace-vector`, `/create/trace-vector`, `/vector`. One Create item; no masthead item. |
| Create | `/trace/<id>` | Trace & Vector editor (reference layer + vector layers, Pen / Pencil / Points / shapes / text) | Full-height workspace like the studios |
| Create | `/trace/handoff` | Transient intake for "Open in Trace & Vector" from Moodboard and Logo Studio | Reads one IndexedDB record, creates a project, then redirects to `/trace/<id>` |
| Create | `/logo` | Logo Studio Home: hero, New Logo / Import & Trace, template gallery (8 categories, 18 templates), recent logo projects (rename, duplicate, delete with confirm), legacy project card, lesson links | Alias `/create/logo`. Replaces the old Logo Lab as the default Logo route. |
| Create | `/logo/<id>` | Logo editor: the Trace & Vector workspace in logo mode (Symbol / Wordmark / Tagline layer roles, Preview tab with variants, backgrounds, sizes, quality checks and context surfaces, variant export) | Full-height workspace. Back arrow returns to `/logo`. |
| Create | `/logo/classic` | The earlier Logo Lab, unchanged, so projects saved there still open | Reached from the Home page. Its own "Trace & Vector" button remains. |

| Create | `/image/<id>` | Image Studio editor (full-height workspace, one saved project per id) | none |

## Poster Studio (rebuild)
- `/poster` home, `/poster/<projectId>` editor (full-bleed shell). See docs/POSTER_STUDIO.md.

- `#/shape` Shape & Vector Lab home; `#/shape/<id>` editor (Grid Builder / Vector Mode / 3D Studio tabs). Old `shape-project` save is listed as "Earlier saved shape". See SHAPE_LAB.md.

## Nine-page redesign
- `/effects` Effects Lab (`?q=`, `?cat=`, `?preset=<pid>`). `/templates` Studio Templates (`?studio=Poster|UI / UX|Logo|Whiteboard|Shape`, `?q=`, `?open=<key>`). There is no separate Whiteboard Templates route.
- `/board/<id>` Whiteboard project. `/explore`, `/explore/<I..XII|Appendix-A..F>` Encyclopedia. `/resources?open=<id>`, `/glossary?term=<term>`, `/projects`, `/saved`, `/client`.

## Final report run (2026-12-22)
Checked by script: 30 navigation routes load without a console error; 34 aliases redirect to their canonical route; an unknown path and the removed `/specs`, `/assistant`, `/status` show Not found. Whiteboard templates are `/templates?studio=Whiteboard` (same page, no duplicate). Sidebar collapse state is stored in `atlas.nav.collapsed`. Detail in `docs/AMELIO_FULL_IMPLEMENTATION_REPORT.md` section 4.
