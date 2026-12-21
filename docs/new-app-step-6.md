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
