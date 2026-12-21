R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
ROW="['Client mode (presentation export)','Prototype','Pick screens and website pages; get a client deck with the design, plain-language why-it-works, alternatives considered, blank and completed views, a question per item, and an optional technical appendix with measured sizes, targets and contrast. Present full screen; export HTML (selectable text), PDF (flattened pages), PNG ZIP, Markdown handout, JSON. Explanations come from a written library per section type and must be edited per client. Covers library screens and starter-site pages, not every component on its own; no tracked client comments or sign-off'],\n  "
rw('src/pages/Status.tsx',lambda s:s.replace("['Optical-illusion lab'",ROW+"['Optical-illusion lab'",1))
rw('docs/BUILD_PLAN.md',lambda s:s.replace("website builder and optical-illusion lab (prototypes)","website builder, optical-illusion lab and client mode (prototypes)").replace("; client-mode export;",";"))
rw('docs/INFORMATION_ARCHITECTURE.md',lambda s:s.replace("Optical-illusion lab (/illusions),","Optical-illusion lab (/illusions), Client mode (/client),"))
open(R+'KNOWN_LIMITATIONS.md','a',encoding='utf8').write("""
## Client mode
- Works from the 11 UI-builder screens and the pages of the 4 starter websites. Individual components and your own edited builder projects cannot yet be sent to it.
- Explanations are assembled from one written note per section type. They are sensible defaults, not analysis of the client’s business, and must be edited before sending. The jargon avoided is limited to what the notes cover; edited text is not checked.
- Alternatives are the same: one alternative per section type, not tailored.
- PDF pages are flattened pictures (text cannot be selected or searched). The HTML presentation has selectable text; printing it from a browser gives a text PDF.
- Technical appendix numbers come from measuring the design in a hidden browser frame at its device width: sizes, touch targets, text contrast (WCAG AA). They are not a full accessibility audit.
- No comments, approvals or version history from the client; no password-protected sharing; the exported file is simply a file.
- Not tested on touch or in Safari or Firefox.
""")
open(R+'docs/CLIENT_MODE.md','w',encoding='utf8').write("""# Client mode

Route: `/client`. Source: `src/lib/clientDeck.ts` (sources, measuring, slides, exports), `src/lib/clientNotes.ts` (plain-language notes per section type, glossary), `src/pages/ClientMode.tsx`.

## What a deck contains
Cover, contents, then for each chosen item: a clean preview in a phone or browser frame; **why it works** with other options considered and a question for the client; a **blank and completed** comparison (screens use the empty state, pages use placeholder labels); optionally a **technical appendix** page and a **full-length** page; finally a decisions and next-steps page with a short glossary.

## Plain and technical
Client-facing pages use everyday words. Technical content is separate: the appendix page lists measured size, number of sections, text sizes, touch and click targets, text contrast against WCAG AA, corner radius, spacing unit, fonts and accent colour, plus section heights. In the HTML presentation these pages are hidden until the viewer presses “Show technical pages”.

## Editing
Every sentence (purpose, why, options, question) is editable per item. “Reset notes to library text” restores the defaults. Order items with the arrows. Save and load keep the deck in the browser.

## Exports
HTML presentation (single file, fonts and pictures embedded, keyboard navigation, prints one slide per page), PDF (flattened pictures, full-length pages keep their own size), PNG slides in a ZIP, Markdown handout, deck JSON.

## Tests run
A five-item deck (landing, dashboard, studio home, phone login, studio work page) with a full-length page and an edited question. All five exports were opened in Python: the ZIP passes `testzip` with 24 PNGs at 1280 x 720 (the full-length page at its own size); the PDF has 24 pages with a 960 x 540 pt size and one tall page; the HTML has balanced tags, no external URLs and 4 embedded font faces, and contains the edited text; the Markdown and JSON contain all five items. Pages were viewed as images. Presentation mode, arrow keys, Escape, save, load and removal were exercised. A bug found while testing (items added together were never prepared) was fixed, and animated hero text no longer renders invisible.
""")
