R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
rw('src/pages/Status.tsx',lambda s:s.replace("'Implemented','Uses pre-rendered WebP page images (120 dpi), not PDF.js; original PDF is linked per page'","'Implemented','Default reader is PDF.js (pdfjs-dist 6.5.438, lazy-loaded): real vector page with selectable text layer, clickable links, in-page highlights, whole-book find, contents list. A page-picture reader (WebP, 120 dpi) remains as a switchable fallback. Browser-tested in one environment only; see KNOWN_LIMITATIONS'"))
rw('AMELIO_FEATURE_STATUS.md',lambda s:s.replace("| Book viewer | Done, browser-tested | WebP images, not PDF.js |","| Book viewer | Done, browser-tested | PDF.js reader with text layer and find; WebP picture reader as fallback. See docs/PDF_VIEWER.md |"))
rw('docs/BUILD_PLAN.md',lambda s:s.replace("PDF.js text-layer viewer; ","").replace("client mode (prototypes)","client mode (prototypes); the book viewer now uses PDF.js"))
open(R+'KNOWN_LIMITATIONS.md','a',encoding='utf8').write("""
## PDF.js book viewer
- The 114 MB PDF is opened with range requests, but PDF.js begins with an ordinary request and cancels it once it learns the server supports ranges. On a local server the whole file may arrive before the cancel; on a real host this should be far smaller, but I did not measure it. Hosting must send `Accept-Ranges` and `Content-Range` (the Vite preview does). Without range support the browser downloads the whole PDF before the first page appears.
- The first page of a session takes noticeably longer than later pages while the document opens. Rendering was tested in the in-app browser, which does not deliver animation frames, so I used a timer shim to run it; timing in a normal browser was not measured.
- The PDF has no outline and its 154 links are all external, so the Contents list comes from the atlas page manifest, not from the PDF.
- In-page find highlights whole text fragments, not exact words. Whole-book find searches the extracted text, not the PDF itself, so counts can differ slightly.
- Copying text works from the transparent text layer; text order follows the PDF’s reading order, which for poster-style pages can be odd.
- Not tested in Safari or Firefox, on touch devices or with a screen reader. The text layer is exposed to assistive technology but its reading order was not reviewed.
""")
open(R+'docs/PDF_VIEWER.md','w',encoding='utf8').write("""# PDF.js book viewer

Route: `/book/:pdfPage`. Source: `src/lib/PdfPageView.tsx` (PDF.js page, text layer, links, highlights), `src/pages/Book.tsx` (toolbar, find, contents, reader switch).

Library: `pdfjs-dist` 6.5.438 (Apache-2.0), loaded on demand in its own chunk with its worker; the document is opened once and kept.

## What it does
- Draws the PDF page as vector on a canvas at the chosen zoom (fit page, fit width, zoom steps), sharp up to 2x pixel density.
- Transparent text layer on top: select and copy text, browser find works on the page.
- Clickable link annotations (external links open in a new tab with `noopener`; internal destinations, if a PDF has any, jump to that page).
- Find in book: searches the extracted page text; results list with snippets; opening a result highlights matches on the page.
- Contents: grouped by part from the page manifest (23 parts, 383 entries).
- Switch to “Reader: picture” for the older WebP page images; the choice is remembered. If PDF.js fails to load a page, an error message offers the picture reader.
- Existing features kept: thumbnails, jump by page or folio, bookmarks, copy link, open or download the PDF, full screen, text panel.

## Tests run
Page 18, 300, 10 and 316 rendered with text layers (173 text spans on page 18); 20 external links on page 326 with correct targets and `rel`; find for “moiré” found 2 pages with 1 highlight on page 10; fit width and zoom changed canvas width; contents list built; picture reader switch and back. Canvas pixels were checked for content. Rendering was run with a timer standing in for animation frames because the test pane does not deliver them.
""")
