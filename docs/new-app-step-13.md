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

Steps 0 and 1 done. Step 2 in hand.

## In flight

Step 2, the seam: its check decision is the last entry; the tests come first.

## Checklist

- [x] 0. Reading; the "before" pictures
- [x] 1. The pages, the routes and the bar
- [ ] 2. The seam: the MUD, the backend's models, the lab's file
- [ ] 3. A left room's requests [APP-42]
- [ ] 4. The leftovers
- [ ] 5. The whole run; every room pictured again
- [ ] 6. The records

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

