# AMELIO ATLAS: complete project audit

Date: 2026-12-22. Code audited: commit `ae8eeed`, plus the uncommitted gallery fix on `fix/gallery-empty-restore`.
No application code was changed for this audit.

**How sure is each finding?**

| Tag | Meaning |
|---|---|
| **Tested** | Reproduced in Chrome against the production build |
| **Code** | I read the exact lines that cause it, but did not trigger it |
| **Reported** | Found by a read-only code review and not independently checked. Reproduce before fixing |

---

## 1. The short version

AMELIO is a real, working application, not a shell. It has 31 navigation pages, 8 studios that save editable projects, 165 effects, 102 templates and the full 405-page book. It runs with no backend and no paid service. **It does not need a rebuild.**

Four things hold it back, in this order:

1. **It can lose your work.** Four studios drop your last edit if you leave quickly, three pages go blank when browser storage is full, and there is no way to back everything up.
2. **Some controls are broken in ways you would hit daily.** Examples: HEX colour fields that ignore typing, and a width box that flattens shapes.
3. **The studios don't connect.** Finished work mostly cannot travel from one studio to another or into Client Mode. This is the biggest gap from your vision.
4. **The studios look related but behave differently.** Toolbars, tool rails and page headings come from several design rounds.

### What is already good and should be kept
- One token file, one masthead, one sidebar and one navigation registry.
- Three interface fonts used consistently: Archivo, DM Sans and IBM Plex Mono.
- No browser `alert`, `confirm` or `prompt` anywhere. My Projects has a real Trash with Undo.
- Honest content: sources, licences and "not checked" labels are shown, and nothing is padded.
- No horizontal overflow on any of the 36 addresses tested, on desktop or phone.

---

## 2. Repository overview

| Item | Current state |
|---|---|
| Stack | React 19, TypeScript, Vite 6, plain CSS with tokens. No UI framework |
| Main libraries | three.js (3D), paper.js (vector booleans), pdf.js (book), fontkit (outlines), minisearch (search) |
| Routing | Hash routes (`/#/poster`), so refresh and deep links work on any static host |
| Source | About 2.7 MB in `src`. Largest files: ImageStudio, TraceEditor, Poster, ShapeLab, UIBuilder |
| Assets | 142 MB in `public`, of which **108 MB is the book PDF** (stored with Git LFS) |
| Build | Passes. About 34 s including the type check |
| Tests | 14 unit tests pass. 0 type errors, 0 lint errors, 79 lint warnings. **No tests cover any studio editor** |

**Maintenance notes**
- Editor code is written in very long, dense lines, which makes changes riskier. Split files as we touch them, not in one big rewrite.
- Four modules are not imported by anything: `NavGuide.tsx`, `PosterFamilies.tsx`, `SwipePreview.tsx`, `lib/ai.ts`.
- `tools/` holds about 178 entries, mostly one-off patch scripts from earlier sessions.
- `KNOWN_LIMITATIONS.md` contradicts the code in more than 15 places. It says things are missing that exist, and still describes the deleted Website Studio.

---

## 3. Route inventory

All routes loaded in light and dark, on desktop (1440 px) and phone (390 px): 36 addresses × 4 = 144 checks, 0 load failures. The Gallery and Illusion Lab were only opened separately, on desktop in light mode.

| Area | Current implementation | What works | Problems | Recommended action |
|---|---|---|---|---|
| Home `/` | Art-directed landing page | Strong identity | In dark mode the cat, star and globe vanish, because they are black on black. **Tested** | Fix the dark artwork |
| Inspiration Gallery `/discover` | Pan and zoom canvas, live open-licence images | Two-axis drag, zoom, minimap, save, credits | Goes blank when storage is full (**Tested**). "Save to Moodboard" actually saves to a Collection (**Reported**). Stops loading at 110 canvas items (**Reported**) | Fix, then extend |
| Collections `/collections` | Your reference sets | Works | Deleting is permanent, no Trash (**Reported**) | Use the shared Trash |
| Curated Boards `/boards` | 9 visual essays | Works | 53% of its text is under 12 px | Raise the text size |
| Trends `/trends` | 17 sourced entries | Fact and interpretation are separated | 50% of its text is under 12 px | Raise the text size |
| Design Rules `/rules` | 6 full interactive lessons plus 8 classic | Good lesson format | Branding, Web, Print and 3D only link to the book | Write the missing lessons |
| Lessons `/learn` | Older lesson list | Works | Second lessons home, not in the sidebar, 4 lessons superseded | Merge into Design Rules |
| Case Studies `/cases` | 5 sourced studies | Honest sourcing | Constraints and outcomes exist in the data but are never shown (**Reported**) | Show them, then add cases |
| Typography `/typography` | 2,381 families, 124 bundled | Pairing, specimens, licences | Hindi, Urdu and Arabic library fonts load only Latin letters in the specimen view (**Code**). No type anatomy | Fix scripts, add anatomy |
| Colour `/colour` | Palette and token lab | Harmonies, contrast, exports | Goes blank when storage is full (**Tested**). No colour wheel | Fix, add wheel |
| Design Systems `/systems` | Learn and build tokens | Works | Overlaps Colour tokens | Keep, link the two |
| Studio Hub `/create` | Launcher | Works | None found | Keep |
| Templates `/templates` | 102 editable templates | Previews, filters, real copies. Whiteboard is a filter, not a copy | None found | Keep |
| Encyclopedia `/explore` | Map of the book | 405 pages, 21 sections | None found | Keep |
| Book `/book` | PDF reader | First page in about 2 s locally | 96% of its text is under 12 px. Toolbar fills half a phone screen | Simplify the toolbar |
| Resources `/resources` | 129 records with status | Honest verification labels | Many very small click targets (127) | Enlarge targets |
| Glossary `/glossary` | 151 terms | Search, related terms | None found | Keep |
| Task finder `/tasks` | 63 jobs to book pages | Works | Overlaps Search | Keep |
| Start here `/start` | Guide | Works | Still mentions the removed Website tool | Update the text |
| My Projects `/projects` | All 8 studios in one list | Rename, duplicate, star, archive, Trash, import | No "back up everything" | Add backup and restore |
| Saved `/saved` | 8 kinds of saved item | Import, export, 30-day removal | Sidebar calls it "Saved palettes & pairings", which undersells it | Rename to "Saved" |
| Client Mode `/client` | Decks with notes and exports | Present, HTML, PDF, PNG, Markdown | Accepts only UI/UX screens. Notes fields corrupt typing (**Tested**) | See sections 4 and 7 |
| Search `/search` | Global search | Covers projects and saved items | Each lesson appears twice, as Tool and as Lesson | Remove duplicates |
| Whiteboard `/board` | Infinite board | Works | Not in the sidebar | Decide its place |
| Illusion Lab `/illusions` | Adjustable illusions | Works | No project saving | Keep as an experiment |
| Assets `/assets` | Image and icon search | Works | Reachable only through search. Duplicates the Gallery. Goes blank when storage is full (**Tested**) | Move icon search into the asset picker, then retire |
| Old Logo Lab `/logo/classic` | Earlier logo tool | Works | **Duplicate studio** with one manual save slot, never listed in My Projects | Move its unique features, then retire |
| Unknown address | "Not found" and a button | Works | Bare compared with the rest | Design it |

37 old addresses redirect correctly, according to the earlier report.

**In your brief but not in the app:** Website Studio and Client Specs. Both were removed, on 21 and 22 December. The decision log says Website Studio was removed on request.

---

## 4. Studio inventory

| Studio | Strong already | Missing or partial compared with your brief |
|---|---|---|
| **Moodboard** | Canvas, uploads, colours, fonts, notes, templates, decisions, PNG/PDF/JSON | Paste or drop onto the canvas, rotate, lock, true groups. JSON export leaves out uploaded images |
| **Logo** | Pen, nodes, pencil, shapes, booleans, layers, align, SVG/PNG/vector PDF | Draggable guides, rotate handle, scaling a group, custom colour variants. Clear space is approximate |
| **Trace & Vector** | Reference layer with opacity, lock, position and scale; pen, pencil, smoothing | Eraser, auto-trace. Closest to complete |
| **Image** | Crop, all listed adjustments, brush, eraser, restore, selections, layers, before/after, transparent PNG | Undo does not cover sliders or crop. No exact resize or straighten. Background removal is manual, by selection |
| **UI/UX** | Screens, 35+ components, variants, prototype links, flows, HTML/CSS/PNG/PDF | **You cannot add your own image.** No free positioning, shapes or nested layers. Undo is cleared when you change screens |
| **Poster** | Formats, pages, templates, styles, bleed, crop marks, five export formats, full undo | Grouping, draggable guides, blend modes, grain and halftone |
| **Shape & Vector** | Grid, symmetry, modules, vector tools, real extrusion, materials, GLB/STL | Text to Shape stops at 4 characters. Export can use the wrong drawing |
| **Effects & Motion** | 165 live demos, parameters, compare, presets, reduced motion | Performance information. No "venom" effect was confirmed |
| **Website** | Removed. Its page sections survive in `siteKit.ts`, and the rest is recoverable from Git | Everything except the building blocks |

---

## 5. Problems by priority

### P0: can lose your work

| # | Problem | Evidence |
|---|---|---|
| 1 | **Poster, UI/UX, Image and Shape drop your last edit** if you leave within about 0.8 s. The save timer is cancelled instead of finished | **Tested** in all four |
| 2 | **Full browser storage makes Gallery, Assets and Colour completely blank.** One failed save crashes the page, and there is no recovery screen | **Tested** |
| 3 | **There is no complete backup.** Image projects have no project file at all, and Moodboard files leave out uploads | **Code** |
| 4 | **All Logo and Trace projects share one small localStorage entry**, and so do all moodboards. Your brief says large project data belongs in IndexedDB | **Code** |
| 5 | **Two open tabs overwrite each other** in Logo, Trace, Moodboard and Collections. The last tab to save wins | **Code** for Logo/Trace, **Reported** for the rest |
| 6 | The app never asks the browser to protect its storage, so the browser may clear it when disk space is low | **Code** |
| 7 | Removing a saved item deletes it before its Trash copy is safely written | **Reported** |

### P1: broken controls

| # | Studio | Problem | Evidence |
|---|---|---|---|
| 8 | Logo, Trace | **HEX fields ignore typing.** Only pasting a full code works | **Tested** |
| 9 | Logo, Trace | **Retyping a width flattens the shape.** A 427 × 213 rectangle became 300 × 0 | **Tested** |
| 10 | Shape | **Draw in Vector Mode and the export source stays on the grid**, so you export the wrong artwork | **Tested** (source setting), **Code** (export) |
| 11 | Client Mode | **"Other options" mangles text.** "Big bold type \| too loud" became "B \| igboldtype\|tooloud" | **Tested** |
| 12 | Typography | Urdu, Hindi and Arabic library fonts fall back to a system font in specimens | **Code** |
| 13 | Client Mode | UI/UX slides can show hidden blocks and ignore component edits and layout | **Reported** |
| 14 | Image | Cropping after painting or cutting out moves that work off the photo | **Reported** |
| 15 | Image | Halftone fills transparent areas, and exports look different from the preview | **Code** (fill), **Reported** (mismatch) |
| 16 | Image | Undo removes steps in the wrong order when strokes and shapes are mixed | **Reported** |
| 17 | Logo, Trace | Undoing "Replace reference" cannot bring the image back | **Reported** |
| 18 | Logo, Trace | A locked layer's selected object can still be deleted | **Reported** |
| 19 | Moodboard | A comma cannot be typed into tags. Duplicated boards lose their section links | **Reported** |
| 20 | Poster, Shape | Importing a file over a project can create layers that share an id, so edits hit both | **Reported** |
| 21 | Gallery | Reopening after a very quick exit stayed empty | **Fixed**, not yet committed |

### P2: consistency and polish
See section 6.

---

## 6. Design audit

Every page was compared at the same sizes.

**Verdict:** the identity is distinctive and right for your brief: warm paper, ink, one orange, strong grotesque headlines. The issue is drift between design rounds, not quality.

| # | Finding | Recommendation |
|---|---|---|
| 1 | **Four heading styles.** Black with an orange full stop (Case Studies), last word in orange (My Projects), *italic* orange (Poster, UI/UX, Shape), and plain (Typography, Colour, Whiteboard) | Choose one. I recommend **black with the orange full stop**: quietest and most ownable |
| 2 | **Italic headings** break the project's own "never italic" rule and your brief | Remove |
| 3 | **Main headings range from 62 to 101 px** on desktop | Two sizes: landing page and working page |
| 4 | **Too much tiny text.** Share under 12 px: Book 96%, Cases 53%, Boards 53%, Trends 50%, Effects 48% | 12 px minimum, 14 px for anything you read |
| 5 | **Editors feel cramped.** The full sidebar and masthead stay open inside every studio, so the canvas area gets only about a third to a half of the window width at 1440 px | Auto-collapse the sidebar inside an editor and use a slim top bar. Remember your choice |
| 6 | **Every studio's toolbar differs.** Logo and Image label their tools; Poster and Shape show icons only. UI/UX and Image wrap onto two rows | One shared studio frame: same top bar, tool rail and inspector. The tools inside still differ |
| 7 | **Quick start panels cover the artwork** in Poster and UI/UX | Dock them in the inspector |
| 8 | **Older start pages** (Whiteboard, Logo Classic) use a different layout from the newer studio homes | Bring them to the newer pattern |
| 9 | **Dark mode is good but not finished.** Home artwork disappears | Give illustrations dark versions |
| 10 | "V.1.0 Public beta" in the masthead doesn't suit a personal tool | Remove |

**Fonts.** The app does not use Geist or Instrument Serif. Keep Archivo, DM Sans and IBM Plex Mono, because they are consistent and suit the Swiss and brutalist direction. The editorial font token currently points to Archivo too, so a display serif could be added later for case studies and lessons only, in one place.

**Accessibility.** The scan already in the repo lists two serious rule types: contrast (2 page results) and button names that don't match their visible text (8 page results). I did not re-run it. Real phones, Safari and screen readers are still untested.

---

## 7. How the pieces connect

Your vision is: discover, understand, experiment, create, save, use, present. This is where the chain breaks.

| From | To | Today |
|---|---|---|
| Gallery | Collections | Works |
| Collections | Moodboard | Works |
| Moodboard | Logo, Trace | Works, copies the image |
| Moodboard | Image, Poster, UI/UX | Only a link. **Nothing is carried over** |
| Trace, Logo | Moodboard | Works, as SVG |
| Logo, Shape, Image | Poster, UI/UX | **Missing.** Export the file, then upload it again |
| Colour palette | Poster, Image, UI/UX | Works |
| UI/UX | Client Mode | Works, with the faults in section 5 |
| **Every other studio** | **Client Mode** | **Missing** |
| Lessons | Studios | Opens the studio, but not always on the promised blank canvas (**Reported**) |

**Best single improvement:** one shared **asset library**. Anything you make or upload can be sent to it, and every studio picks from it. That also gives UI/UX its missing image support and lets Client Mode present all your work.

---

## 8. Storage architecture

| Data | Where now | Recommendation |
|---|---|---|
| Poster, UI/UX, Image, Shape, Whiteboard projects | IndexedDB, one record each | Keep |
| Client decks, Trash | IndexedDB | Keep |
| **Logo and Trace projects** | **One localStorage entry for all** | Move to IndexedDB, one record each |
| **Moodboards** | **One localStorage entry for all** | Move to IndexedDB, one record each |
| Collections, saved items, palettes | localStorage | Move Collections. Small lists can stay |
| Theme, sidebar and view choices | localStorage | Keep |

**Rules for the move:** copy the old data, check the copy opens, and only then switch. Leave the old entry in place as a safety copy, and add a test that opens projects saved in the old format.

### Your projects belong to one web address
Browser storage is separate for every address. Projects made at `localhost:4173` do not appear at `localhost:5173`, and **will not appear on Vercel**. Deploying does not delete them, but you would open an empty AMELIO. That is why backup and restore must exist *before* you move.

---

## 9. Running free on Vercel

| Question | Answer |
|---|---|
| Runs entirely in the browser? | **Yes** |
| Needs a server? | **No.** `server/atlas-ai.mjs` is optional, and the Assistant page that used it is gone |
| Any paid dependency? | **None** |
| Needs internet | Gallery and Assets images (Openverse, Wikimedia), icons (Iconify), library fonts beyond the bundled 124 (jsDelivr). Pexels and Unsplash are optional and need your own key |
| Refresh and deep links | Work, because of hash routes. No rewrite rules needed |
| Asset paths | Relative, safe on any host |

**The one real obstacle is the 108 MB book PDF:**
1. Vercel's Hobby plan caps uploads from its command-line tool at [100 MB of source files](https://vercel.com/docs/limits). This project is over that, so deploy by **connecting the GitHub repository**.
2. The PDF is in Git LFS, so [Git LFS must be switched on in the project's Git settings](https://vercel.com/docs/project-configuration/git-settings), followed by a redeploy. Otherwise the reader gets a small pointer file instead of the book.
3. Hobby includes [100 GB of data transfer](https://vercel.com/docs/plans). That is comfortable for one person, but the PDF would use most of it.
4. A normal deployment is public to anyone with the link, and so is the full PDF.

**Fallback:** the repo already contains picture versions of the pages (24 MB) that the reader can use without the PDF.

I have not deployed anything, so this section is researched but not proven.

---

## 10. Implementation phases

Each phase ends with something you can use, and is checked in light and dark, on desktop and phone.

### Phase 1: Protect your work
*You get: edits that always save, and one button that backs up everything.*
- Finish the pending save when leaving any studio, through one shared autosave helper.
- Add a designed recovery screen, so a failed save never blanks a page.
- Move Logo, Trace, Moodboard and Collections to IndexedDB, with migration.
- **Back up everything / Restore** in My Projects: one file with all projects, uploads and saved items.
- Warn when the same project is open in two tabs. Ask the browser to protect storage.
- *Files:* `lib/io.ts`, `lib/trace.ts`, `lib/moodboard.ts`, `lib/savedLib.ts`, `Poster.tsx`, `UIBuilder.tsx`, `ImageStudio.tsx`, `ShapeLab.tsx`, `Discover.tsx`, `Assets.tsx`, `Colour.tsx`, `Collections.tsx`, `Projects.tsx`, `App.tsx`; new `lib/autosave.ts`, `lib/backup.ts`.

### Phase 2: Fix the broken controls
*You get: fields and exports you can trust.*
- Items 8 to 20 in section 5. Reproduce each **Reported** item first, and add a test with each fix.
- *Files:* `TraceEditor.tsx`, `TraceExport.tsx`, `ShapeLab.tsx`, `ImageStudio.tsx`, `ClientMode.tsx`, `clientDecks.ts`, `MbEditor.tsx`, `Typography.tsx`, `fontcat.ts`.

### Phase 3: Put it on Vercel
*You get: AMELIO on your own address, with your projects restored from the Phase 1 backup.*
- Connect the repository, switch on Git LFS, then check the book, fonts and deep links live.

### Phase 4: One studio frame, one heading style
*You get: every studio feels like the same product, with more room for the artwork.*
- I show you a visual direction for the shared frame first. Then it is built once and studios move over one at a time.
- Apply the heading, text-size, dark-artwork and small-screen fixes from section 6.
- *Files:* new `components/StudioFrame.tsx`, `tokens.css`, `shell.css`, each studio's CSS, `HomeArt.tsx`.

### Phase 5: Connect everything
*You get: make a logo, put it on a poster and in an app screen, then present all three.*
- Shared asset library, "Send to…" in every studio, your own images in UI/UX, and Client Mode for all studios, including A/B comparison.
- Retire Logo Classic and Assets once their unique features have moved.

### Phase 6: Deepen the studios
- UI/UX: free positioning, shapes, nested layers. Image: full undo, exact resize, straighten. Poster: groups, guides. Logo: guides, colour variants.
- Website Studio, if you want it back, built on the UI/UX editor rather than restored as it was.

### Phase 7: Grow the learning side
- Lessons for Branding, Web, Print and 3D. Merge the two lesson pages. Type anatomy and a colour wheel. More sourced case studies.

---

## 11. Questions only you can answer

1. **Website Studio and Client Specs:** both were removed on 21 and 22 December, but your brief lists them. Do you want either back?
2. **Which copy is the main one?** Another copy of AMELIO is running from `C:\amelio_atlas` at `localhost:4173`. I did not open or change it. Does it hold projects you care about, or changes that are not on GitHub?
3. **Is it all right for the book PDF to be publicly downloadable** on Vercel? If not, the site can ship with only the picture pages, although those would be public too.

---

## 12. What this audit did not cover
- Real phones, Safari, screen readers and printing.
- Your own saved projects. All tests used empty browser profiles.
- A live Vercel deployment.
- Every one of the 165 effects and 102 templates individually.
- Full read of Whiteboard internals.
- Items marked **Reported** come from code reading and may turn out to be wrong.

## Phase 1 status: built (22 December 2026)

What changed, and where it lives:

- **One autosave for every studio** (`src/lib/autosave.ts`). Leaving a page, hiding the tab or closing it saves first. A failed save says so and offers "Try again".
- **One record per project** for Logo, Trace and Moodboard, and one store for Collections, all in IndexedDB (`src/lib/recStore.ts`, `src/lib/collections.ts`). Old projects are copied, the copy is compared, and only then used. The old entry stays until you choose "Remove older copy" in My Projects.
- **One tab edits at a time** (`src/components/ProjectLock.tsx`, `src/lib/tabs.ts`).
- **Recovery screens** instead of blank pages (`src/components/Recovery.tsx`).
- **Back up everything / Restore** in My Projects (`src/lib/backup.ts`). Restore only adds; a different version comes back as a copy named "(from backup)".

Limits to know:

- A backup leaves out the private keys for image services.
- Logo Studio Classic has a single save slot. If the slot here is different, the backup version is reported and not restored.
- If an older version of the Atlas is opened at the same address, it still shows the older copy, not newer edits.
- Bookmarks, palettes and other small saved items stay in the small browser storage (about 5 MB).
- Deleting a whole collection or a design system still cannot be undone.

---

## Phase 2 status: built (22 December 2026)

All 13 broken controls in section 5 (items 8 to 20) were reproduced first, then fixed, and each area has its own test file: `tests/phase2-client.test.ts`, `tests/phase2-trace.test.ts`, `tests/phase2-image.test.ts`.

### Also added

| What | Where | Notes |
|---|---|---|
| 68 effects from 15 reels | `/effects?reel=all` | 67 run in a locked frame and can be copied as a prompt, code or React, or downloaded as HTML. The 3D island is code notes only |
| Reel Library | `/reels` | 15 reels and 29 projects, with licence and install command. Star counts are from 22 December 2026 and will age |
| Dimensional Drawings | `/drawings` | 10 ready-made parts, parts from a UI / UX project, or pasted HTML. Exports PDF, PNG, SVG and animated SVG. Saved as a normal project: My Projects, Trash and backup all include it |

### Fixed along the way
- The PDF writer dropped all text when the font was set on the whole drawing, or when its name used different capitals.

### Known limits
- Two projects named in the reels (Arc UI and Kobra) could not be confirmed, so they are not linked. Two creators' own skills are not public.
- A drawing made from a UI / UX screen is a snapshot. It does not follow later changes to that screen.
- A drawing shows up to nine rows of parts. The sheet says how many parts were left out.
- Bundled fonts cover Latin letters only. Other scripts need the internet.
- Moodboard font items load only the default script of a font.
- In Logo and Trace, the X, Y, W and H fields of a text object may not match its visible box. Seen in the code, not yet tested.
- Image Studio's undo history is not saved with the project.
- If a tab closes while an editor is open, a replaced picture can stay in storage.
- Boards duplicated before this fix keep their broken links.
- Not tested: Safari, Firefox, real phones, screen readers, and your own real projects.

## Phase 3 status (22 December 2026)

### Added

| What | Where | Notes |
|---|---|---|
| Open Source Finder | `/find` | One search over free pictures, icons, brand logos, fonts, code, textures, 105 checked design sites and AMELIO itself. Replaces the Assets page; `/assets` still opens it |
| 98 more effects | `/effects` | 331 in total. New kinds: Skeletons (12), Blobs & liquid (12) and Hover. Every new one can be copied as a prompt, code or React |
| 16 more reels | `/reels` | 31 reels and 38 projects. Entries say so when a creator does not share the link or prompt publicly |
| 20 hands-on lessons | `/rules` | 34 lessons in six paths, with experiments, questions and a practice task that opens the right studio |
| Send to, and the Shelf | every studio, `/projects/shelf` | Finished work goes to Poster, UI / UX, Image, Moodboard, Trace, Client Mode or the shelf without exporting. The original is never changed. A poster can offer "Update from source" |
| Planner | `/planner` | Notes, tasks, board, calendar, timeline, 10 templates, focus timer. Plans are normal projects: My Projects, Trash and backup include them |

### Fixed along the way
- Searches came back empty because Openverse blocks an address after too many requests. The finder and the Gallery now use several sources and say when one is paused.
- Search in the Effects Lab, Reel Library, Resources and the finder accepts typing mistakes, other word order and words with the same meaning.
- The first script fell from 927 KB to 502 KB. Search now loads after the page.
- Some effect previews could stay blank, and the Lab's sliders did nothing for effects that used a variable called `D`.
- Interface text under 12 px was raised to 12 px.

### Known limits
- NASA, The Met and Cleveland Museum let AMELIO show a picture but not copy it. Those have to be downloaded on their own page.
- Free sources have little modern app design or interior photography. The finder links to sites that do, with the search already filled in.
- Five effects that redraw a whole picture every frame wait for a click.
- A lesson's practice step counts when the studio opens, not when the work is finished.
- In Planner, work that could not be saved is kept only in that tab. Calendar files (`.ics`) leave out finished tasks and have no alarms.
- Moodboard, Image, UI / UX and 3D work travels as a picture (PNG), so it is not sharp at every size. Logos, shapes, posters and drawings stay vector.
- Dragging in Poster, Moodboard and Logo did not get measurably faster. Whiteboard and UI / UX typing did.

### Checked on the finished build
- 147 automated tests, type check, and lint with 0 errors.
- 168 page checks: 42 addresses in light and dark, desktop and phone. No page failed, none scrolls sideways.
- 24 accessibility checks (axe, WCAG A and AA) on 12 main pages: no problems found.
- 63 "Send to" combinations: 9 kinds of work to 7 places, each made as a new project.
- Not tested: Safari, Firefox, real phones, screen readers, and your own real projects.
