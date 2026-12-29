# Report: the new app, step 8 (the departments and the polysemy lab)

Related: docs/plans/new-app-step-8.md (the plan), docs/new-app-step-8.md (the run log),
docs/testing/walks/departments.js (the walk), docs/architecture/plan.md "The new app" (the roadmap),
docs/design/design.md "The app and its rooms" (the design)

2026-12-29. Approved on 2026-12-28 by Andrew's answers to L75, L76 and L77 on the design page,
and built that day in five commits (`954be7c`, `3368991`, `f5c9360`, `85d048e`, `40c57d0`). On
2026-12-29 he answered L78 in chat, and the lab's commands in the MUD were mended (`2f67467`);
the walk and this report followed the same day. Every commit is pushed. No agents were used:
each step was small enough to do directly.

## What changed

- **A department has a page** (`/rooms/linguistics`, `/rooms/mech_interp`, `/rooms/alignment`,
  `/rooms/discordant`; one page, `pages/Department.tsx`, serves the four). Along the top, who is
  working there, named on one line that opens to their cards. On the left its four boards, as
  lists that fold: its studies, the open questions (those of its studies not finished), the
  findings proposed (the lines of its ledgers still waiting as proposed) and its recent results
  (the newest lenses on its studies' captures, each with its date and best held-out score, L76),
  and under them the doors to its own rooms. On the right the study chosen, in the panel the
  studies room uses: a capture opens in the lens workshop and a lens in the observatory, already
  chosen. The page only reads. Status: new (approved, 2026-12-28).
- **The polysemy lab has a page** (`/rooms/polysemy_lab`, `pages/Lab.tsx`). It reads the lab's
  capture through the saved lens `tank-k5-n15` (L77) in the observatory's view, in linguistics'
  colour, with the capture locked and the lens free. It opens the same whether the MUD is
  running or closed. The original was the Layers page opened on the lab's preset from inside the
  MUD only, on the legacy schema of April. Status: changed (approved, 2026-12-28).
- **The observatory's body is one component** (`components/observatory/LensReading.tsx`), used
  by the observatory and the lab, so the two cannot drift.
- **The shell's part** (`utils/rooms.ts`, `utils/labPreset.ts`, `hooks/useLabPresets.ts`,
  `pages/MUDApp.tsx`, `components/shell/TopBar.tsx`): the labs' presets are read once from the
  backend; on a room page, walking into the lab opens the lab's page; a `show` of the lab's
  capture that names no page stays in the lab, one of another capture opens in the observatory;
  the capture is locked on a lab's page. On Layers and Build, walking into the lab loads the old
  preset there, as before.
- **The backend gained one read-only route,** `GET /api/institute/labs/<room id>`, which serves
  the preset file the layout names for a lab; nothing else in the backend changed.
- **The lab's preset file** (`data/labs/polysemy_tank.yaml`) gained `lens: tank-k5-n15`; its two
  `clustering_schema` fields stay for the old pages.
- **In the MUD** (opened by L78's answer, for these lines only): the lab's `lens show <name>`
  and a finished `lens build` no longer name the Layers page for a lens with nodes, so the app
  opens the lens where its reader is; `lens` on its own names the saved lens. A mass-mean axis
  still opens in Build.
- **Not touched:** the Layers and Build pages and the forms only Build uses; the rest of the
  MUD; hooks, settings and workflow files.

## Check decisions, as carried out

| Step | Decision in the run log | Carried out |
|---|---|---|
| 0 Reading and design | `none` | the pages as they stood pictured at both sizes; nine particulars written down before any code |
| 1 The preset's route | `unit`; the backend's whole suite | six new tests, the guard against a file outside `data/labs` shown failing once; 428 passed and 1 expected failure |
| 2 The boards' rules | `unit` against the real replies | eleven tests on fixtures copied from the running backend; three rules switched off in turn, three tests failed |
| 3 The department's page | `unit`; `capture (for the owner)` | eleven tests of the page; twenty pictures at both sizes, ten put on the pictures page |
| 4 The lab's page and the shell | `unit`; `capture (for the owner)` | 29 tests on the lab's real preset reply; six rules switched off in turn, each caught; five pictures beside Layers |
| The mend (L78) | `unit`, shown failing first; the MUD's static gate; live in the walk | the MUD's test changed first and seen failing (2 of 3), then 27 passing with the institute's; the static gate; live as a guest |
| 5 The walk and the records | `e2e` at both sizes, then the two older walks whole | below |

## What ran, with results

**The departments' walk** (`docs/testing/walks/departments.js`), in a real browser against the
running backend, at 1600 by 900 and 1280 by 800. What each board must list is counted in the
walk from the backend's own replies and compared with the page.

- **With the MUD up: 37 of 37 lines pass at each size.** No request was refused and no page
  error was logged.
  - Each of the three departments with studies, eight lines: who is working there and the four
    counts; each board's rows in the backend's order (the studies, the questions with each
    study's status, the proposed lines, the recent results newest first with the newest one's
    date, score and capture, all of them on asking, each a link to the lens workshop); every
    study opened in turn, with every capture's and every lens's link read; one capture followed
    into the lens workshop and one lens into the observatory, each found chosen in the top bar;
    a question and a finding opening their study, the finding's ledger line marked, in view and
    kept when the page is loaded again; a recent result followed into the lens workshop; a note
    read in place, the study's link to the studies room, and another department's study sent
    there; the doors, the scientists' cards opened and folded, and the link to the cold storage
    room.
  - Discordant studies, two lines: nobody on duty, four empty boards, and the page saying so.
  - The lab with nobody logged in, five lines: its own view opened from the backend's preset,
    the capture locked, the lens free, the terminal folded; another capture's view replaced and
    another lens of its capture kept; the lens changed from the top bar in place, and the lab's
    own lens back when none is chosen; a `show` of its capture staying, one naming the
    observatory or another capture opening there; the door from linguistics.
  - As a guest in the MUD, six lines: a visitor connects in the entrance hall and walks through
    the two corridors (the app stays, they have no page) into linguistics (the app follows);
    walking into the lab opens the lab's page on `tank-k5-n15` with the terminal left open and
    both pickers locked for a visitor; `lens` names `tank-k5-n15`; `lens list` lists the
    capture's lenses; `lens show tank-k5-pca50` and `lens show tank_polysemy_k6_n20` open on the
    lab's page; `lens build` tells a visitor that only researchers build; an unknown lens is
    refused in words; walking out leaves the lab; and from the old Layers page, walking in
    loads the April schema on Layers, as it did.
- **With the MUD closed** (its containers stopped): the lab's five lines pass at each size, and
  the guest's lines are reported as not run.
- **The counts the page and the backend agree on:** linguistics 4 studies, 4 open questions, 14
  findings proposed, 16 recent results; general mechanistic interpretability 4, 3, 15, 52;
  alignment 3, 2, 3, 6; discordant studies none. Three scientists are on duty in each of the
  first three.
- **The walk shown failing once:** with the rule that leaves finished studies out of the open
  questions switched off, mechanistic interpretability's two board lines failed (the page said
  4 where the backend holds 3, and named the finished study); with the rule back they pass.
- 46 pictures in `screens/new-app/departments/walk/`.

**The older walks, whole, after the shell's changes** (the observatory's body became a shared
component and the shell's rules for following a room changed, so both rooms were walked again):

- **The observatory's walk** (`docs/testing/walks/observatory.js`): 56 of 56 lines at each
  size, the hall's map at three sizes, and the count of refused requests against Layers; no
  request refused, no page error.
- **The lens workshop's walk** (`docs/testing/walks/workshop.js`): at 1600 by 900, 50 lines
  pass and one is not walked (a visitor's controls and a command from the MUD: the MUD was
  stopped for this walk; the departments' walk covers a visitor in the MUD). At 1280 by 800,
  52 lines pass and the same one is not walked, on the second whole pass (the first is the
  next point). That is 102 lines passing over the two sizes, as at the last plan's close.
  The six refused requests are the ones the walk means to see (the axes analysis
  not yet run, the failure it plants in one panel, and four refusals in words for a lens of
  designed values). The walk reuses the throwaway lenses earlier runs left and started no new
  one.
- **One line failed on the first 1280 pass, and the cause was outside the app.** "The 3-D view
  of a PCA lens does not say what its distances mean" failed after a 30-second wait. The
  browser's log shows five of the app's own files refused with `net::ERR_NETWORK_CHANGED` at
  that moment (the machine's network changed while the page was loading), so the page never
  came up. The machine was quiet (load between 1 and 2). Run alone the line passed three times of
  three, and the whole pass was run again.

**The plan's closing checks** (2026-12-29, after the last change to any code):

- the app: types and lint clean, 669 unit tests in 61 files passing, the build made;
- the backend: lint clean, types clean (101 files), 428 tests passing and 1 expected failure;
  no backend code changed after the preset's route.

**The MUD.** Its static gate passed before each commit that touched code and again at the
plan's close. The lab's and the institute's integration tests: 27 passed. Its live smoke was
not run at the close: the containers were stopped again after the walk, as they were found.

## Actions for agents

Everything the two pages show comes from routes an agent can call [LENS-59]. What the page does
beside the route or command, and the skill operation that carries it:

| On the page | Route or command | Skill operation |
|---|---|---|
| a department's studies, open questions and findings proposed | `GET /api/studies`: each study's `department`, `status`, `question` and `ledger` | `/app` OP-5 (new) |
| its recent results | `GET /api/sessions/SID/lenses` for each capture of its studies: `created_at`, `validation.best` | `/app` OP-5, `/cluster` OP-L3 |
| who is working there | `GET /api/institute/roster`: `where` gives each person's room | `/app` OP-5 |
| a study's note read in place | `GET /api/studies/STUDY_ID/notes?path=` | none yet |
| open a study's capture in the lens workshop, or its lens in the observatory | `POST /api/commands`, verb `show`, with `workspace` | `/app` OP-1 |
| open the department's page on a study, a note or a ledger line | the address: `/rooms/DEPARTMENT?study=`, `&note=`, `&line=` | `/app` OP-5 |
| the lab's preset | `GET /api/institute/labs/polysemy_lab` | `/app` OP-6 (new) |
| another lens in the lab | `POST /api/commands`, verb `show`, with the lab's capture and no `workspace`, to an app standing on the lab's page | `/app` OP-1 and OP-6 |
| in the MUD's lab: what it shows, its lenses, show one, build one | `lens`, `lens list`, `lens show <name>`, `lens build …` (a build is `POST /api/commands`, verb `build`) | `/app` (its first section and OP-2) |

The `/app` skill gained OP-5 and OP-6, each command run as written against the running backend,
and its lines on where a `show` opens now cover a lab's page. One action has no skill operation
yet: reading a study's note by its route (a suggestion below).

## What the walk found, and what was done

- **Nothing wrong in the app.** Every line that failed on the walk's first run was the walk's
  own: it looked for the capture picker by a label that also matches another element in the
  lens workshop, and it typed the guest's first line before the MUD's welcome stood on the
  screen (the terminal connects twice on a fresh page). Both are mended in the walk, which now
  waits for the page's own state in each case.
- **The terminal connects twice when a page is first loaded** (connected, then connecting and
  connected again within a second). It is older than this plan and does no harm to a person,
  who types later than that; left as found and listed below.
- **At 1280 wide, with a visitor's chip in the top bar, the bar's last label is cut at the
  window's edge.** This is the known cut of the top bar at that width, one chip worse.
- **A walk cannot tell a page that never loaded from a failed check.** On the workshop's first
  1280 pass the browser lost five of the app's own files to a change in the machine's network,
  and the walk reported the check's own message. The walks leave "Failed to load resource" lines
  out of what they report (the refusals they mean to see are such lines), so the cause was found
  only in the browser's log. A suggestion below.
- **A board's dates are the day in universal time.** A lens built on the evening of 28 December
  Pacific time reads 2026-12-29.

## Particulars decided while building, Claude's to answer for

None of these was in the plan as put to Andrew; each is as built and waits for his look.

From the reading and design step:

1. The first picture came from the page itself, not from a drawing before it.
2. "Working here" starts folded, its title line naming each scientist on duty; opened, it shows
   the cards and the page scrolls as one.
3. The boards' column is a little wider than the studies room's list. Studies starts open and
   the other three folded, with their counts. The fold states are the page's own; the address
   keeps the study, the note and the ledger line.
4. Recent results lists the lenses on the captures of the department's studies, newest first,
   each with its capture, its date and its best held-out kappa with the layer and the axis, or
   "not validated"; legacy schemas are left out; the first eight show, with a line that shows
   them all; each opens in the lens workshop.
5. A study whose file cannot be read is on no board; the boards say how many there are and
   point to the studies room.
6. The preset's route is asked by the lab's room: `GET /api/institute/labs/<room id>`.
7. The preset file gained the one field `lens`; its `clustering_schema` fields stay for the old
   pages.
8. The observatory's body became a shared component.
9. A `show` from the lab's page that names the lab's capture opens there; another capture's
   opens in the observatory.

From building the department's page:

10. A finding on the board opens its study with its ledger line outlined, in place of a page
    for one finding.
11. The study's panel carries a link that opens the same study in the studies room.
12. A study named in the address that belongs to another department, or whose file cannot be
    read, gets one line pointing to the studies room.
13. Opened, the scientists' cards push the boards below them.

From building the lab's page:

14. Walked into through the terminal, the lab leaves the terminal as it is, as the observatory
    and the lens workshop do; opened by a link or the map, it folds it. The original folded the
    terminal whenever the lab was entered.
15. A view of the lab's capture is kept only with a lens named; a link that names the capture
    alone opens the lab's own lens.
16. Choosing no lens in the top bar while in the lab brings back the lab's own view.
17. A lens the capture's list does not hold is asked for as a lens, and the view says what it
    cannot load; the old code took an unlisted name for a legacy schema.

Removed with the lab's placeholder: its "Open Layers" button. Layers and Build stay in the top
bar.

## What was NOT tested, and why

- **`lens build` from the lab's page, live.** It starts a job and leaves a lens on the tank
  capture; the show it sends when the build ends is the same call as `lens show`'s, held by the
  MUD's test.
- **A researcher in the lab.** The walk logs in as a guest, by the rule that live checks never
  use the admin account; a researcher's free lens picker in the lab is covered by the lab's
  lines with nobody logged in.
- **The preset asked again after a failure,** when the event stream connects: the hook follows
  the layout's, which the entrance hall's walk covered.
- **The jump box's `lens show` from the lab's page.** It opens the observatory, as from any
  room; a suggestion below.
- **The lens lists refreshing while a department's page is open.** The event stream's counter
  is passed through; the walk builds no lens from this page.
- **A study whose file cannot be read, live.** No such file is in the repo; the unit test
  covers the line the boards show.
- **The MUD's whole integration suite and its scripted-bot smoke.** The change touches one
  command; its tests and the institute's were run.
- **No critic looked at the pages.** The allowance is used up and none was asked for; the owner
  is the gate for the look.

## For Andrew

- **His look** at the pages: on the pictures page, the first section is the lab beside Layers
  and the second the departments.
- **The seventeen particulars above** are Claude's and wait for his look. The one that departs
  from the original most is 14 (the terminal left open when the lab is walked into).
- **The eighteen throwaway `walk-…` lenses on the tank capture** make mechanistic
  interpretability's recent results 52, and five of the eight that show first are theirs. They are his
  to remove; the line is in `docs/testing/reports/designed-value-lenses.md`, last section.
- **Suggestions, each waiting for a decision:**
  - the jump box's `lens show` from the lab's page keeps the lens in the lab, for the lab's
    capture;
  - a scientist's card beside the boards, when one is chosen from the title line;
  - the preset's `clustering_schema` fields renamed or dropped when the old views retire;
  - a department of one's own remembered in the top bar;
  - the MUD's department boards listing the same four kinds as the app's;
  - a date on each ledger line, so findings can be listed newest first;
  - a board's dates shown in the reader's own time zone;
  - a skill operation for reading a study and its notes;
  - the terminal's double connection on a fresh page looked into;
  - the walks name a network failure of the app's own files in their result, apart from the
    refusals they mean to see.
- **Still open from before:** the top bar cut at 1280; the slow list of lenses once after
  leaving the observatory; the thirteen out-of-date cards, the tank lens's report among them.
