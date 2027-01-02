# Run log: step 13 of the new app, retiring the old Layers and Build pages

Related: docs/plans/new-app-step-13.md (the plan), docs/architecture/plan.md "Now: the new app,
room by room" (the roadmap), docs/testing/reports/new-app-step-12.md (the walk's table and its
"Lines that go with the old pages"), docs/testing/walks/ (the walks),
docs/testing/reports/new-app-step-13.md (this plan's report, written at its records step)

## Read this first

The plan is `docs/plans/new-app-step-13.md`. On 2027-01-01 Andrew said, in chat, that this
step is planned and carried out without the plan being shown to him first, and that he walks
the whole app afterwards with other finished work. That answers the walk's card L99, and it
sets aside for this step the showing of the list of what goes [ORDER-6, WAY-11]. The list,
with a verdict for each item, is in the plan and goes into the report.

The last commit that holds the old pages is `db66c3a`.

**What changes for a reader of the app** (the plan's table): the app opens on the entrance
hall; the bar loses its Layers and Build links; the addresses `/layers` and `/build` lead to
the observatory and the lens workshop with the view kept; a `show` command names `observatory`
or `workshop`; the lab's `lens show` of a mass-mean axis opens the lens workshop; a walk into
the lab is followed from every page; a room that is left drops the reads it has out [APP-42].

**Open for this plan:** the app's source, the old pages included, and its tests; in the
backend the lab's preset models in `services/institute.py` and their tests; in the MUD the
lab room's message and the `lens show` line, with their tests; `data/labs/polysemy_tank.yaml`;
the walk scripts; the skills' lines that name the old pages; pictures under `screens/new-app/`
(not tracked); this run log and the report; the documents, the README and the pages.

**Closed:** everything else in the backend and the MUD; hooks, settings, workflow files, the
Makefiles and other config; the lake's data; every room's text; the floor plan's file. The
model is not loaded: the backend runs with `LOAD_MODEL=0 JOB_WORKERS=2`.

**Agents:** none.

**How each step goes.** The check decision is written here before any code. A unit test for a
change is written first and seen to fail. What shows on a screen is pictured before and
after, the "before" picture copied aside first. The app's files are not edited while a walk or
the suite runs. Walks run on a quiet machine, under the holder script. A failed walk line is
read by the standing order: the browser's log for a network error, the line alone, a timing
against the backend, then a sample.

## State

Closed on 2027-01-01: all seven steps done. What is left is Andrew's own walk through the whole
app, at a time of his own.

## In flight

Nothing. The report is `docs/testing/reports/new-app-step-13.md`.

## Checklist

- [x] 0. Reading; the "before" pictures
- [x] 1. The pages, the routes and the bar
- [x] 2. The seam: the MUD, the backend's models, the lab's file
- [x] 3. A left room's requests [APP-42]
- [x] 4. The leftovers
- [x] 5. The whole run; every room pictured again
- [x] 6. The records

## Entries

### 2027-01-01 18:48 PST: step 0, the reading

Check decision: `none (reading)`.

**How the list was found.** Imports were followed from the app's entry point
(`frontend/src/main.tsx`) twice, with the two old pages and without them. 231 source files are
reached today and 218 without the pages: 13 files leave, 2,270 lines. No test file imports
any of the 13. Four files are already reached by nothing: `theme.css`, `assets/react.svg`, and
two files of type declarations (`vite-env.d.ts`, which the build tool needs, and
`types/jstat.d.ts`, for a library nothing imports).

**Exports.** Every export of the files that stay was looked for in the other files that stay.
One is used by the leaving files alone: `fitDistance` (`utils/trajectoryScene.ts`), which has
a test. Three more are used by leaving files and inside their own file, so they stay
(`DEFAULT_SAMPLE`, `defaultHoldout`, `UmapSettings`). Four are used by nothing at all:
`pipeSelection`, `EMPTY_LIT`, the controls' `Choice` re-export and `RoomLeftPayload`.

**Shared parts.** 26 components are shared between the leaving files and the rooms. Each one's
options were read against the rooms' own calls. None keeps an option only the old pages
passed: the experts' fixed order, the fingerprints' following of the selection and the note
under the raw-space chart are each passed by a room. One option nobody passes at all
(`selectedSchema` of `WindowAnalysis`) is older than this step and is left.

**The shell's cases for the old pages,** read in `utils/rooms.ts`, `utils/labPreset.ts`,
`pages/MUDApp.tsx` and `components/shell/TopBar.tsx`:
- the two links in the bar;
- `/layers` and `/build` as the way out while the layout has not loaded, and as what a `show`
  naming `layers` or `build` opens;
- the pickers shown on the two old addresses;
- the capture held while the character stands in a lab wherever the page is: only the old
  pages could be in that state for longer than a moment, since a room's page and the
  character follow each other;
- a lab's preset loaded on an old page from the MUD's message.

**The seam.** The MUD's `lens show` sends `workspace="build"` for a mass-mean axis
(`mud/game/commands/institute/commands.py`), which today opens the old Build page from the
lab. The lab room's message on entering carries the capture, `clustering_schema` and the
view's settings (`mud/game/typeclasses/institute/rooms.py`); only the shell's old-page branch
reads them. The backend's two models for a lab's file each hold `clustering_schema`
(`backend/src/services/institute.py`), and the lab's file names it twice.

**Old addresses in records.** Three studies' figure recipes hold `/layers` addresses
(`docs/studies/*/showcase/recipe.json`, 20 in all), and so do two notes of the context-shift
study and `docs/PIPELINE.md`. They are why the two addresses stay as ways in.

**A left room's requests.** The client (`frontend/src/api/client.ts`) has one signal, for its
own time limit. 54 files that stay call it. Every hook read drops a late reply with a flag;
none ends its request. A room's page is not keyed by its room today: going between two rooms
of one kind keeps the page's parts up.

**"Before" pictures.** The tour's 56 pictures of 17:35 PST (46 of the rooms at both sizes, and
10 of the old pages) were copied to `screens/new-app/retirement/` before anything changed.

### 2027-01-01 18:50 PST: step 1, the check decision

`unit`, written first and seen to fail:
- `/layers` and `/build` lead to the observatory and the lens workshop with the address's
  view kept; while the layout has not loaded they wait and say so; `/` and an address nothing
  holds lead to the entrance hall;
- the bar holds the Institute link and neither old link;
- `showPath`: `observatory` and `workshop` open their rooms; no name opens where the viewer
  is; `layers` and `build` are names like any unknown one; with no layout, the old address of
  the room meant, which then leads on;
- a walk into the lab is followed from a room's page as before, and the shell no longer loads
  a preset from the MUD's message;
- the capture is held on a lab's page and nowhere else.

`e2e`: walk lines at both sizes for the old addresses, the opening page and the bar; the
walks' lines about the old pages taken out. The app's types, lint, unit suite and build, with
the script's size before (3,080.29 kB) and after. `capture (for the owner)`: the bar and the
opening page.

### 2027-01-01 19:04 PST: step 1 done, the pages, the routes and the bar

**Built.** Thirteen files left the app (2,270 lines): the two pages and the eleven components
only they used. `pages/Moved.tsx` holds the two ways in: an old address waits for the layout,
then leads to its room with the address's view kept. `App.tsx` opens on the entrance hall and
exports its routes so a test can mount them. The bar keeps its Institute link, looking and
working as before. The shell follows a walk into the lab and loads nothing from the MUD's
message. `showPath` takes `observatory` and `workshop` as names; any other name is no name.

**Two corrections to the plan's list, both made in the plan.**
- `fitDistance` stays. Its tests are the reference for the room's own framing rule.
- `docs/testing/walks/observatory-storyboard.js` stays. It pictures the observatory, the
  room, for a critic; the walk's report had listed it with the old pages' scripts by mistake.
  `build-reference.js` went.

**One more thing that went, now on the plan's list.** `locksCapture` held the capture on
whatever page was open while the character stood in a lab. Only an old page could stay in
that state; a room's page moves to the lab's page at once. The bar now asks `onLab`.

**Checks.**
- Unit, before the code: 12 tests failed as meant (the routes 5, the shell 1, the rooms'
  rules 4, the bar 2). After: the six files pass, 91 tests.
- The app's whole unit suite: 807 tests in 74 files pass (797 in 73 before this plan).
- Lint: clean. The build, which checks the types first: clean. The script is 3,003.86 kB
  (3,080.29 kB before), 921.52 kB gzipped.
- Walk lines, alone, at 1600 by 900 and 1280 by 800, all ok:
  - the institute's new line: the app opens on the hall; the old Layers and Build addresses
    lead to the observatory and the lens workshop with the chosen node kept; an address
    nothing holds leads to the hall with the view; the bar's one link is Institute;
  - the observatory's `show` line without its old half, and its closing line, which now says
    that nothing is refused there but what is not worked out yet (0 refused);
  - the departments' six guest lines with the MUD up. The last is new: walking out to
    linguistics and back in opens the lab again on its own capture with the lens last shown
    there. Its first wording expected the preset's lens and failed; the lab's rule
    (`keepsView`) keeps a view of its own capture, so the line was wrong and the app right.
- Picture looked at: `screens/new-app/institute/walk/opens-on-the-hall-1280.png` (the hall,
  the bar with Institute alone). Before: `screens/new-app/retirement/01-entrance-hall-*.png`.

**Walk lines that went.** The observatory's second half of its `show` line and its closing
comparison with Layers; the workshop's line on Build kept as it was, its three lines on the
old pages with a lens of designed values, and the words comparing a build with Build's; the
departments' second half of its last guest line; the tour's ten pictures of the old pages.

**Not run in this step:** the walks whole (step 5), and the workshop's walk at all, whose
removed lines were its last ones at each size.

### 2027-01-01 19:04 PST: step 2, the check decision

The seam is one name for the lab's lens in four places. The lab's file says `lens`; the
older key `clustering_schema` goes from the file, from the backend's two models, from the
MUD's room message and from the app's types.

- `unit`, backend, written first and seen to fail: a lab's file that still holds the old key
  is refused in words; the repo's own file is read whole and names its lens.
- The MUD's integration tests, changed first and seen to fail: `lens show` of a mass-mean
  axis sends `workspace: workshop`; the lab room's message no longer carries the three
  fields only the old pages read; `lens` alone names the file's lens.
- The backend's suite; `make -C mud test-int`; the app's suite after its types and the lab
  reply's fixture, copied again from the real route, change.
- `e2e`, both servers restarted: a visitor's `lens show` of a mass-mean axis in the lab opens
  the lens workshop on it; the departments' other guest lines.
- `none` for the lab file's comments.

### 2027-01-01 19:26 PST: step 2 done, the seam

**Built.** One name for the lab's lens, `lens`, in all four places.
- `data/labs/polysemy_tank.yaml` lost its two `clustering_schema` lines and their comment.
- The backend's two lab models lost the key. They forbid unknown keys, so a file that still
  holds it is refused by the key's name. The reply is the file's fields with the room and the
  preset's name.
- The MUD: `lens show` of a mass-mean axis names `workshop`. The lab room's own message on
  entry is gone: it carried the capture, the old clustering and the view's settings, which
  only the old pages read. The lab now says where the character is, as every room does.
- The app: the view's settings are typed with the lab's reply (`types/institute.ts`); the
  MUD's message type lost the three fields. The lab reply's fixture matches the real reply,
  read from the restarted backend.
- `docs/architecture/one-mud.md`: its lab paragraph and its line on where a show opens.

**Checks.**
- Backend, before the code: 3 tests failed as meant. After: its institute tests pass (27),
  and its whole suite: 461 passed and one expected failure.
- The MUD, before the code: 3 of its integration tests failed as meant. After: 148 pass.
- The app: types clean, lint clean, 807 unit tests pass.
- Both servers restarted. The departments' seven guest lines, alone, at both sizes: all ok.
  - The new line: a visitor's `lens show` of a mass-mean axis in the lab opens the lens
    workshop on it. Picture looked at:
    `screens/new-app/departments/walk/lab-guest-axis-in-workshop-1280.png`.
  - Its first wording read the terminal's answer and failed: the terminal had folded. That
    is the app's standing rule, not a fault: the page chose a room, so the character goes
    there and the terminal folds, as for any room chosen in the app. The line now checks the
    page, the bench and the character's place.

**For the report (Claude's particulars).**
- Typing `lens show <axis>` in the lab now takes the page and the character to the lens
  workshop, and folds the terminal. Before, it opened the old Build page and the character
  stayed in the lab.
- The walk line needs a mass-mean axis on the lab's capture. Today the only two are
  throwaway lenses of earlier walks (`walk-axis`, `walk-kinds-axis`). Once those are removed
  the line reports "not run" until the tank capture has a kept axis. Suggestion: keep one.

**Noticed for step 4.** The browser's log shows the `jStat` package loading, so something in
the app imports it under that spelling. `types/jstat.d.ts` is checked again before it goes.

### 2027-01-01 19:26 PST: step 3, the check decision

A room that is left ends the reads its page has out [APP-42].

`unit`, written first and seen to fail:
- a page's read in flight ends when the room is left, and its error says the room was left,
  not that the backend timed out;
- a write in flight is not ended;
- a read by the frame's own client is not ended;
- a read asked after the room was left is not ended by that leaving;
- a read still ends at its own time limit, with the timeout's words;
- the shell ends the page's reads when the address's room changes, and not when only the
  view in the address changes;
- a room's page is taken down when its room changes, so nothing of one room's page is held
  over into the next.

`e2e`: leaving the observatory while it loads ends its reads, and the lens workshop's list
comes within a stated time; the line is seen to fail on the code before. The app's types,
lint, suite and build.

### 2027-01-01 19:36 PST: step 3 done, a left room's requests [APP-42]

**Built.**
- `api/pageScope.ts`: the signal of the page in view; `leavePage` ends it and opens the next.
- `api/client.ts`: two clients of one class. `apiClient` is the page's: its reads (GET) carry
  the page's signal and end when the room is left, with an error that says so. A write never
  ends. `frameClient` is the frame's own and lasts: the layout, the roster, the labs'
  presets, the event stream's jobs, the pickers, the jump box and the jobs menu ask through it.
- The shell ends the page's scope when the address's path changes (`MUDApp.tsx`); a change of
  view inside a room ends nothing.
- A room's page is keyed by its room (`RoomPage.tsx`), so a room that is left is a page
  taken down and the next room asks for its own.

**Checks.**
- Unit, before the code: the three files failed (the scope's module did not exist). With the
  module written and not yet used, four tests failed each for its own reason: the read ran
  on, it kept listening, the shell ended nothing, the department's page was kept. After the
  code: all pass. New tests: 8 (the client 6, the shell 1, the room's page 1).
- Three older tests stood in for the frame's reads through the page's client; they now name
  the frame's (the pickers, the jump box's lens list, the workshop's jump-box test).
- The app's suite: 815 tests in 75 files pass. Types and lint clean. The build is clean; the
  script is 3,004.23 kB.
- The walk line, alone, at the observatory's three window sizes, on the agent's run (the
  capture whose reads take longest), leaving by the jump box while the page loads:
  - on the code before: FAILED at each size, 12 reads out, none ended; the lens workshop's
    list came in 2,242, 2,411 and 1,708 ms;
  - on the new code: ok at each size, 12 of 12 ended, none ran on; the list came in 465,
    465 and 617 ms. The line's bound is 6,000 ms.
  (Twelve, not six: the development server asks each read twice.)
- The browser's log for the run holds no error. It holds errors from the minute the code was
  being written (the client named the signal before its import was added, and the open page
  tried to reload); all of them come before the run.

**For the report (Claude's particulars).**
- Only a change of room ends reads. A change of lens inside a room relies, as before, on
  each hook dropping what comes late. Ending those too is a suggestion.
- A room's page now starts fresh in every room. Two things a reader could see: the
  scientists' cards in a department start folded in each department (before, walking from one
  department's page to the next kept them as they were); and walking between simulation rooms
  reads the scenario library again in each (before, once).
- The backend still finishes a read that was ended; the browser's connection is what is
  freed. Not measured: how long such a read keeps a backend thread.

### 2027-01-01 19:36 PST: step 4, the check decision

The leftovers of the template the app started from, and four exports nothing uses. Each is
confirmed unused once more before it goes.

- The app's types, lint, unit suite and build: they say nothing staying used what went.
- `capture (for the owner)`: the root stylesheet's defaults are the template's dark ones,
  under rooms that set their own light colours. Two rooms are pictured before and after,
  with a light and a dark system setting, and looked at side by side. A room must look the
  same before and after with a light setting; with a dark one, whatever changes is listed.
- `none` for the deleted files themselves (nothing imports them).

### 2027-01-01 19:42 PST: step 4 done, the leftovers

**Gone.** `src/App.css` and its import; `src/theme.css`; `src/assets/react.svg` (and the
folder, which held nothing else); in `src/index.css` the template's dark default colours, its
block for a light setting, and the `.sidebar-narrow` rules; three exports nothing used
(`EMPTY_LIT`, the controls' `Choice` re-export, `RoomLeftPayload`).

**Three corrections to the plan's list** (written into the plan):
- `types/jstat.d.ts` stays. The observatory's tables use the statistics package for a
  chi-square, under the spelling `jStat`; my first search looked for the lower-case name.
- `pipeSelection` stays. Nothing calls it, but it is the fourth of four helpers that write a
  selection, the other three are used, and ten places write a pipeline's selection by hand.
  Using it there is a suggestion.
- `App.css`'s rule for `#root` is not moved to `index.css`. Every line of it restates the
  browser's default (it once undid the template's centred column).

**What the root stylesheet says now.** The app is light whatever the system's setting
(`color-scheme: light`), with the same two default colours a light setting had before. The
default text colour is still the template's (`#213547`), not the app's own ink: changing it
would change what a reader sees (below), so it is a suggestion.

**Checks.**
- Types and lint clean; 815 tests in 75 files pass; the build is clean (the script 3,004.23 kB,
  the stylesheet 43.81 kB).
- Pictures, in `screens/new-app/retirement/leftovers/`: the entrance hall and the lens
  workshop at 1280 by 800, with a light and a dark system setting, before and after, compared
  pixel by pixel (`before-…`, `after-…`).
  - Light setting: no pixel differs in either room.
  - Dark setting, the lens workshop: no pixel differs.
  - Dark setting, the entrance hall: 635 pixels differ, all in one place. The first entry of
    the hall's doors, "outside (the front door)", sets no colour of its own, so under a dark
    setting it took the template's white and could not be read on the white header. It reads
    now (`diff-hall-dark.png`, looked at).
- Measured in eight rooms with a light setting: that door's entry is the only visible text
  that takes the root's default colour.

**Not tested.** The browser's own scrollbars and the opened lists of the pickers under a dark
setting: they followed the system before and are light now; neither shows in these pictures.

**For the report.** One thing a reader with a dark system setting sees differently: the
hall's first door can be read. Suggestion: give that entry, and the root, the app's own ink.

### 2027-01-01 19:42 PST: step 5, the check decision

Everything this plan changed, checked together on one commit.

- `e2e`: every walk whole at 1600 by 900 and 1280 by 800, with the MUD up and the machine
  quiet (the load, the other sessions' locks and the Windows side read first): the institute,
  the departments, the simulation rooms, the library, the descriptions, the lens workshop
  (one size a run) and the observatory. A failed line is read by the standing order: the
  browser's log for a network error, then the line alone, then timed, then sampled.
- The app's types, lint, unit suite and build; the backend's suite; the MUD's integration
  tests.
- `capture (for the owner)`: the picture tour again, every picture looked at against the one
  kept from before this plan in `screens/new-app/retirement/`.
- Expected counts differ from the last whole run, by this plan's own changes: the institute
  one line more, the departments one more, the observatory one more (a left room's reads), the
  workshop four fewer a size (the old pages' lines).

### 2027-01-01 21:06 PST: step 5 done, the whole run

On the app's code at `3bcc278`, the backend without the model, the MUD up. Before each whole
walk the machine was read: WSL's load, the other sessions' locks, and the Windows side's free
memory, paging and disk queue.

**Suites.** The app: types and lint clean, 815 tests in 75 files pass, the build clean (the
script 3,004.23 kB, 921.70 kB compressed). The backend: 461 passed, 1 expected failure. The
MUD's integration tests: 148 passed.

**Walks,** each whole at 1600 by 900 and at 1280 by 800, none with a failed line at the end:

| Walk | 1600 by 900 | 1280 by 800 |
|---|---|---|
| The institute | 64 of 64 | 64 of 64 |
| The departments | 39 of 39 | 39 of 39 |
| The simulation rooms | 24 of 24 | 24 of 24 |
| The library | 18 of 18 | 18 of 18 |
| The descriptions | 31 of 31 | 31 of 31 |
| The observatory | 70 of 70 (8.1 minutes) | 70 of 70 (7.2 minutes) |
| The lens workshop | 48 lines (3.2 minutes) | 49 lines (2.9 minutes) |

**The check decision's counts, corrected.** It expected the observatory one line more and the
workshop four fewer a size. The observatory has two more: the new line runs at the size named
and at the 900 by 1000 window each whole run also uses. The workshop has three fewer at 1600
and four fewer at 1280: of the old pages' four lines, one sat in the part of the jobs that
only the run at 1280 does. One line of each workshop run is the walk's standing note, not a
check.

**A left room's reads, in the whole run.** Leaving the observatory with 12 reads out: 12
ended, none ran on, at both sizes. The workshop's list of lenses then came in 483 and 465 ms
in the run at 1600 (its two windows) and in 639 and 775 ms in the run at 1280.

**A walk's fault, mended in the walk.** On its first whole run at 1600 the institute's walk
failed two lines: a visitor should find "Write report" off in the observatory and "Validate
again" off in the lens workshop. The browser's log held no network error and each line passed
alone. The button comes with the lens's list of cards, which the page asks for 2 to 4 seconds
after arrival, and the walk judged the page once its count of controls held still for 0.7 s.
The walk now waits for the buttons it judges; after that, 64 of 64 at both sizes. No failing
run was caught with the request log on, so the cause is read from the passing runs.

**A fault of mine.** Before the workshop's walk, a search of mine ran over the whole working
folder, the lake and the model included, for about two minutes. WSL's file cache filled, and
the Windows side fell under 1 GB free and paged heavily. The search was stopped; the cache of
the files it had read was let go with a hint per file (nothing read again, nothing changed,
no root used); the walk started once the Windows side read calm twice (7.6 GB free, the disk's
queue near 0). The observatory's walk at 1280 was in its last minutes when the search began,
and passed. From now on a search is kept to tracked files or to named folders.

**The workshop walk's standing note** said the MUD was stopped while it was up; it now says
which walks hold what this one does not.

**Every room pictured again.** The tour took 48 pictures, none marked as missing its state.
Against the copies from before this plan, pixel by pixel: 39 are the same below the bar; nine
differ by 7 to 345 pixels, each cut out and looked at (corner and fold-mark edge pixels, a
chart's edge, one small note's text drawn a fraction differently; no word, count or part
differs). The bars of the 46 pictures that may go on a page were looked at at full size; the
library's two with a preprint's first page were compared by pixel only and stay on this
machine.

### 2027-01-01 21:06 PST: step 6, the check decision

`none (documents)`. What stands in for a test: the near-quote scan over every changed file;
the pages' check (`docs/pages/check.py`), which must show no line of citations, marks or
wording; each skill line that is a command, run once as written; each new README picture
looked at, and each caption read against its picture.

### 2027-01-01 21:06 PST: step 6 done, the records

- **The report:** `docs/testing/reports/new-app-step-13.md`.
- **The README:** its platform section rewritten for the rooms, with seven pictures taken in
  the rooms by a script of their own (`docs/testing/walks/readme-pictures.js`; one small
  preview job). Each was looked at. The app's own README is rewritten for the rooms too.
- **The skills and guides:** every line that named the old pages now names the room (`/app`,
  `/cluster`, `/pipeline`, the pipeline and analysis guides). `/app`'s four `show` lines and
  its line for the lab's preset were each run once as written; a `show` naming `build` opened
  where the viewer was.
- **The design and the roadmap:** the requirements (APP-42, APP-1, APP-5 and ORDER-6 built;
  ORDER-30 new, for this step being planned and carried out without a showing first), the
  design page's sections and logs, the one-MUD page, the roadmap's step 13 and its register.
  The walk's card for notes (L99) is off the design page: it is answered.
- **Left as they are:** the README's six pictures of the old pages in `docs/images/`, which no
  file names now (slice 2's unused images); the project guide, which has no line naming the
  old pages.
- **Suggestions** are in `docs/RECOMMENDATIONS.md` (2027-01-01) and in the report.
- **The scan and the pages' check.** The near-quote scan over every added line and over the new
  files prints nothing; eleven lines of mine were reworded first. The pages' check shows no
  line of citations, marks or wording (all 305 marked lines cited); it still ends on the 25
  older quote lines, as before. The design page builds with one question left, the standing
  last one (L25).
- **The pages:** the design page, the roadmap and the pictures page are sent again. The
  pictures page opens with the route as before, then a new section on the retirement (the bar,
  where the app opens, an axis shown from the lab); its pictures of the rooms are the ones
  taken after the retirement.
- **Committed and pushed** as `822139e`. The pages as sent: the design page v `1798866656-9393`, the
  roadmap v `1798866659-8c04`, the pictures page v `1798866751-9e89`.
