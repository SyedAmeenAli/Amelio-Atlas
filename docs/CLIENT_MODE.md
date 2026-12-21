# Client mode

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
