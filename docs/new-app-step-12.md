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
window's edge for a visitor in the lens workshop) and the terminal's second connection. Nothing
of the app's code has been opened.

## In flight

Step 2, the whole run: every walk whole at both sizes on one commit, on a quiet machine, with
the MUD up and then closed; the three unit suites, lint, types and the build; each read-only
action for agents run once as its skill writes it. Its check decision is written in its entry
first. It waits for a quiet machine: on 2026-12-31 another session's renders held the load
near 7 on 8 cores.

## Checklist

- [x] 0. Reading and the table: each checklist line against the walks' lines and the unit
  tests; the later rooms' lists; the one table of actions for agents; the open faults with a
  verdict each; the causes of the slow list and of the double connection looked for by reading
- [x] 1. The missing lines: `docs/testing/walks/institute.js`, and a line in a room's own walk
  where the gap is that room's
- [ ] 2. The whole run: every walk at both sizes on one commit, the suites, lint, types, the
  build, the read-only actions for agents as the skills write them
- [ ] 3. The faults, mended by L95
- [ ] 4. The pictures of every room at both sizes, and the two old pages
- [ ] 5. The cold reader (L96)
- [ ] 6. The records: the report, the route for Andrew's walk, the documents, the pages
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

