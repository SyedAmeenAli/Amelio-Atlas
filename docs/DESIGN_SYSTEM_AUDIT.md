# Design system audit

## Before
- Home forced its own light paper tokens; Gallery had a private 280 px sidebar; both skipped the shared shell.
- Default theme was "system", so Home looked light while other routes looked dark.
- Many font families were declared and used: Geist, Inter, Bricolage, Plus Jakarta, Newsreader, Caveat (cursive) and others. Several rules used italic serif.
- Archivo was bundled only as Archivo Black.
- Logo Studio starter cards used generated green gradients.

## After
- `src/tokens.css` is the only token source: `--page-bg --surface --surface-raised --surface-muted --text-* --border* --accent --accent-soft --highlight --success --danger`, light and dark. Legacy variable names are aliases of these.
- Default theme is Light, persisted in `atlas.theme`; Auto is used only when chosen. A pre-paint script avoids a flash.
- Four families: Archivo (display, upright), Instrument Serif (editorial, upright), DM Sans (body), IBM Plex Mono (labels). A computed-style scan of 16 routes in both themes found only these four on visible text.
- `em`, `i`, `cite` are not italic. No cursive.
- Legacy `@font-face` declarations remain only because the Poster and Logo studios offer them as user-selectable design fonts, not as UI chrome.
- Flat brand tiles (`#FB8B98 #FCCD40 #FC6416 #F3EADF`) replace gradients in studio start screens.
- Home panels keep dark ink in both themes (contrast checked).

## Image Studio
Uses the shared `tv-*` editor classes plus `ims-*` (landing, dialogs) and `imx-*` (editor extras) in `src/imagestudio.css`; tokens only, Archivo / DM Sans / IBM Plex Mono, no Instrument Serif. Image pixels are never recoloured by the theme; the artboard background is a separate preview setting.

## UI / UX Studio
Reuses the tv-app shell (top bar, rail, panel, tabs, segmented controls, menus, dialogs) and tokens. Fonts: Archivo, DM Sans, IBM Plex Mono only. Editor styles are scoped under `.uis` in `src/uistudio.css`, including restyled legacy chip/card/note/field classes. Previews are live iframes, not stored images.

## Poster Studio
Uses tv-/uis-/uih-/ims- vocabulary plus pho-* (home) and pso-* (editor) in poster.css. Fonts: Archivo, DM Sans, IBM Plex Mono only for UI.

Shape & Vector Lab reuses tv-/ims-/uih-/uis- shell classes and adds sv- (home) and sle- (editor) in shapelab.css; fonts are Archivo, DM Sans, IBM Plex Mono only.

## Nine-page redesign
`nine.css` adds the shared `n9-*` layer on top of tokens.css; nothing there hard-codes a colour except the Effects preview stage (`--stage`, deliberately light so demos stay legible in dark mode). Dialogs and toasts live in `lib/feedback.tsx`. Fonts: Archivo (display), DM Sans (body), IBM Plex Mono (labels). Focus ring uses `--focus`; every icon-only button has an `aria-label`; drawers and dialogs trap Tab and restore focus; motion is reduced under `prefers-reduced-motion`.

## Final report run (2026-12-22)
Measured in the running site: rendered text uses only Archivo, DM Sans and IBM Plex Mono on all nine pages (one `Archivo Black` inside a Poster thumbnail, which is artwork). 73 custom properties; light bg `#F8F0E7`, dark bg `#171513`, accent `#F04E18` (light) and `#F25A26` (dark). Known inconsistencies: aside info cards on Encyclopedia, Resources and Glossary lack inner padding. Full audit: `docs/AMELIO_FULL_IMPLEMENTATION_REPORT.md` section 3.
