# AMELIO ATLAS
Interactive companion to the 405-page AMELIO Design Encyclopedia.
```
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/ (hash routing, relative base)
```
Rebuild data: `tools/audit.py` → `post.py` → `final.py` → `export_data.py` → `fonts.py` → `assemble.py` (Python 3.13 + PyMuPDF + Pillow; reads sources from the sibling `amelio_v3` folder).
Licences: code is yours; bundled fonts are SIL OFL 1.1 (Fontsource); sample photos are Unsplash-licensed with credit shown in-app. See `KNOWN_LIMITATIONS.md` and `AMELIO_FEATURE_STATUS.md` before relying on any feature.
