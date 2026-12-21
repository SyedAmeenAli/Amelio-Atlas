# Feature status (mirrors /#/status)
| Feature | State | Notes |
|---|---|---|
| Page manifest | Done | 405 pages; 5 inferred folios |
| Book viewer | Done, browser-tested | PDF.js reader with text layer and find; WebP picture reader as fallback. See docs/PDF_VIEWER.md |
| Search (Ctrl K) | Done, tested with "Fitts" | MiniSearch |
| Task finder / Explore / Glossary / Resources / Specs | Done, load-tested | |
| Effects lab | Done (counts met) | 67 buttons, 43 transitions, 4 text effects; all 43 transitions script-tested; button hovers hand-checked on a sample |
| Typography | Done, load-tested | 124 OFL fonts; weight axis only |
| Colour lab | Done, load-tested | CMYK is approximate |
| Logo lab | Prototype | SVG + PNG export verified valid; no pen tool |
| Shape lab | Prototype | GLB verified (header + re-import); 3D preview needs WebGL |
| Image studio | Prototype | No layers/masks |
| Poster & social studio | Prototype | 8 templates, 25 size presets, carousel, PNG/JPEG/WebP/SVG/PDF/ZIP exports verified valid (small canvas). See docs/SOCIAL_SIZES.md |
| UI / UX builder | Prototype | 35 components, 11 screens, review views, HTML/CSS/tokens/PNG/PDF export. See docs/UI_BUILDER.md |
| Website builder | Prototype | 4 starters, 14 sections, 10 hero compositions, sitemap, checks, static site ZIP export. See docs/WEBSITE_BUILDER.md |
| A–Z index, AI features | Not started | |
| Assistant (text AI) | Prototype | Local tools verified; model path verified only against a stand-in server, not a real provider. See docs/AI_ASSISTANT.md |
| Assets & references | Prototype | Live search of three open sources; see ASSET_SOURCES.md |
| Effects filters and detail | Prototype | 7 filter facets over 114 demos |
| Image brush/eraser | Prototype | Real alpha erase; fixed layer stack |
| Upgrade phase 1 gap matrix | Done | docs/UPGRADE_GAP_MATRIX.md lists what is still TODO |
| Discover gallery | Prototype | docs/SEARCH_AND_DISCOVERY.md |
| Global search upgrade | Prototype | grouped, filterable |
| Theme system | Prototype | docs/THEME_SYSTEM.md |
| Logo align/distribute/group | Prototype | docs/EDITOR_WORKFLOWS.md |
| Tool start screens (6 tools) | Prototype | docs/UX_SIMPLIFICATION_PLAN.md |
| Simple/Advanced modes (6 tools) | Prototype | panel-level only |
| Plain-language control hints | Prototype | ~85 hints, label-matched |
| Home bubble descriptions, goals row, Continue working | Prototype | docs/USABILITY_AUDIT.md |

| Start here page + tool directory | Prototype | #/start; see docs/PHASE_LOG.md for the 13-phase map |

| First-use tour, save-state indicator and leave warnings | Prototype | estimated dirty state; see docs/PHASE_LOG.md |

| Design lessons (12) | Prototype | #/learn; see docs/PHASE_LOG.md |

| Whiteboard (infinite canvas, connectors, templates) | Prototype | #/board; single-user |
| Phase 12 QA pass (routes, search, contrast, targets, responsive) | Partly done | One Chromium-based browser, scripted events. No Safari/Firefox, screen reader, real touch device or frame-rate profiling. See TEST_REPORT.md |
| Vector PDF export (Poster, Logo lab) | Prototype | PDF.js comparison only; text is outlines |
| Eyedropper | Prototype | Page picking tested; native screen picking untested |
| Palette from an image + print check | Prototype | OKLab k-means; print flags are rules of thumb |
| Site wizard per-category copy | Prototype | 16 categories; invented sample text |
| Vector paths in 3D lab | Prototype | SVG to extrusion, layer relief, colours; not seen visually |
| Illustration starters | Prototype | 4 editable examples |
