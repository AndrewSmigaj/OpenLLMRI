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

Done 2026-12-20, and committed; nothing pushed. Waiting for Andrew's look at the observatory beside
Layers (L41 on the design page).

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
