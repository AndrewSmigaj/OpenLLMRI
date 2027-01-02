# Run log: the new app, step 12 (the walk of the whole app)

Related: docs/plans/new-app-step-12.md (the plan), docs/architecture/plan.md "The walk of the
whole app: the plan" and "The new app's checklist" (the roadmap), docs/design/design.md "The app
and its rooms" (the design), docs/testing/walks/ (the walks), docs/testing/reports/ (each room's
report), docs/testing/reports/new-app-step-12.md (this step's report, written at its records
step)

## Read this first

The plan is `docs/plans/new-app-step-12.md`, approved by Andrew on 2026-12-31 by his answers in
the cards' forms, each the recommended choice and with no note (the plan as he read it is commit
`7b305c3`).

- **L94:** the walk goes ahead as planned.
- **L95:** the small faults the walk finds are mended in this step. Only in the rooms' and the
  shell's files of the app; each with a test that fails without the mend, written first; each
  that shows on a screen pictured before and after; a mend that turns out not to be small, or
  that would change a screen by design, stops and becomes a card.
- **L96:** yes. One agent on Opus, once, alone, after the pictures are taken, reads the whole
  app from its pictures with no guide of Claude's. Roughly 0.3 to 0.6 million tokens, not
  measured. No other agent is allowed by this answer.

The step is the last before the retirement of the old Layers and Build pages. It makes one
table of every feature of the old app with the check that shows it working in its room, writes
one new walk for what crosses rooms and for the three rooms that never had one, runs every walk
whole at both window sizes on one commit, pictures every room, and ends with a route for
Andrew's own walk.

**Open for this plan:** the walk scripts under `docs/testing/walks/`; pictures under
`screens/new-app/tour/` (not tracked); this run log and the report; the two documents and the
pages; a skill's line if an action for agents is found to be written wrongly. By L95, the app's
source outside the frozen pages, for the mends alone, with their tests.

**Closed:** the backend (`backend/src/`); the MUD (`mud/`); the Layers and Build pages
(`pages/LayersWorkspace.tsx`, `pages/BuildWorkspace.tsx`) and the forms only Build uses
(`LensForm`, `LayerPreview`, `LensTune`, `LensVersions`, `MassMeanForm`); hooks, settings,
workflow files, the Makefiles and other config; every room's text; the floor plan. A fault whose
cause is in a closed place is parked or asked about, not mended. The model is not loaded: the
backend runs with `LOAD_MODEL=0 JOB_WORKERS=2`.

**Agents:** one, at step 5, on Opus, by his answer to L96. What it is given, its model and its
rough cost are said to him again before it starts. No other.

**How walks are run.** When the machine is quiet (`mlock status` and `uptime` first), under one
hold a walk session; the app's files are not edited while a walk or a suite runs; a failed line
is checked against the browser's log for `net::ERR_` first, then run alone, then sampled; a
walk's wait is changed only to follow the page's own state; the workshop's walk is sized with
`ONLY_SIZE`. Live checks log in as a guest, never as an admin [WAY-22].

**The throwaway lenses stay.** The eighteen `walk-…` lenses on the tank capture are left until
this step's last run: the workshop's walk reads eight of them and builds again any it does not
find. Andrew removes them after, by his own line; Claude says when.

## State

Approved and started on 2026-12-31. Step 0 is done: the table, the gaps, the one table of
actions for agents and the faults with a verdict each are in the report
(`docs/testing/reports/new-app-step-12.md`). Of the checklist's 39 lines, 22 are checked in
their room as they stand, 3 as far as a rule allows, and 14 are thin; none is without a check.

Step 1 is done: the new walk `docs/testing/walks/institute.js` (62 lines a size with the MUD
up) and six lines in the observatory's own walk close the fourteen gaps. Every line that fails
now fails for one of two faults of the app that were already on the list: the bar along the
top (a long room's name at both sizes; at 1280 the capture's note, and the bar's end past the
window's edge for a visitor in the lens workshop) and the terminal's second connection.

Step 2 is done: on commit `d679458`, on a quiet machine, all seven walks ran whole at both
sizes with the MUD up (578 lines, 569 pass; the nine that fail are the new walk's, for those
two faults) and the four with lines for a closed MUD ran with it closed; the app's, the
backend's and the MUD's checks pass; 51 read-only lines of the skills were run as written, and
two of them are written wrongly. Nothing of the app's code has been opened.

Step 3 is done (2027-01-01): six faults mended, each with its test written first and seen to
fail, or run as written for a skill's line: the terminal's second connection, a board's dates,
the bar along the top, the two charts of the lens workshop at 1280, and the two skill lines.
The slow list was measured (the browser's queue behind a left room's requests; under two
seconds today) and is not a small mend. Three things went to Andrew as one card, L97, in
three parts: what the list of sentences holds with nothing picked, the note above the 3-D
picture at 1280, and when to drop a left room's requests. After the mends six of the seven
walks pass whole at both sizes with the MUD up; the observatory's passes whole at 1600 and,
at 1280, line by line over two whole passes on a machine loaded by other sessions (each line
that timed out passed alone and in the other pass). The four walks with lines for a closed
MUD pass with it closed. 767 unit tests pass, with types, lint and the build.

Step 4 is done (2027-01-01): each of the 23 rooms is pictured at both sizes from its own
address, with Layers and Build on the same capture and lens beside the rooms that replace them
and Build's two shared charts: 56 pictures in `screens/new-app/tour/`, taken by
`docs/testing/walks/tour-pictures.js` from commit `e7fd554`, every page in the state the
script waits for, and every picture looked at. They are the first section of the page "New app
pictures", in walking order, followed by step 3's mends before and after. One new small fault
shows in them: at 1280 the strip of layers ends in a chip cut to "Outp". It is on the
report's list with its verdict. No code was opened and nothing was mended.

Step 5 is done (2027-01-01): the cold reader ran once (one agent on Opus, 46 pictures, no
guide; 0.17 million new tokens and 2.1 million read again from the cache) and returned 48
points. Each has a verdict in `docs/testing/critics/whole-app-cold-reader.md`: five small
faults mended in one round, each with a test written first (the strip's last chip at 1280,
the simulation rooms' opening sentences, the sentence of a department's simulation room, the
hint on the lab's greyed capture picker, the cold storage room's repeated line); three
questions for Andrew on one card, L98; ten parked; seven known; 23 not faults. The ten rooms
the mends show in are pictured again. Types, lint, 768 unit tests and the build pass, and all
seven walks were run again at both sizes on the mended code (the entry of 14:35 has each
walk's count and what a stalling machine did to one pass).

Step 6 is done (2027-01-01): the records. Andrew answered L97 and L98, every part as
recommended; five changes to the app are approved and planned in `docs/plans/walk-cards.md`
(nothing built), and a left room's requests go with the retirement. The report is complete
but for his walk: it ends with what was not tested over the whole step and the route for his
walk, which is also the first section of the page "New app pictures". The roadmap's register
was gone through row by row; the design, the requirements (six new) and the recommendations
are written; his walk has its card, L99.

## In flight

Step 7, Andrew's own walk, at a time of his own: the route is in the report's last part and
on the page "New app pictures", and card L99 takes his answer and his notes. Before it, by
Claude's recommendation, the five changes he approved on L97 and L98 are built by their own
small plan (`docs/plans/walk-cards.md`, run log `docs/walk-cards.md` when it starts); the
route is brought up to date then. This plan opens nothing more: the app, the backend and the
MUD are closed here. No agent is allowed.

## Checklist

- [x] 0. Reading and the table: each checklist line against the walks' lines and the unit
  tests; the later rooms' lists; the one table of actions for agents; the open faults with a
  verdict each; the causes of the slow list and of the double connection looked for by reading
- [x] 1. The missing lines: `docs/testing/walks/institute.js`, and a line in a room's own walk
  where the gap is that room's
- [x] 2. The whole run: every walk at both sizes on one commit, the suites, lint, types, the
  build, the read-only actions for agents as the skills write them
- [x] 3. The faults, mended by L95
- [x] 4. Every room pictured at both sizes, and the two old pages
- [x] 5. The cold reader (L96), and its round of small mends
- [x] 6. The records: the report, the route for Andrew's walk, the documents, the pages
- [ ] 7. Andrew's walk, at a time of his own

## Entries

### 2026-12-31 20:58 PST: approved and started

His three answers were read from the design page's form (the collection `answers`, ids L94,
L95 and L96, each choice "a", notes empty) and written into the design, the roadmap and the
plan's status line. The three cards came off the design page's list.

**Check decision for step 0:** `none (reading and a document)`. The step changes no code. Its
product is the table: every row names a check that can be run, and step 2 runs them all, so a
wrong row shows there. The causes of the two faults without one are looked for by reading the
app's source; whatever is found is a claim until step 3's failing test shows it.

### 2026-12-31 21:06 PST: step 0, the reading and the table

**What was read.** The checklist's 39 lines against the bodies of the observatory's and the
lens workshop's walk lines (the two rooms the checklist's own lines belong to), the names of
the other four walks' lines, the unit tests' names, and the components where a line's check
looked thin. The five reports' tables of actions for agents, their lists of what was found and
left, and the register.

**What it found.**

- **No line is without a check, and nothing is missing from a room.** 22 of 39 are checked in
  their room as they stand; 3 as far as the rule on analysts allows (Write, Save and the
  analysts' test are never pressed); 14 are thin, each named in the report with what is
  missing.
- **The thin ones fall in two groups.** Eight are the lines "for every room", each checked in
  the room where it was first built: these are the new walk's. Six are the observatory's own,
  where the walk's line asserts less than the checklist's line says (the experts' order, an
  item's other steps, a legacy schema's old texts, the highlighted word, the fingerprints by
  class, a PNG and an SVG opened): these go into the observatory's walk.
- **The parts behind the six thin lines are the very ones the old Layers page uses** (one
  component each, drawn by both pages), so nothing suggests a fault there; they have not been
  asserted in the room, and step 1 asserts them.
- **The jobs list has no unit test** and is checked live in the workshop alone. The hook that
  reads the event stream has none of its own either. Both are exercised by walks; a unit test
  for each is a suggestion, since this step opens the app's source for mends only.
- **One register line is no longer so:** agent captures no longer read 0 items in the bar.
- **The walk lines that are about the old pages** are listed in the report for step 13.

**The two causes.**

- *The double connection:* found, by reading `frontend/src/hooks/useEvennia.ts`. A closed
  socket's late "closed" event acts on the marks of the socket opened after it, forgets that
  one and opens a third a second later; the second is left open. The development server's
  double mounting of every part sets it off on each fresh page. It is the shell's own file, a
  few lines, and can have a unit test first: within L95. A claim until that test fails.
- *The slow list:* not settled by reading. Either the browser queues the next page's request
  behind the observatory's, which the app never cancels, or the backend works on for nobody.
  The browser's timings are read in step 3. Neither has a small mend in the app.

**The plan's certainties, after the reading.** "Every checklist line already has a check":
held (none is without one), at the strength above. "The gaps are lines to write, not things to
build": up, from 70% to about 85%: every gap found is a line in a walk. "The known faults can be
mended small": the double connection moves to likely; the slow list moves the other way, to
"probably not in this step"; the bar and the charts at 1280 are unchanged until looked at.

**Not done in step 0, and why.** The bodies of the other four walks' lines were not read line
by line: their lists come from their own plans, each was reported against its plan when built,
and the whole run runs them. The register's lines that belong to the backend or the MUD were
not looked into: both are closed here.

### 2026-12-31 21:14 PST: step 1, the check decision (before any script)

**Check decision for step 1: `e2e`.** The step's product is walk lines, and a walk line is
itself the check of the app; what has to be checked here is that each new line can fail.

- **What each page must show is worked out in the script from the backend's own replies**
  (the layout, the roster, the studies, a lab's preset, the lens list, the experts' order),
  never typed into the script.
- **Each new kind of line is seen to fail once** against a wrong expectation (a changed name,
  a count off by one, a swapped order), then put right. The run log lists each kind with what
  was changed to make it fail and what the line then said.
- **The lines are run at both sizes** (1600×900, 1280×800) on a quiet machine, under one hold,
  with the MUD up; the lines for a closed MUD are run with its containers stopped.
- **No unit test in this step:** nothing in the app changes. A line that fails because the app
  is wrong is a fault for step 3 (a failing test first, then the mend), not mended here.
- **Nothing is pressed that starts analysts or saves** (Save, a report's Write, Ask, the
  analysts' test). An export is pressed: it writes a file to the browser's own folder.

### 2026-12-31 21:44 PST: step 1, the missing lines (done)

**Written.** `docs/testing/walks/institute.js` (new): with the MUD up, 62 lines a size; with
it closed, the lines that need no MUD and one line saying what was not run. Six lines added to
`docs/testing/walks/observatory.js`, before its line on the hints. What each page must show is
worked out in the scripts from the backend's own replies (the layout, the roster, the studies,
the jobs, a lens's flows, a capture's items, a legacy schema's record).

**Run.** Under one hold each, with the machine loaded by another session's renders (load near
7 on 8 cores), so these are passes and failures, not timings.

| What | 1600×900 | 1280×800 |
|---|---|---|
| The new walk, MUD up (62 lines) | 60 pass, 2 fail | 55 pass, 7 fail |
| The new walk's pages and jobs list, MUD closed (24 lines) | 23 pass, 1 fails | 20 pass, 4 fail |
| The observatory's six new lines | 6 pass | 6 pass |

No request was refused and the console held no error in any of these runs. At 1280 the new
walk ran whole in one pass and the visitor's four lines again after a change to the script; at
1600 its lines passed over three runs, none of them whole after the last change. With the MUD
closed only the 23 page lines and the jobs line were run. Step 2 runs every shape whole.

**Every failure is one of two faults already listed for step 3:**

- the bar along the top: "Mechanistic interpretability simulation room" is cut at both sizes,
  MUD up or closed (at 1600 there is room beside it); at 1280 the capture's note ("499 items ·
  "tank"") is cut to nothing in the observatory, the lens workshop and the polysemy lab; at
  1280 a visitor in the lens workshop has a bar 16 px wider than the window, the MUD's light
  past its edge (`screens/new-app/institute/walk/visitor-workshop-1280.png`, looked at);
- the terminal: a page opened fresh opens three connections to the MUD and leaves two open.

**Seen to fail once against a wrong expectation,** in a copy of each script with one thing
changed, then thrown away:

| Line | What was changed | What the line then said |
|---|---|---|
| a room's page from its address | the pickers expected in the rooms without them | "the bar has 0 pickers", "the bar has 2 pickers" |
| the jobs list | the words of the empty list | no such words within 3 s |
| the capture and lens carried across rooms | another node expected on the way back | "back in the observatory the chosen node is L5C1…" |
| a show command arriving | another node expected in the address | "from entrance hall the page is …sel=L5C1" |
| the hall's box | a door added that the layout lacks | "the box lists the doors …; the layout's are a door that is not there, …" |
| the hall's exports | another version expected in the saved layout | "the saved layout is not the backend's" |
| the studies room's lists | one study left out of what is expected | the two lists, side by side |
| a chosen study | one more ledger line expected | "the ledger shows 3 lines…" |
| the cold storage room | one more person expected | no such count within 3 s |
| a refused request | somebody expected in the hall's box without the roster | "the hall: people are listed without the roster" |
| the tour, walked into | a room's heading with a word added; a way-through room expected to have a page | no such heading within 2.5 s; "the page is /rooms/entrance_hall, not /rooms/lounge" |
| the tour, chosen in the app | the bar expected to say Researcher | "the bar says "Visitor" and the MUD's light "connected"" |
| one connection through the tour | one more connection expected | "0 more connections were opened during the tour" |
| a visitor's controls | a control that stays on added to those that must be off | ""Fold Clusters" is on for a visitor", ""Compare" is on for a visitor" |
| the experts' order | the backend's order reversed | "at L0 the chart's experts run 0 9 11 18; the backend's order makes 18 11 9 0" |
| an item's run ticks | a tick 99 added to the capture's | "the card lists the ticks 0, 1; the capture holds 0, 1, 99 for its run" |
| a legacy schema's texts | one more report expected | "27 reports are offered; the schema holds 28" |
| Members' target word | another target word expected | "a word stands out that is no target word of the capture: "tank"" |
| the fingerprint's export | another second population expected | "the file says it compares {"a":"label = aquarium","b":"the rest"}" |
| a chart's PNG and SVG | another capture's id expected in the recipe | "the PNG does not hold a recipe naming the capture and the lens" |

Three lines failed as they stand and needed no copy: the fresh page's connections and the
visitor's bar (the app's, above), and the guest's connection, which first waited for words
the terminal's few rows do not keep. One line was not seen to fail: the guest leaving.

**The scripts' own mistakes, found by running and put right** (none is the app's):

- the item for the run's ticks was taken from the whole capture; the lens holds 479 of its
  6,505 items, and an item it does not hold has a card with no path and no ticks. It is now
  taken from the lens's own items;
- the hall's box was read before the roster had come: the line now waits for the people the
  roster places;
- a department's page names who works there in a strip, with their cards folded away: the
  line looked for a card;
- the guest's line waited for the MUD's words of welcome; it now waits for the terminal's
  header to name the hall;
- a room's controls with nobody logged in were read after its bar was judged, so a cut bar
  lost them: they are read first, and the visitor's bar has a line of its own.

**Findings that are not faults.**

- For a visitor, 10 controls of the observatory and 46 of the lens workshop are off that are
  on with nobody logged in (the two pickers aside): the links and colour controls and the two
  buttons that start a job in the observatory; every lens of the list and the buttons that
  build, validate, rebuild, test or open in the workshop. That is as those rooms were built.
  None of them says why in its hint. The report's gap 5 said "with its reason"; it is put
  right there, and a reason on each is a suggestion.
- An item the lens does not hold, opened by its address, shows its card's text and no more.
  As built: it has no place in the lens until a reading puts it there.
- The console's warnings on every page of the development server (two libraries' notices, and
  the first socket closed as it opens) are left out of the walk's list; nothing else was
  logged. The lab is entered once in a page's life by this walk, so the register's warning on
  coming back into the lab is still for step 3.

**Not done in this step, and why.** No whole pass of every shape on one commit (step 2). No
run on a quiet machine (none was to be had). The closed MUD's other lines (step 2). Of the
walk's 104 pictures one was looked at; they are looked at in step 4, where the tour's pictures
are taken. Nothing that starts analysts or saves was pressed; the hall's two exports and the
observatory's were.

### 2026-12-31 21:46 PST: step 2, the check decision (before any run)

`e2e (every walk whole at both sizes on one commit)` and the plan tier. The commit is
`d679458`; nothing of code is changed during the run.

- **The walks:** the seven scripts of `docs/testing/walks/` that walk the new app (institute,
  observatory, workshop, departments, simulation, library, descriptions), each whole at
  1600×900 and at 1280×800 with the MUD up; then, with the MUD's containers stopped, the ones
  that have lines for a closed MUD. Each is run from a copy that changes only its size line and
  hands back the counts and the lines that did not pass; the scripts themselves are as
  committed. The machine's load is read before each (`mlock status`, `uptime`) and the runs
  are under a hold.
- **A failed line** is read by the standing order: the browser's log for a network error
  first, then the line alone, then sampled. A line that fails for a fault already on the list
  for step 3 is counted as failing and named with its fault; it is not made to pass here.
- **The plan tier:** the app's types, lint, unit suite and build; the backend's lint, types and
  suite; the MUD's lint, its static gate and its integration tests, through the Makefile.
- **The actions for agents:** each read-only line of the report's one table, run once as its
  skill writes it. Nothing that starts a job, saves, or starts analysts.
- **Not in this step:** anything mended (step 3); pictures looked at (step 4).

### 2026-12-31 22:19 PST: step 2, the walks with the MUD up (so far)

On commit `d679458`, the load under 2 on 8 cores before each, no other session's heavy job
running, each run under a hold. Lines that passed, of lines run:

| Walk | 1600×900 | 1280×800 | Minutes a size |
|---|---|---|---|
| institute (new) | 60 of 62 | 55 of 62 | 1.4 |
| observatory | 65 of 65 | 65 of 65 | 7.9, 7.1 |
| departments | 37 of 37 | 37 of 37 | 1.6 |
| simulation rooms | 24 of 24 | 24 of 24 | 0.6 |
| library | 18 of 18 | 18 of 18 | 0.7, 0.6 |
| descriptions | 31 of 31 | 31 of 31 | 1.5 |

The new walk's failing lines are the same nine as in step 1, all of the two faults listed for
step 3 (the bar along the top; the terminal's second connection). No request was refused but
the three the simulation rooms' walk asks for on purpose; the console held no error. Still to
run: the lens workshop's walk at both sizes, the walks with the MUD closed, the plan tier, the
agents' read-only lines.

### 2026-12-31 22:51 PST: step 2, the whole run (done)

On commit `d679458`; nothing of code changed during it. The load was under 2 on 8 cores before
each walk, with no other session's heavy job running, and every walk ran under a hold.

**The walks, MUD up.** Lines that passed, of lines handed back:

| Walk | 1600×900 | 1280×800 | Minutes a size |
|---|---|---|---|
| institute (new) | 60 of 62 | 55 of 62 | 1.4 |
| observatory | 65 of 65 | 65 of 65 | 7.9, 7.1 |
| lens workshop | 51 of 51 | 53 of 53 | 3.3, 3.1 |
| departments | 37 of 37 | 37 of 37 | 1.6 |
| simulation rooms | 24 of 24 | 24 of 24 | 0.6 |
| library | 18 of 18 | 18 of 18 | 0.7, 0.6 |
| descriptions | 31 of 31 | 31 of 31 | 1.5 |
| all seven | 286 of 288 | 283 of 290 | |

The nine failing lines are the new walk's, and the same as in step 1: the bar along the top
(seven lines) and the terminal's second connection (two). The lens workshop's first pass at
1600 gave 50 of 51: its line on the layers at a glance timed out while the browser's log showed
`net::ERR_NETWORK_CHANGED` on the page's own files; by the standing order the line was run
alone (it passed) and the walk whole again (51 of 51, the pass counted above).

**Requests refused** were the ones the walks ask for on purpose and no others: the simulation
rooms' three (a run, a scenario and a set that do not exist); in the workshop the axes of a
lens that has none (404), a validation the walk itself breaks (its 500 is the walk's own reply,
and the backend's log holds none), and four a lens of designed values refuses by its kind
(400). The console held no error in any walk.

**The walks, MUD closed** (its containers stopped, then started again):

| Walk | 1600×900 | 1280×800 | Not run, and said so by the walk |
|---|---|---|---|
| institute (new) | 31 of 32 | 28 of 32 | the guest's tour and the visitor's lines |
| departments | 31 of 31 | 31 of 31 | the lab walked into as a guest |
| simulation rooms | 8 of 8 | 8 of 8 | the sheets against their files, the links, the guest's walk |
| library | 12 of 12 | 12 of 12 | |

The five failing lines are the bar's cuts again. The observatory's and the workshop's walks
do not use the MUD and were not run a second time; the descriptions' walk has no lines for a
closed MUD.

**The plan tier.**

| Check | Result |
|---|---|
| the app's types (`npx tsc -b`) | passes |
| the app's lint (`npx eslint .`) | passes |
| the app's unit suite | 756 tests in 67 files pass |
| the app's build | passes; one script of 3,077.80 kB (944.44 kB compressed) |
| the backend's lint (ruff) | passes |
| the backend's types (mypy) | no issues in 105 files |
| the backend's suite | 460 passed, 1 expected failure |
| the MUD's lint | OK |
| the MUD's static gate (`make -C mud verify SCENARIO=smoketest`) | "verify: gates + compose config + validate + probes + tests OK." |
| the MUD's integration tests (`make -C mud test-int`) | 147 tests found, the target ends without error |

**The actions for agents.** Every command of the four skills (`/app`, `/cluster`, `/analyze`,
`/agent`) that only reads was taken from the skill's own file by a script, its placeholders
filled with real ids, and run once: 51 lines. The `/agent` skill was read first. All answer,
with these notes:

- **`/cluster`, tuning: the line that sums up a search fails on a lens tuned before groupings
  existed** (`tank-k5-n15-tuned`): the record has no `grouping`, and the line stops with a
  missing key. On a lens tuned since (`tank-k5-pca50-tuned`) it prints as written. A skill's
  line written wrongly: for step 3.
- **`/analyze`, the line that names a capture's sentence set prints `None`:** the capture's
  reply holds no field of that name (its manifest has `session_name`). A skill's line written
  wrongly: for step 3.
- Six lines first printed empty lists, a 404 or a missing key because of what the script put
  in (a department's name not filled in, a lens's name not filled in, an article asked for its
  text where only papers hold one); each answered as written once filled in rightly. The
  script's, not the skills'.
- Not run, by the plan: the lines that start a job, save, write a card or start analysts; the
  `show` command (the walks send it many times). A study's note has a route and no skill line
  (the new walk reads it through the page): a gap already listed.

**Not tested in this step, and why.** A researcher's presses that start a job from a
simulation room (live checks never log in as an admin; the model stays unloaded). A built
app: the walks run on the development server. Whether each picture the walks took looks right
(step 4). Timings as such: the minutes above are the walks' own length, not a measure of the
app.


### 2027-01-01 07:33 PST: step 3, the check decisions (before any code)

The mends, in the order they are made, each with its check decided now. The two in the shell
come first, one after the other; the walks are then run whole once for both, on a quiet
machine, since a mend in the shell touches every room.

| Mend | Check decision |
|---|---|
| The terminal's second connection (`frontend/src/hooks/useEvennia.ts`) | `unit`: a test with a stand-in socket that closes late, written first and seen to fail; then `e2e`: the new walk's line "a fresh page leaves one connection to the MUD open", which fails now, at both sizes. `capture`: the terminal on a fresh page before and after, if the second socket's lines show in it |
| The bar along the top (`TopBar.tsx`, `LensPickers.tsx`) | `e2e`: the new walk's seven failing bar lines at both sizes, with the MUD up and closed (layout is not something the unit tests' page can measure); `unit` for what a mend adds that can be read without layout (a hint's text, a class that lets a part shrink); `capture (for the owner: before and after, side by side)` at both sizes, in `screens/new-app/tour/mends/` |
| After both: every walk whole at both sizes, the app's types, lint, unit tests and build | `e2e (all seven walks on one commit)` and the step tier |
| The two skill lines (`/cluster`, `/analyze`) | `none (a skill's text)`: each line run as written after the change, on the lens and the capture it failed on, and on one it already answered for |
| The slow list after leaving the observatory | `measurement`: the browser's own timings of the list's request (time queued in the browser against time waiting on the backend), read before any verdict; no mend before it |
| The others the report marks for a look (the workshop's axes chart title and a tuned lens's legend at 1280; the 3-D view's header line at 1280; Members' count on a lens built on part of a capture; a board's dates; the lab's warning on coming back in) | looked at first, each alone; one found small gets its own line here before its code, with a unit test or a walk's line that fails without it and a picture where it shows; one not small, or that changes a screen by design, stops and becomes a card |

What a mend may not do: change what a screen holds or where its parts sit by design. The bar's
mend makes room for what is there (a name shown whole, a note that gives way in a stated order,
a bar that stays inside the window); if that cannot be done without taking something off the
bar or moving it, it stops and goes to Andrew with pictures.

### 2027-01-01 07:37 PST: step 3, the skill lines and the terminal's second connection

**The two skill lines (done).** Each was corrected from what the real records hold and then run
as written, on the record it failed on and on one it already answered for.

- `/cluster`, tuning: the line that sums up a search now reads the grouping with a default, and
  a sentence under it says that a search made before groupings could be chosen has none in its
  record and kept Ward. Run on `tank-k5-n15-tuned` (prints `grouping kept: None` and its
  winners) and on `tank-k5-pca50-tuned` (prints its grouping as before).
- `/analyze`, the probe guide: a capture's record does not name its sentence set. The line now
  prints the capture's own name from its manifest, and the text says how the name leads to the
  set (a capture of a sentence set is named after it by default; a name given by hand is
  looked up by its start; an agent's run has a set of scenarios, whose guide is looked for
  where it has one). Run on the tank capture (`sentence_tank_polysemy_v3`), the framing capture
  (a name given by hand) and an agent's run.

**The terminal's second connection: the test first.** `frontend/src/hooks/useEvennia.test.tsx`
(new) stands a socket in for the browser's, one that opens and closes only when the test says
so, as the network would. Four tests: a connect, a disconnect and a connect at once, followed by
the first socket's late close, leaves one socket, still the one commands reach, and nothing
reconnects; a replaced socket's text is not handed on; the socket in use closing by itself
reconnects once after a second (as before); a disconnect stays disconnected (as before).

Seen to fail before the mend: the first test counted three sockets where two were expected (the
claim from reading, now shown), and the second handed on the replaced socket's text. The other
two passed, as they should: they hold what the hook already did.

**The mend.** In `useEvennia.ts`, each socket's open, message and close handlers return at once
unless that socket is the one in use. Eight lines with their comment; nothing else in the hook
changes.

### 2027-01-01 07:44 PST: step 3, a board's dates: looked at, small, its check decision

**Looked at.** A department's board of recent results dates each lens by the first ten letters
of its time of building, which the backend writes in universal time. A lens built in the
evening, Pacific time, is dated a day late: `tank-label-logistic`, built on 28 December at
17:23, reads 2026-12-29. One line of `frontend/src/utils/boards.ts`. A run's day in the
simulation rooms is cut the same way, but the backend writes those times without a zone, in
the machine's own time, so they are right as they are and are left.

**Small: mended here.** Check decision: `unit`, written first and seen to fail: the real time
of that lens is dated the 28th for a viewer in Pacific time and the 29th in universal time and
in Tokyo; the two older tests that read a date name the zone their days were counted in.
`capture`: the linguistics board before and after, where a date changes.

### 2027-01-01 07:46 PST: step 3, a board's dates and the bar along the top (mended; the walks still to run)

**A board's dates.** The new test failed before the mend (the 29th where the 28th was
expected) and passes after it, with the department's page's tests. `boards.ts` now dates a lens
by the viewer's own calendar; the two older tests that read a date name universal time, the
zone their days were counted in.

**The bar, measured first.** At 1280 in the lens workshop, with nobody logged in, the bar's
parts added up to the window exactly: the two pickers were at their least widths (180 and 200
pixels for their boxes), and the item count had been squeezed from 109 pixels to 30, which is
the "49…" of the pictures. A viewer's role then had no room at all and pushed the MUD's light
past the edge. A room's name was held to 256 pixels whatever room there was beside it.

Two things kept the bar from fitting, and neither is a matter of what it holds:

- the pickers' least widths were set so high that the item count had to give way before the
  pickers had given anything like what they could;
- the pickers' and the item count's shares of the narrowing were 1,000 to 100, so the item
  count lost a share of every pixel from the start. Any share at all puts three dots on it.

**The mend** (`TopBar.tsx`, `LensPickers.tsx`; nothing is taken off the bar and nothing moves):

- the pickers' boxes may narrow to 110 pixels, and their share of the narrowing is 100,000 to
  the item count's 1, so the item count keeps its whole width until the pickers are at their
  least; only then does it shorten, as before, with the whole of it in its hint;
- each picker's hint now names its choice whole, since a narrow box shows only the start of a
  long name (this is the part a unit test can read: `LensPickers.test.tsx`, new, seen to fail
  before the mend);
- under 1,440 pixels of width the bar's parts stand 8 pixels apart in place of 12;
- a room's name is never shortened: the cap on its width is gone.

**Tried in the page before the files were touched** (styles set by hand in the browser, with a
researcher's chip added as the bar draws it, since live checks do not log in as a researcher):
at 1280 the item count is whole, the pickers' boxes are 150 and 140 pixels, and the MUD's light
ends 12 pixels inside the window. With the jobs button reading as it does with one job running
and two queued, the pickers go to their least, the item count shortens, and nothing passes the
edge. Narrowing the jump box as well was tried and dropped: it cut the box's own hint.

**After the mend, measured in the page** (nobody logged in):

| Window | Room | Cut | Past the edge | The pickers' boxes | The item count |
|---|---|---|---|---|---|
| 1280 | lens workshop | nothing | nothing (the light ends at 1268) | 175 and 162 px | whole, 109 px |
| 1280 | mechanistic interpretability simulation room | nothing | nothing | none | none |
| 1600 | lens workshop | nothing | nothing | 260 and 234 px, as before | whole |
| 1600 | mechanistic interpretability simulation room | nothing | nothing | none | none |

Pictures, the bar alone: `screens/new-app/tour/mends/before-bar-1280-workshop.png` and
`after-bar-1280-workshop.png`, `after-bar-1280-mech-interp-sim.png`, and the same at 1600; the
trial with a researcher's chip, `trial-bar-1280-researcher.png` and `…-busy.png`. Each was
looked at. The "before" of the other rooms and sizes is the whole run's own pictures
(`screens/new-app/institute/walk/`, taken on `d679458`).

**Still to run:** the app's types, lint and unit tests (queued behind other sessions' work);
then every walk whole at both sizes, since both mends are in the shell.

**A suggestion, not built:** at 1280 for a researcher the capture's box shows about 15 letters
of its name. If the name matters more than the count there, the count could leave the bar
under a stated width and live in the picker's hint alone. That takes something off the bar, so
it is Andrew's to decide; it goes in the report's list.

### 2027-01-01 07:55 PST: step 3, the mended lines alone, the slow list measured, and the other looks

**The app's checks after the three mends** (the connection, a board's dates, the bar): types
pass, lint passes, 764 unit tests in 69 files pass (756 before; the eight new ones are the
connection's four, the dates' two and the pickers' two).

**The nine lines that failed in the whole run, run alone** (the machine was loaded, at about
10 on 8 cores, so the whole walks wait): the new walk's page lines for all 23 rooms, the fresh
page's connections, the guest's coming and going and the four lines on a visitor, at each
size. 30 of 30 at 1280 and 30 of 30 at 1600, with no request refused and no console error.
All nine pass: the long room's name at both sizes, the fresh page leaving one connection open
at both sizes, and at 1280 the three rooms with pickers and the two lines on a visitor's bar.

**The slow list, measured** (`measurement`; the browser's own timings of each request: the time
before it is sent, which is time queued in the browser, and the time from sent to first byte,
which is time waiting on the backend). The observatory was opened on a lens and left for the
lens workshop, by the jump box, as soon as its reads had begun.

| | Tank lens (its reads warm) | `onto-k8-n15` (not opened since the backend started) |
|---|---|---|
| Requests still unanswered on leaving | 15 | 19 |
| Of those, cancelled | none | none |
| The workshop's list shown after | 1.3 s | 1.8 s |
| The list's request: queued in the browser | 0.4 to 0.7 s | 1.0 to 1.6 s |
| The list's request: waiting on the backend | 0.1 to 0.3 s | 0.05 to 0.5 s |

What it shows:

- **The wait is the browser's queue.** The page that was left keeps its requests, the browser
  sends only a few at a time to one address, and the next page's list takes its turn behind
  them. Most of the list's time is spent before it is sent. This is the first of the two
  causes named in the report; the backend answered the list itself in half a second or less.
- **It is not slow today.** Each of the observatory's reads now answers in two seconds or
  less, so the queue clears in under two seconds. The 20 seconds of 2026-12-27 were on reads
  that took that long then; the same queue would hold the list as long again behind any slow
  read (a first read of a large lens after the backend starts).
- **The development server doubles it.** There each part mounts twice, so every read is asked
  twice (the list four times: the bar's pickers and the room's list, each twice). A built app
  would ask half.

**Verdict.** The app's, and not small: dropping a left page's requests reaches the client and
every hook that asks the backend, and the shell's own reads must be kept. No mend here; it
goes to Andrew as one of the particulars on the step's card, with the recommendation to do it
as a step of its own when the client is next opened (the retirement touches it), since today
it costs under two seconds.

**The other looks.**

| Fault | What was found | Verdict |
|---|---|---|
| Coming back into the lab logs a warning | The lab was opened, left for the hall and entered again twice in one page's life, by the jump box: no warning or error beyond the ones every page gives | no longer so: nothing to mend |
| With nothing selected, Members counts the capture's sentences on a lens built on part of them | `useReadingData.ts` lists every sentence of the capture unless the view is narrowed, under the heading "Sentences": that is what the list is written to hold, not a wrong number | not a mend: a change of what the table lists (the lens's own items, with the capture's count beside). A particular on the card |
| At 1280 the 3-D view's header line is cut short | The header's note ("layers 12 to 18", then what the space is) is the part written to give way; at 1280 two letters of it are left ("la…"). The whole note is in the box behind More and in the hint | not a mend: showing the note whole or not at all takes it off the header at 1280. A particular on the card |
| In the lens workshop at 1280 a tuned lens's legend lies over the layer names | Seen in the whole run's picture (`workshop-1280-tuning.png`): nine names wrap onto three rows, and the plot leaves room for two | small: mended here (below) |
| In the lens workshop at 1280 the axes chart's title is cut | Seen in `workshop-1280-axes-run.png`: the two charts stand side by side, each about 470 pixels wide, and the first one's title (85 letters with the stricter count chosen) is cut at both ends; its legend's three rows also lie over the layer names | small: mended here (below) |

**The two charts: check decision, before any code.** `unit`, written first and seen to fail:
the tuning chart drawn from a search, and the axes' first chart drawn from a real reply cut to
its first two layers, each leave room under the plot for the layer names and three rows of
legend drawn with the small marks the k profile already uses; the axes chart's title is one
short line with its condition in a second, smaller line. `capture (for the owner: before and
after)` at 1280 and 1600, since a title and a legend are drawn on a canvas and a test can only
read the numbers they are drawn from. The charts are also Build's (the old page draws the same
components), where they change the same way, as Build's charts did when they were made to
follow their box.

### 2027-01-01 09:23 PST: step 3, the two charts, the bar's last change, the walks whole, and the card

**The two charts of the lens workshop** (check decision in the entry above). The test first:
`frontend/src/components/lenses/legends.test.tsx`, three tests, with
`frontend/src/test/axesReply.ts`, the real axes reply of `objects-k3-n15-tuned` copied by a
script and cut to its first two layers (18 kB). Seen to fail before the mend: 2 failed, 1
passed (the tuning chart's legend had the large marks and room for two rows; the axes chart's
title was one line). The mend: `frontend/src/utils/chartLegend.ts`, new, holds the small
legend marks the k profile draws, the room under a plot for a number of legend rows (28
pixels for the layer names and 18 a row), and a title in two lines. `LensTuning.tsx`: the
legend with the small marks, room for three rows (82 pixels, was 56), the chart 306 pixels
tall (was 280) so that the plot is as tall as before. `LensAxes.tsx`: the first chart's title
is "Attributes recovered (of N), held out" with the count's condition as a second, smaller
line; both first charts leave room for three rows and start 44 pixels down, and are 322
pixels tall (were 300), each plot as tall as before. After: the 80 tests of the lenses' and
the workshop's folders pass. Looked at in the page at 1280 and 1600: nothing lies over the
layer names, the title is whole, and the second chart's two axes' names now sit under its
title (they were beside it, the right one under its last letters).

**The bar, a last change.** With the objects capture, whose item count names a long target
word (223 pixels whole), the count took the pickers' room at 1280 and the lens's picker fell
to its least width. Two numbers changed from the entry above: a picker's least width is 120
pixels (was 110), and under 1440 pixels the count is at most 144 pixels wide (above, it is as
it was). Measured after, nobody logged in: at 1280 with the tank capture the pickers are 175
and 162 pixels and the count whole; with the objects capture 169 and 133, the count 144; at
1600 the pickers are 260 and 234 (tank), 260 and 201 (objects), and both counts whole.
Nothing passes the window's edge in any.

**The app's checks.** Types pass, lint passes, 767 unit tests in 70 files pass. The build
passes: one script of 3,078.29 kB, 944.69 kB compressed (3,077.80 and 944.44 in step 2).

**Two lines of the walks followed the mended rules.** Both are the walks' own expectations
of what was mended, found by running them:

- `docs/testing/walks/departments.js` compared a board's newest date with the first ten
  letters of the backend's time. It now works the viewer's day out in the page, as the app
  does. Before the change the line failed on the mended app (it found 2026-12-28 and expected
  2026-12-29).
- `docs/testing/walks/observatory.js` held each picker to 179 pixels at least, the old least
  width. It now holds each to 119, since the pickers narrow before the count shortens.

**The walks, whole, after the mends** (MUD up; one size at a time; the load read before each:
between 1 and 6 for the first six walks, between 11 and 21 during the observatory's, from
other sessions' work).

| Walk | Lines at 1600 | Lines at 1280 | Result |
|---|---|---|---|
| `institute.js` | 62 of 62 | 62 of 62 | passes |
| `departments.js` | 37 of 37 | 37 of 37 | passes, once its date line followed the mended rule. Its first run at 1280, before that change, had 35 of 37: the date line, and one line whose boards did not come in time, with nothing refused and no network error in the browser's log. That line passed in both whole runs after |
| `simulation.js` | 24 of 24 | 24 of 24 | passes |
| `library.js` | 18 of 18 | 18 of 18 | passes |
| `descriptions.js` | 31 of 31 | 31 of 31 | passes |
| `workshop.js` | 51 of 51 | 53 of 53 | passes |
| `observatory.js` | 65 of 65 | 62 of 65, then 64 of 65 | passes at 1600. At 1280 neither of two whole passes was clean, with the machine's load at about 20 from other sessions' work during both. First pass: the bar's line, which held the pickers to the old least width (changed, then passing), and two lines that timed out. Second pass: one other line that timed out. Nothing was refused and the browser's log shows no network error. Each of the three passed when run alone, and each passed whole in the other pass |

**With the MUD closed** (its containers stopped, the walks run, the containers started
again): the four walks with lines for it, at both sizes. `institute.js`: 32 of its 33 lines
pass and one is not run (the guest's tour, which needs the MUD). `departments.js`: 31 of 32,
and one not run (the lab walked into as a guest). `simulation.js`: 8 of 9, and one not run.
`library.js`: 12 of 12. These are the counts of step 2's whole run. They show the rooms'
pages working while the terminal cannot connect, which is where the mended hook goes on
trying.

**The charts' "before" pictures at 1280 were written over** by the workshop's walk, which
pictures the same two panels into the same files. The 1600 ones were copied aside in time
(they are the whole run's, of 2026-12-31). The 1280 ones were taken again: with no walk
running, the two chart files were saved aside, put back as they are in commit `42fc909`,
pictured (the charts 280 and 300 pixels tall, as before the mend), and the mended files put
back and compared byte for byte with the saved copies. For next time: a picture a later run
will write over is copied to the mends' folder when the fault is first looked at.

**The card.** L97 is written in the design document, in three parts, each with the
recommended choice first: what the list of sentences holds with nothing picked (picture:
`walk-bench`, 100 probes, the list counting 499); the note above the 3-D picture when there
is no room for it (picture: the line at 1600 and at 1280); when to mend the requests a left
room keeps (no picture: nothing to see). The bar's count leaving the bar under a width is not
on the card: it is a suggestion in the report, not recommended now.

**Not tested, and why.** A researcher's chip on the real bar (live checks never log in as
one; tried with a chip of that size added to the page by hand, before the count's limit). A
built app (the walks run on the development server). The legend's rows under 1280 wide (the
room is for three rows, what the names need at the smallest size the app is checked at).
Build's view of the two charts (pictured in step 4). The backend's and the MUD's suites were
not run again: neither was changed.

**Committed and pushed** as `e7fd554` (2027-01-01 09:27 PST). Before it: the MUD's static gate
("verify: gates + compose config + validate + probes + tests OK."); its scripted-bot run was
left out, since it plays a scenario and the change touches none. In the code the two charts'
heights are written as the sum of their parts (the title, a plot of 196 pixels, the legend's
room), which gives the 306 and 322 pixels above. The design page carries card L97 and the
plan page the roadmap's new status lines.

### 2027-01-01 10:18 PST: step 4, the check decision (before any picture)

`capture (for the owner)`. No code is opened in this step. What is pictured, and how a
picture is judged:

- **Every room:** each of the layout's 23 rooms, opened from its address with nobody logged in
  and the MUD up, at 1600 by 900 and 1280 by 800, in walking order, into
  `screens/new-app/tour/` as `NN-<room>-<size>.png`. The observatory and the lens workshop open
  on the tank capture's saved lens `tank-k5-n15`; the polysemy lab opens on its own preset.
- **The two old pages,** on the same capture and lens: Layers, for the observatory; Build, for
  the lens workshop, and Build's two charts that the workshop shares (a tuned lens's search, and
  an axes analysis that is run), which step 3's mend changed there too.
- **How they are taken:** by a script of its own, `docs/testing/walks/tour-pictures.js` (a name
  of Claude's), from commit `e7fd554`, the last state of the code. It waits for the page's own
  state (the room's heading, the pickers naming the lens, the charts drawn, no request to the
  backend still out), starts no job and writes nothing but pictures. A picture whose page did
  not reach that state is still taken and marked so.
- **How each is judged:** every picture is opened and looked at before it goes on the page:
  the room's name, the right lens, nothing cut or lying over something else, no error shown. A
  picture that shows a fault is not taken again to hide it. The fault is written down with a
  verdict and goes to the report's list; this step mends nothing.
- **The library:** its page as it opens names the authors of the two papers written here.
  Whether that picture goes on the page is settled when it is looked at. No picture of the
  September preprint in the reader is taken.
- **The page "New app pictures"** gets them as its first section, in walking order, each old
  page beside its room, then the mends' before and after from `screens/new-app/tour/mends/`.
  The page is read as built before it is sent.

Not checked by this step: no line of a walk is run (steps 2 and 3 ran them whole); a
researcher's view (no researcher is logged in for a check); a visitor's view of each room
(checked by the walk, and pictured in the page's earlier sections). The machine's load when
the step started was about 9, from other sessions: a picture waits for its page, so load slows
the run and does not change what is pictured.

### 2027-01-01 10:43 PST: step 4, every room pictured (done)

**Taken.** `docs/testing/walks/tour-pictures.js` ran once at 1600 by 900 and once at 1280 by
800, about two minutes each, under a hold on the shared machine, from commit `e7fd554` with
the MUD up and nobody logged in. Each run wrote 27 pictures: the 23 rooms in walking order,
then Layers and Build on the tank capture's `tank-k5-n15`, then Build's tuning chart
(`tank-k5-n15-tuned`) and Build's axes charts (`objects-k3-n15-tuned`). Every line of both
runs was clean: the page reached the state the script waits for, the backend refused
nothing, and the page logged no error. The browser's log holds no `net::ERR_` line for the
runs. The app folds the terminal in the observatory, the lens workshop and the polysemy lab;
elsewhere it is open at the MUD's welcome screen.

**Looked at.** All of them, one by one for the rooms with a screen of their own, and side by
side for rooms that share a page (the three public simulation rooms, the four departments'
simulation rooms, the four rooms with no page). Each shows the right room, capture and lens,
with no error and nothing lying over something else.

**One new fault.** At 1280 by 800 the last chip of the strip of layers reads "Outp" for
"Output", in the observatory and in the polysemy lab. Read in
`frontend/src/components/observatory/FlowsPanel.tsx` (`Strip`): every chip takes an equal
share of the strip and hides what does not fit, and at 1280 a share is about 24 pixels. The
chip's hint still names it; at 1600 it is whole, and Layers shows it whole at 1280 because its
pane is wider. Verdict: small, and in the room's own file, so it is mended in this plan by
L95, in one round after the cold reader's list, with a walk line written first (the last
chip's text fits its box at both sizes) and the pictures it changes taken again. It is not
mended now because this step's check decision opens no code, and because the observatory's
walk takes about 25 minutes for both sizes: it is run once for every mend of the round.

**Known, and showing.** At 1280 the note above the 3-D picture shows two letters: the second
part of Andrew's card L97.

**Seen, and not faults.** The library's line under its name still reads "The papers and
articles we write" (a suggestion already made). The scaffold studio has no page and the
meeting room has a placeholder page, as the layout says for each. Discordant studies is
built and empty. At 1600 a tuned lens's chart leaves one empty row under its legend, since
room is kept for three rows. At 1280 that chart's axis now starts at -0.2 where it started
at 0 before the mend; the 1600 chart started at -0.2 before it too, so this is the chart
library's choice at the plot's height.

**The library.** As it opens, the library lists the two papers written here with their
authors' names, so that picture stays in the local folder and does not go on a page. The
script gained a second picture of the room at one section that holds neither paper
(`?section=circuits`, a constant `SECTION`), and a pattern `ONLY` for taking chosen pictures
alone; the two were taken in a second short run and looked at. That makes 56 pictures in the
folder.

**The mends' pictures.** The bar's strip for the longest room name was cut again from the
new pictures, since the one kept from step 3 was taken before the bar's last change. The two
charts are shown as crops at 1280, where the faults were, and whole at 1600.

**The page.** "New app pictures" has a new first section, "Every room, in walking order (1
January 2027)": each room at both sizes under its name, Layers beside the observatory and
Build beside the lens workshop, then what the pictures show that is not right, then step 3's
mends before and after. It holds 65 pictures, each with a description for a reader who
cannot see it. The page was read as built in the browser before it was sent: all 65 pictures
loaded and the page was no wider than its window. The artifact is updated (version
`1798828852-5475`); its other sections are unchanged.

**Not checked.** As the check decision says: no line of a walk was run; no researcher's view;
no visitor's view of each room. The pictures were judged by Claude alone: a reader who has
not seen the app is step 5. The descriptions under the pictures were written from what was
seen and were not read by anyone else. The machine's load was about 9 at the start, from
other sessions, and the hold waited twice behind another session's timing run.

Committed and pushed as `09a5d93`.

### 2027-01-01 12:37 PST: step 5, the check decision (before the reader starts)

`critic gate (a cold reader from the pictures; no threshold: a list, with Claude's verdict on each
point)`, as the plan sets it and L96 allows: one agent on Opus, once, alone. No code is opened by
the reading itself. The gate's setup is written first, in
`docs/testing/critics/whole-app-cold-reader.md`, with every word the reader is told.

- **What the reader is given:** 46 pictures, the 23 rooms at 1600 by 900 and 1280 by 800, from
  step 4's run at commit `e7fd554`, copied into `screens/new-app/tour/reader/`; one sentence on
  what the software is for; that it reads as someone who knows the field and has never seen the
  app; the files' names in walking order. No guide, no document, no caption.
- **What it is not given:** the library as it opens (that picture names the author of the papers
  written here and stays local; the reader gets the section Circuits); the two old pages, Layers
  and Build, which are frozen and go at the retirement, so a point on them could not be acted on.
  Leaving them out is Claude's choice.
- **What it returns:** a numbered list of what confuses it or looks wrong, each point with its
  picture, its place on the screen and how sure the reader is; then the ten it thinks matter
  most. No score.
- **How the list is judged:** every point is checked by Claude against the picture and then the
  app, and gets one verdict: a small fault, mended in the one round of mends by L95 with a walk
  line or unit test first; a fault that is not small or would change a screen by design, a
  question for Andrew or parked with where it is fixed; known already, with where; not a fault,
  with why. The reader is not asked a second time.
- **Its rough cost:** 0.3 to 0.6 million tokens, not measured. What it used is written down when
  it ends.

Not checked by this step: how one room leads to the next, anything on hover or after a click, the
terminal in use, a researcher's view, a paper in the reader. One reader, once: a point it does not
raise is not thereby right.

### 2027-01-01 12:42 PST: the strip's last chip: its walk lines, written first and seen to fail

Written while the reader reads, for the round of mends that follows its list. No app file is
touched yet.

- **The lines (new):** in `docs/testing/walks/observatory.js`, "the strip of layers: every chip
  shows its whole label"; in `docs/testing/walks/departments.js`, the same for the polysemy lab.
  Each asks every chip of the strip whether its text is wider than its box.
- **Run alone, before any mend:** at 1280 by 800 both fail with "cut short: Output (31 px of
  text in 24)"; at 1600 by 900 both pass. The browser's log holds no `net::ERR_` for the runs.
  The machine's load was about 1.4.
- **The before pictures** are copied aside: `screens/new-app/tour/mends/before-strip-1280-observatory.png`
  and `before-strip-1280-lab.png`.
- **The walks' counts** become 66 lines a size for the observatory and 38 for the departments
  with the MUD up, once the lines pass.

### 2027-01-01 13:07 PST: step 5, the reader's list, a verdict on each point, and the small mends

**The reader.** One agent on Opus, once, alone, about five minutes. It opened the 46 pictures
and nothing else. Its tokens, summed from its own record: 0.17 million new (137 thousand read
in, 34 thousand written) and 2.1 million read again from the cache, over 24 requests; the
harness's count for it is 158,561. It returned 48 points and the ten it thinks matter most.
The list as returned, and the check and verdict on each point, are in
`docs/testing/critics/whole-app-cold-reader.md`.

**The verdicts, counted.** Five small faults mended in this round; three questions for Andrew
on one card (L98); ten points parked, each with where its note goes; seven known already; 23
not faults, each with why. Checked against: the pictures; the pages' code; the backend's
replies for the counts the reader doubted (32 validated lenses of all kinds on the tank
capture, the runs' numbers, the two single-word studies); and the pages in a browser for the
lists the reader saw cut by the terminal (`.playwright-mcp/scroll-probe.js`: each is a
scrolling area of its own and reaches its last line above the terminal, at both sizes).

**The mends,** each with its test written first and seen to fail:

| What | Where | The test, and how it failed before |
|---|---|---|
| The strip of layers' last chip read "Outp" at 1280: a chip is now never narrower than its label, and the layers give a little | `FlowsPanel.tsx`, `Strip` | the two walk lines of 12:42: "cut short: Output (31 px of text in 24)" |
| A simulation room's opening sentences, said plainly: who does what in the terminal; "the lists below" for "the shelf"; "choose it below for the line to type" for "the line on its sheet" | `SimulationRoom.tsx` | `SimulationRoom.test.tsx`: the new words not found |
| A department's simulation room: the sentence on what comes first could not be parsed. Now "The sets and runs that …'s studies use come first, each marked with its study." | `SimulationRoom.tsx` | `SimulationRoom.test.tsx`: two tests, the new words not found |
| A lab's greyed capture picker gave no reason: its hint now ends "A lab keeps its capture: it cannot be changed here." | `LensPickers.tsx` | `LensPickers.test.tsx`: the hint held only the name |
| The cold storage room's line repeated the room's own line about waking: the second half is gone | `ColdStorage.tsx` | `rooms.test.tsx`: the line not found without it |

After the mends the three test files pass whole (52 tests), and the chip's walk lines pass at
both sizes in the observatory and the lab.

**One change taken back.** The first wording of the simulation room's sentence said "the MUD
terminal below". Five walks find the terminal's own line by those two words, so the picture
script lost it in the simulation rooms. The sentence keeps "the terminal below", as before,
and the walks are not changed.

**Pictures.** The ten rooms the mends show in (the three public simulation rooms, the
observatory, the lab, the four departments' simulation rooms, cold storage) are pictured again
at both sizes, and each changed place was looked at beside its picture from before
(`screens/new-app/tour/mends/`, the `before-s5-…`, `before-strip-…` and `crop-…` files). At
1600 three pictures were taken three times: the first two caught the terminal at "connecting".
The MUD's port answered throughout; after about forty page loads in six minutes and a machine
load of 11 to 15 from other sessions, new connections were slow to come. A minute's pause put
it right. The cause in the MUD was not looked for (the MUD is closed in this plan).

**The card.** L98 on the design page, three parts, each a change to a screen and each with a
recommendation: the size of the room names on the entrance hall's map (measured: 5.6 pixels
tall at 1280, 6.9 at 1600); one line that says what the MUD is; every room's page listing its
doors as links.

**Particulars of Claude's, for Andrew's look:** the two old pages were left out of what the
reader was given; the reader was told it reads as someone who knows the field; a chip's least
width is its label's; the words of the four reworded sentences and of the picker's hint.

### 2027-01-01 14:35 PST: step 5, the checks after the mends, and a stalling machine

**The app's checks:** types and lint clean; 768 unit tests pass in 70 files (one new, for the
picker's hint); the build is 3,078.47 kB, 944.82 kB compressed.

**A walk's words followed the mend.** Two lines of `simulation.js` looked for the old sentence
of a department's simulation room. On the first whole run they failed at both sizes (19 of
24), for that reason alone, and now look for the new sentence (24 of 24).

**The walks, whole, on the mended code, the MUD up:**

| Walk | 1280 | 1600 |
|---|---|---|
| `simulation.js` | 24 of 24 | 24 of 24 |
| `departments.js` | 38 of 38 | 38 of 38 |
| `library.js` | 18 of 18 | 18 of 18 |
| `descriptions.js` | 31 of 31 | 31 of 31 |
| `institute.js` | 60 of 62, then 62 of 62 | 62 of 62 |
| `workshop.js` | 53 of 53 | 51 of 51 |
| `observatory.js` | 64 of 66 | 66 of 66 |

The institute's two lines at 1280 (what is off for a visitor in the observatory and in the
lens workshop: a button read as gone) passed run alone and in the second whole pass; no
`net::ERR_` in the browser's log. The workshop's list of refused requests holds the 500 the
walk itself fakes, and the 404 and 400s it expects.

**The observatory's pass at 1280 ran on a stalling machine** (14.3 minutes, against 11 to 13).
Two lines failed. The line on the attention row passed run alone. The line on an agent run's
ticks timed out at 30 seconds on the walk's own request for the run's items, and did so again
run alone. Looked into:

- the backend answers that request (40 MB) in 0.5 to 0.8 seconds to `curl`;
- the same request through the browser tool took over two minutes;
- the tool's own process, eleven days old, was in disk wait, reading its memory back from
  swap at about 130 kB a second;
- on the Windows side, drive C: had about 75 requests queued and Windows was paging. WSL's
  disk and swap are files on that drive.

So the line's failure was the tool's, not the app's. Andrew lowered the swappiness to 10 and
dropped WSL's file cache, by his own command; the queue on C: fell to about 10 and, some
minutes later, to nothing. On the calm machine the line passed run alone, and the 1600 pass
was run then. What part of the stall was this session's: the walks' own load, and the
backend's reading of large capture files, which fills the file cache. The hold was released
and the browser test stopped while the machine was looked at.

**Kept from this:** before a long walk, look at the Windows side too (the queue on drive C:
and Windows' paging, with `typeperf.exe`), not only at WSL's load; a walk line that times out
on its own request to the backend is timed with `curl` before it is read as the app's.

Committed and pushed as `eff1128`.

### 2027-01-01 15:33 PST: step 6, the check decision (before any record is written), and Andrew's answers

**Check decision:** `none (documents)`, as the plan has it, with the near-quote scan over
every changed file and the commit's message, and the pages' check (`docs/pages/check.py`).
No code is opened and no walk is run. A picture goes on a page only if it was looked at.

**What the step writes:** the report completed (what was not tested over the whole step; a
route for Andrew's own walk as its last part); the route again as the first section of the
page "New app pictures"; a card for his walk (L99); the roadmap's register of known problems
closed row by row; the design (the built state, his answers, the changelog); the
recommendations, with every suggestion of this step's report carried over; the three pages.

**Andrew answered L97 and L98** on 2027-01-01, in the cards' forms: every part the
recommended choice, and on each card a few words saying the recommendation stands.

| Part | Decided |
|---|---|
| L97.1 | With nothing picked, the observatory's list of sentences holds the lens's own, with the capture's count beside, as "100 of 499" |
| L97.2 | The note above the 3-D picture shows whole when it fits, else only its start ("layers 10–16"), else not at all |
| L97.3 | A left room's requests are dropped in a step of its own with the retirement of the old pages, which opens the same code |
| L98.1 | The entrance hall's map is drawn across the pane's full width, and the pane scrolls when the building does not fit |
| L98.2 | One line in the entrance hall, above the map, says what the MUD is and how to look around |
| L98.3 | Every room's page lists all its doors as links, the rooms without a page included; the observatory, the lens workshop and the polysemy lab have theirs in a small menu on the room's name in the bar |

**What follows.** Five of the six are changes to the app (L97.3 goes with the retirement).
None is a small mend under L95: each changes a screen by design, and each is now approved.
They are not built in this step, whose check decision is for documents. They get a small
plan of their own, written in this step and shown to Andrew, with a check decision for each
change, and are built after it and before his walk, so that he walks the app as he approved
it. The route written now says so, and is brought up to date when they are built. The app,
the backend and the MUD stay closed until that plan is opened.

### 2027-01-01 15:42 PST: step 6, the records (done)

**Written:** the report's status, its section on step 6 (his answers, the register gone
through, a correction to two rows of the faults' table), what was not tested over the whole
step, and the route for his walk as its last part; the small plan for the five approved
changes (`docs/plans/walk-cards.md`) and its section in the roadmap; the roadmap's status,
its open cards and its register (eight rows restated, seven added); the design (the two cards
off, card L99 on, the five changes written in as approved and not built, the decision log and
the changelog); six requirements (ROOM-46 to ROOM-48, APP-40 to APP-42) and ROOM-28's last
sentence; the recommendations' entry, with every suggestion of this step's report.

**A correction.** The faults' table said two of the register's rows would be looked at in
the pictures (the outlines on a tuned lens; the weighted all-ranks chart on single words).
The pictures show each room as it opens and hold neither view. Both rows now say they were
not looked at, and stay open.

**Found while writing:** the design's decision log ended in two "open" lines, the second a
leftover; it now ends in one.

**Particulars of Claude's, for Andrew's look:** the five changes are built before his walk;
the route names three ways to be in the app (nobody logged in, a visitor, a researcher) and
the four buttons that start calls on the subscription; card L99's three choices.

**Checks:** the near-quote scan over every changed file and the commit's message; the pages'
check. Their results are in the commit that carries this entry.

Committed and pushed as `8a039c9`; the design, plan and pictures pages updated.
