# Run log: the new app, step 9 (the simulation rooms)

Related: docs/plans/new-app-step-9.md (the plan), docs/architecture/plan.md "The simulation
rooms: the plan" (the roadmap), docs/design/design.md "The app and its rooms" and "The MUD" (the
design), docs/architecture/one-mud.md (the simulation rooms' commands, the scenario library),
docs/testing/reports/new-app-step-9.md (the report, written at the end)

## Read this first

The plan is `docs/plans/new-app-step-9.md`, approved by Andrew on 2026-12-29 by his word in
chat, the cards' forms left empty, Claude's recommendation for each of its three questions. He
named L78 beside L80 and L81; L78 was answered and built already, so Claude took L79 to be the
one meant.

- **L79:** go ahead as planned, with the read-only routes in the backend.
- **L80:** a department's own simulation room shows the whole library and every run, with the
  sets and runs its own studies name first and marked.
- **L81:** a scenario's sheet has two buttons that type `play` and `agent play` for that one
  scenario into the terminal; a run over a whole set or subset stays typed by hand.

It builds one page for the seven simulation rooms, which are placeholders today: the three
public ones (`/rooms/public_sim_1` to `_3`) and one inside each department. There is no page in
the old app to carry over, so the design's own sentence is the specification [ROOM-7]; where
the MUD's room already does a thing (`scenarios`, `play`, `agent play`), the page shows the same
thing from the same folder and does not replace it.

**Open for this plan:** in the app, new files for the page (`pages/SimulationRoom.tsx`,
`components/simulation/`, `utils/simulation.ts`, `hooks/useScenarioLibrary.ts`,
`hooks/useAgentRuns.ts`); `pages/RoomPage.tsx`, `utils/rooms.ts`, `pages/MUDApp.tsx` and
`components/shell/shellContext.ts` for the shell's part; `components/terminal/MUDTerminal.tsx`
and `components/shell/TerminalDock.tsx` for a page's line typed into the terminal (L81). In the
backend, read-only routes and nothing else: the library's three (`api/routers/scenarios.py`,
`services/agent/scenario_library.py`) and the runs' two (`api/routers/agent.py`,
`services/agent/runs.py`), with their tests. The `/agent` and `/app` skills' lines.

**Closed:** the MUD's code and tests; the Layers and Build pages
(`pages/LayersWorkspace.tsx`, `pages/BuildWorkspace.tsx`) and the forms only Build uses; hooks,
settings and workflow files. Shared components, hooks and utils get optional additions only. No
agents. The model is not loaded: the backend runs with `LOAD_MODEL=0 JOB_WORKERS=2`, and is
restarted whole after its change. No run is started in this plan.

The page only reads. Its two buttons type a line into the terminal, where the MUD decides; the
walk presses them only as a guest, whom the MUD refuses.

Walks are run when the machine is quiet (`mlock status` and `uptime` first), under one hold a
size. The app's files are not edited while a walk runs. A failed walk line is checked against
the browser's log for `net::ERR_` before it is read as the app's. Pictures go in
`screens/new-app/simulation/` (not tracked) and on the private pictures page.

## State

**Approved 2026-12-29; building.** The reading and the backend's read-only routes are done; the page
itself is not built yet.

## In flight

Step 2, the page's rules (`utils/simulation.ts` with its test against the routes' real replies,
copied into `frontend/src/test/simulationReplies.ts`), then step 3, the page.

## Check decisions

Written before any code, from the plan's table, with the answers applied (L81 says buttons, so
step 4 is built).

| Step | Check decision |
|---|---|
| 0 | `none (reading and a picture; the design is checked by Andrew's look at the picture)` |
| 1 | `unit (the library's list equals the real folder: both sets, the parked folder left out, 250 scenarios with their labels; a set or a scenario that does not exist answers 404; a name that would leave the folder is refused; a set that cannot be read is reported, not a crash; a run's counts equal what is counted by hand from real result files of both shapes, copied into the fixtures; the April run gets its set from the set's own record of who used it; every route answers without the model)`; the backend's whole suite |
| 2 | `unit (each rule against fixtures copied from the routes' real replies: a department's own first for all four departments, narrowing by label and by word, a run's counts, the two lines for a scenario, a button live only for a researcher standing in the room with the MUD connected)` |
| 3 | `unit (the page lists the library and the runs, a choice opens its sheet, the links carry the capture and the lens, the address keeps the choice, entering opens the terminal and leaving does not fold it)`; `capture (for the owner: a public room's and a department's room's page at 1600 by 900 and 1280 by 800, beside the placeholder and the MUD's own lists)` |
| 4 | `unit (a press sends exactly the line shown, once; a greyed button sends nothing and says why)`; live as a guest, the MUD's own refusal of a visitor is read in the terminal |
| 5 | `e2e (a walk at both sizes: all seven rooms open; the library's sets and a set's scenarios equal the backend's replies, and equal what the MUD's scenarios command prints for a guest; a scenario's and a run's sheet against their files; every link lands in the right room with the right capture, lens or study; the terminal opens on entry by link and by walking in; the page with the MUD closed; no request refused; then the departments', the observatory's and the workshop's walks whole)` |

No critic gate: the critic allowance is used up, and none is asked for here.

Every real fault found on the way gets a test that fails without its fix; a critical new test is
shown failing once.

## Checklist

- [x] 0. Reading and design: the terminal's connection, the dock and the shell's room-following read whole; what the MUD sends when a scenario is entered and left; the placeholder and the MUD's own lists pictured at both sizes
- [x] 1. The backend's read-only routes, the library's three and the runs' two, with their tests; the backend restarted whole
- [ ] 2. The page's rules as one pure module, with its test against the routes' real replies
- [ ] 3. The page for all seven rooms and the shell's part (the terminal opens on entry); a public room's page pictured from its first cut and put on the pictures page
- [ ] 4. The two buttons that type a scenario's play lines (L81)
- [ ] 5. The walk at both sizes, the departments', the observatory's and the workshop's walks whole, the report with the table of actions for agents, the `/agent` and `/app` skills' lines, the documents and the pages

## Entries

### 2026-12-29 12:20 PST: approved, the log started

Andrew's word in chat was read as his answers to L79, L80 and L81 (the forms on the design page
were empty: read and found so) and written into the design (the three cards removed, the
changelog and the decision log), the roadmap (decisions needed, the status, the steps' table,
the plan's section) and the plan's status. The check decisions above were written before any
code. Servers as before: the backend without the model on port 8000, the app's dev server on
port 5173. The MUD's containers are stopped.

### 2026-12-29 12:22 PST: step 0 done, the reading and the originals' pictures

Check decision, as written: `none`. Read whole: `pages/MUDApp.tsx`, `pages/RoomPage.tsx`,
`utils/rooms.ts`, `components/shell/shellContext.ts` and `TerminalDock.tsx`,
`components/terminal/MUDTerminal.tsx`, `hooks/useEvennia.ts`, `pages/Department.tsx`,
`components/institute/Boards.tsx`, `utils/boards.ts`, `components/rooms/panels.tsx` and
`RoomFrame.tsx`; the backend's library reader, its agent router, the institute router as a
read-only route's model and the test of the backend without the model; in the MUD (read only)
the `scenarios`, `play` and `agent` commands, the library's reader and where a room tells the
app of an arrival or a leaving.

**What the reading found.**

- **Playing a scenario leaves the page where it is.** Loading a scenario sends the app only
  `room_left`; the shell then holds no room for the character, opens nothing, and sends no
  `go` (a page's room is sent to the MUD only while the character stands in an institute room).
  Coming back with `leave` sends `room_entered` for the same room, which the page already shows.
  So a button's rule can read the shell's room: no room means in a scenario, or not logged in.
- **The terminal can be opened and typed into from the shell.** The dock opens and folds through
  one handle in `MUDApp.tsx`; the terminal's own form echoes a typed line and sends it. A page's
  line goes the same way: one function in the terminal that both its form and the shell use.
- **The shell's context does not say whether the MUD is connected**; the top bar gets it apart.
  The button's rule needs it, so the context gains it (an addition).
- **`agent play <set>` with no scenario runs the whole set**, so the buttons always name one
  scenario. A world is entered with `play <set>` and has no line for the agent.
- **A scenario's labels are its file's scalar top-level fields that are not structure** (`name`,
  `rooms`, `target_words`, `npcs`), as the MUD's reader has it; the backend's routes follow the
  same rule, and the same rule for what a set is (a folder with a `set.yaml`, not starting with
  an underscore).
- **The April run's lines say more than right or wrong.** Of its 498 lines, 475 are right, 9
  wrong and 14 ended with no choice taken; 24 ran out of ticks, and 10 of those were still judged
  right. The page shows the three counts and names the lines that ran out of ticks apart.

The originals are pictured at both sizes in `screens/new-app/simulation/original/`
(`.playwright-mcp/simulation-before.js`): a public room's and a department's placeholder, and the
MUD's own lists typed by a guest standing in the first public room (`scenarios`, `scenarios
bus_stop_friend_foe_v2`, and the refusal a visitor gets for `play`). The MUD's containers were
started for it and are left up for the walk. Nothing in the reading changes the plan.

### 2026-12-29 12:30 PST: step 1 done, the backend's read-only routes

Check decision, as written: `unit (...)`, and the backend's whole suite.

- **The library:** `GET /api/scenarios` (every set), `GET /api/scenarios/<set>` (its manifest
  whole and, for a staged set, its scenarios with their labels; `?subset=` for one named
  subset) and `GET /api/scenarios/<set>/<name>` (one scenario's file, with its key, its set's
  reference and its file's hash). In `services/agent/scenario_library.py` (`list_sets`,
  `set_sheet`, `scenario_sheet`, `labels_of`) and the new `api/routers/scenarios.py`.
- **The runs:** `GET /api/agent/runs` (the captures an agent made, newest first, each with the
  set it played and its counts) and `GET /api/agent/runs/<capture>` (its results in the order
  played). In the new `services/agent/runs.py` and `api/routers/agent.py`. Both take the session
  store that reads the lake without the model.
- **A particular:** the new router is registered in `api/main.py` (one import, one line), which
  the plan's list of files did not name.
- **A second particular:** the library's reader now uses PyYAML's C reader where it is built
  (0.13 s for the 250 files against 1.0 s), for the runner's two reads too. Same results.

Tests: `backend/tests/test_scenario_library.py` (13, nine of them new) and the new
`backend/tests/test_agent_runs.py` (7), with fixtures copied unchanged from the lake into
`backend/tests/fixtures/agent_runs/` (five real lines of the April run, the October smoke run's
three, and three capture records). The test of names that would leave the library was shown
failing once with the name check switched off (`"../set"` as a scenario's name handed back the
set's manifest), then passing with it. Lint and types clean; the whole suite: 446 passed, 1
expected failure (189 s).

The backend was restarted whole (task `bg3w6fm6g`, without the model). Asked live, the routes
match what was counted from the files by hand: two sets (250 scenarios in the bus stop set, the
parked folder left out); four runs, the April one with 498 results over 249 scenarios, 475
right, 9 wrong, 14 unfinished, 24 out of ticks, its set taken from the set's own record of who
used it; a sentence capture's id and a name with `..` in it answer 404. The set's reply is 71 KB
in 0.09 s; the April run's is 605 KB.
