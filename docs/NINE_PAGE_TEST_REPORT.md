# Nine-page redesign: test report

Environment: built site (`vite build`) served on port 4173, built-in browser pane, scripted clicks and key events, dark theme (light checked on Templates), 375 px and desktop widths. `tsc --noEmit` clean; `vite build` succeeds.

| Area | Checked | Result |
|---|---|---|
| All routes | 23 routes incl. unknown section | render, no console errors, `/explore/ZZ` shows a not-found state |
| Effects | counts per category, search, filters, Clear all, drawer, save preset, bookmark toggle with Undo, compare, dark-mode stage | pass |
| Templates | chip counts, `?studio=Whiteboard`, "Use this template" in all five studios (project created and opened), previews | pass |
| Encyclopedia | 21 section cards, ranges, section page | pass |
| Resources | filters, status counts (68, 18, 34, 9), drawer, note saved by typing, focus | pass |
| Glossary | 151 rows, panel, Save (`atlas.glossfav`), Tab wrap in panel | pass |
| My Projects | 24 projects listed, move to Trash, Undo, Trash tab, permanent delete dialog (Cancel focused), Empty Trash, data removed from IndexedDB | pass |
| Studio deletes | Logo card Delete: Trash with Undo, restore, then permanent delete | pass |
| Saved | tabs and counts, invalid JSON, non-Atlas JSON, valid file with invalid entries (invalid dropped, preview 2 items, 1 skipped), add, remove, Recently removed, Empty | pass |
| Client Mode | remove slide with Undo (source project untouched), duplicate slide, add a real UI / UX project screen, present full screen with arrows and Esc, new deck, delete deck, Undo, permanent delete | pass |
| Responsive | no horizontal overflow on nine pages at 375 px (Client Mode fixed after the first pass) | pass |

Test data created by these runs (presets, template-created projects, decks, notes) was removed through the app's own delete flows; pre-existing user projects were not touched.
