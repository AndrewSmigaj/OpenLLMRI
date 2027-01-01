# The new app, step 12: the walk of the whole app

Related: docs/architecture/plan.md "The new app" (the roadmap) and "The new app's checklist" (what
is walked), docs/design/design.md "The app and its rooms" (the design), docs/testing/walks/ (each
room's own walk), docs/testing/reports/new-app-step-6.md to new-app-step-11.md and
following-mend.md (what each room's step tested and what it left untested),
docs/plans/new-app-step-11.md (the descriptions' plan, this plan's model)

**Status:** planned on 2026-12-31 and approved the same day by Andrew's answers in the cards'
forms, each the recommended choice: go ahead as planned (L94), mend the small faults in this
step (L95), one cold reader on Opus, once (L96). The run log is `docs/new-app-step-12.md`. The
plan as he read it is commit `7b305c3`.

## Context

The roadmap's step 12 is every room walked against the new app's checklist, with pictures at
desktop and laptop sizes, and then Andrew's own walk. It is the last step before the retirement
(step 13), which removes the old Layers and Build pages. So it has two jobs.

1. **A record that nothing is lost.** The checklist names every feature of the old app and the
   room that takes it over [APP-1, APP-6]. Step 13's deletion list rests on it: a feature goes
   from the old pages only when a check shows it working in its room [ORDER-6, WAY-11].
2. **The rooms as one app.** Each room was walked when it was built, by itself. No walk has gone
   through all of them in one sitting, on one state of the code.

What exists, read on 2026-12-31:

- **Six walk scripts** in `docs/testing/walks/`, each run in a real browser at 1600 by 900 and at
  1280 by 800: the observatory's (56 lines a size), the lens workshop's (50 and 52), the
  departments' with the polysemy lab (37), the simulation rooms' (24), the library's (18) and the
  descriptions' (31). About 220 lines a size.
- **The unit suites:** 756 tests in the app, 460 in the backend, 147 in the MUD.
- **Three rooms have no walk of their own:** the entrance hall, the studies room and the cold
  storage room. They were built in October, before a room's step ended in a walk. They have unit
  tests, and other rooms' walks pass through them (the hall's map is sized, a study's note is
  read, the cold storage room's link is followed). No script checks what each shows against the
  backend.
- **The checklist's lines for every room** were each checked in the room where they were first
  built, not in every room: the jobs list, the MUD's connection and the viewer's role, the
  terminal that folds and stays connected, the address that reopens a view, a `show` command
  arriving, a visitor who only looks, an error that stays in its panel, a panel filling the view,
  the exports.
- **The walks were last run whole at different times.** Five of the six have not been run since
  the descriptions went into the app and the app's following of the character was mended
  (2026-12-30).
- **Faults known and not mended,** from the earlier steps' reports: at 1280 wide the bar along
  the top cuts the capture's name and its item count; in the lens workshop at 1280 a chart's
  title is cut and a tuned lens's legend lies over the layer names; the list of lenses is slow
  once after leaving the observatory; the terminal connects twice on a page opened fresh.

## What the walk is

Four things, in this order.

**1. The table.** One row for each of the checklist's lines: the room, the walk line or unit
test that checks it there, and when it last passed. The same for what the rooms gained after the
checklist was written (the studies room, the departments' boards, the simulation rooms' shelves,
the library, the descriptions), each from its own plan's list. A row with no check beside it is a
gap. The table goes into the report, and step 13 reads from it.

**2. The missing lines.** One new walk, `docs/testing/walks/institute.js`, for what crosses rooms
and for the three rooms without a walk:

- **every room's page,** opened from its address and from the map, at both sizes: its name, the
  bar along the top whole on one line, the jobs list, the MUD's light and the viewer's role, no
  error on the page, no request refused, nothing wider than the window;
- **the tour:** a visitor walks through all 23 rooms in the MUD in walking order, and the app
  follows into every room that has a page; then the other way, each room chosen in the app and
  the character found there [ROOM-9]. One connection to the MUD is held from start to finish,
  with the terminal folded for half the way;
- **the chosen capture and lens carried between rooms:** chosen in the observatory, still chosen
  in the lens workshop after a visit to the library and the hall;
- **a `show` command arriving** in each kind of room opens its view;
- **a visitor in each working room:** whatever starts a job or changes what others see is
  greyed, with its reason;
- **the MUD closed:** every page still opens, and the terminal's line says so;
- **the entrance hall:** every room of the layout drawn; a room chosen, and the box beside the
  map against the layout and the roster; going in by the button and by a double click; the map's
  exports; the chosen room kept in the address;
- **the studies room:** every study the backend lists, under its department; the search and the
  status filters counted against the backend; a study's details against its file; a note read;
  the jump box's `study` with a name; its links into the lens workshop, the observatory and the
  library;
- **the cold storage room:** everyone the roster places there, by department, and the guests;
  the search; a card against the roster.

A gap that belongs to one room alone is added to that room's own walk.

**3. The whole run.** Every walk, whole, at both sizes, on one commit, on a quiet machine, with
the MUD up, and with it closed for the walks that have that shape. The three unit suites, lint,
types and the build beside them. Each read-only action in the rooms' tables of actions for
agents, run once as the skills write it.

**4. The pictures.** Every room at both sizes in one folder, taken after the last change. The
old Layers page beside the observatory and the old Build page beside the lens workshop, as the
last pictures of the originals before they go. The page "New app pictures" gets them as its first
section, in walking order.

Then the faults, the cold reader if he wants one, the records, and Andrew's own walk.

## Faults the walk finds (L95)

Everything the walk finds, and the faults already known, go into one list. Each gets a verdict:
mended in this step; parked, with where it is fixed; or a question for Andrew, when mending it
would change what a screen shows or how it behaves by design.

Claude proposes that this step mends the small ones:

- only in the rooms' and the shell's files of the app. The old Layers and Build pages and the
  forms only Build uses stay frozen. The backend and the MUD stay closed: a fault whose cause is
  there is parked or asked about;
- each with a test that fails without the mend, written first: a unit test where the fault is a
  rule, a walk line where it can only be seen in the browser;
- each that shows on a screen pictured before and after, side by side, on the pictures page;
- a mend that turns out not to be small (a new part of a screen, a changed route, a rule that
  reaches into several files) stops and becomes a card.

The known ones, with Claude's verdict today:

| Fault | Verdict |
|---|---|
| The bar along the top cuts the capture's name and item count at 1280 | mend here, pictured before and after |
| In the lens workshop at 1280, the axes chart's title is cut and a tuned lens's legend lies over the layer names | mend here, pictured |
| The list of lenses is slow once after leaving the observatory | the cause looked for first, by reading; mended here if it is the app's |
| The terminal connects twice on a page opened fresh | the same |
| The backend's words "scene families" in the evidence the analysts read | parked: the backend is closed in this step, and the text is part of what the analysts read, so it is changed when they are next tested |
| What the old pages do with a lens of designed values (Build's rebuild form, Layers' offer of a report) | nothing: both pages go with the retirement |

If he chooses the list first, step 3 below is the list alone, and the mends become a small plan
of their own after his answer.

## The cold reader (L96)

The descriptions' review missed a fault because the reviewer was held to Claude's own guide. A
reader with no guide sees what a newcomer sees. Offered, for his yes or no:

- **what it does:** one agent is given the pictures of every room at both sizes and one sentence
  on what the software is for. It lists what confuses it or looks wrong. Claude checks every
  point against the app and gives a verdict on each. It gives no score, and nothing waits on it;
- **model:** Opus, because judging a design is the strong model's work;
- **cost:** roughly 0.3 to 0.6 million tokens, not measured;
- **when:** once, alone, after the pictures are taken.

Without it, Claude's own reading and Andrew's walk are the review.

## Andrew's own walk

When the step's own work is done a route goes to him: the rooms in walking order, two or three
things to try in each, and the pictures. It is the last part of the report and the first section
of the pictures page. One card on the design page takes his answer, with a box for notes. One of
its choices is that he walks at a later time and the retirement is planned meanwhile: the
removal itself waits for his yes on its deletion list in any case [ORDER-6, WAY-11].

## What it opens

- **As any step may:** the walk scripts, pictures, the run log and the report, the two documents
  and the pages, and a skill's line if an action for agents is found to be written wrongly.
- **If L95 says mend:** the app's source outside the frozen pages, for the mends alone, with
  their tests.
- **Closed:** the backend; the MUD; the Layers and Build pages and the forms only Build uses;
  hooks, settings, workflow files, the Makefiles and other config; every room's text; the floor
  plan.
- **The model is not loaded.** No capture and no agent run.
- **Agents:** none, unless L96 says yes; then one, on Opus, once.

## Steps

0. **Reading and the table.** Each checklist line read against the walks' lines (their bodies,
   not their names) and the unit tests; the later rooms' lists the same way; the rooms' tables of
   actions for agents gathered into one; the open faults gathered from the reports and the
   register, each with a verdict; the causes of the slow list and the double connection looked
   for by reading.
1. **The missing lines:** `docs/testing/walks/institute.js`, and a line added to a room's own
   walk where the gap is that room's.
2. **The whole run,** as described above, with its results in one table.
3. **The faults:** mended by L95's answer, and the walks a mend touches run again, all of them
   when the mend is in the shell; or the list alone.
4. **The pictures,** from the last state of the code; each one looked at before it goes on the
   page.
5. **The cold reader,** if L96 says yes.
6. **The records:** the report with the table, the results, the faults and their verdicts, and
   what was not tested; the route for Andrew's walk; the design and the roadmap; the
   recommendations; the pages.
7. **Andrew's walk,** at a time of his own.

## Check decisions

| Step | Check decision |
|---|---|
| 0 | `none (reading and a document)`; the table is the step's product, and every row names a check that can be run |
| 1 | `e2e (the new walk at both sizes: what each page shows is worked out from the backend's own replies, not typed into the script)`; each new kind of line is seen to fail once against a wrong expectation before it is trusted |
| 2 | `e2e (every walk whole at both sizes on one commit)` and the plan tier: the app's types, lint, unit suite and build, the backend's lint, types and suite, the MUD's static gate and its integration tests. A failed line is read by the standing order: the browser's log for a network error first, then the line run alone, then sampled |
| 3 | for each mend: `unit` or `e2e (a test that fails without the mend, written first)`; `capture (for the owner: before and after, side by side)` where it shows on a screen |
| 4 | `capture (for the owner)` |
| 5 | `critic gate (a cold reader from the pictures; no threshold: a list, with Claude's verdict on each point)`, only on Andrew's yes |
| 6 | `none (documents)`; the near-quote scan and the pages' check |
| 7 | the owner is the gate |

## Agents use what the room uses

Every room's report since the lens workshop has a table of what an agent does in place of each
thing a person does on the page. This step gathers them into one table for the whole app, adds
the three rooms that have none (the layout's, the roster's and the studies' routes), and runs
every read-only line once as the skills write it. The lines that start jobs were each run as
written when their skill's lines were written; they are not run again, since each run leaves
lenses behind. A thing a person can do in a room and an agent cannot is listed as a gap
[LENS-59].

## Where the new files go

Names are Claude's.

- `docs/plans/new-app-step-12.md` (this plan), `docs/new-app-step-12.md` (its run log, on
  approval), `docs/testing/reports/new-app-step-12.md`
- `docs/testing/walks/institute.js`
- tests for mends beside what they test, in the app's own test files
- pictures in `screens/new-app/tour/` (every room at both sizes, and the two old pages) and,
  for a mend, `screens/new-app/tour/mends/` (before and after)

## How sure

| What | How sure | It rests on | What would raise it |
|---|---|---|---|
| Every checklist line already has a walk line or a unit test in its room | 80% | The names of all the walks' lines read against the checklist's 39 rows; most rows match a line by name. The lines' bodies were not read for this plan | Step 0 |
| The gaps are lines to write, not things to build | 70% | The three rooms without a walk have unit tests and were looked at when built. A visitor's limits are checked live on the lab's page, in the simulation rooms and in the library; in the observatory and the lens workshop they are in the code and not yet seen in a walk | Step 0, then step 1's first run |
| The new walk can be written with what the walks already have | 85% | The descriptions' walk already takes a visitor through all 23 rooms in the terminal and reads the pages; the departments' walk reads boards against the backend | Step 1 |
| The whole run passes on a quiet machine | 75% | Each walk passed whole when last run. The shell has changed since (the following mend), and on a bad day the machine's network drops a request about every twenty minutes, which costs a line | Running when the machine is quiet; a lost line run alone and sampled |
| The known faults can be mended small | 60% | Three look like faults of layout at one window size. The causes of the slow list and the double connection have not been looked for | Step 0's reading |
| The walks still serve after the retirement | 65% | The observatory's and the workshop's walks hold lines about the old pages (Build kept as it is, a lens opened in Layers). Those lines go with the pages; which ones is listed for step 13 | Step 0's table marks them |
| Andrew's walk is light enough | 65% | A route in walking order with two or three things a room and the pictures beside it; how long it takes has not been measured | His own word after it |
| The other rooms keep working through the mends | 85% | Every mend has its test first, and the walks a mend touches are run again | Step 3 |

The weakest link is the mends: two of the known faults have no cause yet. That is why step 0
looks for the causes by reading before anything is opened, and why a mend that is not small
stops and becomes a card.

## Verification

At the step's end, on one commit: the app's types, lint, unit suite and build; the backend's
lint, types and suite; the MUD's static gate and its integration tests; all seven walks whole at
both sizes on a quiet machine, with the MUD up and closed; the read-only actions for agents run
as written; every picture looked at; the report with the table and with what was not tested and
why.

## What this step will not test, known now

- **A researcher's `play` and `agent play` pressed live from a simulation room.** Live checks
  never log in as an admin, and the model stays unloaded. Unit tests hold what the buttons send.
- **A run or a capture while it is going on.** The model is not loaded.
- **A machine slow in itself,** as opposed to a page slowed by the browser's own tool.
- **Windows smaller than 1280 by 800,** and browsers other than the walk's. The app is laid out
  for ordinary desktop screens [APP-39].
- **How the rooms' texts read.** Andrew reads them at a time of his own; this step does not ask.

## Questions for Andrew

- **L94:** go ahead with the walk as planned?
- **L95:** when the walk finds a small fault, mend it in this step, or bring the list first?
- **L96:** one agent as a cold reader of the whole app, from its pictures: yes or no?

All three were answered on 2026-12-31, each as recommended: go ahead; mend in this step; yes,
one agent on Opus, once.

One thing for him to know: the eighteen throwaway `walk-…` lenses on the tank capture are best
left where they are until this step's last run. The lens workshop's walk reads eight of them,
and builds again any it does not find. Claude says when they can go.

## Suggestions recorded, not in this plan

Each waits for a decision.

- **A route that deletes a draft lens,** so that a walk can clean up after itself. Today no
  route deletes a lens, and the workshop's walk leaves eight small ones.
- **A researcher's account for live checks,** made by the MUD's own accounts target, so that a
  researcher's buttons can be pressed in a walk. It needs the MUD opened.
- **The cold reader driving the app** in a browser, not reading pictures. It would judge how
  the rooms flow as well as how they look, at several times the cost.

## Decisions this plan touches

- A room is done when each of its checklist lines works there [APP-1, APP-6]: this step shows
  it for every room at once.
- Each room's step ends with its own walk, and step 12 walks the whole app once more (Claude's
  adjustment of 2026-12-20): this plan is that walk.
- The Layers and Build pages are frozen until the retirement: kept; the mends touch neither.
- The retirement needs a deletion list with a verdict for each item and Andrew's yes
  [ORDER-6, WAY-11]: this step's table is what that list rests on.
- Live checks are browser walks and logins as a guest, never as an admin [WAY-22]: kept.
- Agents are the main users of every tool [LENS-59]: the one table of actions for agents.
- The app is laid out for ordinary desktop screens [APP-39]: the two window sizes.
- No agent without Andrew's yes, with its model and its cost said first: L96.
- He reads the rooms' descriptions at a time of his own: this step does not ask about them.

## Not in this plan

The retirement (step 13) and its deletion list; any new feature in a room; the meeting room,
which stays a placeholder until the scientists' meetings; the scientists' minds; the roster of
discordant studies; the rooms' texts; the vocabulary set's capture, which stays set aside; the
cards and reports for the demonstration lenses; research agents and the map of concepts for the
library.
