# Content schema
- `data/book-pages.json`: `{pdfPage, printedFolio, folioSource, section, partName, kind, title, slug, words, excerpt}`
- `public/data/pages.json`, `text.json`: lean page list and up to 6000 chars of text per page.
- `src/data/atlas.json`: `tasks[{title,part,folio,pdfPage}]`, `glossary[{term,meaning,group}]`, `fonts[{slug,name,cls,files,variable,weights,license,version}]`, `resources[{id,name,url,type,category,description,study,status,checked,source,pdfPage}]`, `firstPage{section→pdfPage}`.
- Browser storage: localStorage `atlas.v1` (bookmarks, recent, notes, palettes, pairs); IndexedDB `atlas/kv` (logo and image projects).
Resource `status` is literal: reachable / unverified / unreachable by script / checked on GitHub API. "Unreachable by script" does not mean dead.
