# PDF.js book viewer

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
