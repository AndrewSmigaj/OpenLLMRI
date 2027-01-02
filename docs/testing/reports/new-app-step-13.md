# Report: step 13 of the new app, the old pages retired (2027-01-01)

Related: docs/plans/new-app-step-13.md (the plan, with the list of what went and a verdict
for each item), docs/new-app-step-13.md (the run log), docs/testing/reports/new-app-step-12.md
(the walk's table: every feature the old pages had, with the room that holds it now),
docs/testing/reports/walk-cards.md (the whole run before this one), docs/design/design.md
"The app and its rooms" and "Rules for every screen" (APP-42, ORDER-6, ORDER-30),
docs/architecture/plan.md "The old pages' retirement: the plan" (the roadmap),
docs/testing/walks/ (the walks)

The app's first two pages, Layers and Build, are gone. Every job they did has a room: the
observatory reads a lens and the lens workshop makes one. On 2027-01-01 Andrew had this step
planned and carried out without the plan or its list of what goes shown to him first; he
walks the whole app afterwards, with other finished work [ORDER-30]. This report is what he
would have been shown: the list with a verdict for each item, each change before and after,
what was checked, and what was not. All seven steps of the plan are done.

Nothing is lost for good: the last commit that holds the old pages is `db66c3a`.

Commits: `a7f0409` (the pages, the routes and the bar), `5009087` (the seam in the MUD, the
backend and the lab's file), `31b9de0` (a left room's reads), `3bcc278` (the leftovers of the
first template). The whole run below is on `3bcc278`.

## What changed for someone using the app, before and after

Pictures are under `screens/new-app/` (not in the repository). "Before" is the tour's picture
of 17:35 PST, copied to `screens/new-app/retirement/` before anything changed.

| # | Before | Now | Status | Pictures |
|---|---|---|---|---|
| 1 | The app opened on the old Layers page | It opens on the entrance hall | changed (waiting for a decision): the hall is Claude's choice | `institute/walk/opens-on-the-hall-1600.png`, `-1280` |
| 2 | The bar had three links: Layers, Build, Institute | It has one, Institute, looking and working as before | the two went with their pages; nothing new is drawn | the same pictures; before: `retirement/01-entrance-hall-1600.png` |
| 3 | `/layers…` and `/build…` were the old pages | Each address leads to the room that took over (the observatory, the lens workshop), with the capture, the lens and the rest of the view kept | new; Claude's. Three studies' figure recipes and other records hold such addresses | the institute's walk line |
| 4 | A `show` command could name `layers` or `build` | It names `observatory` or `workshop`, or nothing (then it opens where the viewer is) | the two old names went; nothing in the repo sends them | the observatory's walk line |
| 5 | In the polysemy lab, `lens show` of a mass-mean axis opened the old Build page | It opens the lens workshop, and the character follows the page there | a fault of the seam, mended | `departments/walk/lab-guest-axis-in-workshop-1280.png` |
| 6 | Walking into the lab while on an old page loaded the lab's view on that page | The app follows the character to the lab's page, as from every room's page | the old pages' own case went with them | the departments' walk lines |
| 7 | A room that was left kept its requests out; the next room's lists waited behind them | A room that is left ends the reads its page still has out | changed (approved, 2027-01-01, L97.3), built [APP-42] | measured below |

**Change 7, measured.** Leaving the observatory by the jump box while it loads the agent run
(the capture whose reads take longest), with twelve reads out:

| | Reads ended | The lens workshop's list came in |
|---|---|---|
| The code before, at 1600, 1280 and 900 by 1000 | 0 of 12 | 2,242, 2,411 and 1,708 ms |
| The new code, the line alone | 12 of 12 | 465, 465 and 617 ms |
| The new code, in the whole run | 12 of 12 | 483 and 465 ms (the run at 1600), 639 and 775 ms (the run at 1280) |

Twelve, not six: the development server asks each read twice. The walk's bound is 6,000 ms.
The twenty seconds once seen behind slow reads (2026-12-27) were not reproduced on this
machine today, before or after.

## The list of what went, with a verdict for each

Every item left on purpose. The plan holds the full tables; this is their substance.

| What went | Its job is held by | Needed after? |
|---|---|---|
| The two pages and the eleven components only they used (13 files, 2,270 lines): `pages/LayersWorkspace.tsx`, `pages/BuildWorkspace.tsx`, five files of `components/layers/`, five of `components/lenses/`, `components/charts/SteppedTrajectoryPlot.tsx` | the observatory and the lens workshop, file for file (the plan's table), by the walk's table of 39 features | no |
| The routes `/layers` and `/build` as pages; `/` and unknown addresses leading to Layers | the same addresses as ways into the rooms (`pages/Moved.tsx`); `/` and unknown addresses lead to the hall | the addresses yes, as ways in |
| The bar's Layers and Build links | the Institute link, the jump box, each room's doors | no |
| `presetHere`, `presetPage` and the shell's branch that loaded a lab's view on an old page | the app following the character to the lab's page, which asks the backend for the lab's view | no |
| The names `layers` and `build` in a `show` command | `observatory` and `workshop` | no |
| `locksCapture`: the capture held on whatever page was open while the character stood in a lab | the lab's own page holding it (`onLab`); only an old page could stay in that state | no |
| `workspace="build"` in the MUD's `lens show` | `workspace="workshop"` | the line yes, with the new name |
| The lab room's own message to the app on entering (the capture, the schema's name, the view's settings) | the backend's route for a lab's preset, which the lab's page reads; the lab says where the character is, as every room does | no |
| `clustering_schema` in the lab's file (twice), in the backend's two models for a lab's file, and in the app's types | `lens` in the same file. The legacy schema it named stays on the capture and still opens in the observatory | no |
| Walk lines about the old pages: the observatory's half-line and closing comparison, the workshop's four lines, the departments' half-line; `build-reference.js`; the tour's ten pictures of the old pages | the rooms' own lines; the originals' last pictures are kept in `screens/new-app/retirement/` | no |
| The first template's leftovers: `src/App.css`, `src/theme.css`, `src/assets/react.svg`, the dark default colours and two unused rules in `src/index.css`, three exports nothing used (`EMPTY_LIT`, the controls' `Choice` re-export, `RoomLeftPayload`) | nothing used them; the rooms set their own colours | no |

What the two old pages could not do went with them and needs no replacement: Build's form
built UMAP lenses only, and neither page read a lens of designed values.

**Six corrections to the list, found while building.** The plan first listed each to go:

| Item | Verdict | Why |
|---|---|---|
| `fitDistance` (`utils/trajectoryScene.ts`) | stays | only the old 3-D plot called it, but its tests are the reference for the distance rule the room's own framing uses |
| `docs/testing/walks/observatory-storyboard.js` | stays | the walk's report had listed it with the old pages' scripts by mistake: it pictures the observatory, the room |
| `locksCapture` | goes, added to the list | found in step 1: only an old page could be in the state it served |
| `types/jstat.d.ts` | stays | the observatory's tables use the statistics package for a chi-square under the spelling `jStat`; the first search looked for the lower-case name |
| `pipeSelection` (`utils/selection.ts`) | stays | nothing calls it, but it is the fourth of four helpers that write a selection, and ten places write a pipeline's selection by hand |
| The `#root` rule of `App.css` | goes, not moved | every line of it restated the browser's default |

**What stays, on purpose:** legacy schemas, which still open in the observatory (their 7.3 GB
in the lake are Andrew's to keep or remove; nothing in the lake was touched); the view's keys
in the address, so old links keep meaning what they meant; the parts in `components/layers/`
and `components/lenses/` that the rooms use; the originals' pictures; slice 2's leftovers.

## Check decisions, as carried out

| Step | Check decision | Carried out |
|---|---|---|
| 0 Reading | none (reading) | imports followed from the entry point with and without the two pages; every export and every shared part's options read against the rooms' calls |
| 1 The pages, the routes and the bar | unit, written first; e2e; types, lint, suite, build; pictured | 12 tests failed first as meant; walk lines at both sizes; the opening page pictured and looked at |
| 2 The seam | backend unit and the MUD's tests, changed first; both suites; e2e as a visitor | 3 backend tests and 3 of the MUD's failed first as meant; both servers restarted; seven guest lines at both sizes |
| 3 A left room's reads | unit, written first; an e2e line seen to fail on the code before | four tests failed first, each for its own reason; the walk line failed on the old code at three window sizes and passed on the new |
| 4 The leftovers | suite and build; two rooms pictured before and after, light and dark | compared pixel by pixel |
| 5 The whole run | every walk whole at both sizes on one commit; suites; every room pictured again | below |
| 6 The records | none (documents); the scan and the pages' check; skill lines that are commands run as written | below |

## What ran, with results

**Before each commit of code:** the app's types (`tsc -b`) and lint clean; the MUD's static
gate passed (its scripted-bot smoke was not run: it plays what these changes do not touch).

**Tests seen to fail first:** step 1's twelve (the routes 5, the shell 1, the rooms' rules 4,
the bar 2); step 2's three in the backend and three in the MUD; step 3's four, and its walk
line on the code before.

**On commit `3bcc278`:**

| Suite | Result |
|---|---|
| The app's unit suite | 815 tests in 75 files, all passing (797 in 73 before this plan) |
| The app's types, lint and build | clean; the script is 3,004 kB, 922 kB compressed (3,080 kB before) |
| The backend's suite | 461 passed, 1 expected failure |
| The MUD's integration tests | 148 passed |

**The whole run,** the backend without the model, the MUD up, the machine read before each
walk (WSL's load, the other sessions' locks, and the Windows side's free memory, paging and
disk queue):

| Walk | Lines a run | 1600 by 900 | 1280 by 800 | Against the run before |
|---|---|---|---|---|
| The institute | 64 | 64 passed | 64 passed | one more: the opening page, the old addresses and the bar |
| The departments | 39 | 39 passed | 39 passed | one more: `lens show` of an axis in the lab |
| The simulation rooms | 24 | 24 passed | 24 passed | the same |
| The library | 18 | 18 passed | 18 passed | the same |
| The descriptions | 31 | 31 passed | 31 passed | the same |
| The observatory | 70 | 70 passed | 70 passed | two more: the line on leaving the room, which runs at the size named and at the 900 by 1000 window this walk also uses |
| The lens workshop | 48 and 49 | 48, none failed | 49, none failed | three fewer at 1600 and four at 1280: the old pages' four lines, one of which ran in the part of the jobs that only the run at 1280 does. One line of each run is the walk's standing note that it walks no visitor; the institute's walk does |

**Requests refused** were the ones the walks ask for on purpose, and no others: the
simulation rooms' three (a run, a scenario and a set that do not exist); in the workshop the
axes of a lens that has none (404) and a validation the walk itself breaks (500, the walk's
own reply). A read ended by leaving a room shows in the browser as a cancelled request, not
a refused one, and the observatory's walk counts 0 refused.

**Every room pictured again:** the tour took its 48 pictures (23 rooms and the library's second
view, at both sizes), none marked as missing its state, with no request refused and no error.
Each was compared pixel by pixel with its copy from before this plan
(`screens/new-app/retirement/`). Below the bar, 39 are the same to the pixel. The other nine
differ by 7 to 345 pixels, and each difference was cut out and looked at, before over after:
edge pixels of rounded corners and fold marks on the departments' boards, a chart's edge in
the observatory and the lab, and at 1280 the small "95% drawn" note drawn a fraction of a pixel
differently. No word, count or part differs. The bars differ in every picture, as meant: the
46 that may go on a page were looked at at full size, one under the other, and each shows the
Institute link alone, the jump box, the room's name and, in the three lens rooms, the pickers,
which sit further left than before. The library's two pictures that show a preprint's first
page stay on this machine and were compared by pixel only. The hall at 1600 was also looked at
whole. The others were not each looked at whole again: below the bar, the comparison by pixel
stands in for that.

**Step 4's pictures** (the entrance hall and the lens workshop at 1280 by 800, before and
after, compared pixel by pixel): with a light system setting no pixel differs in either
room; with a dark one no pixel differs in the workshop, and 635 differ in the hall, all in
one place (below, "Faults met").

**Step 6:** the `/app` skill's four `show` lines were each run once as written, with
the tank capture and its saved lens filled in, against the open app, and the page followed
each: with no workspace named, from the hall, to the observatory at the layer and node named;
`workshop` with two panels open; `workshop` with the layers at a glance; `observatory` with its
layer and node. A fifth, naming `build`, opened where the viewer was (the observatory). The
skill's line for the lab's preset answered with `lens: tank-k5-n15` and no `clustering_schema`.
The other changed skill lines are wording, with no command in them. The README's seven
pictures were taken in the rooms by `docs/testing/walks/readme-pictures.js` (one small preview
job, on the animal capture) and each was looked at; none shows a private detail. Its sentence
about the single-word lens was checked against the pictured lens's own axes analysis (the
nodes' held-out kappa for concreteness is 0.67 to 0.90 over the layers, above every other
attribute's). The near-quote scan and the pages' check are in the run log's last entry.

## Faults met on the way, with a verdict each

| What | Verdict |
|---|---|
| The institute's walk failed two lines at 1600 on its first whole run: a visitor in the observatory should find "Write report" off, and in the lens workshop "Validate again" | the walk's fault, mended in the walk. The browser's log held no network error; each line passed alone; with the guest's tour in front the first failed once and then passed three times. The button waits for the lens's list of cards, which the page asks for 2 to 4 seconds after arrival, and the walk judged the page once its count of controls held still for 0.7 s. The walk now waits for the buttons it judges. By hand the page showed the button on four arrivals of four. No failing run was caught with the request log on, so the cause is read from the passing runs |
| Under a dark system setting, the hall's first door entry ("outside (the front door)") was white on a white header | a fault older than this plan, mended by step 4: the entry sets no colour of its own and took the first template's white. It reads now (`retirement/leftovers/diff-hall-dark.png`) |
| The departments' new guest lines were each first worded wrongly (one expected the lab's preset lens after walking out and back, one read the terminal's answer after it had folded) | the lines' fault; the app follows its standing rules (a lab keeps a view of its own capture; choosing a room folds the terminal). Both lines now check what the rules say |
| For a minute while step 3 was written, the open page logged an error (the client named the page's signal before its import was added) | mine, and gone with the import; every such line in the browser's log comes before the walk line's run |
| Three older unit tests stood in for the frame's reads through the page's client | the tests' stand-ins, moved to the frame's client |
| Before the workshop's walk, a search of mine ran over the whole working folder, the lake included, for about two minutes. It filled WSL's file cache; Windows was left with under 1 GB free and paged heavily | mine. The search was stopped and the cache of the files it had read was let go (a hint per file; no file was read or changed). The walk started once the Windows side read calm twice (7.6 GB free, the disk's queue near 0). The observatory's walk at 1280 was in its last minutes when the search began, and passed |

## What was not tested, and why

- **A researcher's view.** Live checks never log in as a researcher. Unit tests hold the
  controls on for one.
- **A capture or an agent's run.** The model stays unloaded.
- **Windows smaller than 1280 by 800** [APP-39], but for the observatory's own lines at 900
  by 1000.
- **The presses that start analysts** (Save, a report's Write button, Ask, the analysts' test).
- **The built app served as files.** The walks use the development server; the build was made
  and measured, not walked.
- **The browser's own scrollbars and the pickers' opened lists under a dark system setting.**
  They followed the system before and are light now; neither shows in step 4's pictures.
- **How long an ended read keeps the backend busy.** The backend still finishes a read that
  the browser ended; what is freed is the browser's connection. Not measured.
- **A change of lens inside a room.** Its late replies are dropped by each part, as before;
  the requests themselves run on (a suggestion below).
- **The failing case of the institute's two lines, with the request log on.** It did not
  happen again while the log was on.
- **The README as GitHub draws it.** Its pictures were looked at as files, not on the site.
- **Each tour picture by eye, whole.** Below the bar the pictures were compared by pixel with
  the ones looked at in the whole app's walk; the bars and the nine small differences
  were looked at.

## Claude's own particulars

Each is a choice made while building, for Andrew's look on his walk.

1. **The app opens on the entrance hall.** The roadmap said only that Layers was the opening
   page until this step.
2. **The old addresses lead on.** `/layers` goes to the observatory and `/build` to the lens
   workshop, with the view kept, so that links in the studies' records keep working.
3. **A `show` naming `layers` or `build` is read as naming nothing,** and opens where the
   viewer is.
4. **`lens show <axis>` in the lab takes the page and the character to the lens workshop,**
   and folds the terminal, as choosing any room in the app does. Before, it opened the old
   Build page and the character stayed in the lab.
5. **Only a change of room ends reads.** Changing the lens or the view inside a room ends
   nothing.
6. **A room's page starts afresh in every room.** Two things show: the scientists' cards in a
   department start folded in each department (before, walking from one department's page to
   the next kept them as they were), and each simulation room reads the scenario library
   again (before, once).
7. **An ended read says so:** its error reads that the room was left, not that the backend
   timed out. Nothing shows it today, since the page that asked is gone.
8. **The root stylesheet is light whatever the system's setting.** The rooms already set
   their own light colours; only the hall's first door showed the difference.
9. **The observatory's closing walk line** now says that nothing is refused there but what
   is not worked out yet; it compared with Layers before.
10. **The lab's file has one name for its lens.** A lab file that still holds
    `clustering_schema` is refused by the backend, with the key's name in the error.
11. **The README's pictures are of the rooms,** and one more opens the section: the entrance
    hall. Its text on the platform is rewritten for the rooms, keeping every claim it made.
    The axes picture shows the tuned single-word lens, the one that has the analysis; the
    validation picture folds the list of lenses, so that earlier walks' throwaway lenses do
    not show; the colour picture is taller, so that the fingerprint shows under the report.
12. **The README's six pictures of the old pages stay in `docs/images/`.** No file names them
    now. This plan's list does not hold them, and it leaves unused images to slice 2.

## Suggestions, none built

- Remove the README's six pictures of the old pages with slice 2's unused images
  (`app-layers-tank.png`, `app-layers-lit-path.png`, `app-build-validation.png`,
  `app-build-axes.png`, `app-build-preview.png`, `app-colour-fingerprint.png`): each has its
  replacement, taken in the rooms.
- Keep one mass-mean axis on the tank capture. The walk line for `lens show` of an axis uses
  one, and the only two today are throwaway lenses of earlier walks; once those are removed
  the line reports "not run".
- The Institute link's look, now that it stands alone in the bar.
- Move the parts the rooms share out of `components/layers/` and `components/lenses/`, whose
  names are the old pages'.
- End superseded reads inside a room too (a change of lens), which reaches into every part
  that reads.
- Use `pipeSelection` in the ten places that write a pipeline's selection by hand.
- Give the root, and the hall's first door entry, the app's own ink colour; the default is
  still the first template's.
- On arrival in the observatory the capture's list of lenses is asked for six times in
  development (three in a built app, by the count of parts that ask), and the list of cards
  only after the late ones, 2 to 4 seconds in. One shared read would bring the report's
  button sooner.
- Load each room's part of the script when the room is opened. The script is 3,004 kB; the
  old pages' leaving took 76 kB off it.
