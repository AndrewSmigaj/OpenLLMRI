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

**Closed 2026-12-29.** Built, walked and reported: the backend's read-only routes, the page for the
seven rooms with the shell's part, the two buttons, the room's walk at both sizes with the MUD up and
closed, the three older walks whole, the report (`docs/testing/reports/new-app-step-9.md`), the
skills' lines, the documents and the three pages. Eighteen particulars of Claude's wait for Andrew's
look, in the report. The app, the backend and the MUD are closed again until the next plan opens them.

## In flight

Nothing. Next in the roadmap is the library (the new app's step 10), planned and shown to Andrew
before anything is built.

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
- [x] 2. The page's rules as one pure module, with its test against the routes' real replies
- [x] 3. The page for all seven rooms and the shell's part (the terminal opens on entry); a public room's page pictured from its first cut (the pictures page is updated with the records, in step 5)
- [x] 4. The two buttons that type a scenario's play lines (L81)
- [x] 5. The walk at both sizes, the departments', the observatory's and the workshop's walks whole, the report with the table of actions for agents, the `/agent` and `/app` skills' lines, the documents and the pages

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

### 2026-12-29 12:56 PST: steps 2, 3 and 4 done: the rules, the page, the shell's part, the buttons

Check decisions, as written: step 2 `unit (each rule against fixtures copied from the routes' real
replies ...)`; step 3 `unit (the page lists the library and the runs, a choice opens its sheet, the
links carry the capture and the lens, the address keeps the choice, entering opens the terminal and
leaving does not fold it)` and `capture (for the owner ...)`; step 4 `unit (a press sends exactly
the line shown, once; a greyed button sends nothing and says why)` and, live as a guest, the MUD's
own refusal read in the terminal.

**What was built.**

- **The rules** (`frontend/src/utils/simulation.ts`, pure): the shelf with a department's own
  first and marked, the field a set's list narrows by (the label its manifest says it studies),
  narrowing by a value and by typed words, a run's counts in words, the lines that play a choice,
  when a button may type one and why not, and what the address chooses. Types in
  `types/simulation.ts`; the routes' real replies, copied by a script on 2026-12-29, in
  `test/simulationReplies.ts`.
- **The page** (`pages/SimulationRoom.tsx`, in the shape of a department's page): on the left what
  the room says of playing here and the shelf (`components/simulation/Shelf.tsx`: the library,
  with the chosen staged set opening to its scenarios, and the agent's runs); beside it the sheet
  of what is chosen (`SetSheetPanel`, `ScenarioSheetPanel`, `RunSheetPanel`). The address keeps
  `set`, `scenario` and `run`; a scenario opened from a run's result keeps the run, and its sheet
  leads back. The replies come through `hooks/useScenarioLibrary.ts` and `hooks/useAgentRuns.ts`,
  the client's five new reads in `api/client.ts`.
- **The shell's part:** the shell's context gains whether the MUD is connected, a way to open the
  terminal and a way to type a line into it (`components/shell/shellContext.ts`,
  `pages/MUDApp.tsx`); a simulation room opens the terminal on entry, once for each room entered,
  and nothing folds it on leaving. `pages/RoomPage.tsx` opens the page for a room that opens
  `simulation`; the placeholder's line for it is gone from `utils/rooms.ts`.
- **The buttons (L81):** the terminal has one function for a typed line, used by its own box and
  by a page (`components/terminal/MUDTerminal.tsx`, handed through `TerminalDock.tsx`), so a
  button's line is echoed and sent exactly as a line typed by hand. A scenario's sheet has "Play
  it" and "Have the agent play it"; they are live for a researcher whose character stands in the
  page's room with the MUD connected, and greyed with the reason otherwise. A set's sheet and a
  world's have no button.

**Particulars of Claude's, for the report** (beside the plan's four): a small shared hook
`hooks/useReply.ts`, which the plan's list of files did not name; the page has no list of doors;
the public rooms' placeholder line names the library's worlds, not a set by name; a set's
`purpose` is headed "What it is for"; a room's description keeps its file's line breaks; a set
chosen again closes; a run's lenses leave out legacy schemas, and a lens without nodes opens in
the workshop; a run's lenses are asked for only when the backend holds the run; the lists are
read again when the event stream connects again; the sheets say they are still looking until the
studies have come; a run's results are all drawn at once (498 rows for April's).

**Faults found on the way, each with a test.**

- A result's scenario opened with the wrong set: its key (`<set>/<file>`) was read as a set's
  reference (`<set>@<version>`). The page's test failed on the address it produced; the rule
  `setOfKey` and its test were added.
- An older test of the department's page read a line before the studies had come, and failed
  about once in five runs under load (the first whole run of the suite here, then one of five
  alone). It now waits for the line; eight of eight after. One line of `pages/Department.test.tsx`,
  outside the plan's list of files: a test's own race, mended and said here.
- The two older tests that expected a simulation room's placeholder now use the library, a room
  still to build (`pages/rooms.test.tsx`, `utils/rooms.test.ts`).

**Checks.** `utils/simulation.test.ts` 20 tests, `pages/SimulationRoom.test.tsx` 17,
`components/terminal/MUDTerminal.test.tsx` 2. The greyed-buttons test was shown failing once with
the buttons always live (four failures), then passing. Types and lint clean. The whole suite and
the build are run before the commit (their counts in the next entry).

**The room's own walk** (`docs/testing/walks/simulation.js`, the MUD up): 24 lines a size, all ok at
1600 by 900 and at 1280 by 800, with the three refused requests the walk asks for on purpose (an
unknown set, scenario and run). Three walk lines failed on the way, all the walk reading the page
before the studies had come; the walk now waits on the page's own state there, and the page says
it is still looking in place of saying nobody used a thing. Counted by the walk from the backend's
replies and found on the page: every room's shelf in order with its marks (alignment's and
mechanistic interpretability's own first; linguistics and discordant studies say they have none);
the set's 250 scenarios; narrowing by label and by word; two scenarios' sheets against their
files; the world's one line; all four runs' counts, sets, studies, links and result rows; a result's
analysis text, its scenario's sheet and the way back; the capture's link landing in the workshop,
a lens's in the observatory and a study's in the studies room. As a guest: walking in, the MUD's
own `scenarios` against the page, the greyed buttons with their reason, and the MUD's refusal of
`play` typed by hand. Pictures in `screens/new-app/simulation/walk/` (22), looked at.

### 2026-12-29 13:56 PST: step 5 done, the plan closed

Check decision, as written: `e2e (a walk at both sizes: all seven rooms open; the library's sets and
a set's scenarios equal the backend's replies, and equal what the MUD's scenarios command prints for
a guest; a scenario's and a run's sheet against their files; every link lands in the right room with
the right capture, lens or study; the terminal opens on entry by link and by walking in; the page
with the MUD closed; no request refused; then the departments', the observatory's and the workshop's
walks whole)`.

**A correction to the entry before this one.** It said the walk's pictures had been looked at. At
that time six had been. The walk's pictures now number 28; fifteen were looked at (the fourteen on
the pictures page and one more), and the other size of each was not. One of them, the world's
sheet, had been taken before its "who used it" line settled: the walk now waits there and the
picture was taken again.

**The walks.**

- **The simulation rooms' own** (`docs/testing/walks/simulation.js`): 24 of 24 lines at each size
  with the MUD up, as in the entry before; with the MUD's containers stopped, the seven rooms and
  the greyed buttons, 8 of 8 at each size, the rest reported as not run. No page error; refused
  only the three requests the walk asks for on purpose.
- **The departments'** (the MUD up): 37 of 37 at each size, nothing refused.
- **The observatory's:** 56 of 56 at 1600 by 900. At 1280 by 800 the whole pass was run twice, 55
  of 56 each time, a different line failing each time ("opened at a layer with the attention row
  open…", then "the selection's own marks are ringed in the 3-D view"). Each time the browser's
  log shows that line's own requests refused with `net::ERR_NETWORK_CHANGED`: the machine's
  network changed while the page loaded (four such moments in about eighty minutes of walking).
  Each line passed in the other whole pass and three times of three alone. A third whole pass was
  not run.
- **The lens workshop's:** 50 lines at 1600 by 900 and 52 at 1280 by 800, one line a size not
  walked as before, the six refused requests it means to see, no new lens left. **A mistake of
  mine on the way:** the walks run one size at a time from copies, and I first made the workshop's
  copies by cutting its list of sizes to one, which makes the laptop size run the desktop size's
  set of job checks (the walk runs some at the first size and the rest at the second). That pass
  came back all ok with 50 lines; the count gave it away. The copies are now made with the walk's
  own switch for one size (`ONLY_SIZE`), and the laptop size was run again: the 52 above. Only the
  workshop's walk divides its checks by size; the other three walks' copies were right.

**The records.**

- The report `docs/testing/reports/new-app-step-9.md`: what changed, the check decisions as carried
  out, what ran, the table of the room's actions beside the route or command an agent uses, what
  was found, eighteen particulars of Claude's, what was not tested and why.
- The `/agent` skill gained OP-3B (the runs and one run's results, by route) and OP-5B (the
  library's sets, a set's sheet, a scenario's file); its OP-5 asks the route in place of importing
  the backend's reader; its description names the new reads. The `/app` skill gained OP-7 (a
  simulation room's shelf and its addresses). Each of the six commands was run as written against
  the running backend, with real names in place of the placeholders.
- The design (`docs/design/design.md`): the simulation rooms' page written in as built, and the
  changelog; ROOM-7 marked partly built in the requirements. The roadmap
  (`docs/architecture/plan.md`): the status, the steps' table, the plan's section, the changelog.
  The plan's own status. `docs/RECOMMENDATIONS.md`: what the work showed and nine suggestions.
- The pages: "New app pictures" (a first section on the simulation rooms, sixteen pictures with
  the originals), "OpenLLMRI Design" and "OpenLLMRI Plan" (rebuilt; nothing open but L25).
- The documents' check: the marks line healthy; it fails only on the 25 older quote lines, as
  before. The near-quote scan over every new line: clean.

**The plan's closing checks.** The app: types and lint clean, 708 unit tests in 64 files, the build
made (before the page's commit, the last change to any app code; types and lint again at the
close). The backend: lint clean, types clean (103 files), 446 passed and 1 expected failure. The
MUD: the static gate passed before the page's commit and again at the close; the telnet port answered with the MUD's
banner while the containers were up; the scripted-bot smoke was not run. The MUD's containers were
stopped after the walks, as they were found, volumes untouched. The backend (without the model) and
the app's dev server are left running.

**Not tested, and why:** a researcher's `play` and `agent play` pressed live from the page (live
checks never use an admin's login, a guest may not play, and the model stays unloaded); a run
while it is going on (none was started); the rows of the MUD's list of a set that had scrolled
away; a set whose manifest cannot be read, a named subset on the page and a run over two sets,
live (none exists; unit tests cover the first two's rules). No critic looked at the page.

