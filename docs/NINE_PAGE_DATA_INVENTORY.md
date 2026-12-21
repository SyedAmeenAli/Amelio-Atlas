# Nine-page redesign: data inventory

Nothing was migrated. Existing keys are read where they always were.

## Existing keys (unchanged)
| Store | Key | Used by |
|---|---|---|
| localStorage | `atlas.v1` (bookmarks, resBookmarks, recent, notes, palettes, pairs) | Saved, Resources, Book |
| localStorage | `atlas.fxpresets`, `atlas.boards`, `atlas.mb.v1`, `atlas.trace.v1` | Effects Lab, Collections, Moodboard, Trace and Logo |
| IndexedDB `atlas`/`kv` | `poster-index`, `poster-proj:<id>`, `ui-index`, `ui-proj:<id>`, `image-index`, `image-proj:<id>`, `shape-index`, `shape-proj:<id>`, legacy `*-project` keys, `traceasset:<id>`, `mbasset:<id>`, `client-deck` | My Projects, studios, Client Mode |

## New keys
| Key | Content |
|---|---|
| IDB `board-index`, `board-proj:<id>` | Whiteboard projects (the legacy `board-project` is still listed) |
| IDB `atlas-trash` | Trash entries `{id,scope,kind,title,sub,deletedAt,payload}`; payload is a full snapshot including trace and moodboard asset blobs; purged after 30 days |
| IDB `client-decks` | `{v:1,decks:[{id,name,created,updated,deck}]}`; `client-deck` is read once and kept |
| localStorage `atlas.tplfav`, `atlas.glossfav`, `atlas.resnotes` | template favourites, glossary favourites (`group::term`), notes per resource id |
| localStorage `atlas.proj.flags`, `atlas.proj.view`, `atlas.client.cur` | star and archive overlay for projects, list or grid choice, current deck |
| `atlas.fxpresets` entries | gained `pid`, `ts`, `tags` (old presets get a pid on first read) |

## Real data counts used on the pages
Effects 165 demos (163 unique names; "Outline to fill" and "Cube turn" each appear twice with different implementations). Resources 129 (77 reference, 34 website, 18 repository; 109 unique addresses; status Reachable 68, Unverified 34, GitHub-checked 18, not reached by script 9). Glossary 151 terms in four groups. Book 405 PDF pages in 21 sections. Templates 102 computed at runtime.

## What Saved export and import carry
Bookmarked pages, resources, palettes, font pairings, effect presets, template and term favourites, resource notes and collection references (metadata only). Project files, images and uploads are not included. Import validates every field, drops invalid entries, previews what will be added and skips duplicates.
