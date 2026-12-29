# The new app, step 8: the departments

Related: docs/architecture/plan.md "The new app" (the roadmap and the checklist), docs/design/design.md
"The app and its rooms" and "The AI scientists" (the design), docs/plans/new-app-step-6.md and
docs/plans/new-app-step-7.md (the observatory's and the lens workshop's plans, this plan's models),
docs/new-app-step-8.md (this plan's run log, started on approval)

**Status:** planned on 2026-12-28, at Andrew's word that the departments be planned next and the
plan shown to him before anything is built. **Approved the same day** by his answers to its
three questions: go ahead as planned, with the one read-only route in the backend (L75); the
"recent results" board lists the newest lenses of a department's studies, with their dates and
held-out scores (L76); the polysemy lab opens the saved lens `tank-k5-n15` (L77). **Closed on
2026-12-29:** built, walked and reported (`docs/testing/reports/new-app-step-8.md`), with the
MUD's lab commands mended at his answer to L78. Progress is in the run log,
`docs/new-app-step-8.md`. The text below is the plan as it was put to him; where an
answer settles a line, the answer above stands.

## Context

Steps 1 to 7 of the new app are built. Every room on the map has a page; five of them are still
placeholders. Step 8 builds two kinds of them: the four department rooms, and the polysemy lab
inside linguistics [ROOM-15, ROOM-21]. The simulation rooms follow in step 9 and the library in
step 10.

What the design says a department is, decided on 2026-10-20 (L34) [ROOM-15, MUD-25]: it opens the
shared rooms with its own studies loaded, as the polysemy lab does now; it has its own simulation
room, its boards (its studies, open questions, findings proposed, recent results) and its AI
scientists. Which department holds each study is decided too [ROOM-17]. The polysemy lab stays a
room of its own, in linguistics [ROOM-21]; a lab locks its capture [ROOM-14].

**What stands today** (read in the code and asked of the running backend for this plan):

- **A department's page** shows its scientists on duty, each with a card, and under them a
  placeholder. Linguistics, mechanistic interpretability and alignment each have three on duty;
  discordant studies has no roster yet.
- **The studies.** `GET /api/studies` serves eleven: four in linguistics, four in mechanistic
  interpretability, three in alignment, none in discordant studies. Each has its question, its
  status, its sets, captures, lenses and findings notes, and a ledger; the ledgers hold 32
  lines, every one still proposed.
- **In the MUD** each department's room has a board that lists its studies (built with the
  rooms).
- **The polysemy lab** is the old app's one lab. Walked into in the MUD, it sends its preset
  (`data/labs/polysemy_tank.yaml`: the tank capture, the legacy schema `tank_polysemy_k6_n20`,
  the colour axis and gradient), and the app opens **Layers** on it with the capture picker
  locked. Its own page in the app is a placeholder with a button to Layers. With the MUD closed
  the app cannot load the lab's view: only the MUD reads the preset's file.
- The lab is the last thing that opens Layers from a room, so the retirement of the old views
  (step 13) needs this step.

## The departments: what is proposed

A department has no page in the old app, so there is no original to match; the design's sentence
above is the specification. **Status: new (waiting for a decision).**

**The principle.** A department is where its people and its work are found. A reader arrives,
sees who is working there and what they are working on, picks a study, and goes on to a shared
room with that study's capture or lens already chosen. The page has the shape the studies room
has (a list on the left, what is chosen on the right), so the two read alike.

```
┌─ LINGUISTICS ────────────────────────────────────────────────────────────────────────────────┐
│ Working here   [ card ]  [ card ]  [ card ]                 the others wait in cold storage ▸ │
├────────────────────────────────┬─────────────────────────────────────────────────────────────┤
│ ▾ Studies (4)                  │ Where a single word is read            active · 2026-10-09  │
│     How the model organ… active│ Question: Read at its last token, a word that splits …      │
│     Animals, kin…        active│                                                             │
│   ▸ Where a single word… active│ Sets        animals_kinship_v1 · objects_harm_v1            │
│     Single words         active│ Captures    session_6e485e10  [open in the lens workshop]   │
│ ▾ Open questions (4)           │             … three more                                    │
│     Does reading every word …  │ Lenses      animals-k8-n15    [read in the observatory]     │
│ ▾ Findings proposed (14)       │             … seven more                                    │
│     It doesn't. At the end …   │ Findings    docs/research/read_site.md  [Read]              │
│     Much less of it. Animals' …│ Ledger      2 lines, both proposed                          │
│ ▾ Recent results (L76)         │                                                             │
│ Doors: Polysemy lab ·          │                                    [open in the studies room]│
│   Linguistics simulation room  │                                                             │
└────────────────────────────────┴─────────────────────────────────────────────────────────────┘
```

- **Working here:** as built: the scientists on duty with their cards, and the way to the cold
  storage room [MUD-38]. It folds to its title line.
- **The boards,** four lists that fold, the first open [ROOM-12]:
  - **Studies:** the department's studies, each with its status.
  - **Open questions:** the question of each of its studies that is not finished.
  - **Findings proposed:** every line of its studies' ledgers that is still proposed, said as
    its finding, with the study it belongs to.
  - **Recent results:** what this lists is the one thing the records do not settle (L76).
    Claude's proposal: the newest lenses built on its studies' captures, each with its date and
    its best held-out score, opening in the lens workshop. The lenses are the only results the
    records date dependably: no ledger line carries a date, and three of the twelve findings
    notes carry none in their title line.
  - "Open questions" and "findings proposed" are named in the design and not spelled out
    there; the two lines above are Claude's reading of them, shown in the first picture.
- **What is chosen opens beside the boards** [ROOM-12]: a study, shown by the same panel the
  studies room uses. Its captures open in the lens workshop and its lenses in the observatory,
  each with the capture and the lens already chosen; its notes are read in place. This is how a
  department opens the shared rooms with its own studies loaded [ROOM-15]. A question or a
  finding chosen on a board opens its study, with that ledger line marked.
- **Doors:** the department's own rooms (its simulation room; in linguistics the polysemy lab
  too), read from the layout file, and the studies room on the study chosen.
- **The address** keeps the study chosen and the note being read, as the studies room's does, so
  a link reopens either.
- **Discordant studies** gets the same page. It has no scientists and no studies yet, and each
  part says so in a line. Its own content waits for the conversation Andrew asked for.
- **Nothing is written from this page.** It reads; visitors and researchers see the same.

**Not proposed, on purpose:** a department setting of its own in the top bar's pickers (the
captures of "my" department listed first). It would add a state the address must carry through
every room, for a convenience the boards already give. Recorded as a suggestion below.

## The polysemy lab: the original and the proposal

**As in the original:** entering the lab shows its capture and its lens with its colour axis and
gradient, the capture locked and the lens free to change; `lens build` from the lab's room in the
MUD builds on its capture.

**Changed (this is the step's purpose, approved with the rooms on 2026-10-20):** the lab's view
is the observatory's reading view on the lab's own page, in the linguistics department's colours,
in place of Layers. Everything Layers shows is in that view (walked at step 6).

**Changed (new, waiting for a decision):** the lab opens with the MUD closed too. The app asks
the backend for the lab's preset, which today only the MUD reads. This needs one small read-only
route in the backend.

**Kept for the old pages:** a reader standing on Layers or Build who walks into the lab in the MUD
still gets the preset on that page, as today, until those pages retire.

**One source for the lab's view.** The lab's page itself asks the backend for the preset and
applies it, with the MUD up or closed. Walking into the lab from a room page then needs nothing
of its own: the shell opens the lab's page as it opens any room's. The page always shows the
lab's capture; a link's lens and view are kept when they belong to that capture, and the
preset's are used otherwise.

**Which lens the lab opens is a question for Andrew (L77).** Today's preset names the legacy
schema `tank_polysemy_k6_n20`. The tank capture has had a saved, validated lens with checked
reports since October, `tank-k5-n15`, and the legacy schemas' fate is decided at the retirement.

## What it opens

- **The app:** new files for the department's page and the lab's page; `pages/RoomPage.tsx`,
  `utils/rooms.ts`, `pages/MUDApp.tsx`, `components/shell/TopBar.tsx` and
  `utils/labPreset.ts` for the shell's part; the studies room's own panel reused as it is.
- **The backend, for one read-only addition only** (it is closed; this plan asks for it to be
  opened for that): a route that serves a lab's preset file. A second only if L76 is answered
  with the findings notes: each note's title line added to what `GET /api/studies` serves.
- **Skills:** the `/app` skill's lines on where a `show` opens from a lab's page.
- **Closed:** the Layers and Build pages and the forms only Build uses; the MUD's code (the
  lab's room already sends what the app needs); hooks, settings and workflow files. No agents.
  The model is not loaded.

## Steps

0. **Reading and design.** The shell's room-following, the lab's preset and the top bar's lock
   read whole; the department's page drawn from real data for one department (linguistics) as a
   picture, before the rest is built; anything that changes this plan shown to Andrew.
1. **The backend's read-only route for a lab's preset** (and the notes' title lines, only if
   L76 is answered with the notes).
2. **The boards' rules,** as one pure module: which studies, questions, findings and results a
   department's boards list.
3. **The department's page,** for all four.
4. **The polysemy lab's page,** and the shell's part: walking into the lab from a room page opens
   the lab's page; the capture locked on it; a `show` that names the lab's capture stays in the
   lab.
5. **The walk and the records:** a walk of its own, the observatory's and the workshop's walks
   whole (the shell changes), the report, the skill's lines, the documents and the pages.

## Check decisions

| Step | Check decision |
|---|---|
| 0 | `none (reading and a picture; the design is checked by Andrew's look at the picture)` |
| 1 | `unit (the preset route returns the real file's capture, lens and view settings, answers 404 for a name the layout does not hold, and reads nothing outside data/labs; if the notes' titles are added, the new field equals each note's first line)`; the backend's whole suite |
| 2 | `unit (each board's list for each department equals what is counted by hand from the real reply of GET /api/studies, copied into the fixture; a study with no department, an unreadable study and an empty department are each handled)` |
| 3 | `unit (the page lists the four boards, a choice opens the study's panel, the links carry the capture and the lens, the address keeps the choice)`; `capture (for the owner: each department's page at 1600 by 900 and 1280 by 800)` |
| 4 | `unit (the pure rules: which page a walk into the lab opens, where a show opens, when the capture is locked, the preset as a view)`; `capture (for the owner: the lab's page beside Layers on the same preset, at both sizes)` |
| 5 | `e2e (a walk at both sizes: each department's boards against the backend's studies; every link lands in the right room with the right capture, lens or study; the lab opens with its preset and its capture locked, with the MUD closed, and walked into as a guest with the MUD's containers up; no request refused; then the observatory's and the workshop's walks whole)` |

No critic gate is planned: the critic allowance is used up, and none is asked for here.

## Agents use what the room uses

Every board is a view of `GET /api/studies`, which an agent reads directly; the lab's preset
will be one more route. The step's report carries the table of the room's actions beside the
route or command an agent uses for each [LENS-59].

## Where the new files go

- `frontend/src/pages/Department.tsx`, `frontend/src/pages/Lab.tsx` (names are Claude's)
- `frontend/src/components/institute/Boards.tsx` and its test
- `frontend/src/utils/boards.ts` and its test (the boards' rules)
- `backend/src/api/routers/institute.py` and `backend/src/services/institute.py` (the preset
  route), `backend/tests/test_institute.py`
- `docs/testing/walks/departments.js`, `docs/testing/reports/new-app-step-8.md`
- pictures in `screens/new-app/departments/`

## How sure

| What | How sure | It rests on | What would raise it |
|---|---|---|---|
| The boards can be built from what the backend already serves | 90% | The reply of `GET /api/studies` read for this plan: department, status, question and ledger are all there | Step 2's counts against the real reply |
| "Open questions" and "findings proposed" mean what this plan takes them to mean | 70% | The design's own words for the ledger (a line stays proposed until reviewed); the questions are each study's own | Andrew's look at the first picture |
| What "recent results" should list | 55% | The lenses are the only results with dependable dates (read in the backend's replies); whether that is what the board is for is not settled | L76 |
| The lab's page can reuse the observatory's reading view whole | 85% | It was built for that (the observatory's plan says so), and reads its view from the address | Step 4; the lab beside Layers in pictures |
| The lab opens with the MUD closed once the preset has a route | 85% | The layout already names each lab's preset; the file is small and read-only | Step 1's test |
| Walking into the lab from a room page opens the lab's page and nothing else changes | 85% | Read in the shell: the rule that follows the character into any room with a page is a pure function with tests, and the lab has a page, so on a room page the lab can follow that rule; its own branch stays only for Layers and Build | The walk with the MUD up |
| The old pages keep working as they do | 85% | None of their files is touched; the preset still opens on them | The observatory's and the workshop's walks whole |
| The page's shape is one Andrew will keep | 60% | It follows the studies room's shape and the rule for rooms (lists that fold, the choice beside them) | His answer to L75; the first picture |
| The design stays small | 80% | One page for four rooms, driven by the layout and the studies; the studies' panel reused | The step's own diff |

## Verification

At the plan's end: the app's types, lint, unit suite and build; the backend's lint, types and
suite; the three walks whole at both sizes on a quiet machine; the MUD's static gate, and its
live part if the containers are up; the report with what was not tested and why.

## Questions for Andrew

- **L75:** go ahead with this plan as written, the backend opened for its one read-only
  route?
- **L76:** what does a department's "recent results" board list?
- **L77:** which lens does the polysemy lab open?

## Suggestions recorded, not in this plan

- A department of one's own remembered in the top bar, its captures listed first.
- The MUD's department boards listing the same four kinds as the app's (today: its studies).
  It would matter once the AI scientists read them.
- A date on each ledger line, so findings can be listed newest first.

## Decisions this plan touches

- L34 (2026-10-20): the rooms; a department's boards and shared rooms [ROOM-15, ROOM-17].
- The floor plan (2026-10-27): the polysemy lab stays its own room, in linguistics [ROOM-21].
- The AI scientists (2026-10-28): several per department, two or three on duty, the rest in
  cold storage; rotation and waking with slice 11; discordant studies last
  [MUD-33, MUD-34, MUD-38].
- L41 (2026-12-21): the observatory kept as built; the lab reuses its view.
- L72, L73 (2026-12-28): Build and Layers untouched until the retirement.

## Not in this plan

The simulation rooms (step 9); the library (step 10); the room descriptions (step 11); the AI
scientists' minds, rotation and waking (slice 11); discordant studies' own content; the Ideas
workspace; any change to the MUD's boards.
