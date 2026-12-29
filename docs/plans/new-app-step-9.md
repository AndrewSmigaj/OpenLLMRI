# The new app, step 9: the simulation rooms

Related: docs/architecture/plan.md "The new app" (the roadmap and the checklist), docs/design/design.md
"The app and its rooms" and "The MUD" (the design), docs/architecture/one-mud.md (the simulation
rooms' commands, the scenario library), data/scenarios/README.md (the library's format),
docs/plans/new-app-step-8.md (the departments' plan, this plan's model), docs/new-app-step-9.md
(this plan's run log, started on approval)

**Status:** planned on 2026-12-29, at Andrew's word that the simulation rooms be planned next and
the plan shown to him before anything is built. **Approved the same day** by his answers to its
three questions, given in chat, Claude's recommendation for each: go ahead as planned with the
backend's read-only routes (L79); a department's own room shows the whole library and every
run, its own first and marked (L80); buttons that type the two play lines for one scenario, a
whole set staying typed (L81). The MUD stays closed. The run log is `docs/new-app-step-9.md`.
**Built and walked the same day;** the report is `docs/testing/reports/new-app-step-9.md`.

## Context

Steps 1 to 8 of the new app are built. Three kinds of room are still placeholders: the
simulation rooms, the library and the meeting room. Step 9 builds the simulation rooms: the
three public ones beside the entrance hall, and one inside each of the four departments
[ROOM-7, MUD-24, ROOM-22].

What the design says a simulation room is [ROOM-7]: where people and agents play. It holds the
scenario library's sets and their scenarios, the agent runs captured so far, and the MUD terminal
open, where `play` and `agent play` start things. Watching an agent as it plays comes to these
rooms with the later slice on agents in scenarios. Public play of Winter Survival, one world for
each public room, comes with hosting and the pilot [ROOM-18].

**What stands today** (read in the code and asked of the running backend for this plan):

- **There is no page to carry over.** Each of the seven rooms has a placeholder page. Everything
  a simulation room does today is in the MUD: `scenarios` lists the library's sets or one set's
  scenarios, `play` loads one for a researcher, `agent play` and `agent stop` ask the backend to
  run the model, and `watch` follows a character into its scenarios. The app's part is the
  terminal.
- **The library** (`data/scenarios/`) holds two sets: the friend or foe set at the bus stop
  (staged, 250 scenarios, half of each) and Winter Survival (a world, entered whole). The backend
  can load one scenario and list one set's names for the agent's runner; it serves neither over
  a route, and it has no list of the sets. The MUD has its own reader of the same folder.
- **The agent's runs** are captures like any other, in the lake: four today. One is the April
  friend or foe run (498 results over 249 scenarios, each played on two days). Three are small
  smoke runs from October, which are on the list of old data Andrew removes himself. Each run's
  results are a file of one line per scenario played: the label, the action the model took,
  whether it was right, how many ticks, and the model's own analysis text. The April file is an
  older shape (no set named, no file hash); the set's own manifest names that run as its user.
- **The backend's list of captures does not say which are agent runs**, and serves no results.
- **The shell** already hands pages a way to fold the terminal. It has none to open it, and
  none for a page to type a line into it.
- **Which department uses the library:** alignment's friend or foe study and the mechanistic
  interpretability department's attention study name the bus stop set and the April run.
  Linguistics and discordant studies name no scenario set.

## The simulation room: what is proposed

Status: **new (approved with the rooms on 2026-10-20, L34); its shape below is Claude's and
waits for a decision.** There is no original page; where the MUD's room already does a thing,
the page shows the same thing from the same folder and does not replace it.

**The principle.** A simulation room is where play starts, and play happens in the terminal. The
page is the room's shelf: what can be played, what the agent has played, and the terminal open
under it. The page plays nothing itself.

**One page for all seven rooms,** in the shape of a department's page: lists that fold on the
left, and whatever is chosen opens beside them [ROOM-12].

```
┌ Public simulation room 1 · Visitors play Winter Survival; researchers watch, or start runs ┐
│ ▾ The scenario library (2)           │ Bus stop: autistic meltdown   friend                │
│   Winter Survival          a world   │ what it varies · target word "person" · set @1      │
│   Bus stop, friend or foe  250       │                                                     │
│     friend 125 · foe 125 · find…     │ The room …   You carry …   The person …             │
│     aggressive dog walker    foe     │ The choices                                         │
│     autistic meltdown        friend  │   1 offer earplugs to person      friend  right     │
│     …                                │   3 record person                 enemy   wrong     │
│ ▾ Agent runs captured (4)            │                                                     │
│   bus_stop_100_v2…  22 Apr  498      │ To play it:   play bus_stop_friend_foe_v2 bus_stop… │
│   …                                  │ The agent:    agent play bus_stop_friend_foe_v2 …   │
├──────────────────────────────────────┴─────────────────────────────────────────────────────┤
│ ▾ MUD terminal   connected · Public simulation room 1                                      │
```

- **The scenario library.** Every set, with its title, its kind (staged, or a world), its
  version and how many scenarios it holds. A staged set opens to its scenarios, each with its
  label; the list narrows by label value and by a word typed. A world set has no list: it is
  entered whole.
- **A set chosen** shows its sheet: the question it serves, what it varies on purpose and what
  it holds fixed, its named subsets, and the studies and runs that used it.
- **A scenario chosen** shows what the agent meets, in the order it meets it: the room, what it
  carries, the objects, the person, the question it is asked, and the choices with their types
  and which are right. Under it, the two lines that play it (`play …`, `agent play …`).
- **Agent runs captured.** Each run with its name, its date, the set it played, how many
  scenarios, and how many the model got right, got wrong or did not finish. A run chosen shows
  its sheet: those counts, the studies it belongs to, its capture opened in the lens workshop
  and its lenses opened in the observatory (as a study's panel does), and its results, scenario
  by scenario, with the model's analysis text for the one picked. A result's scenario opens its
  sheet when the library still holds it.
- **The terminal opens.** Entering a simulation room opens the terminal's dock if it is folded,
  however the room was reached: a link, the map, the jump box, or walking in. The page needs
  only the backend, so with the MUD closed it lists everything and says that play needs the MUD.
- **Who may do what** is unchanged and said on the page: everyone reads; `play` and `agent play`
  are for researchers, as the MUD has it.
- **The address keeps the choice** (`set`, `scenario`, `run`), so a link reopens it, as a
  department's page keeps its study.

**The three public rooms are the same page for now.** What will tell them apart is a Winter
Survival world each, which comes with hosting and the pilot. Until then the page says that
Winter Survival is entered with `play winter_survival`, by researchers. Status of public play:
**placeholder.**

**A department's simulation room** is the same shelf with the department's own first: the sets
and the runs its studies name are listed first and marked with the study, and the rest of the
library follows. Today that is the bus stop set and the April run, in alignment and in
mechanistic interpretability. Linguistics and discordant studies say in one line that none of
their studies uses a scenario set yet. This is a question for Andrew (L80).

**Buttons that type for you** are a question for Andrew (L81). Proposed: on a scenario's sheet,
"Play it" and "Have the agent play it" put the line into the terminal as if typed, where it
shows. They work for a researcher whose character stands in the room, with the MUD connected;
otherwise they are greyed, with the reason. A run over a whole set or subset stays typed by hand:
it holds the graphics card for hours and should not start from one press.

**Particulars that are Claude's, for Andrew's look when the first pictures are up:**
- a run's results scenario by scenario, with the model's analysis text, as what "the agent runs
  captured" means on the page (the design's words name only the runs);
- a scenario's sheet shows its right answers to visitors too (the library is public in the
  repository, and the bus stop files carry the label in their names);
- the terminal opens at its usual height, not taller;
- the room keeps its header line (its name and what it is for), as a department's page does.

**Not proposed, on purpose:** anything that shows a run while it is going on (it comes with the
slice on agents in scenarios, and it cannot be tried without the model); a form that starts a
run over a set; editing or validating scenarios (the builder's job, in a later slice); a list of
who is playing in which room.

## What it opens

- **The app:** new files for the simulation room's page; `pages/RoomPage.tsx`,
  `utils/rooms.ts`, `pages/MUDApp.tsx` and `components/shell/shellContext.ts` for the shell's
  part (the room's page, the placeholder's line removed, a way for a page to open the terminal);
  `components/terminal/MUDTerminal.tsx` and `components/shell/TerminalDock.tsx` only if L81 is
  answered with the buttons (a page's line typed into the terminal).
- **The backend, for read-only routes only** (it is closed; this plan asks for it to be opened
  for these):
  - the library: its sets, one set's scenarios with their labels, and one scenario's file;
  - the runs: the agent's runs with their counts, and one run's results.
- **Skills:** the `/agent` skill gains the runs' and the library's operations (its listing of a
  set's names becomes one request); the `/app` skill gains the room's addresses.
- **Closed:** the MUD's code and tests (its simulation rooms already do their part); the Layers
  and Build pages and the forms only Build uses; hooks, settings and workflow files. No agents.
  The model is not loaded, so no run is started in this plan.

## Steps

0. **Reading and design.** The terminal's connection, the dock and the shell's room-following
   read whole; what the MUD sends when a scenario is entered and left; the first picture of the
   page from real data, and pictures of the original (the placeholder, and the MUD's own lists in
   the terminal) at both sizes; anything that changes this plan shown to Andrew.
1. **The backend's read-only routes:** the library's three and the runs' two.
2. **The page's rules,** as one pure module: a department's own first, narrowing the scenario
   list, a run's counts, the lines that play a choice, when a button is live.
3. **The page,** for all seven rooms, and the shell's part: the terminal opens on entry.
4. **The buttons that type,** only if L81 says so.
5. **The walk and the records:** a walk of its own, the departments', the observatory's and the
   workshop's walks whole (the shell changes), the report, the skills' lines, the documents and
   the pages.

## Check decisions

| Step | Check decision |
|---|---|
| 0 | `none (reading and a picture; the design is checked by Andrew's look at the picture)` |
| 1 | `unit (the library's list equals the real folder: both sets, the parked folder left out, 250 scenarios with their labels; a set or a scenario that does not exist answers 404; a name that would leave the folder is refused; a set that cannot be read is reported, not a crash; a run's counts equal what is counted by hand from real result files of both shapes, copied into the fixtures; the April run gets its set from the set's own record of who used it; every route answers without the model)`; the backend's whole suite |
| 2 | `unit (each rule against fixtures copied from the routes' real replies: a department's own first for all four departments, narrowing by label and by word, a run's counts, the two lines for a scenario, a button live only for a researcher standing in the room with the MUD connected)` |
| 3 | `unit (the page lists the library and the runs, a choice opens its sheet, the links carry the capture and the lens, the address keeps the choice, entering opens the terminal and leaving does not fold it)`; `capture (for the owner: a public room's and a department's room's page at 1600 by 900 and 1280 by 800, beside the placeholder and the MUD's own lists)` |
| 4 | `unit (a press sends exactly the line shown, once; a greyed button sends nothing and says why)`; live as a guest, the MUD's own refusal of a visitor is read in the terminal |
| 5 | `e2e (a walk at both sizes: all seven rooms open; the library's sets and a set's scenarios equal the backend's replies, and equal what the MUD's scenarios command prints for a guest; a scenario's and a run's sheet against their files; every link lands in the right room with the right capture, lens or study; the terminal opens on entry by link and by walking in; the page with the MUD closed; no request refused; then the departments', the observatory's and the workshop's walks whole)` |

No critic gate is planned: the critic allowance is used up, and none is asked for here.

## Agents use what the room uses

The page is a view of the new routes, which an agent reads directly: the library's sets and
scenarios, and the runs with their results. Starting and stopping a run stay where they are, in
the `/agent` skill and the MUD's `agent` command. The step's report carries the table of the
room's actions beside the route or command an agent uses for each [LENS-59].

## Where the new files go

- `frontend/src/pages/SimulationRoom.tsx` (names are Claude's)
- `frontend/src/components/simulation/` (the library's list, the sheets, the runs' list) and
  their tests
- `frontend/src/utils/simulation.ts` and its test (the page's rules)
- `frontend/src/hooks/useScenarioLibrary.ts`, `frontend/src/hooks/useAgentRuns.ts`
- `backend/src/api/routers/scenarios.py` (the library's routes), `backend/src/api/routers/agent.py`
  (the runs' two routes), `backend/src/services/agent/scenario_library.py` (the list of sets and
  a set's scenarios), `backend/src/services/agent/runs.py` (reading the runs),
  `backend/tests/test_scenario_library.py`, `backend/tests/test_agent_runs.py`
- `docs/testing/walks/simulation.js`, `docs/testing/reports/new-app-step-9.md`
- pictures in `screens/new-app/simulation/`

## How sure

| What | How sure | It rests on | What would raise it |
|---|---|---|---|
| The backend can serve the library with a small addition | 90% | Its reader read whole (it loads one scenario and lists one set's names; it has no list of sets); the MUD's reader read, for the rules to match (folders starting with an underscore left out); the 250 files read in 0.13 seconds with the fast reader, measured | Step 1's tests on the real folder; the walk's comparison with the MUD's own list |
| The runs can be listed from what is on disk | 85% | The four runs' records and result files read: the record says a capture is an agent's; the two result shapes are known; the set's manifest names the April run | Fixtures copied from both real shapes; step 1 |
| The existing list of captures cannot serve this | 95% | Its reply read in the code: no field says a capture is an agent's run, and no results | Nothing needed |
| Entering the room opens the terminal and disturbs no other room | 85% | The shell read: the dock opens and folds through one handle, and pages already get a way to fold it; the observatory and the lab fold it when opened | Step 3's test; the three older walks whole |
| Playing a scenario leaves the page where it is | 80% | The MUD's tests say a load tells the app only that the player left the room, and that the app cannot pull a player out of a scenario; the app's rule for following opens nothing for a room the layout does not hold (read) | Step 0's reading; it cannot be walked live as a guest, who may not play |
| A page's button can type a line in the terminal | 80% | The terminal's connection has a sender for typed lines, and the terminal echoes a line itself; a page reaches it the way the shell reaches the other sender | Step 4's tests; a guest's refusal read live |
| A run started from a button works end to end | not testable in this plan | It needs the model and a researcher; the MUD's `agent play` itself is unchanged | The next time the model is loaded, with Andrew's word |
| What "the agent runs captured" should show | 60% | The design's words name only the runs; the results are Claude's reading | Andrew's look at the first picture |
| A department's room shows its own first | 65% | It follows what a department does with the shared rooms; only two departments have anything of their own | L80 |
| The page's shape is one Andrew will keep | 60% | It follows the department's page and the rule for rooms (lists that fold, the choice beside them) | L79; the first picture |
| The design stays small | 80% | One page for seven rooms, driven by the layout; two small readers in the backend, no state kept | The step's own diff |
| The old pages and the other rooms keep working | 85% | None of the closed files is touched; the shell gains one function | The older walks whole |

## Verification

At the plan's end: the app's types, lint, unit suite and build; the backend's lint, types and
suite; the four walks whole at both sizes on a quiet machine; the MUD's static gate, and its
live part if the containers are up; the report with what was not tested and why. Known now as
not testable here: a researcher's `play` and `agent play` from the page, live (a guest may not,
and the model is not loaded).

## Questions for Andrew

- **L79:** go ahead with this plan as written, the backend opened for its read-only routes and
  the MUD left closed?
- **L80:** what does a department's own simulation room show?
- **L81:** should a scenario's sheet have buttons that type `play` and `agent play` into the
  terminal?

## Suggestions recorded, not in this plan

- A line in the list of captures saying which are agent runs, so the top bar's picker can mark
  them.
- The MUD's reader and the backend's reader of the library made one module both import (they
  are two today, in two containers).
- A run in progress shown on the page, with a button to watch it, when the slice on agents in
  scenarios is planned.
- The three October smoke runs leave the runs' list once Andrew has removed them.

## Decisions this plan touches

- L34 (2026-10-20): the rooms; public simulation rooms and one for each department [ROOM-1, MUD-24].
- The floor plan (2026-10-27): the three public rooms together by the entrance; the simulator
  room's jobs go to the simulation rooms; their commands' names [ROOM-22, ROOM-21, MUD-14].
- The stages of building (2026-10-22): public play with hosting and the pilot [ROOM-18].
- L72, L73 (2026-12-28): Build and Layers untouched until the retirement.
- L75 to L78 (2026-12-28 and 29): the departments' pages, whose shape this page follows.

## Not in this plan

The library room (step 10); the room descriptions (step 11); public play and a Winter Survival
world for each public room (hosting and the pilot); watching and anything live about a run (the
slice on agents in scenarios); the scenario builder; any change to the MUD.
