# Step 13 of the new app: retiring the old Layers and Build pages

Related: docs/architecture/plan.md "Now: the new app, room by room" (the roadmap's step 13) and
"The new app's checklist", docs/testing/reports/new-app-step-12.md (the walk's table: every
feature the old pages had, with the room that holds it now; "Lines that go with the old pages"),
docs/plans/walk-cards.md (the plan before this one), docs/design/design.md "The app" and "Rules
for every screen" (the design), docs/design/requirements.yaml (APP-1, APP-6, APP-42, ORDER-6,
WAY-11)

**Status: planned on 2027-01-01, and carried out from the same day without being shown first,
at Andrew's word.**

## Context

The institute's rooms were built beside the old Layers and Build pages. Both pages have been
frozen since 2026-12-20, so that each room could be compared with its original and this step
could delete whole files. The walk of the whole app (step 12) went through the roadmap's
checklist of 39 features and found each one working in its room: nothing the old pages do was
missing from a room. The five changes from the walk's cards are built. What is left is to take
the old pages out, and with them the code that exists only for them.

**Andrew's word of 2027-01-01.** This step is planned and carried out without the plan being
shown to him first. He walks the whole app afterwards, with other finished work, in one
sitting. That sets aside, for this step, the showing of the list of what goes before it goes
[ORDER-6, WAY-11]. The list is still written with a verdict for each item (below) and stands in
the report for his walk. Nothing is lost for good: the last commit that holds the old pages is
`db66c3a`.

It also answers the walk's card L99 (when he walks the app himself): at a time of his own,
once this and other work is done.

## What changes for someone using the app

Each is a change to what the app shows or does, so each is named here with its status.

| # | Before | After | Status |
|---|---|---|---|
| 1 | The app opens on the old Layers page | It opens on the entrance hall | changed; the hall is Claude's choice (the roadmap said only that Layers is the opening page until this step) |
| 2 | The bar has three links: Layers, Build, Institute | It has one, Institute, as it looks and works today | the two go with their pages; nothing new is drawn |
| 3 | `/layers…` and `/build…` are the old pages | Each address leads to the room that took over (the observatory, the lens workshop), with the capture, the lens and the rest of the view kept | new; Claude's. Three studies' figure recipes and other records hold such addresses |
| 4 | A `show` command may name `layers` or `build` | It names `observatory` or `workshop`, or nothing (then it opens where the viewer is, as today) | the two old names go; nothing in the repo sends them once the MUD's one line is changed (5) |
| 5 | In the polysemy lab, `lens show` of a mass-mean axis opens the old Build page | It opens the lens workshop | a fault of the seam, mended here |
| 6 | Walking into the lab while on an old page loads the lab's view on that page | The app follows the character to the lab's page, as it does from every room's page | the old pages' own case goes with them |
| 7 | A room that is left keeps its requests out; the next room's lists wait behind them in the browser | A room that is left drops the reads it still has out | decided by Andrew on 2027-01-01 (L97.3) [APP-42] |

## The list of what goes, with a verdict for each

Every item leaves on purpose. "Held by" names what already does its job; the walk's table
(`docs/testing/reports/new-app-step-12.md`) names the check for each checklist line.

### The two pages and what only they use (13 files, 2,270 lines)

Found by following imports from the app's entry point with and without the two pages.

| What goes | Its job is held by | Needed after? |
|---|---|---|
| `pages/LayersWorkspace.tsx` | the observatory (`pages/Observatory.tsx`, `components/observatory/`): the checklist's 18 lines for Layers | no |
| `components/layers/LayerCharts.tsx` | `components/observatory/FlowsPanel.tsx` | no |
| `components/layers/ColourControls.tsx` | `components/observatory/ViewBar.tsx` | no |
| `components/layers/DetailsPanel.tsx` | `components/observatory/DetailsSide.tsx` | no |
| `components/layers/LowerTabs.tsx` | `components/observatory/TablesPanel.tsx` | no |
| `components/layers/StepControl.tsx` | the observatory's own step control | no |
| `components/charts/SteppedTrajectoryPlot.tsx` | `components/charts/TrajectorySpace.tsx` in `components/observatory/SpacePanel.tsx` | no |
| `pages/BuildWorkspace.tsx` | the lens workshop (`pages/Workshop.tsx`, `components/workshop/`): the checklist's 11 lines for Build | no |
| `components/lenses/LensForm.tsx` | `components/workshop/BuildPanel.tsx` | no |
| `components/lenses/LayerPreview.tsx` | `components/workshop/PreviewPanel.tsx` | no |
| `components/lenses/LensTune.tsx` | `components/workshop/TunePanel.tsx` | no |
| `components/lenses/LensVersions.tsx` | `components/workshop/VersionsPanel.tsx` | no |
| `components/lenses/MassMeanForm.tsx` | `components/workshop/MassMeanPanel.tsx` | no |

What the two old pages could not do goes with them and needs no replacement: Build's form
builds UMAP lenses only, and neither page reads a lens of designed values.

### The shell's cases for the old pages

| What goes | Its job is held by | Needed after? |
|---|---|---|
| The routes `/layers` and `/build` as pages; `/` and unknown addresses leading to Layers | the same addresses as ways into the rooms (change 3); `/` and unknown addresses lead to the hall | the addresses yes, as redirects |
| The bar's Layers and Build links | the Institute link, the jump box, each room's doors | no |
| `presetHere` and `presetPage` (`utils/labPreset.ts`) and the shell's branch that loads a lab's view on an old page | the app following the character to the lab's page, which asks the backend for the lab's view | no |
| The names `layers` and `build` in `showPath` (`utils/rooms.ts`) | `observatory` and `workshop` | no |
| The capture held wherever the page is while the character stands in a lab (`locksCapture`) | the lab's own page holding it (`onLab`): only an old page could be in that state for longer than a moment | no |

### The seam in the MUD, the backend and the lab's file

| What goes | Its job is held by | Needed after? |
|---|---|---|
| `workspace="build"` in the MUD's `lens show` | `workspace="workshop"` | the line yes, with the new name |
| The lab's preset in the MUD's message to the app on entering (the capture, the schema's name, the settings) | the backend's route for a lab's preset, which the lab's page reads | no |
| `clustering_schema` in `data/labs/polysemy_tank.yaml` (twice), in the backend's two models for a lab's file, and in the app's types | `lens` in the same file | no. The legacy schema it names stays on the capture and still opens in the observatory |

### Walk lines and scripts about the old pages

As listed in the walk's report ("Lines that go with the old pages"):

| What goes | Verdict |
|---|---|
| The observatory's walk: the half-line where a `show` from Layers stays in Layers; the closing line that compares refused requests with Layers | go; the first is replaced by a line on the old addresses |
| The lens workshop's walk: four lines on Build as kept, and the words "as Build does" | go |
| The departments' walk: the half-line on walking into the lab from the old Layers page | goes |
| `docs/testing/walks/build-reference.js` | goes: it pictures Build, the original, whose last pictures are kept in `screens/new-app/` |
| In `tour-pictures.js`, the part after the rooms (Layers, Build, Build's two charts) | goes; the pictures already taken stay as the record of the originals |

### Leftovers from the app's first template (on the register for this step)

| What goes | Verdict |
|---|---|
| `src/theme.css`, `src/assets/react.svg` | nothing imports either |
| `src/App.css`: the logo, card and "read the docs" styles, and its rule for `#root` | nothing uses the styles; the `#root` rule restates the browser's own defaults (it once undid the template's centred column), so it is not moved: the rooms pictured are the same to the pixel without it (found in step 4). The file goes |
| The dark default colours in `src/index.css` | the frame paints over them; form controls stop following a dark system setting on a light app. Pictured with a dark setting before and after |
| Rules and declarations nothing uses, each confirmed: `.sidebar-narrow` in `index.css`, and three exports (`EMPTY_LIT`, the controls' `Choice` re-export, `RoomLeftPayload`) | go |

### What stays, on purpose

- **Legacy schemas.** They still open in the observatory, apart from lenses in the picker. Their
  data (7.3 GB in the lake) is Andrew's to keep or remove; nothing in the lake is touched.
- **The view's keys in the address.** Old links keep meaning what they meant.
- **The shared parts in `components/layers/` and `components/lenses/`** that the rooms use
  (the fingerprints, pipes and hubs, node details, the colour legend, the results panels).
  They stay where they are; moving them is a tidy-up with no function, noted as a suggestion.
- **The originals' pictures** in `screens/new-app/` (not tracked), as the record of what the old
  pages looked like.
- **`fitDistance` in `utils/trajectoryScene.ts`.** Only the old 3-D plot called it, and the plan first
  listed it to go. Its tests are the reference for the distance rule that the room's own framing
  uses, so it stays (found in step 1).
- **`docs/testing/walks/observatory-storyboard.js`.** The walk's report listed it with the old
  pages' scripts by mistake: it pictures the observatory, the room, for a critic. It stays (found
  in step 1).
- **`types/jstat.d.ts`.** The plan first listed it to go. The observatory's tables use the
  statistics package for a chi-square, under the spelling `jStat`, and this file is its types. It
  stays (found in step 4).
- **`pipeSelection` in `utils/selection.ts`.** Nothing calls it, and the plan first listed it to
  go. It is the fourth of four helpers that write a selection; the other three are used, and ten
  places write a pipeline's selection by hand. Using it there is a suggestion; removing it would
  take away the one place the rule is written. It stays (found in step 4).
- **The register's slice-2 leftovers** (unused client functions, unused images, the README's
  older wording): they belong to slice 2 [DATA-13].

## A left room's requests [APP-42]

- **Now:** a hook drops a late reply, and the request itself runs on. The browser holds a few
  connections to the backend, so a left observatory's reads keep them and the next room's list
  waits its turn (measured in step 12: under two seconds on a calm machine, about twenty behind
  slow reads).
- **Becomes:** the app's client knows the page it serves. A read (GET) asked by a room's page
  ends when that room is left. Writes (a job started, a version saved) are never ended. The
  frame's own reads (the layout, the roster, the labs' presets, the pickers, the jobs, the jump
  box) use a second client that lasts.
- **How:** `api/pageScope.ts` holds the signal of the page in view; the shell ends it when the
  address's room changes. A room's page is keyed by its room, so a room that is left is always
  a page taken down, and no hook that outlives the change can lose a reply it still wants.
- **Claude's:** only a change of room ends reads. A change of lens inside a room still relies
  on the hooks dropping late replies, as today; ending those too reaches into every hook, and
  is noted as a suggestion.

## What it opens

- The app's source, the frozen pages included (they are deleted), and its tests.
- In the backend: the lab's preset models in `services/institute.py` and their tests. Nothing
  else.
- In the MUD: the lab room's message and the `lens show` line, with their tests. Nothing else.
- `data/labs/polysemy_tank.yaml` (two lines and a comment).
- The walk scripts; pictures under `screens/new-app/`.
- Skills' lines that name the old pages (`/app`, `/cluster`, and one line each in three others).
- This plan's run log and report, the documents, the README and the pages.
- **Closed:** hooks, settings, workflow files, the Makefiles and other config; the lake's data;
  every room's text; the floor plan's file; every paper's and article's file.
- **The model is not loaded.** No capture and no agent run. **Agents:** none.

## Steps

0. **Reading.** Every file on the list and every test that names an old page; the walk lines
   that go; the leftovers confirmed one by one. "Before" pictures: the bar, and the app as it
   opens. The run log written, with step 1's check decision, before any code.
1. **The pages, the routes and the bar.** Changes 1, 2, 3, 4 and 6 in the app; the 13 files
   deleted; the walks' old lines taken out and the new lines written.
2. **The seam.** Change 5 and the lab's preset: the MUD, the backend's models, the lab's file,
   the app's types. Both servers restarted.
3. **A left room's requests** [APP-42].
4. **The leftovers.**
5. **The whole run:** every walk whole at both window sizes on one commit; every room pictured
   again, each picture looked at against the one before.
6. **The records:** the report with the list and what was checked; the README and the app's
   own README; the skills' lines; CLAUDE.md's lines; the design, the requirements and the
   roadmap; the pages; card L99 taken off.

## Check decisions

| Step | Check decision |
|---|---|
| 0 | `none (reading)` |
| 1 | `unit` (the old addresses lead to their rooms with the view kept, before and after the layout has loaded; `/` and an unknown address lead to the hall; the bar holds one link; a `show` with no room named opens where the viewer is and one naming `observatory` or `workshop` opens there; a walk into the lab is followed from any room; written first and seen to fail); `e2e` (walk lines for the same, at both sizes); the app's types, lint, unit suite and build, with the script's size before and after; `capture (for the owner)` |
| 2 | `unit` in the backend (a lab's file with the old key is refused, the repo's own file is read whole; seen to fail first) and the backend's suite; the MUD's integration tests for the lab room's message and `lens show` (changed first, seen to fail); `e2e` (a visitor's `lens show` of a mass-mean axis in the lab opens the lens workshop; the lab's other lines of the departments' walk) |
| 3 | `unit` (a page's read in flight ends when the room is left; a write does not; the frame's read does not; a read asked after leaving is not ended; the error says the room was left, not that time ran out; written first and seen to fail); `e2e` (a walk line: leaving the observatory while it loads ends its reads, and the workshop's list comes within a stated time; seen to fail on the code before) |
| 4 | the app's unit suite and build; `capture (for the owner)`: two rooms pictured before and after, with a light and a dark system setting |
| 5 | `e2e (every walk whole at both sizes on one commit)`, with the app's types, lint, unit suite and build, the backend's suite and the MUD's tests; `capture (for the owner: every room again)` |
| 6 | `none (documents)`; the near-quote scan and the pages' check; each skill line that is a command run once as written |

A failed walk line is read by the standing order: the browser's log for a network error first,
then the line alone, then timed against the backend, then sampled. A read ended by leaving a
room shows in the browser as a cancelled request; the walks count requests the backend
refused, which a cancelled one is not.

## Where the new files go

Names are Claude's.

- `docs/plans/new-app-step-13.md` (this plan), `docs/new-app-step-13.md` (its run log),
  `docs/testing/reports/new-app-step-13.md`
- `frontend/src/api/pageScope.ts` and its test beside it
- the component for the old addresses beside the routes, in `frontend/src/App.tsx`, unless it
  grows past a few lines (then `frontend/src/pages/Moved.tsx`)
- other tests beside what they test
- pictures: "before" ones in `screens/new-app/retirement/`; the tour's in `screens/new-app/tour/`

## How sure

| What | How sure | It rests on | What would raise it |
|---|---|---|---|
| Nothing the old pages do is missing from a room | 90% | the walk's table of 39 lines, each with a check in its room, run whole on 2027-01-01 | Andrew's own walk |
| The 13 files are all that only the old pages use | 90% | imports followed from the entry point with and without the two pages; no test imports any of them | the types' check and the build in step 1 |
| No shared part keeps a branch only the old pages took | 70% | exports were checked (one goes); props and branches were not read one by one | step 0's reading of each shared part's callers; the types' check flags unused props only in part |
| The old addresses can lead to their rooms with the view kept | 90% | the rooms read the same keys from the address; the shell already hands the layout to pages | step 1's unit tests |
| The seam is as small as it reads | 80% | the MUD's two places and the backend's two models were read; their tests were not | step 2, tests first |
| Ending a left room's reads breaks no page | 75% | every hook already drops a late reply; a page keyed by its room is taken down whole. Keying resets what a page held outside the address when going between two rooms of one kind | step 3's tests, then every walk whole |
| The walks still serve with their old lines out | 85% | the lines are named in the walk's report | step 5 |
| The script gets smaller | 80% | 2,270 lines leave; the charts they drew with are shared and stay | the build in step 1 |
| The leftover styles change nothing one sees on a light system | 85% | the frame sets its own colours | step 4's pictures |

The weakest link is a shared part keeping a branch for the old pages. Step 0 reads the callers
of each part the rooms share with the old pages before anything is deleted. If keying a page
by its room resets something a reader would miss, that page is left unkeyed and its hooks are
checked one by one instead.

## Verification

At the plan's end, on one commit: the app's types, lint, unit suite and build; the backend's
suite; the MUD's tests through its Makefile; all seven walks whole at both sizes on a quiet
machine with the MUD up; every room pictured again and looked at; the report with the list,
each change before and after, what was not tested and why.

## What this plan will not test, known now

- **A researcher's view.** Live checks never log in as a researcher.
- **A capture or an agent's run.** The model stays unloaded.
- **Windows smaller than 1280 by 800** [APP-39].
- **The presses that start analysts** (Save, Write, Ask, the analysts' test).
- **A built app served as files.** The walks use the development server; the build is made and
  measured, not walked.

## Decisions this plan touches

- Andrew's word of 2027-01-01: this step without a showing first; his walk afterwards. It
  answers L99.
- The current app retires once every feature has been walked in the new one, with the list of
  what goes [ORDER-6]; a deletion comes with a verdict for each item [WAY-11]: the list and
  the verdicts are kept; the showing first is set aside for this step by his word.
- Everything the app did comes back in the rooms [APP-1, APP-6]: the walk's table is the
  record.
- A left room drops its requests [APP-42]: built here.
- The view's state lives in the address; deep links [ARCH-5]: kept, and old addresses keep
  working.
- Agents are the main users of every tool [LENS-59]: the `show` command's room names are in
  the `/app` skill; its lines are brought up to date and run.
- Layers and Build frozen until this step: ended here.
- Lake data is never deleted without Andrew's yes: kept; nothing in the lake is touched.

## Not in this plan

The legacy schemas' data; the throwaway lenses and old captures that are Andrew's to remove;
slice 2's leftovers; moving the shared parts out of `components/layers/`; ending superseded
reads inside a room; a new look for the bar; the vocabulary set's capture; any new feature.
