# PDF audit — AMELIO Design Encyclopedia v2.1

Source: `public/source/AMELIO_Design_Encyclopedia.pdf` (unchanged copy). 405 pages, all A4. Manifest: `AMELIO_PDF_PAGE_MANIFEST.csv` (also `data/book-pages.json`).

## Method
Per page: text and footer were extracted with PyMuPDF; the footer gives section ("Part X" / "Appendix X") and printed folio; the header is a fallback; the title is the largest-font span in the top 55% of the page. Pages the rules could not label were fixed by sequence inference, structural rules (a part opener precedes a part's first folio) and a short list of manual overrides in `tools/final.py`. Nothing was silently renumbered: `pdfPage` (physical) and `printedFolio` are separate columns and `folioSource` records how each folio was obtained.

## Folio sources (405 pages)
printed 373 · structural (part opener, no folio printed) 12 · front-matter sequence 6 · inferred 5 · hero-lab plate label 4 · in caption 1 · none 4 (cover, inside cover, credits, back cover, interlude).

## Discrepancies found
1. **Contents says 25 pages per part; the physical counts differ.** Actual physical page counts include part openers and interludes: Part I 26, II 26, III 27, IV 26, V 27, VI 25, VII 26, VIII 30, IX 26, **X 16**, **XI 11**, XII 25. Parts X and XI are shorter than the pattern.
2. **Printed folios ≠ PDF page index.** E.g. printed folio 001 is PDF p.31. The Atlas always shows both.
3. **12 part openers carry no printed folio** (marked `divider`, folioSource `structural`).
4. **5 folios inferred** from neighbours (listed in the CSV with folioSource `inferred`).
5. **Hero-lab plates (pp.239–242)** are labelled by their plate captions, not a numeric folio.
6. **The PDF has no outline/bookmarks and 0 internal hyperlinks**, so navigation in the Atlas is built from the manifest, not from the PDF.
7. **8 of 77 reference sources were never machine-readable** (Appendix F records them as "NOT ANALYSED"); 34 Appendix A sites are listed but unverified.

## Not verified
Page titles for a handful of interludes are editorial overrides, not extracted text. Text search uses the first 5,000 characters per page.
