# Run log: the new app, step 8 (the departments)

Related: docs/plans/new-app-step-8.md (the plan), docs/architecture/plan.md "The departments: the
plan" (the roadmap), docs/design/design.md "The app and its rooms" and "The AI scientists" (the
design), docs/testing/reports/new-app-step-8.md (the report, written at the end)

## Read this first

The plan is `docs/plans/new-app-step-8.md`, approved by Andrew on 2026-12-28 by what he chose
in the design page's three cards:

- **L75:** go ahead as planned, with the one read-only route in the backend.
- **L76:** a department's "recent results" board lists the newest lenses of its studies, with
  their dates and held-out scores.
- **L77:** the polysemy lab opens the saved lens `tank-k5-n15`.
- **L78** (2026-12-29, in chat, Claude's recommendation): the MUD is opened for the lab's own
  `lens` commands and their test, so that they open a lens on the lab's page and name the
  saved lens.

It builds two kinds of room page that are placeholders today: the four departments
(`/rooms/linguistics`, `/rooms/mech_interp`, `/rooms/alignment`, `/rooms/discordant`) and the
polysemy lab inside linguistics. A department has no page in the old app, so the design's own
sentence is the specification [ROOM-15]; the lab's original is the Layers page opened on the
lab's preset.

**Open for this plan:** in the app, new files for the two pages and the boards;
`pages/RoomPage.tsx`, `utils/rooms.ts`, `pages/MUDApp.tsx`, `components/shell/TopBar.tsx` and
`utils/labPreset.ts` for the shell's part. In the backend, one read-only route that serves a
lab's preset (`api/routers/institute.py`, `services/institute.py`, its test), and nothing else.
The lab's preset file (`data/labs/polysemy_tank.yaml`) for the lens L77 names. The `/app`
skill's lines.

**Open since L78's answer:** in the MUD, the lab's `lens` command
(`mud/game/commands/institute/commands.py`: `open_in_app` and `CmdLens`) and its test
(`mud/game/tests/integration/test_lab_lens.py`), and nothing else under `mud/`.

**Closed:** the Layers and Build pages (`pages/LayersWorkspace.tsx`, `pages/BuildWorkspace.tsx`)
and the forms only Build uses; the rest of the MUD's code; hooks, settings and workflow files. Shared
components, hooks and utils get optional additions only. No agents. The model is not loaded: the
backend runs with `LOAD_MODEL=0 JOB_WORKERS=2`, and is restarted whole after its one change.

The page only reads: nothing in this step writes a study, a ledger, a lens or a card. The walk
presses no button that starts an analyst or saves a lens.

Walks are run when the machine is quiet (`mlock status` and `uptime` first), under one hold a
size. The app's files are not edited while a walk runs. Pictures go in
`screens/new-app/departments/` (not tracked) and on the private pictures page.

## State

**Closed on 2026-12-29.** Approved 2026-12-28; steps 0 to 5 and the mend L78's answer opened are
done, committed and pushed. Every room of the two kinds this plan builds has its page; the walk
`docs/testing/walks/departments.js` passes whole at both sizes with the MUD up, and its lab
lines with the MUD closed; the report is `docs/testing/reports/new-app-step-8.md`. The backend and the MUD are
closed again. Seventeen particulars of Claude's wait for Andrew's look (the report lists them).

## In flight

Nothing. Next in the roadmap is the new app's step 9, the simulation rooms, on a plan of its
own shown to Andrew first.

## Check decisions

Written before any code, from the plan's table, with the answers applied (L76 settles what
"recent results" lists, so the backend gets no second addition).

| Step | Check decision |
|---|---|
| 0 | `none (reading and a picture; the design is checked by Andrew's look at the picture)` |
| 1 | `unit (the preset route returns the real file's capture, lens and view settings, answers 404 for a lab the layout does not hold, and reads nothing outside data/labs)`; the backend's whole suite |
| 2 | `unit (each board's list for each department equals what is counted by hand from the real reply of GET /api/studies and of the lens lists, copied into the fixture; a study with no department, an unreadable study and an empty department are each handled; recent results are ordered newest first and carry each lens's date and best held-out score, with a lens that has no validation shown without a score)` |
| 3 | `unit (the page lists the four boards, a choice opens the study's panel, the links carry the capture and the lens, the address keeps the choice)`; `capture (for the owner: each department's page at 1600 by 900 and 1280 by 800)` |
| 4 | `unit (the pure rules: which page a walk into the lab opens, where a show opens, when the capture is locked, the preset as a view)`; `capture (for the owner: the lab's page beside Layers on the same preset, at both sizes)` |
| the mend (L78) | `unit (the MUD's test of the lab's lens command: a lens with nodes is shown with no page named, by lens show and when a build ends; a mass-mean axis still names Build; lens on its own names the preset's saved lens)`, shown failing on the command as it stands; the MUD's static gate; live, in step 5's walk as a guest |
| 5 | `e2e (a walk at both sizes: each department's boards against the backend's studies; every link lands in the right room with the right capture, lens or study; the lab opens with its preset and its capture locked, with the MUD closed, and walked into as a guest with the MUD's containers up; no request refused; then the observatory's and the workshop's walks whole)` |

No critic gate: the critic allowance is used up, and none is asked for here.

Every real fault found on the way gets a test that fails without its fix; a critical new test is
shown failing once.

## Checklist

- [x] 0. Reading and design: the shell's room-following, the lab's preset and the top bar's lock read whole; the pages as they stand pictured at both sizes
- [x] 1. The backend's read-only route for a lab's preset, with its test; the backend restarted whole
- [x] 2. The boards' rules as one pure module, with its test against the real replies
- [x] 3. The department's page, for all four; the linguistics page pictured from its first cut and put on the pictures page before the lab's page is built
- [x] 4. The polysemy lab's page and the shell's part; the preset names the saved lens (L77)
- [x] The mend L78's answer opens: the lab's `lens` commands in the MUD open on the lab's page and name the saved lens
- [x] 5. The walk at both sizes, the observatory's and the workshop's walks whole, the report with the table of actions for agents, the `/app` skill's lines, the documents and the pages

## Entries

### 2026-12-28 21:36 PST: approved, the log started

Andrew's three answers were read from the design page's forms (each the first choice) and
written into the design (the three cards removed, the changelog and the decision log), the
roadmap (decisions needed, the status, the steps' table, the plan's section) and the plan's
status. The check decisions above were written before any code. Servers as before: the backend
without the model on port 8000, the app's dev server on port 5173. The MUD's containers are
stopped.

### 2026-12-28 21:42 PST: step 0 done, the reading and the design's particulars

Check decision, as written: `none`. Read whole: `utils/rooms.ts`, `utils/labPreset.ts`,
`pages/MUDApp.tsx`, `pages/RoomPage.tsx`, `pages/Observatory.tsx`, `pages/StudiesRoom.tsx`,
`components/shell/TopBar.tsx` and `LensPickers.tsx`, `components/studies/StudyDetails.tsx`,
`components/institute/WorkingHere.tsx`, `utils/studies.ts`, the backend's institute router and
service with their tests, the lab's preset file, and where the MUD reads it (read only). The
pages as they stand are pictured at both sizes in `screens/new-app/departments/original/`
(`.playwright-mcp/departments-before.js`).

**What the reading found.**

- **The scientists' cards are over 900 px tall** (linguistics 978 px at 1600 wide, 918 px at
  1280), and the room's body is about 575 px with the terminal open. Shown whole they leave no
  room for the boards, so the band folds, as the plan says, and starts folded.
- **The backend's replies hold everything the boards need.** Counted from them: linguistics
  has 4 studies, 4 unfinished, 14 proposed ledger lines, 6 captures with 16 lenses; mechanistic
  interpretability 4, 3, 15, 7 captures with 52 lenses (36 on the tank capture, eighteen of
  them the throwaway `walk-…` ones still waiting for Andrew's removal); alignment 3, 2, 3, 4
  captures with 6 lenses; discordant studies none. A capture's lens list answers in 0.01 to
  0.14 s, so a department's page asks for each of its captures' lists (4 to 7 requests).
- **The tank capture is held by studies of mechanistic interpretability,** not of linguistics,
  though the polysemy lab is a room of linguistics. Nothing needs it otherwise; noted.
- **Two of the MUD's own tests name the lab's present schema.**
  `mud/game/tests/integration/test_institute.py` reads the real preset file and expects
  `tank_polysemy_k6_n20` in both of its `clustering_schema` fields, and `test_lab_lens.py`
  expects the lab's `lens` line to name it. The MUD is closed in this plan, its tests with it.
- The shell's rule that follows the character into a room with a page (`followRoom`) already
  covers the lab once the lab's branch is taken only on Layers and Build, as planned.
- `showPath` needs to know the lab's capture to keep a `show` in the lab, and the lab's page
  needs the preset: both read one copy, fetched once by the shell.

**The design's particulars, decided here (Claude's; each is listed in the report for his look).**

1. **The first picture comes from the page itself.** One page serves all four departments, so a
   separate drawing would be the page built twice. The linguistics page is pictured from its
   first cut in step 3 and put on the pictures page then, before the lab's page is built. The
   plan had the picture in this step; only its order changes.
2. **"Working here" starts folded, its title line naming each scientist on duty** (the view's
   label and the name), with the way to the cold storage room. Opened, it shows the cards as
   built and the page scrolls as a whole. A department with nobody on duty says so.
3. **The boards' column is a little wider than the studies room's list** (questions and
   findings are sentences). Studies starts open, the other three folded with their counts.
   Fold states are the page's own and are not kept in the address; the study chosen, the note
   being read and the ledger line marked are (`study`, `note`, `line`).
4. **Recent results** lists the lenses on the captures of the department's studies, newest
   first, each with its capture, the date it was built and its validation's best held-out
   kappa with the layer and the axis, or "not validated". Legacy schemas are left out (they
   carry no validation). The first eight show, with a line that shows them all. Each opens in
   the lens workshop on its capture and lens.
5. **A study's file that cannot be read** has no department to be placed in: the boards say how
   many there are and point to the studies room, which lists them.
6. **The preset's route is asked by the lab's room:** `GET /api/institute/labs/<room id>`. It
   serves the fields the MUD's `room_entered` message carries, by the same names, and `lens`:
   the lens the lab's page opens. Only a file the layout names, inside `data/labs`, is read.
7. **L77 with the MUD closed.** The preset file gains one field, `lens: tank-k5-n15`, which the
   route serves and the lab's page opens. Its `clustering_schema` fields stay as they are: the
   MUD sends them to the old Layers and Build pages, which the plan keeps as today until they
   retire, and the MUD's two tests stay true. Without `lens` the route falls back to the
   schema's name, so one name can serve all later. **Left for Andrew:** the MUD's own `lens`
   line in the lab still names the April schema. Making it name the saved lens is the preset's
   two fields and three lines in two of the MUD's test files; it needs his word, since the MUD
   is closed here.
8. **The observatory's body becomes a shared component** (the hints and the reading view), used
   by the observatory's page and the lab's, so the two cannot drift.
9. **A `show` from the lab's page** that names the lab's capture opens on the lab's page; one
   that names another capture opens in the observatory.

Nothing here changes the plan's steps, what it opens, or its questions.

### 2026-12-28 21:56 PST: step 1 done, the backend's route for a lab's preset

Check decision, as written: `unit` on the route, then the backend's whole suite.

**Built.** `GET /api/institute/labs/<room id>` (`api/routers/institute.py`, `lab_preset` in
`services/institute.py`). It serves the preset file the layout names for that room: the
capture (`session_id`), `clustering_schema`, `viz_preset` and `lens_defaults` by the file's own
names, with the room, the preset's name and `lens`, the lens the lab's page opens (the file's
`lens`; without one, the clustering its view names; without that, the file's own; none when it
names none). A room the layout does not hold, or one that is no lab, answers 404 with the
reason; a preset that cannot be read, or that the layout places outside `data/labs`, answers
500 naming the file. The file's fields are checked strictly, as the layout's are: an unknown
field is an error.

**Checks.**

- Six new tests in `backend/tests/test_institute.py` (23 in the file, all passing): the real
  file is served field for field; the four cases of which lens a lab opens, each on a copy of
  the real file; rooms that are no lab; a layout that names a file outside the folder (`../…`,
  a folder below, an absolute path); a preset with a misspelt field and a missing one; the
  endpoint with its two 404s.
- The test for a file outside the folder was shown failing with its guard switched off, then
  passing with it back.
- The backend's whole suite: **428 passed, 1 expected failure** (was 422 and 1).
- `ruff` clean on the three files. `mypy`: clean on the second run; the first reported an
  unused ignore on `services/roster.py`, a file not touched, and did not repeat it (the type
  checker's cache after one file changed; noted, not chased).
- The backend restarted whole (my own task stopped by its id, started again the same way,
  without the model). Asked of the running backend: the polysemy lab's preset comes back with
  `session_1434a9be` and, until step 4 adds the `lens` field, the schema's name as its lens;
  `nowhere` and `linguistics` answer 404.
- The MUD's static gate passes; its live part was not run (its containers are stopped).

**Not tested, and why:** the route under load, or with many labs (there is one lab, and the
file is a few hundred bytes read on each request).

### 2026-12-28 22:00 PST: step 2 done, the boards' rules

Check decision, as written: `unit`, against counts made by hand from the real replies.

**Built.** `frontend/src/utils/boards.ts`: `departmentBoards` (a department's studies, the
questions of those not finished, the ledger lines still proposed with each line's place in its
ledger, and its captures, each once), `unreadable` (how many study files cannot be read),
`recentResults` (the lenses of the captures' lists newest first, legacy schemas left out, each
with its capture, its date and its validation's best held-out kappa with the layer and the
axis; a mass-mean axis is read on its own contrast) and `scoreLine`.

**Fixtures, copied from the running backend's replies, not typed:**
`frontend/src/test/studiesReply.ts` is the whole reply of `GET /api/studies` (eleven
studies); `frontend/src/test/departmentLenses.ts` holds the lens lists of the nine captures of
linguistics' and alignment's studies, with the fields the board reads and each lens's whole
validation headline.

**Checks.** Eleven tests in `utils/boards.test.ts`, all passing. Counted by hand from the
replies and expected by the tests: linguistics 4 studies, 4 open questions, 14 proposed
findings (3, 5, 2 and 4), 6 captures, 16 lenses of which the newest four are named with their
dates and scores; mechanistic interpretability 4 studies, 3 open questions, 15 findings (8 and
7); alignment 3 studies, 2 open questions, 3 findings, 4 captures, 6 lenses, none from its two
captures that have only legacy schemas; discordant studies four empty boards. Also: a reviewed
or retracted line is not listed; a study with no department and one whose file cannot be read
are on no board; a lens with no date comes last; a capture whose list has not come adds
nothing. With three of the rules switched off (finished studies, proposed lines, legacy
schemas) three tests failed, and passed again with the module put back. Types and lint clean.

**Not tested, and why:** mechanistic interpretability's recent results by name (its tank
capture's list still holds the eighteen throwaway lenses, so a fixture of it would go stale the
day they are removed); the walk in step 5 checks that board against the live backend instead.

### 2026-12-28 22:11 PST: step 3 done, the department's page

**Built.** `pages/Department.tsx`, routed from `RoomPage.tsx` for every room that opens as a
department; `components/institute/Boards.tsx`, the four folding boards; `WorkingHere.tsx` gained
an optional fold (a band that names each scientist on duty on its title line and opens to the
cards); `StudyDetails.tsx` gained an optional marked ledger line (outlined, brought into view).
The page asks `GET /api/studies` once and the lens list of each capture of the department's
studies, and writes nothing. The address keeps the study chosen, the note being read and the
ledger line marked (`study`, `note`, `line`); the fold states are local. The `department` line
left `NOT_BUILT`.

**Particulars added while building (Claude's; for the report's list):** a finding on the board
opens its study with the ledger line outlined, in place of a page for one finding; the study's
panel carries a link that opens the same study in the studies room; a study named in the
address that belongs to another department, or whose file cannot be read, gets one line
pointing to the studies room; opened, the cards push the boards below them and the page scrolls
as one.

**Checks.** `unit`: `pages/Department.test.tsx`, 11 tests on the backend's real replies (the
layout whole and the linguistics roster, new fixture `test/instituteReplies.ts`; the studies and
the lens lists from step 2): the four boards with their counts and which start open; a study
chosen opens beside the boards, the address keeps it, its capture links to the lens workshop
and its lens to the observatory; a question and a finding open their study, the finding with
its line marked, and a study chosen again unmarks it; recent results show the newest eight of
sixteen with date, score and capture, each a link to the lens workshop, and all sixteen on
asking; the band names who is on duty and opens to their cards; the doors; a note reopened from
its link; another department's study; the empty department; a capture whose lens list did not
load and a study file that cannot be read; the studies failing to load. With the finding's line
no longer written to the address, the finding's test failed; it passed again with the file put
back. Two older tests updated for the built page (`pages/rooms.test.tsx`, `utils/rooms.test.ts`).
The app's whole suite: 659 passed (was 648). Types, lint and the build clean.
`capture (for the owner)`: `.playwright-mcp/departments-pictures.js` took twenty pictures into
`screens/new-app/departments/new/` (each department on arriving at 1600 by 900 and 1280 by 800,
three with a study chosen, linguistics also with a finding chosen, its recent results and its
cards opened); no request refused and no page error. The boards' counts read from the pages
match the backend's: linguistics 4, 4, 14, 16; mechanistic interpretability 4, 3, 15, 52;
alignment 3, 2, 3, 6; discordant studies all zero. Ten of the pictures are on the pictures page
as its first section, linguistics before and after first (version `1798524626-6af2`).

**Not tested, and why:** the page against the live backend beyond the picture run's counts (the
walk in step 5 does that, link by link); the doors' pages (the lab's is step 4, the simulation
rooms are the next plan); the lens lists refreshing when a lens changes while the page is open
(the event stream's counter is passed through; the walk does not build a lens from this page).

Committed as `85d048e` and pushed, with step 2's `f5c9360`. The static gate of the MUD passed before the
commit; its live part was not run (the containers are stopped). The design and plan pages now show
the three answers as recorded and this step as built.

### 2026-12-28 22:35 PST: step 4 done, the polysemy lab's page and the shell's part

Check decision, as written: `unit` (the pure rules) and `capture (for the owner)`.

**Built.**

- **The lab's page** (`pages/Lab.tsx`, routed from `pages/RoomPage.tsx` as a workbench: the
  frame keeps only the department's band). It reads the lab's own capture through a lens across
  all its layers, in the observatory's view. The lens it opens, with its colour axis, gradient
  and window, is the lab's preset. An address that already names a view of the lab's capture
  with a lens is kept (a link into the lab, a `show`, a lens chosen in the top bar); any other
  is replaced by the lab's own, in place, so the back button does not return to a view the lab
  cannot show. While the preset loads the page says so; if it did not load, it says why and
  points to the observatory.
- **The observatory's body as a shared component** (`components/observatory/LensReading.tsx`:
  the hints and the reading view), used by the observatory's page and the lab's. The rule that
  a room opens with the terminal folded unless it was walked into is one hook now
  (`useTerminalFoldedOnOpen` in `components/shell/shellContext.ts`), used by the observatory,
  the lens workshop and the lab.
- **The labs' presets, read once by the shell** (`hooks/useLabPresets.ts`,
  `apiClient.getLabPreset`, the type `LabPreset`): one request for every lab the layout holds,
  asked again when the event stream connects if it failed, and handed to pages in the shell's
  context (`labs`).
- **The shell's rules** (`utils/rooms.ts`, `utils/labPreset.ts`, `pages/MUDApp.tsx`,
  `components/shell/TopBar.tsx`). On a room page a walk into the lab follows the character to
  the lab's page, as into any room; the preset the MUD sends is loaded where the viewer is only
  on Layers and Build (`presetHere`). A `show` that names no page, sent while the lab's page is
  open, stays in the lab when it names the lab's capture and opens in the observatory when it
  names another (`showPath`). The capture is locked on the lab's page, with the MUD closed too,
  and wherever the page is while the character stands in a lab (`locksCapture`). The top bar
  shows the pickers on the lab's page (`readsLens`).
- **The preset file** (`data/labs/polysemy_tank.yaml`) gained `lens: tank-k5-n15` (L77), with
  its two `clustering_schema` fields as they were. The backend reads the file at each request,
  so the running backend served the new field at once; one assert in
  `backend/tests/test_institute.py` holds it. No backend code changed.
- **The lab's line left `NOT_BUILT`.** It was the last room with a view of the old app doing
  its job meanwhile, so that field and the placeholder's button for it went too (removed with
  the lab's placeholder: the "Open Layers" button on the lab's old page). Layers and Build stay
  in the top bar.

**What the reading found, for Andrew (L78).** In the lab's room in the MUD, `lens show <name>`
and the end of `lens build` send the app a `show` that names the Layers page (Build for a
mass-mean axis), and a command that names a page gets it. So from the lab's page those two
still open Layers, as they did before this step. The lab's `lens` line also still names the
April schema. Both are in `mud/game/commands/institute/commands.py` and the MUD's own tests,
which this plan keeps closed. The app's side is ready: a `show` of the lab's capture that names
no page stays in the lab. Put to him as L78 with the lines it would take.

**Particulars added while building (Claude's; for the report's list).**

- Walked into through the terminal, the lab's page leaves the terminal as it is, as the
  observatory and the workshop do; opened by a link or the map, it folds it. The original
  folded the terminal whenever the lab was entered. This follows the plan's rule that the shell
  opens the lab's page as it opens any room's.
- A view of the lab's capture is kept only with a lens named; a link that names the capture
  alone (from the workshop with no lens chosen) opens the lab's own lens.
- Choosing no lens in the top bar while in the lab brings back the lab's own view.
- A lens the capture's list does not hold is asked for as a lens, and the reading view says
  what it cannot load; the old code took an unlisted name for a legacy schema.

**Checks.** `unit`: `utils/rooms.test.ts` and `utils/labPreset.test.ts`, 24 tests, with the
polysemy lab's real preset reply and two of its capture's real lens entries as the fixture
(`test/instituteReplies.ts`): which page a walk into the lab opens, at login too; where a
`show` opens from the lab's page, from other rooms and by name; when the capture is locked;
where the pickers show; the preset as a view, a legacy schema known from the list, an address
kept or replaced; the MUD's preset only on the old pages. `pages/rooms.test.tsx`, five new
tests of the page: the preset opened in the room's frame, another capture's view replaced and
the lab's own kept, a preset naming a legacy schema, the loading and failure lines, the
terminal's fold. Six rules were switched off in turn (the show staying in the lab, the lock,
the pickers, the preset only on the old pages, the lens named, the legacy flag from the list):
each time the tests failed, one or two of them, and passed again with the file put back. The
placeholder's test now uses a simulation room; the three test shells gained `labs`. The app's
whole suite: 669 passed (was 659). Types, lint and the build clean. The backend's
`tests/test_institute.py`: 23 passed.
`capture (for the owner)`: `.playwright-mcp/lab-pictures.js`, with the MUD closed, at 1600 by
900 and 1280 by 800: the lab's page on arriving (`screens/new-app/departments/new/
polysemy_lab-arriving-<width>.png`) beside Layers on the same capture and lens
(`original/layers-saved-lens-<width>.png`). Read from the pages: the lab's address is
`/rooms/polysemy_lab?session=session_1434a9be&lens=tank-k5-n15`, the capture locked and the
lens free at both sizes, the terminal folded; on Layers the capture is free. Seen live in the
same run: another capture's view in the lab's address was replaced by the lab's own; a `show`
of the lab's capture with `tank-k5-pca50` coloured by register stayed in the lab (pictured);
a `show` of the framing capture opened in the observatory. No request refused, no page error.
All five pictures were looked at.

**Not tested, and why:** walking into the lab through the MUD (the containers are stopped; the
rule is unit-tested and step 5's walk does it as a guest with the containers up); the lab's
`lens` commands from the lab's page (they need the MUD, and L78 is about them); the preset
asked again after a failure when the event stream connects (the hook follows the layout's,
which the entrance hall's walk covered; not walked here); the jump box's `lens show` from the
lab's page, which opens the observatory as from any room (a suggestion for the report: keep it
in the lab for the lab's capture).

Committed as `40c57d0` and pushed. The static gate of the MUD passed before the commit; its live
part was not run (the containers are stopped). The lab's five pictures are the pictures page's
first section (version `1798526309-9003`), and the design and plan pages show L78 as open.

### 2026-12-29 07:45 PST: L78 answered, the MUD opened for the lab's `lens` commands

The card's form was empty; Andrew answered in chat with the hand-over, taking Claude's
recommendation, and opened the MUD's code for it. Written into the design (the card removed, the
changelog and the decision log), the roadmap's status lines and this log's first section. The
mend's check decision is in the table above, written before its code. `mud/CLAUDE.md` was read
first. The mend is small, so it is done directly, with no agent.

### 2026-12-29 07:50 PST: the mend done, the lab's `lens` commands in the MUD

Check decision, as written: `unit`, shown failing first; the MUD's static gate; live in the walk.

**Built** (`mud/game/commands/institute/commands.py`, the command's test, and nothing else under
`mud/`): `open_in_app` names a page only when it is given one, so `lens show` and a finished
`lens build` send a lens with nodes with no page named, and the app opens it where its reader
is. A mass-mean axis still names Build. `lens` on its own reads the preset's `lens` field first
and its `clustering_schema` after. What the room sends on entry is unchanged, so a reader who
walks into the lab while on Layers or Build still gets the April schema there, until those
pages retire.

**Checks.** The test was changed first and run on the command as it stood: 2 of its 3 tests
failed (the page named, the line naming the April schema). With the mend, the lab's and the
institute's integration tests pass, 27 in all. The MUD's static gate passed. Live, with the
MUD's containers started (`make -C mud up-d`; the institute's rooms were already built) and a
guest connected in the app's terminal (`.playwright-mcp/lab-mud-probe.js`, under a short hold):
walking from the entrance hall through the two corridors and linguistics into the lab opened
`/rooms/polysemy_lab?session=session_1434a9be&lens=tank-k5-n15`; `lens` answered with
`tank-k5-n15 of session_1434a9be`; `lens show tank-k5-pca50` changed the lens and stayed on the
lab's page; no request refused, no page error. The corridors have no page, so the app stayed on
the last page while the character crossed them, and followed again at linguistics.

**Documents with it:** the design's command table, the wording of MUD-11, the one-MUD note's
lines on a lab's preset and on what the MUD sends the app, and the `/app` skill's lines on
where a `show` opens.

**Not tested, and why:** `lens build` from the lab's page live (it starts a job and leaves a
lens on the tank capture; its show is the same call as `lens show`'s, held by the unit test);
the MUD's whole integration suite and its scripted-bot smoke (the change touches one command,
whose tests and the institute's were run).

### 2026-12-29 08:54 PST: step 5 done, the walk and the records; the plan closed

Check decision, as written: `e2e` at both sizes (the boards against the backend's studies, every
link, the lab with the MUD closed and walked into as a guest with the containers up, no request
refused), then the observatory's and the workshop's walks whole.

**The walk** (`docs/testing/walks/departments.js`; sized copies in `.playwright-mcp/`). It
counts what each board must list from the backend's own replies (the studies, each capture's
lens list, the roster, the layout, the lab's preset) and compares the page with that, so it
stays true when a lens or a study is added. It reads the dock's line to know whether the MUD is
up, and names the state in each of the lab's lines. As a guest it lists and shows only; its one
`lens build` is the refusal a visitor gets.

- With the MUD up: 37 of 37 lines at 1600 by 900 and at 1280 by 800; no request refused, no
  page error.
- With the MUD closed (the containers removed with `make -C mud down`, volumes kept): the lab's
  five lines pass at each size, and the guest's lines are reported as not run.
- Shown failing once: with the rule that leaves finished studies out of the open questions
  switched off in `utils/boards.ts`, mechanistic interpretability's two board lines failed (the
  page said 4, the backend 3); the rule was put back and `frontend/` is unchanged.
- 46 pictures in `screens/new-app/departments/walk/`; three are on the pictures page (the lab
  walked into as a guest, `lens show` typed in the lab, and Layers when the lab is walked into
  from it).

**Two faults of the walk's own script, mended in the script** (neither is the app's): the top
bar's capture picker was looked for by a label that also matches another element in the lens
workshop, so it is now found by its label's first word; and the guest's first line was typed
before the MUD's welcome stood (the terminal connects twice on a fresh page), so the walk now
waits for the banner's closing rule with the prompt under it, seen three times running.

**The older walks, whole, on a quiet machine.** The observatory's: 56 of 56 lines at each size,
nothing refused, no page error. The workshop's: 50 lines at 1600 by 900 and 52 at 1280 by 800,
with one line a size not walked (a visitor's controls and a command from the MUD: the MUD was
stopped again by then) and the six refused requests the walk means to see. On the first 1280
pass one line failed ("the 3-D view of a PCA lens does not say what its distances mean"): the
browser's log shows five of the app's own files refused with `net::ERR_NETWORK_CHANGED` as the
page loaded, so the page never came up. The load was between 1 and 2. Alone the line passed
three times of three, and the second whole pass at that size passed. The cause was the
machine's network changing mid-load, not the app and not the walk.

**The plan's closing checks:** the app's types and lint clean, 669 unit tests passing, the
build made; the backend's lint and types clean (101 files), 428 tests passing and 1 expected
failure; the MUD's static gate passing. The MUD's live smoke was not run: its containers are
stopped, as they were found.

**Records.** The report `docs/testing/reports/new-app-step-8.md` (the table of actions for
agents, seventeen particulars for Andrew's look, what was not tested). The `/app` skill gained
OP-5 (a department's boards without its page) and OP-6 (a lab's preset and its page), each
command run as written against the running backend. The design says what is built for the
departments and the lab; the requirement on a lab's locked capture is marked partly built
(ROOM-14: the lock is built, the split between visitors and researchers in every room is not
this step's). The roadmap, the plan's status, `docs/RECOMMENDATIONS.md` and the three pages.

**Not tested, and why:** in the report's section of that name. In short: `lens build` from the
lab live; a researcher logged in to the lab; the preset asked again after a failure; the jump
box's `lens show` from the lab; the lens lists refreshing while a department's page is open;
an unreadable study file live; the MUD's whole suite and smoke; and no critic looked at the
pages (the allowance is used up, none was asked for).

**No agents were used in this plan:** every step was small enough to do directly.
