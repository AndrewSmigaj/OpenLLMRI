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

## Addendum, 2026-12-21: the 3-D view after the first look

Andrew found the observatory's 3-D view too small to follow the bundles between clusters, and asked
for the screen to be rearranged around it and for the clusters to be marked in it, with their
descriptions on hover (ROOM-29, ROOM-30). Built as a try the same day; the plan's "After the first
look" section has the original beside the try, the check decisions and how sure. Nothing is pushed.

**What changed.** The left column is the charts over the 3-D view, and the tables sit under Details
in the side column: at 1600 × 900 with the terminal open the plot is 1148 × 284 pixels where it was
about 1180 × 160, and at 1280 × 800 it is 828 × 235. The scene starts spread (spacing and scale
1.5) and the camera looks at the middle of what is drawn from as close as shows all of it. The room
has its own 3-D chart (`components/charts/TrajectorySpace.tsx`); Layers and its chart are not
touched. Each node is marked at the centre of its members; a mark's hover says what the node holds,
and a click selects it. The view's controls are the kit's, on its title line and under "More".

**Check decisions, as carried out.**

| Step | Decision | Carried out |
|---|---|---|
| The scene's arithmetic | `unit` | 13 tests: a node's centre, where a point lands in the scene, the camera's distance against known shapes and with every point checked inside the panel, the look-at point for a turned camera (balanced on the panel, the outermost point at its edge), a camera held by hand |
| A node's summary | `unit` | 4 tests |
| The 3-D chart | `e2e`, `capture (for the owner)` | the walk's four new lines; pictures before and after |
| The panel's line, the kit | `unit` in jsdom | 7 tests for the panel with the chart replaced; one each for a popover naming its trigger and a title line that folds its whole column |
| The layout and the fold rule | `unit`, `e2e` | the fold rule's tests rewritten; the walk folds by toggle, by dragging (the tables' divider and the 3-D view's) and by the address |
| Records and pictures | `none (documents)` | the pages' check and the near-quote scan |

**What ran, with results.**

- **Frontend:** `tsc -b` clean; `eslint src` clean; vitest, 27 files, **179 tests, all pass** (153
  before); `npm run build` succeeds.
- **Backend:** not run: no backend file changed (the cards list already carried each card's title).
- **The walk** (`docs/testing/walks/observatory.js`, run four times in full while the view was worked on): the last run, **64 lines, all pass**, with no console
  error (58 lines before; one request is refused in the room as it is in Layers).
  New lines, at both sizes: the 3-D view's controls on its line and under "More", with the line
  fitting its panel; what is drawn spans at least three quarters of the panel one way and half the
  other, a mark's hover names its node, its size and what it holds, and a click on the mark selects
  that node; the camera follows a wider spread, keeps a wheel zoom through a change of spread,
  comes back on Fit at its starting angle, and keeps a turn made by hand (read from the camera in
  the 3-D export's recipe); the mark of a node with a written report gives the report's headline,
  compared with the backend's list. The fold lines now cover the new rule (the 3-D view opens when
  the charts fold, and the other way round) and both dividers.
- **The MUD's gate before the commit** (`make -C mud verify`, though no MUD file changed): its
  lints, the content check (0 errors, 2 warnings), the probes (290 passing, none failing) and its
  pure tests pass; started briefly, its telnet port answered; its containers were stopped after.

**What the walk and the look found, and what was done.**

1. **The camera fitted to the scene's box left the plot half empty** on a wide panel: the box's
   near corners decide, and nothing is drawn there. It is fitted to the drawn points.
2. **The chart library threw on every frame** with the box's lines hidden (200 console errors in
   one look). The lines are kept and drawn clear.
3. **The tables' tabs wrapped** in a narrow side column. Tabs and control labels stay on one line,
   and the side column keeps 448 pixels.
4. **Two buttons named "More"** on one screen. A popover's label now names its trigger.
5. **A hover box in the chart's default size hid a third of the scene.** It uses the room's text
   size.
6. **A favoured token was listed twice** (with and without its leading space). Listed once.
7. **A spread changed after zooming in threw the zoom away.** A camera zoomed or moved by hand
   stays until Fit.
8. **After a turn the scene was whole but small and to one side.** The camera's look-at point is
   worked out with its distance.
9. **An export's recipe stated the camera of the last redraw,** not the one in the picture (so in
   Layers too). The room's chart reads it when the export is made; Layers is left as it is.
10. **The walk read a hover one step late** (the chart answers a moment after the mouse), so its
    picture and its click could miss the mark. It settles on the mark first, and the click must
    select the node the hover named.

**What was NOT tested, and why.**

- **Whether the bundles can now be told apart,** by anyone but Claude. That is Andrew's judgment;
  the starting spread is a guess from his description. No critic round ran (it needs helper
  agents).
- **The framing after a turn** was seen in one picture, not measured by the walk; the arithmetic
  is unit-tested for a turned camera.
- **The Output and Pipes and hubs tables in the narrow column** were checked for their contents by
  the walk and seen in pictures, not judged for comfort; the alternative is in L41.
- **A lens with thousands of items, or 24 layers of marks:** seen once at 24 layers (the marks'
  names crowd each other; the switch turns them off). How long the framing takes on a large lens
  was not measured.
- **The legacy schema's written descriptions in the hover:** the walk opens a legacy schema but
  does not hover its marks; the line is covered by the summary's unit tests.
- **Anything that needs the model,** as before; and the MUD live, which this change does not touch.

## Addendum, 2026-12-21, evening: two changes from Andrew's answers

Andrew kept the observatory as built and chose two changes: a class shown alone from the legend
(ROOM-32) and the terminal folded when the room opens (ROOM-33). Both are built; how each is done
is Claude's (seven particulars, 23 to 29 in the design document) and waits for his decision.

**Check decisions.** The colour rule is pure and unit-tested (three tests: the one value keeps its
colour, the others are muted in a mix and in stripes, the legend keeps true colours). The legend's
press and the fold on opening are behaviour of one component each, unit-tested with the kit
(a press calls the setter and a visitor has no buttons; the room folds the terminal unless the
character walked in). That the three views really change, and that the dock really folds, only a
browser shows: two lines in the walk read the node colours from the charts themselves and the
dock's height. How it looks is the owner's to judge, from the pictures page.

**What ran.** Types, lint, 190 unit tests, the build, the backend's test of the address keys (4
passed), the MUD's static gate: all pass. The walk: its first run failed 2 of 72 lines at
1600 × 900 (the 3-D scene under half its taller panel's height: a real fault of the new layout,
mended by giving the freed height to the charts; and one page whose first draw took over 8 seconds
on a busy machine: the walk's limit, now 20 seconds for a first draw); the second run passed all
72 at both sizes, with no console error and no refused request.

**Not tested.** A `show` command carrying `only`, end to end in the open app (the backend accepts
it; the walk's `show` line does not carry it). A lens with more than eight values on the colour
axis shown alone (the palette's wrap is one of the picks still to build). The room walked into
through the terminal, live (the MUD was not running; the unit test covers the rule).

## Addendum, 2026-12-21, night: Claude's picks from the critics' suggestions

Andrew handed the choice among the critics' other suggestions to Claude, to show him the result
(ROOM-34). Eight changes are built; each is a change to the room he kept, and he kept them all
the same evening (L44). Two verdicts changed on the way: the 3-D view without perspective (the chart library does
not report that kind of zoom) and the longer palette (the eight colours are already at the edge of
what can be told apart; a ninth value is grey instead).

**Check decisions.** Five of the changes are rules or words that a unit test states exactly: the
two charts' heights, the share of the routing drawn, the colour rule past the eighth colour, the
layers control's names, the fingerprint's population (15 new tests; 205 in all). The order of the
blocks in Details is tested with its parts stood in for. That the line fits its panel, that the
charts are both whole and that the colours are the ones meant, only a browser shows: the walk's
lines for the links, the layers in view and the 3-D view read the new names and readings, and the
expert chart's line was measured at 1280 wide with six pipelines. Whether each change reads better
is the owner's to judge, from the pairs at the top of the pictures page. No critic was run: the
allowance is used up.

**What ran.** Types, lint, 205 unit tests, the build and the MUD's static gate pass. The palette
was measured once with the `dataviz` skill's checker, every pair: the lightness and chroma checks
pass; the closest pair for ordinary sight is 11.7 (the teal and the green; the checker asks for
15), and for red-blind sight 3.1 (the brown and the red). The walk, with its lines for the links, the layers
in view and the 3-D view reading the new names and readings: all 72 lines pass at 1600 × 900 and
1280 × 800, with no console error and no refused request.

**Not tested.** A lens with more than eight values on its colour axis, in the browser: none of the
five demonstration lenses has one, so grey past the eighth is covered by unit tests alone until
the vocabulary set. The Layers page was looked at in one state only after the change to the shared
colour rule (the tank lens coloured by register: its legend and output column show "vehicle" in
grey, as the room's do); the walk's Layers lines pass. Colour-blind
reading of the eight colours is measured, not mended: a palette that passes would change every
colour in the app, which is his call (a suggestion in the recommendations).

## For Andrew

- **His look** at the observatory beside Layers, on the pictures page: eight things differ, listed
  in the plan and on the page. They are Claude's particulars and wait for his decision (L41 on the
  design page).
- **Known rough edges:** by default, at 1600 × 900 with the terminal open, the Experts chart is cut
  off below the Clusters chart, as it is in Layers; folding 3-D shows both. The bar
  takes two lines when the legend is long, three with the step's note beside it. (Since
  2026-12-21 the 3-D view's sliders are the kit's.)
- **Since 2026-12-21:** his look at the 3-D view before and after, at the top of the pictures page:
  seven more particulars are Claude's, with the simpler alternative (L41).
- **Since the critics' first round (2026-12-21):** the rough edge above is mended (the room's two
  charts keep the height that shows both whole, with the terminal open and at 1280 wide), with seven
  more particulars of Claude's (L41, 16 to 22). What the critics raised beyond faults waits in L42.
  After two rounds the gates stand at 5.7 (the screen) and 6.0 (the plots) against a bar of 8:
  not passed, and Andrew's to judge (`docs/testing/critics/observatory-ui.md`, `observatory-plots.md`).
  Checks on the final code: 185 unit tests, types, lint, the build; the walk, now 68 lines with two
  added for the round's fixes, all passing at both sizes with no console error; the MUD's static gate.
- **Since his answers (2026-12-21, evening):** a class shown alone and the terminal folded are
  built, with seven particulars of Claude's that wait for his decision (23 to 29; question L46), the freed
  height going to the two charts among them; pictures at the top of the pictures page. The app
  skill's table of address keys needs `only` added, with the line below.
- **Since Claude's picks (2026-12-21, night):** eight changes from the critics' suggestions are
  built, and he kept them all (L44, the same evening); they are shown before and after at the top of the pictures page. One
  renames a control whose name was his ("Steps in view" to "Layers in view"). One reaches the
  Layers page: past the palette's eighth colour a value is grey, where it repeated the first
  colour. Two verdicts changed: the 3-D view without perspective and the longer palette are not
  built, with the reasons in the design document's table.
- **A skill file needs one line** (Claude does not change skills without his yes): the app skill's
  table says `workspace` is `layers` or `build`; it now also takes `observatory`, and a view may
  carry `fold`.
- **A gap noticed in older records:** his four answers for step 5 are in that step's plan and built,
  but no requirement carries their date.
