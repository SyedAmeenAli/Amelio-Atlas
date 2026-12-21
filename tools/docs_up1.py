R='C:/amelio_atlas/'
def w(p,t):open(R+p,'w',encoding='utf8').write(t)
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
w('docs/UPGRADE_GAP_MATRIX.md',"""# Upgrade gap matrix (Phase 0 audit against the master brief and the 4m48s recording)
Recording review: I sampled 24 evenly spaced frames across the 287.6 s video (about every 12 s), not every frame. The brief's own inventory (section 23) was used for what is between those samples.
Status key: DONE this pass · PARTIAL · TODO.

| Module | Existing working feature | Missing / weak | Upgrade | Status | Test |
|---|---|---|---|---|---|
| Whole app | Dark/light editorial UI | Tiny labels (10–11 px), mixed fonts, one long nav list with numeric prefixes | Geist UI font, Instrument Serif headings, Geist Mono labels, 12 px minimum labels, 16 px base; nav grouped Atlas / Learn / Discover / Create / Projects with icon + text | DONE | Visual check; every route renders, no console errors |
| Home | Bubbles, search, stats | Bubbles lack hover descriptions; no “continue where you left off” | – | TODO | – |
| Book | PDF.js reader, find, contents | No links from a page to a tool or template | – | TODO | – |
| Effects lab | 114 live demos, shared timing controls, code | No filters beyond group, no detail view, no presets, no compare | 7 filter facets (device, trigger, material, location, build, difficulty, performance) with live counts, quick filters, detail drawer (how, use, a11y, performance, source, related), compare, saved presets | DONE (114 demos; no new demos added) | Filters, drawer, preset save, compare tested |
| Assets & references | Resources page (128 links) | No image search; screenshot sites not categorised | New page: live Openverse, Wikimedia Commons, Iconify search; licence and credit per result; boards; 54 reference sites with honest status | DONE (needs network) | Live search in all three sources, save to board |
| Image studio | Non-destructive adjustments, presets, crop, text | No brush, eraser, layers | Brush, eraser (real alpha), restore, soft edge, opacity, undo/redo, fixed layer stack with show/hide, strokes saved with project | PARTIAL (no arbitrary layers, no selections, no lasso, no blend modes) | Paint, undo/redo, erase to alpha 0, restore, PNG export alpha |
| Logo lab | Rect, ellipse, polygon, star, line, text, grid, snap, concepts | No pen/Bézier, booleans, node edit, layers panel | – | TODO | – |
| Shape lab | 16×16 grid to 3D, GLB/SVG/PNG/JSON | No vector paths, bevel, twist, materials | – | TODO | – |
| Typography | Specimens, controls, source links | Pairing, glyph coverage, glyph workshop | – | TODO | – |
| Colour lab | Roles, contrast, CSS/JSON | Scales, colour-vision preview, gradients, UI previews | – | TODO | – |
| Poster & social | Artboards, layers, export, project JSON | Poster families, carousel workflow, safe areas | – | TODO | – |
| UI/UX builder | Real HTML screens, modes, states | Guided start, flow builder, state switcher beyond populated | – | TODO | – |
| Website builder | Pages, sections, sitemap, export | Guided steps, richer section library | – | TODO | – |
| Illusion lab | 14 studies | More studies | – | TODO | – |
| Client mode | Deck export | Before/after, spec sheets per page | – | TODO | – |
| Assistant | Local tools plus optional model proxy | – | Done in previous pass | DONE | Previous report |
| Saved | Bookmarks | Boards exist only in Assets page | – | PARTIAL | – |
""")
w('DECISIONS.md',"""# Decisions
1. **Framework unchanged.** Vite + React + TypeScript SPA kept; no rewrite. Every new feature is additive.
2. **Fonts.** Geist (UI), Instrument Serif (headings), Geist Mono (labels). All three are already bundled in `public/fonts`, so no network font loading. Bricolage Grotesque, Plus Jakarta Sans and JetBrains Mono remain bundled because the Typography page offers them as specimens. Geist is bundled in 400 and 700 only, so 500/600 map to those.
3. **Image sources without keys.** Openverse (anonymous, 20 results per page maximum), Wikimedia Commons and Iconify all allow browser requests without a key, so the Assets page needs no server. Unsplash and Pexels need keys and attribution flows and are listed as references only. Nothing is stored except link, credit and thumbnail address.
4. **No “millions of images”.** The Assets page is a live search over those sources, not a bundled library. Counts shown are the source’s own result counts.
5. **Effects count stays honest.** 114 working demos; tags are editorial rules in `src/lib/effectMeta.ts`, flagged as such in the UI. No placeholder effects were added to grow the number.
6. **Eraser design.** Strokes are vectors in frame-relative coordinates; the eraser cuts the photo through an alpha mask or removes paint from the painting layer. Trade-off: strokes do not follow later crop or rotation changes. This is stated in the UI.
7. **Reference sites.** The screenshot’s eight ambiguous tabs get no invented address; they link to a web search. The rest show “address listed” because I did not re-check them.
8. **Order of work.** Foundation, discovery and the most-asked editing gap (eraser) first; pen tool, booleans, 3D shape paths and the larger builder redesigns are next.
""")
w('ASSET_SOURCES.md',"""# Asset sources
| Source | Used for | Access | Terms to respect |
|---|---|---|---|
| Openverse API (api.openverse.org) | Photos, illustration, art | Anonymous, 20 per page, rate limited | Each result has its own Creative Commons or public-domain licence; credit text is shown and exportable |
| Wikimedia Commons API | Free media | Anonymous | Licence and author come from each file’s metadata; open the file page to confirm |
| Iconify API | Icons | Anonymous | Licence differs per icon set; shown on each icon |
| Unsplash, Pexels | Listed only | Need API keys | Not connected |
Saved boards keep: title, creator, licence, source link, thumbnail address. They do not copy files. Thumbnails are loaded from the provider each time.
Bundled sample photos used in the Image studio carry credits in the app (Unsplash Licence).
""")
w('TEST_REPORT.md',"""# Test report — upgrade pass 1 (Chrome-based in-app browser, localhost preview)
| Area | Result |
|---|---|
| Type check and production build | Pass |
| All 23 routes render, no script errors | Pass |
| Nav groups and 23 links | Pass |
| Assets: Openverse photos, Commons, Iconify live search; save to board; board persisted | Pass (needs network). Found and fixed an Openverse 401 caused by asking for more than 20 per page |
| Assets: reference list (54), category and text filter | Pass (counts only) |
| Effects: filters change counts, quick filters, details drawer, save preset, compare two | Pass |
| Image studio: brush, undo, redo, eraser to alpha 0, restore, painting vs photo targets, cursor ring, PNG export alpha | Pass (synthetic pointer events; not tested with real mouse, touch or pen) |
Not tested: Safari, Firefox, touch devices, screen readers, narrow-screen drawer in the new pages beyond one screenshot, large images, the Anthropic path of the Assistant.
""")
w('API_SETUP.md',"# API setup\nSee SETUP_REQUIRED.md for the optional text-model proxy. The Assets page needs no key. Keys for Unsplash or Pexels are not used by this build. If added later, keep them server-side and list them in `.env.example`.\n")
w('.env.example',"# Only the Assistant proxy reads these. Never put keys in the browser code.\nANTHROPIC_API_KEY=\nANTHROPIC_MODEL=claude-sonnet-5-5\nOPENAI_COMPAT_BASE_URL=\nOPENAI_COMPAT_MODEL=\nOPENAI_COMPAT_API_KEY=\nAI_PROVIDER=\n")
rw('src/pages/Status.tsx',lambda s:s.replace("  ['Assistant (ask the book","  ['Assets & references (live Openverse, Commons, Iconify search, boards, 54 reference sites)','Prototype','Needs internet. Results and licences come from each source; AMELIO stores only link and credit. Eight ambiguous screenshot sites have no claimed address. See ASSET_SOURCES.md'],\n  ['Effects lab filters, detail drawer, compare, presets','Prototype','Same 114 demos; tags are editorial rules, not device tests'],\n  ['Image studio brush, eraser, restore','Prototype','Eraser cuts to real transparency. One image with a fixed layer stack; no selections, lasso, blend modes or arbitrary layers. Strokes do not follow later crop or rotation changes'],\n  ['Assistant (ask the book",1))
rw('AMELIO_FEATURE_STATUS.md',lambda s:s.rstrip()+"\n| Assets & references | Prototype | Live search of three open sources; see ASSET_SOURCES.md |\n| Effects filters and detail | Prototype | 7 filter facets over 114 demos |\n| Image brush/eraser | Prototype | Real alpha erase; fixed layer stack |\n| Upgrade phase 1 gap matrix | Done | docs/UPGRADE_GAP_MATRIX.md lists what is still TODO |\n")
open(R+'KNOWN_LIMITATIONS.md','a',encoding='utf8').write("""
## Upgrade pass 1
- Assets search needs internet. Openverse limits anonymous use (100 requests a minute, 1,000 a day when I checked); the page shows its message when limited. Thumbnails are hotlinked from providers.
- Licence filters narrow results but each file’s licence must still be read; the credit text is a helper, not legal advice.
- Reference sites marked “address listed” were not re-checked in this build; some may have moved.
- Effect tags (device, trigger, look, difficulty, cost) are editorial rules applied to the 114 demos. They are not measured on devices.
- The Effects lab still has 114 demos, not thousands. Growing it needs new, original, tested demos or properly licensed ones; no placeholders were added.
- Image studio paint and cut-outs are tied to the current framing. JPEG export turns transparency black. Large strokes lists redraw the whole stack, so very long sessions may slow down.
- Items in docs/UPGRADE_GAP_MATRIX.md marked TODO (logo pen and booleans, 3D shape paths, poster families, flow builder, guided website start, colour scales, glyph workshop, home bubble copy and others) are not built yet.
""")
