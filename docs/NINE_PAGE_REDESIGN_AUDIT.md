# Nine-page redesign: audit and what changed

Scope: Effects Lab, Studio Templates, Whiteboard Templates, Encyclopedia, Resources, Glossary, My Projects, Saved, Client Mode. Reference images were used as layout direction, not as pixel targets. Site UI fonts are Archivo, DM Sans and IBM Plex Mono only (the brief's Geist and Instrument Serif were not used).

## Shared layer added
| File | Purpose |
|---|---|
| `src/nine.css` | One `n9-*` component layer (header, buttons, chips, tabs, drawer, menu, skeletons, empty and error states) plus page blocks `fx-`, `tp-`, `en-`, `rs-`, `gl-`, `pj-`, `sv-`, `cm-`. Uses the existing tokens, so light and dark both work. |
| `src/lib/feedback.tsx` | `toast()` (max two, polite live region, Undo action) and `confirmDialog()` (alertdialog, Cancel focused first, Esc, Tab trap, busy guard, inline error with retry). Also keeps Tab inside any open side drawer. |
| `src/lib/trash.ts` | 30-day Trash in IndexedDB (`atlas-trash`) with scopes `project`, `saved`, `deck`. |
| `src/lib/projectsHub.ts` | One list/rename/duplicate/trash/restore model over every studio's own storage. Nothing is migrated or copied. |
| `src/lib/savedLib.ts` | One read model over everything Saved. |
| `src/components/Previews.tsx` | Real previews drawn from documents (poster page SVG, whiteboard SVG, shape thumbnail). |

## Page by page
1. **Effects Lab (`/effects`)**: 165 demos kept as they were. New control strip (duration, easing, intensity, reduced motion, reset), search, ten category chips with live counts, filter panel, detail drawer, compare tray (two independent tuners), presets saved to `atlas.fxpresets`. Controls a demo does not read are disabled with an explanation (detected by running the demo off screen). Performance cost is labelled an editorial estimate.
2. **Studio Templates (`/templates`)**: one catalogue built from each studio's real list (Poster 43, UI / UX 18, Logo 19, Whiteboard 6, Shape 16 = 102 at runtime). "Use this template" creates a real project in the right studio and opens it. Previews are the templates themselves. Saved only, search, sort, deep links (`?studio=`, `?q=`, `?open=`).
3. **Whiteboard Templates**: a filter state of the same page (`/templates?studio=Whiteboard`), not a second route. Whiteboard became multi-project (`lib/boardProjects.ts`, `/board/<id>`, autosave). The old single `board-project` is listed as "Earlier saved board".
4. **Encyclopedia (`/explore`)**: 21 sections from `pages.json` with page collages, physical PDF ranges and printed folios shown separately (interleaved parts are shown as several ranges), search over titles and excerpts, section pages with previous and next.
5. **Resources (`/resources`)**: 129 records; evidence-based status wording (Checked, Checked on GitHub, Unverified, Not reached by script), no licence or endorsement claims, detail drawer, personal notes, Save, Copy link, Book page only when valid.
6. **Glossary (`/glossary`)**: 151 terms, A to Z jump, groups from the data, term panel with next and previous, Save, Copy. Definitions are the book's wording, unedited.
7. **My Projects (`/projects`)**: Poster, UI / UX, Image, Shape, Whiteboard, Logo, Trace and Moodboard in one list with real thumbnails, grid and list views, search, sort, star, archive, rename, duplicate, Trash with Restore, permanent delete and Empty Trash through AMELIO dialogs, measured storage line.
8. **Saved (`/saved`)**: tabs with real counts, search, sort, palettes with copy HEX, font pairing specimens, JSON export, validated JSON import with a preview and skip-duplicates, "Recently removed" list.
9. **Client Mode (`/client`)**: several decks, three-zone layout, built-in screens plus real screens from the user's UI / UX projects, reorder, duplicate, remove from deck (never touches the source), private notes never exported to HTML, PDF, PNG or Markdown, fullscreen present, soft-deleted decks.

## Interaction rules
No browser `alert`, `confirm` or `prompt` is left in `src` (18 call sites replaced: studios' delete buttons now soft-delete to Trash with Undo; replace-the-grid and reset prompts use `confirmDialog`; the unsaved-changes guard in `StartGate` is an AMELIO dialog).
