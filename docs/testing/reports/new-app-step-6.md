# Report: the new app, step 6 (the observatory)

Related: docs/plans/new-app-step-6.md (the plan), docs/new-app-step-6.md (the run log),
docs/testing/walks/observatory.js (the walk), docs/architecture/plan.md "The new app" (the roadmap)

2026-12-20. Planned and built in one day, on Andrew's go-ahead to plan the step and build it, with the
floor plan and the greeter's name handed to Claude. Nothing is pushed.

## What changed

- **The observatory** is a room: `/rooms/observatory` holds everything in Layers. Layers itself
  (`pages/LayersWorkspace.tsx`, `components/layers/`, `components/charts/`) is not touched, and
  neither is Build: no file of theirs changed.
- **New modules** (about 1,600 lines with their tests' helpers): the reading view and its five
  panels (`components/observatory/`), four hooks holding what Layers works out in one 479-line
  component (`hooks/useReading*.ts`), the panel mechanics (`components/rooms/panels.tsx`,
  `utils/panelStack.ts`, `utils/readingFolds.ts`), the exports and names (`utils/readingExport.ts`,
  `utils/readingNames.ts`), and the room's page (`pages/Observatory.tsx`).
- **The shell:** the pickers on the observatory's page; `show` commands open where the viewer is
  (`utils/rooms.ts`: `showPath`, `showView`); the jump box's `lens show <name>`; the studies room's
  lens links; the view's new `fold` key, in the app and in the backend's list of view keys.
- **The control kit:** a segmented control; and every control that holds a value (slider,
  segmented control, toggle, tabs) now shows a change at once and hands it to its owner in a
  transition (`useOptimisticValue.ts`).
- **The two decisions:** the greeter is called Index (`data/institute/roster/greeter.yaml`); the
  floor plan is kept, and the hall's map fits the window (`pages/EntranceHall.tsx`,
  `components/institute/FloorPlan.tsx`).
- **The top bar:** the pickers have real minimum widths, and in a tight bar they narrow first, then
  the item count shortens (its title keeps the whole of it), and the room's name keeps its width.
- **Records:** both documents, the requirements (MUD-40, ROOM-28 new; ROOM-3 and ROOM-12 partly
  built), the roster page's text, both decision logs, the pictures page.

## Check decisions, as carried out

| Step | Decision in the plan | Carried out |
|---|---|---|
| 0 Records and references | `capture (for the owner)` | the original's pictures at both sizes, in `screens/new-app/observatory/original/` |
| 1 The two decisions | `unit`, `capture` | the roster and room tests pass; the hall's map checked at three window sizes by the walk, with pictures before and after |
| 2 Panel mechanics and `fold` | `unit`, then a browser check | 17 unit tests (the view state, the stack's sizes, what a drag folded, the fold rule, the title line, the kit); the walk folds by toggle, by dragging and by the address |
| 3 The reading model | `unit (the pure helpers)`; behaviour by the walk | 14 unit tests; the walk |
| 4 The room | `unit`, `e2e in jsdom` | 12 component tests for the flows panel and the view bar; 6 page tests (hints, a visitor, the jump box, the capture needed); unit tests for where `show` opens and for `lens show` |
| 5 The walk | `e2e`, `capture (for the owner)` | the walk below; no critic round (it needs helper agents, which are not started without Andrew's yes): the owner is the gate for the look |
| 6 Records | `none (documents)` | the pages' check and the near-quote scan instead |

One test was added that the plan did not name: the backend's list of view keys is compared with the
app's `ViewState` (`backend/tests/test_commands.py`), so a key added on one side fails the suite
until the other side has it.

## What ran, with results

- **Frontend:** `tsc -b` clean; `eslint src` clean; vitest, 24 files, **153 tests, all pass** (114
  before this step); `npm run build` succeeds.
- **Backend:** ruff clean; mypy strict clean (96 source files); pytest, **326 passed, 1 xfailed**
  (as before, plus the new test).
- **The walk** (`docs/testing/walks/observatory.js`, the Playwright tool against the real backend
  without the model): **58 lines, all pass**, with no console error. At 1600 × 900 and at
  1280 × 800, 27 lines each: the pickers and the jobs button; both Sankeys; ranks 1 to 4 and all;
  top-N and all links; quick presses one after the other; zoom, the strip, the layer header and
  scrolling together; colour, gradient, stripes, a second axis as lightness and as fading, the
  output colours, the legend; the outlines' note; the details panel with a node's card and
  details; Members with search and an item's card; a link, a pipeline, Pipes and hubs; the output
  table; fingerprints; the 3-D controls; every fold by toggle; a divider dragged shut; an address
  that folds everything; fill and back for each panel; the export menu and a CSV saved; the lens's
  report with nothing selected; clicks on both charts; the step control and a tick read through the
  lens; a legacy schema; the top bar's fit; `show` commands from a room, from Layers and for the
  observatory, with folds; `lens show` in the jump box; an error staying in its panel; the hints.
  Then the hall's map at three sizes, and the requests the backend refuses: one, the same one in
  Layers (a lens without worked-out routes answers 404 in both).
- **The lenses walked:** `tank-k5-n15` in `session_1434a9be` (saved, validated, with node details);
  `friend-foe-t1` in `session_b629b6c5` (built on tick 1, with a reading of tick 0);
  the legacy schema `tank_polysemy_k6_n15`.
- **Live in the MUD,** as a guest in the app's terminal (the MUD's containers started for it and
  stopped after): the entrance hall lists Index, and looking at it reads its card; walking into the
  observatory moves the app to the room; a `show` command reaches the visitor's app and opens in
  the room; the visitor's pickers, colours, links control and the buttons that start work are off,
  and rank, zoom, folds and tabs are on, exactly as in Layers; choosing the studies room in the
  jump box walks the character there.
- **The pages' check and the near-quote scan:** see the run log's last entry.

## What the walk found, and what was done

1. **Two quick fold clicks undid each other.** Each click worked out the new list of folded panels
   from the view its render had seen. Now a change to the view can be a function of the address as
   it is when the change is made (`useViewState`).
2. **Controls lagged behind the address.** The router redraws a page in a transition after the
   address changes, so for a moment a control still showed the old value: a second press on a
   segmented control could be ignored, a slider lost a step, a switch pressed twice stayed on. The
   kit's controls now show a change at once and follow their owner afterwards
   (`useOptimisticValue`, React's optimistic state), with two unit tests and a line in the walk.
   Layers' own controls are plain buttons and a typed number, which this doesn't affect.
3. **The top bar at 1280 pixels.** With the room's name beside the pickers, the capture's picker
   ran over the item count. Fixed as described above. At 1280 the count now reads shortened
   (its first characters and an ellipsis); at 1600 it is whole.
4. **A flaky test, not from this step:** the studies room's jump-box test read the address before
   the page had replaced the typed name with the study's id. It now waits for it.
5. **The walk itself** first measured before the layout had come to rest and counted the backend's
   404s as errors; it now waits for what it checks, and compares refused requests with Layers.

## What was NOT tested, and why

- **The look, by anyone but Claude.** No critic round ran: it needs helper agents. Pictures of the
  original and the room are on the pictures page for Andrew.
- **The MUD's integration suite.** The MUD's code did not change in this step, and its tests place
  the greeter from their own sample roster, so the suite that needs a test database was not run.
  The MUD's gate before the commit did run (`make -C mud verify`): its lints, the content check
  (0 errors), the probes (290 passing, none failing) and its 232 pure tests. The lab's
  `lens show` (which must keep opening Layers) was not tried live, since a guest can't use it; the
  rule is unit-tested (`showPath`).
- **Anything that needs the model.** The backend ran without it throughout, so no report was
  written or rewritten, no new reading or lens was made, and node details were not worked out
  again; those buttons were seen, not pressed. The calls behind them are the ones Layers makes,
  through the same components.
- **Canvas pixels.** The walk checks that a selection is in the address and has its card, and that
  a click on each chart selects; that the right path is lit is judged from the pictures, not
  asserted. A click on a point in the 3-D view was not tried.
- **PNG and SVG files' contents.** The menu's four kinds were seen and a CSV was saved with the
  right name; the image exports use the same helper as Layers and were not opened.
- **Widths under 1280 pixels.** At 1100 the top bar's count is gone and the bar is tight; the
  original is no better there.
- **The other panels in jsdom.** The 3-D, tables and details panels and the reading view have no
  component tests of their own: they wrap components that draw on a canvas or fetch, and the walk
  covers them in a real browser.

## For Andrew

- **His look** at the observatory beside Layers, on the pictures page: eight things differ, listed
  in the plan and on the page. They are Claude's particulars and wait for his decision (L41 on the
  design page).
- **Known rough edges:** by default, at 1600 × 900 with the terminal open, the Experts chart is cut
  off below the Clusters chart, as it is in Layers; folding 3-D or the tables shows both. The bar
  takes two lines when the legend is long, three with the step's note beside it. The sliders inside the 3-D view keep their old look
  beside the kit's slider.
- **A skill file needs one line** (Claude does not change skills without his yes): the app skill's
  table says `workspace` is `layers` or `build`; it now also takes `observatory`, and a view may
  carry `fold`.
- **A gap noticed in older records:** his four answers for step 5 are in that step's plan and built,
  but no requirement carries their date.
