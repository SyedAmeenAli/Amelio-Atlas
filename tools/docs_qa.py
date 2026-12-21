import re
def rd(p):return open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
sec="""
### Phase 12: integration, accessibility, performance and QA pass (20 Dec 2026)
What was run, in one embedded Chromium-based browser with scripted events (no Safari, no Firefox, no touch hardware, no screen reader, no real users):
- **Route crawl, desktop:** all 27 routes plus an unknown route, with `window.onerror`, unhandled rejections and `console.error` captured. No errors except Three.js logging that WebGL is unavailable (Shape lab shows its fallback message). Audited per route: images without alt (0), buttons/links/inputs without an accessible name (0), duplicate ids (0), a main landmark on every route, skip link present.
- **Tool pages after the start screen:** Poster, Logo, Shape, UI builder, Whiteboard and Website builder re-audited with a blank project open: 0 unnamed controls, no unlabelled SVG or canvas.
- **Fixed:** /book had no h1 (visually hidden h1 added); /specs had two h1 (the sample preview heading is now h2); no-result search page showed only "0 results" (now explains and links to Task finder, Discover, Glossary, Explore); tag text contrast (white on coloured fill, 2.9:1 → darker fill); nav glyph contrast; small targets (selects 28 px minimum, ranges 24 px, checkboxes 18 px, 40 px on coarse pointers); sideways scroll at 375 px on /specs, /typography and /status.
- **Responsive:** 375 px and 768 px, all main routes and the tool pages with a blank project open: no horizontal overflow after the fixes. Mobile menu button present at 375 px.
- **Search:** exact (kerning, typography), typo (tyopgraphy, glasmorphism found Glassmorphism), multi-word (golden ratio, 117 hits for "bento grid"), no result (zzqqxx), and Ctrl+K palette: open, type, ArrowDown, Enter navigated to the page, Escape closed.
- **Performance:** a fresh load of Home transfers about 164 KB over 16 requests, 2 font files, no PDF request; the 3D, PDF.js and tool code load only on their routes. The Effects page renders 165 live demos; `content-visibility:auto` now lets the browser skip off-screen cards (page height 33,370 → 29,742 px estimated; scroll layout checked). Frame-rate and render-time numbers were not measured: the test pane stops animation frames when hidden.
- **Reduced motion and keyboard:** CSS reduced-motion rules and a visible 3 px focus ring are present; the Effects lab has its own reduced-motion preview switch. Not tested with an operating-system setting or a real keyboard-only run through every tool.
"""
p='docs/PHASE_LOG.md';s=rd(p)
s=re.sub(r"^\| 12 \|.*$","| 12 | Integration, a11y, performance, QA | Partly done (first QA pass) | `TEST_REPORT.md` Phase 12 section | Cross-browser, screen-reader, real-device, frame-rate and full keyboard-only testing; canvas layer-list alternative; worker-based image ops; gallery virtualisation beyond content-visibility |",s,flags=re.M)
wr(p,s+sec)
p='TEST_REPORT.md';s=rd(p);wr(p,s+"\n## Phase 12 QA pass (20 Dec 2026)\n"+sec.split('\n',2)[2])
p='KNOWN_LIMITATIONS.md';s=rd(p)
wr(p,s.rstrip()+"\n- Phase 12 QA: tested only in one embedded Chromium-based browser with scripted events. Not tested in Safari or Firefox, with a screen reader, on real touch devices, or with an operating-system reduced-motion setting. No frame-rate profiling. Canvas-based tools have a labelled canvas but no full layer-list alternative in every tool. Contrast was measured on text over flat colours; text over images and user-chosen colours was not. Flashing and high-frequency patterns were not audited demo by demo. Search has no entry for terms the book does not contain (for example 'bento').\n")
p='src/pages/Status.tsx';s=rd(p)
a="  ['Image studio: clipping groups"
assert s.count(a)==1
s=s.replace(a,"  ['Phase 12 QA pass (routes, search, contrast, targets, responsive)','Partly done','One Chromium-based browser, scripted events. No Safari/Firefox, screen reader, real touch device or frame-rate profiling. See TEST_REPORT.md'],\n"+a)
wr(p,s)
