# The new app, step 6: the observatory

Related: docs/architecture/plan.md "The new app" (the roadmap and the checklist), docs/design/design.md
"The app and its rooms" (the design), docs/new-app-step-6.md (this plan's run log)

**Status:** planned and started on 2026-12-20. Andrew asked for the remaining steps to be reviewed,
then for step 6 to be planned and built without waiting for him, and handed Claude two decisions: the
greeter's name and the institute's floor plan.

## Context

Steps 1 to 5 of the new app are built: the floor plan and its map, the shell, the MUD's rooms, the AI
scientists and the studies room. They added new things around today's app. Steps 6 and 7 are the hard
part: they move today's two big screens, Layers and Build, into rooms without losing anything
[APP-1, APP-5]. Step 6 is the observatory: everything in Layers, in a room, laid out with folding
panels and the details panel [ROOM-3, ROOM-12]. Today's Layers is the specification.

The attention row is not part of this plan: it waits for L35.1 and L35.2, and nothing else in step 6
depends on them.

## The remaining steps, reviewed

The order of steps 6 to 13 stays as approved (L38). Four adjustments, all Claude's:

1. **Layers and Build are frozen from now on.** Each stays as it is, beside its room, until the
   retirement (step 13). The room is built from new modules and the chart code it shares with the old
   screen; fixes go to the room only. So the original stays whole to compare against, and step 13
   deletes whole files.
2. **Each room's step ends with its own walk:** every line of the checklist for that room, with
   pictures of the original and the room side by side at desktop and laptop sizes. Step 12 then walks
   the whole app once more rather than for the first time.
3. **One known place for pictures:** `screens/new-app/<room>/` on this machine (not tracked: pictures
   would bloat a public repository), and a private page Andrew can open, updated at each step.
4. **The panel mechanics built here are shared:** panels that fold to a title line, fill the room and
   resize by dragging. The lens workshop (step 7) and the simulation rooms (step 9) use the same ones.

One stale line goes: the plan's risk that the library needs the sentence-set endpoints. The library
holds our papers and articles [ROOM-5].

## Two decisions handed to Claude (2026-12-20)

- **The greeter is called Index** (L40). An index points you to where things are, which is its job;
  the word comes from the institute's own work; and it is not a person's name, so it reads as an AI
  with a form [MUD-29] and not as one of the scientists. Janus, the doorway god, was the other
  natural choice; it is also the pen name of a living writer on language models, and the roster never
  plays a living researcher [MUD-37]. Status: changed (decided by Claude, as Andrew asked; easy to
  change, it is one line in `data/institute/roster/greeter.yaml`).
- **The floor plan stays as approved on 2026-10-27** [ROOM-25]. Looked at again with fresh eyes, it
  holds: three bands (visitors at the front, shared research rooms in the middle, departments along
  the back), one axis from the entrance to the cold storage room, no shared room reached through
  another. One fault is in the drawing, not the plan: at laptop and desktop sizes the map runs off
  the bottom of the window, cutting off the entrance hall, the room the visitor is in. The map will
  fit the window. From now on the floor plan is Claude's to adjust as rooms are built; any change is
  recorded and shown on the map.

## The observatory: the original and the proposal

**As in the original:** the two Sankeys stacked and scrolling together, the layer header, the 3-D
view, the four tabs (members, output, pipes and hubs, fingerprints), everything in the details panel,
the lighting of a selection, the step control and reading a step through the lens, exports, filling
the room with one panel, dragging the dividers, the view kept in the address under the same keys,
visitors only looking, and a failed panel staying in its panel.

**Changed (the folding panels and details panel of the approved plan; the particulars are Claude's):**

| # | Original | Proposal | Why |
|---|---|---|---|
| 1 | a screen of its own, `/layers` | the observatory's room page: a band of the room's accent colour at the top, and the room's name in the top bar with its summary as the name's tooltip (planned as a one-line header; built as the band, because the line cost 26 pixels in the app's fullest room and the top bar already names the room) | rooms are the app's places [ROOM-1, ROOM-11] |
| 2 | three rows above the charts: a toolbar, the legend, the overview strip | one bar (colour, its legend beside it, the step) and the charts' own title line ("Steps in view" 6, 12 or 24, and the strip). The bar takes a second line when the legend is long | fewer rows; each control sits where it acts [ORDER-18] |
| 3 | expert links (top N or all) in the toolbar, N typed | on the Experts chart's header beside the rank, N set with a slider | it acts on that chart; values set visually [APP-2] |
| 4 | only the 3-D view can be hidden, by a toolbar button | every panel has a title line and folds to it: Clusters, Experts, 3-D, the tabs, the details panel; folded panels are kept in the address; folded panels take their title line and the open ones share the rest; one panel of the left stack always stays open (folding the last opens the charts, or the tables when the charts were what folded) | on a laptop the two Sankeys, 3-D and the tabs don't fit at once; folding gives the room to what is being read [APP-3, ROOM-12] |
| 5 | the extra colour options in a box that stays open | the same options in a popover that closes on Escape or a click outside | the control kit's part [ARCH-11] |
| 6 | the tabs are plain buttons | the kit's tabs, which the arrow keys move between | the kit's part |
| 7 | the lens's summary always at the top of the details panel | the same summary in a section that folds | room for the selection |
| 8 | active controls dark grey, the strip blue | the room's accent | one look per room |

The parts inside the panels (the cards, the tables, the fingerprint grid, the report) keep their look.
Layers stays at `/layers` unchanged, so the two can be compared until Andrew approves the retirement.

**The shell, so that the room does everything Layers does:**
- the capture and lens pickers show in the top bar on the observatory's page;
- a `show` command opens its view where the viewer is: in the observatory when the app is on a room
  page, in Layers when it is on Layers, Build or a lab's page (as today). `workspace: observatory`
  always opens the room, and `workspace: layers` (what the lab's `lens show` sends) always opens
  Layers; a command may carry `fold`;
- the jump box takes `lens show <name>` for the chosen capture's lenses, as the lab's command does;
- the studies room's lens links open the observatory;
- the polysemy lab's preset still opens Layers, until the lab's own page (step 8): opening the
  observatory from the lab would walk the character out of the lab.

## Steps

| # | Step | Check decision |
|---|---|---|
| 0 | **Records and references.** This plan and its run log; the plan document's stale lines (it still names step 4 as current); `screens/` ignored by git; pictures of today's Layers at 1600 × 900 and 1280 × 800 before anything changes | `capture (for the owner)`: the original's pictures, kept as the reference |
| 1 | **The two decisions.** The greeter's name in the roster file; the hall's map fits the window | `unit (the roster and room tests still pass; the map's sizes)`, `capture (the hall before and after)` |
| 2 | **Panel mechanics and the view's new key.** Panels that fold, fill and resize (`components/rooms/`), a segmented control in the kit, `fold` in the view state and in the backend's list of view keys | `unit (fold parses and round-trips; unknown ids dropped; the segmented control by keyboard; a title line's toggle)`, then a browser check that folding by the toggle, by dragging and by the address agree |
| 3 | **The reading model.** What Layers works out in one 400-line component, as four hooks (the data, what the selection lights, the lists and the card, the 3-D view's look) and the export helpers | `unit (the pure helpers: names, export file names, the step lists)`; the behaviour is checked by step 5's walk against the original |
| 4 | **The room.** The view bar, the flows, 3-D, tables and details panels, the reading view, the observatory's page; the room frame's accent band for a workbench room; the pickers, `show`, the jump box and the studies room's links | `unit (where show opens; lens show; the place a job is done)`, `e2e in jsdom (the page's hints; folding writes the address; a visitor's controls are off; the jump box opens a lens)` |
| 5 | **The walk.** Every checklist line for the observatory, on three lenses (the saved tank lens; the friend/foe lens with its ticks and its reading; a legacy schema), at both sizes, with no console errors; the greeter and the room moves checked live in the MUD as a guest; pictures side by side with the original | `e2e (the walk, in a real browser against the real backend)`, `capture (for the owner)`: the owner is the gate for the look. No critic round: it needs helper agents, which are not started without Andrew's yes |
| 6 | **Records.** Both documents, the requirements, the roster page's text; the near-quote scan and the pages' check; the three pages and the pictures page published; the report; the memory note | `none (documents)`: the pages' own check and the scan run instead |

Each step ends with its check, a commit by explicit paths, and the run log ticked. Nothing is pushed.

## Where the new files go

```
docs/plans/new-app-step-6.md                 this plan
docs/new-app-step-6.md                       its run log
docs/testing/reports/new-app-step-6.md       its report
screens/new-app/<room>/                      pictures (not tracked)
frontend/src/
  pages/Observatory.tsx                      the room's body: the hints, then the reading view
  components/observatory/
    ReadingView.tsx                          a lens read across its layers: the panels laid out (the lab's page reuses it in step 8)
    ViewBar.tsx                              colour, the legend, the step
    FlowsPanel.tsx                           the two Sankeys, each folding, scrolling together
    SpacePanel.tsx                           the 3-D view with its controls
    TablesPanel.tsx                          the four tabs
    DetailsSide.tsx                          the details panel
  components/rooms/panels.tsx                a panel's title line, a stack of panels that fold to it and resize, the folded side strip
  utils/panelStack.ts                        the stack's sizes from what is folded; what a drag folded
  utils/readingFolds.ts                      which panels are folded, and the rule that one stays open
  utils/readingNames.ts                      a selection's name, a report's title, ordinals
  components/controls/Segmented.tsx          one choice among a few, on Radix
  components/controls/useOptimisticValue.ts  what a control shows while its owner catches up
  hooks/useReadingData.ts                    everything fetched for a lens
  hooks/useReadingLight.ts                   what the selection lights, and the ghosts of read items
  hooks/useReadingLists.ts                   the members' lists, the picked item, the card
  hooks/useReadingSpace.ts                   the 3-D view's colours, sample and frame note
  utils/readingExport.ts                     the charts' exports with their recipes
  (tests beside each: *.test.ts, *.test.tsx, as the frontend keeps them)
docs/testing/walks/observatory.js            the walk of step 5, as a script the Playwright tool runs again
```

Changed files: `hooks/useViewState.ts` (`fold`), `utils/rooms.ts`, `utils/jump.ts`,
`components/shell/TopBar.tsx`, `components/shell/JumpBox.tsx`, `components/shell/LensPickers.tsx`,
`components/rooms/RoomFrame.tsx`,
`pages/RoomPage.tsx`, `pages/MUDApp.tsx`, `pages/EntranceHall.tsx`, `components/institute/FloorPlan.tsx`,
`components/studies/StudyDetails.tsx`, `components/controls/index.ts`,
`backend/src/api/routers/commands.py` (one key) and its test (the backend's list of view keys is now
checked against the app's view state), `data/institute/roster/greeter.yaml`, `.gitignore`.
Not touched: `pages/LayersWorkspace.tsx` and the components only it uses.

## How sure

As planned, and how each claim came out (the report has the detail):

| Claim | Rested on | Before | After the walk |
|---|---|---|---|
| Nothing in Layers is lost | the checklist's lines for the observatory and the shell, walked on three lenses against the original, which stays running beside it | 90% | 95%: 58 lines pass at both sizes, with no console error and no request refused that Layers isn't. Not asserted: which pixels a selection lights (judged from pictures); the image exports' contents |
| The hooks work out what Layers works out | the logic is moved, not rewritten; the pure parts are shared and already tested; the type checker and the hooks lint rule | 88% | 93%: the walk covers a lens with a reading, where most of the logic is |
| Folding by toggle, by dragging and by the address stay in step | the panel library's folding, read in its notes | 80% | 93%, by another route: the library's own fold and open handed freed room to a neighbour, so the page's state leads and the stack is laid out from it (`utils/panelStack.ts`); the walk folds all three ways, with quick clicks |
| The top bar still fits at 1,280 pixels with the room's name and both pickers | measured for Layers without the room's name | 75% | 90%: it fits on one line with nothing overlapping, once the pickers had real minimum widths; the item count is shortened there |
| Component tests can run without a canvas | the room tests already run on jsdom | 85% | done: the charts are replaced in the tests |
| The design is maintainable | one reading view the lab reuses; four hooks with one job each; panel mechanics shared by later rooms. Known smell, with its end date: Layers' own copy of the logic lives until step 13 | 88% | 88%: unchanged until step 7 reuses the panels without changing them |

Not foreseen in the plan: the router redraws a page in a transition, so controls that wait for
their owner lag behind the address. The kit's controls now show a change at once
(`components/controls/useOptimisticValue.ts`), and a change to the view can be worked out from the
address as it is (`hooks/useViewState.ts`).

## Verification

When the checklist is done: the frontend's whole suite, lint, the type check and the build; the
backend's suite, ruff and mypy (one backend file changes); a full restart of the backend; the walk of
step 5 with its pictures; the pages' check and the near-quote scan. The MUD's code doesn't change, so
its suites aren't run; the MUD is checked live (the greeter's name, walking into the observatory).
The report says what was not tested and why.

## Decisions this plan touches

- **L38** (2026-10-22): the new app's plan, room by room; this is its step 6.
- **ROOM-3, ROOM-12, ROOM-13, APP-10 to APP-17, APP-2, APP-3:** what the observatory holds and how a
  room is laid out. Proposed by Claude and approved with L38; built here.
- **ORDER-6, WAY-11:** nothing is removed without a deletion list and Andrew's yes. This plan removes
  nothing; Layers stays.
- **L35.1, L35.2:** the attention row. Open; not built here.
- **L40, MUD-29:** the greeter's name. Handed to Claude on 2026-12-20; decided here.
- **ROOM-19, ROOM-25:** the floor plan and its polishing passes. Handed to Claude on 2026-12-20; kept
  as approved.
- **WAY-22:** live checks with guest or throwaway accounts.

## After the first look: the 3-D view (2026-12-21)

**What Andrew asked.** He usually spreads the trajectories, more in height and a little in width,
and the 3-D view as built was too small for that: the separate bundles between clusters could not
be told apart. The screen may be rearranged for it, and the kit's controls reworked. The view should
also mark where each cluster sits, with its description on hover [ROOM-29, ROOM-30]. His message was
the go-ahead to try it; the particulars below are Claude's and wait for his look (L41).

**The original and the try.** Pictures of both are in `screens/new-app/observatory/before-3d/` and
`screens/new-app/observatory/new/`, and side by side on the pictures page.

| | As built on 2026-12-20 (the 3-D chart as in Layers) | The try | Status |
|---|---|---|---|
| Where the view sits | left column: charts, 3-D, tables; the plot about 160 pixels tall at 1600 × 900 | left column: charts over 3-D; the tables under Details in the side column; the plot 284 pixels tall | changed (waiting for a decision) |
| How it starts | spacing 1, scale 1; a fixed camera distance, the scene taking about a quarter of the plot | spacing 1.5, scale 1.5; the camera looking at the middle of what is drawn, from as close as shows all of it | changed (waiting for a decision) |
| When the spread or the panel changes | the camera stays, so a wider spread runs off the plot until Fit | the camera follows to show everything, at the angle it was turned to; once zoomed or moved sideways by hand it stays where it was put, until Fit | changed (waiting for a decision) |
| Controls | a row inside the plot (spacing, scale, points, lines, fit), in the browser's own look; the sample size on the title line | on the title line: colour by, spacing, scale, clusters, Fit; under "More": trajectories, points, lines. All the kit's controls | changed (waiting for a decision) |
| Clusters | not marked | a ring in the node's Sankey colour at the centre of its members, with its short name; hover: name, size, the report's headline or a legacy description, what it holds on three axes, the tokens it favours; a click selects the node | new (approved); the look and the hover's lines are Claude's |
| The scene's box | its floor and edges drawn | not drawn | changed (waiting for a decision) |
| Side column | at least 220 pixels, 26% of the room | at least 448, 28% of the room, so the tables' tabs stay on one line | changed (waiting for a decision) |

Nothing is removed: every control of the 3-D view is still there, and Layers and its chart
(`SteppedTrajectoryPlot`) are not touched.

**Steps, each with its check.**

| Step | Check decision |
|---|---|
| The scene's arithmetic as pure functions: where a node's centre is, where a data point lands in the scene, where the camera looks and how far back it stands (`utils/trajectoryScene.ts`) | `unit`: the projection is read from the library's source, so known shapes have known answers |
| A node's summary lines (`utils/nodeSummary.ts`) | `unit` |
| The room's 3-D chart, controlled by its panel (`components/charts/TrajectorySpace.tsx`) | `e2e` by the walk (a canvas: no jsdom test); `capture (for the owner)` |
| The panel's title line and "More" (`components/observatory/SpacePanel.tsx`), the kit's narrow slider and a popover naming its trigger | `unit` in jsdom, with the chart replaced |
| The layout: tables under Details; which panel opens when the left column's last one folds (`utils/readingFolds.ts`, `ReadingView.tsx`) | `unit` for the rule; `e2e` by the walk (toggle, drag, address) |
| The camera's rules: it follows a spread, a zoom by hand stays until Fit, a turn is kept | `unit` for the rule; `e2e` by the walk, read from the export's recipe |
| The walk's lines for the view: it fills its panel, a mark's hover, a click selects, a report's headline | `e2e` |
| Records and pictures | `none (documents)`: the pages' check and the near-quote scan |

**How sure.**

| Claim | Rests on | How sure, and what would raise it |
|---|---|---|
| The scene fills its panel at the start, at any spread, window size and angle | the camera's look-at point and distance worked out with the library's own projection, read at source (claygl's perspective camera, echarts-gl's orbit control and its box mapping) and unit-tested, a turned camera included; the walk measures what is drawn against the panel at both sizes, at the starting angle | 92%. After a turn the framing was seen by eye, in one picture, not measured |
| The camera never fights the hand | the rule is one pure function with tests; the walk zooms, spreads, fits and turns, reading the camera from the export's recipe | 90% |
| The bundles between clusters can now be told apart | Claude's eye on the tank lens, in the pictures | 70%: it is Andrew's judgment. The starting spread (1.5 and 1.5) is a guess from his description; his own usual settings would replace it |
| A mark sits where its node is | the mean of its members' drawn points, the same points the trajectories use; unit-tested | 93% |
| The hover says what the node holds | the summary is a pure function with tests; the walk reads a mark's hover, and a report's headline against the backend's list | 92% |
| The tables read well enough in the side column | pictures of all four tabs at both sizes | 75%: Andrew's look. The alternative (tables back under the 3-D view) is recorded in L41 |
| Nothing else in the room changed | the walk's earlier lines, run again | 93% |
| The design stays maintainable | the arithmetic and the summary are pure and tested; the chart holds no settings of its own; the panel owns the controls. Known smell, with its end date: two charts draw the same trajectories until Layers is retired (step 13) | 87% |

**Not in this change:** Layers and its 3-D chart; the Experts chart's place below the fold on a
short window (as before); line shapes and other visual channels [APP-22]; the runs through a node
[APP-20]; the skills and settings files; pushing.

## After the answers: Claude's picks from the critics' suggestions (2026-12-21)

Andrew handed the choice among the critics' other suggestions to Claude, to weigh against the
software and show him [ROOM-34]; the verdicts are in the design document, and L44 let him change
them: he kept them all (2026-12-21, evening), so what this section built is changed (approved,
2026-12-21). Six were marked to build now. Read against the code and measured before building, two of
them changed:

- **The 3-D view without perspective: not now.** The chart library reports its camera's distance
  and centre back to the page, and the room's camera rules (a zoom by hand stays until Fit) and
  the exports' recipes read them. Without perspective the library zooms by a size it does not
  report (`echarts-gl`, `componentViewControlMixin.setView`). Building it means taking the zoom
  over from the library, in the part of the room that took two rounds to get right. The line on
  what nearness means is built; the view without perspective waits, with the small per-layer
  plots, for the lens workshop.
- **A longer palette: no; a ninth value is grey.** The eight colours were measured pair by pair
  (the `dataviz` skill's checker, distances in OKLab): the closest pair for ordinary sight is the
  teal and the green at 11.7, under the 15 the checker asks for, and for red-blind sight the
  brown and the red at 3.1. Eight is already more than can be told apart everywhere; sixteen
  would add colours that read as one another. So the palette stays at eight, and what was wrong
  is mended another way: a value past the eighth is drawn in the neutral grey and told by its
  name, where it took the first value's colour over again. Shown alone [ROOM-32], such a value is
  drawn in colour. With eight colours an output category cannot both keep one colour whatever
  the colour axis and stay clear of the axis's own colours (three registers and six categories
  are nine), so that half of the suggestion is dropped: a category never takes a colour that a
  value of the colour axis has, and its colour still follows the colour axis.

**The original and the proposal.** Each is a change to the room he kept; status **changed (waiting
for a decision)** once built, with pictures of both on the pictures page.

| | The room as kept | The proposal |
|---|---|---|
| A selected node in Details | the written report first, then the node's card (its size, what it holds), then its details | the card's figures first, then the reports, then the node's details (neurons, tokens, routing) |
| What nearness means in 3-D | said nowhere in view (the frame's note is cut short on the title line) | one faint line in the panel: nearness is neighbourhood in the lens's space; gaps between clusters and between layers are not measures |
| The layers control | "Steps in view 6 · 12 · 24": six steps draw seven layers | "Layers in view 7 · 13 · all"; the address keeps `zoom` as it is |
| The fingerprint | of every item until a population is chosen by hand | of the selected cluster's node while one is selected, every item otherwise; a choice by hand holds until the selection changes |
| The 3-D view's colour choice | "Colour by node · label": the axis's name a second time, as if set here | "Colour by node · item": the axis is set in the bar alone |
| The two charts' heights | equal | the cluster chart three parts in five, each 120 pixels at least |
| The palette | eight colours: a ninth value takes the first colour again | eight still; a ninth value is grey, told by its name, and in colour when shown alone (Layers too: the rule is the shared one) |
| Output categories' colours | one named like a value of the colour axis takes its colour; the rest take the palette's next colours, and past the eighth start again at the first, so a category could wear a value's colour | the same match by name; the rest take the palette's next colours and grey past the eighth, so a category never wears a value's colour (Layers too) |
| The expert chart's top links | nothing says what is left out; the control's hover says "out of each expert" where the rule is per layer | the line says what share of the routing is drawn ("95% drawn"), and nothing when every link is; the hover says what the rule is. The slider beside it is the kit's narrow one, so the line fits a 1280-pixel window with six pipelines |

**Check decisions.**

| Step | Check |
|---|---|
| The order of the blocks in Details (`DetailsSide.tsx`) | `unit` in jsdom: the card before the report, the node's details after; `capture (for the owner)` |
| The line on nearness (`SpacePanel.tsx`) | `unit`: it is in the panel; `capture` |
| The layers control's words (`FlowsPanel.tsx`) | `unit`; the walk's zoom line reads the new names |
| The fingerprint's population (`FingerprintPanel.tsx`, an optional prop) | `unit`: follows a selected node, returns to every item, a choice by hand holds |
| The 3-D colour choice's words (`SpacePanel.tsx`) | `unit`; the walk's line presses the new name |
| The charts' heights (`layerGeometry.ts`, a pure rule) | `unit`; `e2e` by the walk (both charts whole at both sizes); `capture` |
| The palette and the output colours (`color/scheme.ts`) | `unit`: the first eight unchanged, a ninth grey and never a repeat, no output category in a colour the axis uses, a value shown alone in colour; the palette measured once with the `dataviz` skill's checker (the numbers above); `capture` |
| The share drawn (`sankeyOption.ts`, a pure rule; `FlowsPanel.tsx`) | `unit`; `e2e` by the walk (the line names a share with top links, none with all) |
| The whole | types, lint, unit tests, the walk at both sizes, the build, the MUD's static gate |

**How sure.**

| Claim | Rests on | How sure, and what would raise it |
|---|---|---|
| Each change does what its row says | pure rules with unit tests; the walk for what only a browser shows | 90% |
| Layers is unchanged, but for what lies past the eighth colour | every other shared part changes behind an optional prop; the palette's eight entries are the same; the walk's Layers lines. What does change there: a ninth value, and an output category past the eighth colour, are grey where they repeated a colour (the tank lens coloured by register shows it: the output's "vehicle" was the red of "casual") | 92% |
| Grey past the eighth is the right mend | the checker's numbers: eight is already past what can be told apart for some readers; the charts name every node, and one value can be shown alone | 80%: his eye on a lens with more than eight values (the vocabulary set will have one); narrowing the view by category [APP-38] is the fuller answer |
| The figures-first order reads better | the critics' note and Claude's judgment | 70%: his look |
| The cluster chart's larger share helps a lens with many clusters and does not starve the expert chart | pictures of the animals lens and of all four ranks | 80%: his look |
| The design stays maintainable | no new state outside the address and the panel; rules are pure functions beside the ones they extend | 88% |

## Not in this plan

The attention row; depth heatmaps and the runs through a node (listed as still to come); the lab's
page (step 8); restyling the parts inside the panels; any change to Layers, Build, the MUD's code, the
skills or the settings files; pushing.
