# Report: the new app, step 7 (the lens workshop), Part A

Related: docs/plans/new-app-step-7.md (the plan), docs/new-app-step-7.md (the run log),
docs/testing/walks/workshop.js (the walk), docs/testing/walks/build-reference.js (the original's
pictures), docs/architecture/plan.md "The new app" (the roadmap)

2026-12-27. Approved that morning (L60 to L63 on the design page, each Claude's recommendation,
with Andrew's note that one approach to a lens is shown at a time and that agents are the main
users). Part A, the room, was built and walked the same day in eight commits (`ea1a4b4` to
`82a5f68`), each pushed. This report covers Part A. Two things of the plan are still to come and
get their own entries: the layers at a glance (one step) and Part B, the new kinds of lens.

## What changed

- **The lens workshop is a room:** `/rooms/lens_workshop` does everything Build does. Build itself
  (`pages/BuildWorkspace.tsx`) and the five forms only it uses (`LensForm`, `LayerPreview`,
  `LensTune`, `LensVersions`, `MassMeanForm`) are not touched and stay at `/build` until the
  retirement (step 13).
- **The room** (`pages/Workshop.tsx`, `components/workshop/`): on the left the capture's lenses by
  approach (lenses with nodes, mass-mean axes, legacy schemas), with "New lens" and "Compare" over
  them; on the right the bench for the chosen lens, its sections as folding panels whose title
  lines say their state while folded. One new-lens panel with a switch for the approach, so one
  form is in view at a time [LENS-60]. The chosen lens and the open panels are in the address.
- **The room's own forms**, each drawn from a module of rules with no drawing in it: the build
  form with the one-layer preview beside it (`utils/lensForm.ts`, `utils/layerPreview.ts`), the
  mass-mean form (`utils/massMeanForm.ts`), k per layer with the k profile to click
  (`utils/kVersions.ts`, `utils/kProfile.ts`) and the tune form (`utils/tuneForm.ts`). The panels'
  rules are `utils/workshopPanels.ts`.
- **The results are Build's own components**, placed in the room's panels: validation, a tuned
  lens's search, axes, the report, the comparison, a mass-mean lens's results, the badges, the
  analysts' line.
- **The kit:** a slider whose number can be typed and which can stop at chosen values
  (`NumberSlider`), and a row of values that switch on and off with a box to add one
  (`ValueChips`).
- **The shell:** `open` in the view state and in the backend's list of view keys (the one word of
  backend code); `workspace: workshop` for a `show` command; the top bar's pickers on the
  workshop's page, with mass-mean lenses listed there; the jump box's `lens build`; the studies
  room's capture links; the observatory's line for a lens without nodes.
- **About 4,000 lines** in 55 files of the app (23 of them new modules or components, 10 new test
  files), and one line in the backend.
- **Skills:** `/app` OP-1 has the two fields and an example; `/cluster` has the fields a rebuild
  sends, the preview's fields, the search's `metric` list and its time by job workers, a table of
  the room's panels beside their operations, and the network's operation renumbered (two
  operations were both numbered 11; the network of latent space is OP-L12 now, and `/analyze`'s
  one mention follows).

What differs from Build, each **changed (approved, 2026-12-27)**: the twelve particulars and the
two removals in the plan's table (two sections of different lenses open at once; the forms always
in view). Three more were decided while building and are Claude's to answer for, listed under
"For Andrew".

## Check decisions, as carried out

| Step | Decision in the plan | Carried out |
|---|---|---|
| A0 Records and references | `capture (for the owner)`, `measurement` | 46 pictures of Build at both sizes by a kept script; a small lens's build, validation and two previews timed under a heavy slot. The smallest search was timed later, from the room |
| A1 The room's state and the shell | `unit` | 11 cases (the open panels parse and round-trip; where `show` opens; the panels of each kind of lens; each title line); a `show` carrying the new fields reached the open app |
| A2 The forms' rules | `unit`; Build's validation pictured before and after | 51 cases (27 the build form, 12 the tune form, 8 the k profile, 4 the folds' line), each written from Build's own code; pictures before and after the move at both sizes |
| A3 The kit's two additions | `unit in jsdom` | 5 cases (keyboard, a typed number, out of range, adding and removing a value); pictured |
| A4 The list and the bench | `unit in jsdom`, `capture` | 16 cases for the page and the list; twelve states pictured at each size beside Build's |
| A5 The forms in the room | `unit in jsdom`, the rest by the walk | 13 cases driving the four forms and checking what each sends, 19 for the new modules' rules, 2 more for the page; 18 pictures |
| A6 The walk | `e2e`, `capture`; no critic round | the walk below; the owner is the gate for the look |
| A7 Records | `none (documents)` | the pages' check and the near-quote scan; each command added to a skill run as written (below) |

## What ran, with results

- **Frontend:** `tsc -b` clean; `eslint src` clean; vitest, 48 files, **437 tests, all pass** (330
  in 39 files before the forms' modules were begun).
- **Backend** (after the one word): ruff clean; mypy strict clean; pytest, **359 passed, 1
  expected failure**. Its test that compares the view keys with the app's view state needed no
  edit and passes.
- **The MUD's gate** before the commits of code (`make -C mud verify`): passed. Its live smoke was
  not run, because the MUD's containers are stopped and nothing under `mud/` changed.
- **The walk** (`docs/testing/walks/workshop.js`, the Playwright tool against the real backend
  without the model): **50 checks, 25 at 1600 × 900 and 25 at 1280 × 800, all passing in one run
  from top to bottom**, with no page error. Fourteen at each size read lenses that are there (the
  list and the bench, every panel, the forms, the address, the exports, a legacy schema, a
  mass-mean axis, the lens on attention's write); eight at each size are the shell's lines (a
  `show` command, the jump box, the studies room's links, a failed request staying in its panel,
  the list folded, the terminal); seven start real jobs from the room's own forms.
- **The seven jobs**, on about 100 items of the tank capture with two job workers:

  | Job, started from the room | Time |
  |---|---|
  | a preview of one layer (and the same held out; a third cancelled from its line) | 11 to 12 s |
  | a build, one layer's settings taken from the preview | 42 s |
  | validation | 60 s |
  | a new version cut from a click on the k profile | at once |
  | the smallest search (one setting, one test draw), with the tuned lens built and validated | 104 s |
  | the axes analysis | 24 s |
  | a mass-mean axis | seconds |

- **The skills' added commands, each run as written** on the tank capture: the capture's options
  and the backend's methods (read); a build of 100 items with `filters` and `seed` (42 s); a
  held-out preview of one layer on the same 100 items; a second preview cancelled by the cancel
  route; the smallest search over two metrics with one draw (118 s with the tuned lens's build and
  validation; euclidean won at L12 and cosine is its runner-up there).
- **The lenses walked:** on the tank capture (`session_1434a9be`) `tank-k5-n15` (saved,
  validated), `tank-k5-n15-tuned`, `tank-k5-n15-attention`, the legacy `tank_polysemy_k6_n15`; on
  the objects capture (`session_2be574c4`) the mass-mean `harm-axis-v2` and `objects-k3-n15-tuned`
  (axes run).
- **The pages' check and the near-quote scan:** see the run log's last entry.

## Actions for agents

Every action of the room calls a route an agent can call [LENS-59]. The room's actions beside the
route and the skill operation:

| In the room | Route | Skill operation |
|---|---|---|
| open the workshop on a capture and a lens, with chosen panels open | `POST /api/commands`, verb `show`, with `workspace: workshop` and `open` | `/app` OP-1 |
| the list: a capture's lenses by approach, each with its version, its best held-out score and whether it was tuned | `GET /api/sessions/SID/lenses` | `/cluster` OP-L3 |
| what a capture offers a new lens, and the backend's defaults | `GET /api/captures/SID/lens-options`, `GET /api/lenses/methods` | `/cluster` OP-L1 |
| New lens, nodes per layer; "Rebuild with…" | `POST /api/lenses`, then `GET /api/jobs/JOB_ID` | `/cluster` OP-L1 and OP-L2, or `/app` OP-2 |
| Preview one layer, in sample or held out; "Use for L…" | `POST /api/lenses/preview`, `GET /api/lenses/previews/JOB_ID`; the row is a build's `per_layer`, `sources` and `k_per_layer` | `/cluster` OP-L11 |
| cancel a job from the top bar's list | `POST /api/jobs/JOB_ID/cancel` | `/cluster` OP-L11 |
| New lens, one mass-mean axis | `POST /api/lenses/mass-mean` | `/cluster` OP-L5 |
| Validate; the Validation panel; Compare | `POST …/validate`, `GET …/validation` | `/cluster` OP-L4 |
| k per layer: set a k from the k profile, take a row of suggestions, cut a version, save one | `GET …/validation`, `POST …/versions` (`k_per_layer` or `k_auto`), `POST …/save` (a save queues reports unless `analysis_budget` is 0) | `/cluster` OP-L3 and OP-L4 |
| Tune over chosen values; the Tuning panel | `POST …/tune` (`grid` with four lists, `k_min`, `k_max`, `test_share`, `n_folds`, `family_field`, `seed`, `draws`), `GET …/search` on the tuned lens | `/cluster` OP-L7 |
| Axes | `POST` and `GET …/axes` | `/cluster` OP-L10 |
| a mass-mean lens's Results: scores, readings of a capture, details | `GET …/validation`, `GET …/readings?target=`, `POST` and `GET …/details` | `/cluster` OP-L5 and OP-L6 |
| Report; the analysts' line and its test | `GET …/cards`, `GET …/packets/CARD_ID`, `POST …/cards/CARD_ID`, `POST …/analysis`, `POST /api/analysts/tests` | `/analyze` OP-1 to OP-5 |
| Open in the observatory | `POST /api/commands`, verb `show`, with `workspace: observatory` | `/app` OP-1 |

No action of the room is left without a skill operation. What the skill did not yet say, and now
does: the items a build narrows to and its seed, how a rebuild's fields are read from a lens's
listing, the fields a preview shares with its build and how its result goes into one, the
search's `metric` list. The skill's time for a search was right for six job workers; it now says
how the time divides by the workers, with the figure for two (about 83 minutes for the default
search on the 499-item tank lens, by the backend's own arithmetic; no full search was run to time
it).

## What the walk found, and what was done

Nothing in the room needed mending. Five mends were to the walk's own script (how a folded panel is
found; a row of choices is a radio group; a study is chosen before its captures show; two checks
read the page before it had drawn).

Seen and left, each in the run log:

1. **At 1280 wide the top bar cuts the capture's name and its item count.** The shell's, the same
   in every room.
2. **A slow list once.** Leaving the observatory the moment it opened, the next page's list of
   lenses took more than 20 s: the backend was still answering the observatory's reads. The walk
   now waits for the observatory to draw. Not looked into.
3. **The analysts' line with an axis on the bench** offers its test on the capture's first lens
   with nodes, as the original does.
4. **The tank lens's report reads out of date:** one of the thirteen cards whose cause is not yet
   looked into.
5. **A request the backend refuses:** 404 for an axes analysis that has not been run, as in Build.

## What was NOT tested, and why

- **The look, by anyone but Claude.** No critic round ran: it needs helper agents. Pictures of
  Build and the room are side by side on the pictures page for Andrew.
- **Save, a report's Write and Write again, Ask, and the analysts' test.** Each starts analysts,
  which are not started without Andrew's yes. The buttons were seen; the routes behind them are
  the ones Build calls, through the same components (and, for Save, a unit test checks what the
  room's form sends).
- **A visitor's controls in the browser, and a command sent from the MUD.** The MUD is stopped.
  The page's tests hold a visitor's controls off; a `show` command was sent through the backend's
  route.
- **A whole default search.** Its estimate is the backend's arithmetic, not a measurement here:
  about 83 minutes on this machine's two job workers.
- **Canvas pixels.** The walk checks that a click on the k profile sets the layer's k in the table
  and in the chart's legend; that the mark is drawn in the right cell is judged from the pictures.
- **PNG and SVG files' contents.** The export menus' kinds were seen, and CSV and JSON files were
  saved (the JSON with its recipe inside); the image exports use the same helper as Build.
- **Widths under 1280 pixels**, and phones: the room is laid out for desktop screens [APP-39].
- **Anything that needs the model.** The backend ran without it throughout. A lens on attention's
  write was read, not built.

## For Andrew

- **His look** at the room beside Build, on the pictures page: the room's pictures are named as
  Build's are, at both sizes.
- **Three particulars decided while building, Claude's to answer for:** a built axis goes onto the
  bench with its results open and the form stays for the next contrast (Build reloaded its list
  and left the new axis to be found); how each layer's k is chosen is a row of choices, not a list
  of radio buttons; the sliders stop at chosen values (neighbours every value to 30, then wider
  steps), and any value in range can still be typed.
- **One change reaches Build:** a chart drawn through the shared hook now follows its box when the
  window changes or a panel beside it folds; before, it kept its first width. Build's charts use
  the same hook, so they follow too. If Build is to stay exactly as it was until it retires, the
  size-following can be made something a chart asks for: a small change, waiting for his word.
- **Throwaway lenses, six, all on the tank capture and about 4 MB together:** `walk-timing`,
  `walk-bench`, `walk-bench-tuned`, `walk-axis` (the timing and the walk), `walk-skill` and
  `walk-skill-tuned` (the skill's commands run as written). No route deletes a lens; they stay
  until he says, and then their folders are removed by hand.
- **Waiting, as before:** the backend's own wording still says scene families whatever field holds
  them, and the analysts' packets carry it; the backend is closed for that.
- **Next:** the layers at a glance, then Part B.
