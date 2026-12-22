# Run log: the new app, step 6 (the observatory)

Related: docs/plans/new-app-step-6.md (the plan), docs/testing/reports/new-app-step-6.md (the report),
docs/architecture/plan.md "The new app" (the roadmap)

## Read this first

The plan is `docs/plans/new-app-step-6.md`. Layers (`/layers`, `pages/LayersWorkspace.tsx`) is the
specification and is not touched. The observatory is `/rooms/observatory`. Pictures of the original
and the room are in `screens/new-app/` (not tracked) and on the private pictures page. The walk is
`docs/testing/walks/observatory.js`. The backend ran without the model (`LOAD_MODEL=0 JOB_WORKERS=2`);
the model was never loaded for this plan.

## State

Done 2026-12-20, and committed; nothing pushed. On 2026-12-21, after Andrew's first look, the 3-D
view was given more room and the clusters' marks (the plan's "After the first look" section).
Waiting for Andrew's look at the observatory beside Layers and at the 3-D view before and after
(L41 on the design page).

## In flight

Nothing.

## Checklist

- [x] 0. Records and references: plan, run log, the plan document's stale lines, `screens/` ignored, the original's pictures
- [x] 1. The two decisions: the greeter's name; the hall's map fits the window
- [x] 2. Panel mechanics and the view's `fold` key
- [x] 3. The reading model: four hooks and the export helpers
- [x] 4. The room: its panels, its page, the shell's parts
- [x] 5. The walk, with pictures side by side
- [x] 6. Records, pages, report
- [x] 7. After the first look (2026-12-21): the 3-D view's room, its starting spread, the clusters' marks

## Entries

**2026-12-20 17:40.** Planned. Read Layers' page, its components and hooks, the shell and the room
pages. Reference pictures of Layers taken at 1600 × 900 and 1280 × 800 on the saved tank lens
(`screens/new-app/observatory/original/`), and of the hall's map. The Playwright tool's browser had to
be installed again (`npx @playwright/mcp install-browser chrome-for-testing`).

**2026-12-20, steps 1 to 4.** The greeter named Index; the hall's map sized to the window. Panels
first built on the panel library's own fold and open, which handed the freed room to a neighbour (a
folded panel popped another open); replaced by a stack laid out from the page's state. The room, its
hooks and the shell's parts built; type check, lint and unit tests clean at each stage.

**2026-12-20, step 5.** The walk written as a script and run four times in full. It found: two quick
fold clicks undoing each other; the kit's controls lagging behind the address (one fix in the kit);
the top bar's picker running over the item count at 1280 pixels; a flaky older test. Each fixed and
the walk run again: 58 lines pass. Live in the MUD as a guest: the greeter, walking into the
observatory, a `show` command, a visitor's controls, the jump box moving the character. The MUD's
containers were started for it and stopped after.

**2026-12-20, step 6.** Records: both documents, the requirements (MUD-40, ROOM-28), both decision
logs, the open question L41, the report. The pictures page made; the design, plan and roster pages
rebuilt. The pages' check and the near-quote scan: see the commit's message for their results.

**2026-12-21, after the first look.** Andrew found the 3-D view too small to follow the bundles
between clusters, and asked for the screen to be rearranged around it and for the clusters to be
marked, with their descriptions on hover (ROOM-29, ROOM-30). Read first, at source: how echarts-gl
places its camera and maps data into its box, so the camera's distance could be worked out rather
than guessed. Built: the room's own 3-D chart (`components/charts/TrajectorySpace.tsx`), the
scene's arithmetic and a node's summary as pure functions with tests, the panel's title line with
the kit's controls, the tables moved under Details. Found on the way: fitting the camera to the
scene's box left the plot half empty on a wide panel (the box's near corners decide), so it is
fitted to the drawn points; the library throws on every frame when an axis line is hidden, so the
lines are kept and drawn clear; two "More" buttons on one screen had the same name, so a popover's
label now names its trigger; the chart answers a hover a moment late, so the walk settles on a
mark before its picture and its click; a spread changed after zooming in threw the zoom away, so a
camera zoomed or moved by hand now stays until Fit; after a turn the scene was shown whole but
small and off to one side (seen from the side its near end is drawn larger), so the camera's
look-at point is worked out with its distance; and an export's recipe stated the camera of the
last redraw, so the room's chart reads it when the export is made. The walk gained four lines (the
view fills its panel with a mark's hover and click, the camera's rules, a report's headline) and
was run again at both sizes.

**After the critics' first round (2026-12-21).** Andrew allowed a critic for the room's screen and one
for reading its plots, each with a second round when the scores are low (`docs/testing/critics/`).
Their pictures come from a storyboard (`docs/testing/walks/observatory-storyboard.js`): states a user
reaches by hand, each looked at before a critic sees it. Round one scored the screen 5.2 and the plots
5.8 of 10, both under the bar of 8; the plots critic read the two lenses rightly on 11 of 12 key points.
Mended from what they found, and checked against the code first: the two charts keep the height that
shows both whole (`panelStack.ts` gives a panel a least size while the stack has the room); the room's
flow charts leave out a label that would overlap, keep clear of their edges and shrink the gap between
nodes until a crowded column fits (options on the shared Sankey that Layers does not turn on); the
selected node or band is marked; a lit group in the 3-D view is drawn as fine lines; the view's layer
names read; six pipeline chips; the lens's summary folds under a selection. Found on the way: the
camera took its own glide for a move by hand when a second fit arrived within a second, and stopped
following (it now counts as held only after a press or a scroll on the chart); the chart library sizes
a label from a glyph the test browser lacks, so the room's labels state their line height; the first
storyboard clicked a heading where it meant a sentence, lit the trunk pipeline, and chose a route with
its node's own members. What the critics raised that changes the design waits for Andrew (L42).

**The critics' second round (2026-12-21).** Fresh critics on the mended room and the corrected
storyboard, with round one's checklists as questions and round one's pictures beside the new ones,
unlabeled. The screen: 5.7 (was 5.2), 22 of 42 questions closed, the mended room preferred on all six
criteria. The plots: 6.0 (was 5.8), 11 of 12 key points again, 17 of 34 questions closed, the mended
room preferred on five of six. Neither passed the bar of 8 and two rounds were the limit; what
remains is design, and waits for Andrew (L42). Both critics caught one more real fault, older than
the day's changes: the flow charts' scroll handler compared against the layer of an earlier draw, so
a busy page could leave the charts on other layers than the strip and the 3-D view. Mended, with
three smaller points (the selection's rings in the 3-D view, a hover that ran past its box, the
lens's summary folding for a pipeline too) and finer gaps in a crowded chart. The walk gained two
lines for the round's fixes (after a pipeline is pressed the charts rest on the layers the address
names; the selection's own marks are ringed in the 3-D view) and passed all 68 lines on the final
code, at 1600 × 900 and 1280 × 800, with 185 unit tests, types, lint and the build.

**After Andrew's answers (2026-12-21, evening).** He kept the room as built, and chose two changes
(ROOM-32, ROOM-33); both are built. A class shown alone: a press on a value in the legend keeps its
colour and draws every other value in one pale grey, in both charts and the 3-D view
(`color/scheme.ts`: `only` on the colour spec, `shownColor`); the choice is the address key `only`,
cleared when the colour axis changes; the legend's buttons are an optional prop of the shared
legend, so Layers is unchanged. The terminal starts folded: the room asks the shell to fold the
dock as it opens, unless the page arrived by the character's walk in the terminal
(`shellContext.ts`: `foldTerminal`, `Arrival`). The backend's list of address keys gained `only`
(one word in `api/routers/commands.py`; its test compares the two lists), and the backend was
restarted so a `show` command can carry it.

The walk gained two lines for the two changes, and its first run after them failed two others at
1600 × 900. One was real: with the terminal folded the 3-D view's panel was taller than its scene
needs, so the scene took under half of its height. The scene is fitted to the panel's width, so the
freed height now goes to the two charts (the left column's shares are 62 and 38, where they were 47
and 53; a particular of Claude's, waiting for his decision). The other was the walk's own limit:
the friend-or-foe lens's charts took over 8 seconds to draw on its first load while four heavy jobs
of other projects ran; the backend's cold requests for that lens were then timed at under half a
second each, and three loads in the browser drew in 4 to 6 seconds. A page's first draw now gets
the 20 seconds its load gets. The second run passed all 72 lines at 1600 × 900 and 1280 × 800 with
no console error and no refused request; 190 unit tests, types, lint, the build and the MUD's
static gate pass.

**Claude's picks from the critics' suggestions (2026-12-21, night).** Andrew handed the choice to
Claude [ROOM-34]; the plan gained a section for them, with the room as kept beside each proposal.
Built, and kept by him that evening (L44): a selected node's figures above its reports in Details
(`DetailsSide.tsx`: the reports are the card's children); "Layers in view 7 · 13 · all" (the
address key `zoom` is unchanged); the cluster chart three parts in five of the two charts' height
(`layerGeometry.ts`: `chartHeights`); the expert chart's line saying what share of the routing its
strongest links draw (`sankeyOption.ts`: `shareDrawn`); the 3-D view's colour choice reading
"node · item" and a faint line on what nearness means (`SpacePanel.tsx`); the fingerprint
following the selected cluster's node (`FingerprintPanel.tsx`: an optional prop, on in the room
only).

Two verdicts changed before building. The 3-D view without perspective: the chart library does not
report that kind of zoom, and the room's camera rules and exports read what it reports, so it
waits for the lens workshop. The longer palette: the eight colours were measured pair by pair with
the `dataviz` skill's checker, and the closest pairs are already under its bars (11.7 between the
teal and the green for ordinary sight, where it asks for 15; 3.1 between the brown and the red for
red-blind sight), so the palette stays at eight. What was wrong is mended in the shared colour rule
(`color/scheme.ts`): a value past the eighth is grey where it took the first colour again, an
output category never takes a colour that a value of the colour axis has, and a value with no
colour of its own is drawn in colour when shown alone. Layers shares the rule, so the tank lens
coloured by register changes there too (the output's "vehicle" was the red of "casual").

One fault of the new work was found in the browser and mended: at 1280 wide the new reading pushed
Export off the expert chart's line. The slider there is now the kit's narrow one, the reading is
shorter ("95% drawn"), and the line fits with six pipelines.

Checks on the final code: types, lint, 205 unit tests (15 new), the build, the MUD's static gate;
the walk, with its lines for the links, the layers in view and the 3-D view reading the new names
and readings, passed all 72 lines at 1600 × 900 and 1280 × 800 with no console error and no
refused request. The pictures page has the pairs, the walk's pictures taken again.

**Andrew's answer on the picks (2026-12-21, evening).** He kept them all (L44). The seven
particulars of the two changes he chose himself (23 to 29) are asked as one question, L46.
