# Usability test report
No real users were tested. These are my own task walkthroughs in the browser, done with scripted clicks, so they show whether a path works, not whether a beginner would find it.
| Task | Result |
|---|---|
| Search “glass”, see grouped results, open one | Works: grouped by type, arrows and Enter work, recents saved. “glass” returned book pages, a task, a resource but no effect named glass (none exists among the 114 names) |
| Search “button hover” then open an effect | Works; the Effects lab opens with the effect name in its search box |
| Open Discover, scroll, load more, no duplicates, open image, save to board | Works: 26 items grew to 104 by scrolling; items unique by id; detail panel and save to Moodboard work |
| Filter by category and layout | Layout and category switch and persist; category “Posters” could not be checked live because Openverse had blocked this network |
| Switch Light, Dark, Auto; reload | Works and persists |
| Logo: draw, pen, booleans, align, group, drag group | Works with simulated mouse events |
| Image studio: brush, erase, restore, export | Passed in the earlier pass |
| Colour palette task, UI screen task, carousel task, spec task | **Not walked through in this pass** |
Open friction I noted: tools still open into full interfaces; control hints are uneven; home bubbles undescribed.

## Start screens
Each of the six tools was opened, an example chosen, and the result checked: Logo (Ring and dot gave two ellipses), Shape (Heart filled 176 cells), Poster (Quote card), UI (Login selected), Website (Software product), Image (Shelf sample credited). Blank starts: Logo 0 shapes, Shape 0 cells, UI empty screen, Website “My site”. Saved-project button disabled when nothing is saved. Bug found and fixed: the start state leaked from one tool to the next until each gate got its own key. Not tested: Open saved project, Upload an image from a real file, and the back-to-start confirmation with real clicks.

## Simple / Advanced
On all six tools: Simple is the default, hides the marked panels (Logo 8 elements, Image 2, Poster 1, Shape 2, UI 1, Website 1 present in the DOM), Advanced shows them, the choice is saved per tool and restored on the next visit. Checked with scripted clicks and one screenshot. Not checked: hidden panels while a hidden tool is in use (for example grouping via keyboard), every tab of the UI builder.

## Control hints
Checked in the browser pane: badges render on Typography, Effects, Illusion, Specs; hover card shows name, explanation, range and tip; a real click pins it; Esc closes it (synthetic click events did not pin, a real click did). Labels with no matching hint are skipped silently: Colour lab (controls are not labels), most Client mode fields. Not checked: every tool tab, touch devices, screen readers beyond aria-describedby.

## Home
Checked: 11 bubble labels and tooltips present; six goal cards; Continue working hidden with nothing saved and shown (“Open Logo lab”) after a placeholder logo project was written to IndexedDB and then removed; screenshot confirmed readable labels. Not checked: bubble hover tooltip by screenshot, wide-screen floating layout, touch.

## Start here
/start renders 4 areas, 13 tool rows, 9 terms; all links point to existing routes; nav regrouped (Effects and Illusion moved under Create, Discover keeps gallery and assets); 7 routes opened afterwards still render. Not checked: mobile layout of the table.

## Phase 1 finish
Tour: 5 steps advance, highlight, close with Done, replay from Start here (scripted). Save state: fresh start shows no unsaved edits; typing flips it; a nav click then prompts and stays; back button prompts; Save clears it; leaving clean does not prompt (scripted with a stubbed confirm; the browser's own tab-close prompt not exercised). Touch: before the fix, controls measured 37 px; after, 44 px minimum applied by CSS (not re-measured after rebuild on a real device).

## Learn lessons
All 7 lesson pages render 11 sections each with a blank and a filled template; contrast demo gives 4.48:1 for #777 on white and 21:1 for black (matches the known values); type scale 16 px at 1.125 gives 26/23/20/18/16/14; line-length demo flips its message at 100 ch; a screenshot of the hierarchy lesson looked right. Not checked: demos on mobile, content accuracy by an independent reviewer, every slider.

## Five more lessons
All render 11 sections; demos exercised by script: thirds (0% at a third intersection, 24% at centre), motion (900 ms labelled slow), forms toggle text, colour-blind filter present, proportion note; no runtime errors captured. Bug found and fixed: demo state leaked between lessons (added a key per lesson). Known small bug: proportion secondary slider at 0 falls back to 30. Not checked: demos on mobile, colour-blind matrices against a reference tool.

## Whiteboard
Flowchart template: 5 shapes, 5 arrows, correct labels; checker reported no problems. Real clicks: sticky placed and edited; drag moved it; connector created; pen stroke drawn; undo then redo changed the object count 16>15>16; Save stored 9 objects and 7 connectors including the pen stroke; reopening from the start screen restored them; SVG (4.3 KB, contains text and arrowhead marker), PNG (105 KB) and JSON exports produced. Bugs found and fixed: text edit box lost focus immediately after placing (focus now deferred); pen drag selected page text (user-select off); sitemap case studies overlapped (repositioned).

## Flow-to-screen links
App-flow board: 4 pills and a 4-row list; Open on Login loaded the Login screen in the UI builder with a Back to whiteboard button; Back restored the board (4 shapes, 3 arrows); Add created a fifth linked step; checker flagged it as unconnected. Not tested: Back after editing the screen with unsaved changes (the confirm prompt), touch.

## Gallery gaps
Wikimedia source live (20 then 60 cards, real thumbnails); Posters category populated; Red + Retro filters changed results; Pexels without key shows guidance; scroll/restoration round trip restored 60 items and the same scroll offset. Not tested: Pexels/Unsplash with real keys, Openverse mix after allowance resets, mobile layout of the extra filters.

## UI builder frames
See docs/PHASE_LOG.md (UI builder frames and prototype). All checks were scripted clicks in one embedded browser; the exported prototype was run inside a test iframe, not opened as a standalone file.

## UI builder components
See docs/PHASE_LOG.md (UI builder components and variants). Scripted clicks in one embedded browser only.

## Poster Studio test (scripted, in-app browser)
See docs/POSTER_STUDIO.md for the tested list and limits.

## Shape & Vector Lab rebuild
Scripted browser checks are listed in SHAPE_LAB.md. Not tested: real touch, other browsers, screen readers.
