# Usability audit
Method: heuristic walkthrough by me of the running app plus your recording (24 sampled frames) and your own comments. Not user research.
| # | Problem | Route | Severity | Status |
|---|---|---|---|---|
| 1 | Labels 10–11 px; mixed fonts | all | High | Fixed in pass 1 |
| 2 | Long numbered menu | nav | High | Fixed in pass 1 (groups, icons) |
| 3 | No way to browse visually; only typed search | Home | High | Discover gallery added |
| 4 | Search showed one flat list without type labels | search | Medium | Fixed (grouped, labelled) |
| 5 | Theme was a single Light/Dark toggle, no system mode | top bar | Low | Fixed |
| 6 | Top bar broke on phones | top bar | Medium | Fixed after testing at 375 px |
| 7 | Tools open straight into a full interface with no starting point | Logo, Image, Poster, UI, Website, Shape | High | Fixed: start screens on 6 tools |
| 8 | Technical controls (tracking, feather, easing, roughness) lack plain explanations | most tools | High | **Open** (Image studio and Effects have some hints) |
| 9 | No Simple/Advanced split | most tools | High | Partly fixed: Simple/Advanced on 6 tools (hides panels, not individual fields) |
| 10 | Home bubbles have no description | Home | Medium | **Open** |
| 11 | Logo lab: many controls at once on the right | Logo | Medium | Open (cards help, no hiding yet) |

**Control hints (done, first version):** about 85 plain-language explanations (what it does, range/unit, a suggestion) appear from a small ? badge on labelled controls. Hover or focus shows it; click the badge to pin; Esc closes. Colour lab controls are not inside labels and have no hints; Client mode form fields have none.

**Home page (done, first version):** each bubble now says what it does in plain words (for example “Make a logo”) and shows a one-sentence description on hover or keyboard focus; a dark label plate fixes unreadable text over page images; a “What do you want to do?” row links to six goals; a “Continue working” row appears only when a project is saved in this browser (Logo, Image, Poster, UI, Website). Touch screens do not show the hover sentence (the aria-label carries it).

**Whiteboard:** added as a Create tool with a start screen, Simple/Advanced (minimap and flow checker are Advanced) and unsaved-edit warning.
