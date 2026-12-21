# Asset sources
| Source | Used for | Access | Terms to respect |
|---|---|---|---|
| Openverse API (api.openverse.org) | Photos, illustration, art | Anonymous, 20 per page, rate limited | Each result has its own Creative Commons or public-domain licence; credit text is shown and exportable |
| Wikimedia Commons API | Free media | Anonymous | Licence and author come from each file’s metadata; open the file page to confirm |
| Iconify API | Icons | Anonymous | Licence differs per icon set; shown on each icon |
| Unsplash, Pexels | Listed only | Need API keys | Not connected |
Saved boards keep: title, creator, licence, source link, thumbnail address. They do not copy files. Thumbnails are loaded from the provider each time.
Bundled sample photos used in the Image studio carry credits in the app (Unsplash Licence).

## Code dependency
paper.js 0.17.0 (MIT) is used for Logo lab boolean operations. Licence text ships inside the package.
fontkit 3.1.1 (MIT) is used to read the bundled woff2 fonts and extract glyph outlines for vector PDF export. It loads only when you export a vector PDF.

## Master redesign additions
- Fonts (bundled, offline): Geist (SIL OFL 1.1), IBM Plex Mono (SIL OFL 1.1).
- Trends and case-study facts are summarised from Wikipedia, GOV.UK design principles, the GOV.UK Design System, and standardsmanual.com; every URL is listed on its page with a review date (2026-12-21). No text is copied wholesale and no images from those sites are used.
- Home and curated boards use pages of the AMELIO Design Encyclopedia (own work).
- Open images in the gallery come from Openverse and Wikimedia Commons at run time; each card shows creator, licence and source. Third-party reference screenshots supplied with the brief were research only and are not used in the product.

## Homepage images (added 2026-12-21)
Discovered via Wikimedia Commons (not Google Images; Google results are not licences). Stored locally in `public/img/`, resized and cropped to WebP.
| File | Subject | Creator | Licence | Source | Change |
|---|---|---|---|---|---|
| arch-intro.webp | Arches inside the Qutb Shahi mosque, Hyderabad | The Wandering Angel | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Qutb_shahi_mosque_arch.jpg | Cropped, resized |
| cultural.webp | A domed Qutb Shahi tomb, Hyderabad | Tejaswini 0807 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Qutb_shahi_Tombs_5.jpg | Cropped, resized, greyscale. Share-alike applies to this adapted file. |
| chair.webp | Black tubular-steel chair with a cane-pattern seat | Antonio Borrillo | CC0 | https://commons.wikimedia.org/wiki/File:Chair.JPG | Cropped, resized |
All other homepage artwork (cube, cursor, cat, globe, paper bird, colour strip, starburst, binoculars, books, pen, wave, archive box, colour wheel, grid, sheets, tote bag, moon and dunes) is original SVG drawn for AMELIO in `src/components/HomeArt.tsx`. Credits are repeated in the homepage footer.

## Fonts (added in the unification pass)
| File | Family | Licence | Source |
|---|---|---|---|
| public/fonts/archivo-latin-wght-normal.woff2 | Archivo (variable, weights 100–900, Latin) | SIL OFL 1.1 | `@fontsource-variable/archivo` 5.3.1 (npm) |

## Image Studio sample photographs
Reused from earlier assets, Unsplash Licence: `type_blocks.jpg` (Fabio Santaniello Bruun), `p_shelf.jpg` (Bruno Martins), `u_I_door_1.jpg` (Zeno). The six task cards crop or process copies of these; originals are never overwritten. Credit is shown in the editor status bar.
