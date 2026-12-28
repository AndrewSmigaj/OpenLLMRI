# Report: the new app, step 7 (the lens workshop), Part A and the layers at a glance

Related: docs/plans/new-app-step-7.md (the plan), docs/new-app-step-7.md (the run log),
docs/testing/walks/workshop.js (the walk), docs/testing/walks/build-reference.js (the original's
pictures), docs/architecture/plan.md "The new app" (the roadmap)

2026-12-27. Approved that morning (L60 to L63 on the design page, each Claude's recommendation,
with Andrew's note that one approach to a lens is shown at a time and that agents are the main
users). Part A, the room, was built and walked the same day in eight commits (`ea1a4b4` to
`82a5f68`), each pushed. This report covers Part A, and, in their own sections near the end, the
layers at a glance, built that evening, and its two small additions, built that night. Part B, the new kinds of lens, has
its own report, which closes the plan: `docs/testing/reports/new-app-step-7-new-kinds.md`.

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

## The layers at a glance (added 2026-12-27)

One more step after the room's walk, approved with the plan (L63) and built that evening: the app
only, no backend change, no job, no agent.

**What it is.** A new section of the bench, first among the sections of a lens with nodes
(`layers` in the address's `open`): one small flat plot per layer, drawn from what the
observatory's 3-D view fetches (the lens's points in its own frame, and its flows for each item's
node). 24 layers make three rows of eight at both window sizes. A point takes its node's colour or
its own on the colour axis, as in the 3-D view; the axis is the address's, chosen in the section;
the legend is the observatory's, with a press on a value to show it alone. Each plot is named by
its layer and the version's k. A hover names the item, its layer, its node and its designed
values. The figure exports as a picture, a table and data.

**What changed:** about 620 lines in three new files (`utils/layerGlance.ts`, its tests, and
`components/workshop/GlancePanel.tsx`) and about 150 in seven files of the room (the address's list
of panels, the panels' rules, the bench, the page, their tests); 160 lines of the walk. No shared
chart or control was changed; of the shared hooks, only the address's list of open panels gained
its one word. No file of Build's or of Layers' was touched.

**The one finding that shaped it.** The plan said a flat plot of each layer from the 3-D view's
points. The 3-D frame turns each layer to line up with the one before, so its first two directions
are not a layer's widest. Measured on four lenses before anything was drawn (the tank lens, its
tuned lens, the objects lens and the framing lens), the frame seen from the front keeps as little
as 8% of a layer's spread (framing, L1) and 34 to 48% over most layers of the tuned tank lens; the
layer's own two main directions keep 82 to 99%. So each plot is its layer on its own two main
directions, worked out in the app from the three it is given, then turned or mirrored (never
stretched) to sit like the plot before it, and its corner says what share of the layer's spread it
keeps. A unit test holds this: a cloud seen edge-on by the frame is drawn whole.

**Check decision, as carried out:**

| Decision | Carried out |
|---|---|
| `unit` for the rules | 26 cases: the eigenvectors of a 3 by 3 matrix; the turn onto the plot before (a rotation, a mirror image, no stretch); a tilted flat cloud kept whole, each layer drawn like the one before, the share of a thick cloud; the grid of cells; both colourings; the chart (a square per layer, one length across and down, names and shares, greyed points under the rest, the hover); the note and the export |
| `unit in jsdom` for the section | 4 cases with the chart replaced: a plot per layer in node colours then item colours; the axis written to the address and one value alone from the legend; a visitor looks and cannot change the axis; a failed read says so. 2 more for the page (the section opens from the address on the address's axis, only for a lens with nodes; a visitor) and 3 lines in the panels' rules |
| `e2e` | 7 checks at each window size, below |
| `capture (for the owner)` | 6 pictures at each size, the 3-D view of the same lens among them |

**What ran:**

- The app's suite: **468 tests in 49 files, all passing** (437 before this step). Types and lint
  clean.
- The MUD's gate (`make -C mud verify SCENARIO=smoketest`): passed. Its live smoke was not run:
  the MUD's containers are stopped.
- **The walk's new part: 14 checks, 7 at 1600 by 900 and 7 at 1280 by 800, all passing**, with no
  console errors and no refused request. The room's first check was run again with it (the title
  lines now include the new section). The walk's other checks were not run again: nothing they
  read was changed, and three would start jobs. The seven:
  1. a plot for each of the 24 layers, three rows of eight, with points drawn in every one (read
     from the chart's own pixels), coloured by node, and the bench not scrolling sideways;
  2. by item, on an axis chosen in the section and kept in the address; one value shown alone from
     the legend greys the others in every plot, and a second press brings them back;
  3. a hover on a point of L12 names its item, layer, node and designed values;
  4. the exports: a table of 11,976 rows (499 items at 24 layers) with each item's node and
     where it is drawn, the data with a line per layer (its k and its share), and the picture
     carrying its recipe;
  5. the plots follow the lens's current version: on `walk-bench`, whose second version sets its
     own k at one layer, every layer has exactly as many nodes as that version's k there;
  6. a mass-mean axis and a legacy schema have no such section; a `show` command opens it on a
     lens and a colour axis;
  7. a picture of the observatory's 3-D view of the same lens, to set beside the plots.
- **The skills' lines, each command run as written:** `/cluster` gains the section in its table
  of the room's panels and the read command for the points the 3-D view and the plots draw
  (`GET …/trajectory`: 24 layers, 499 items, three numbers a point, a share per layer);
  `/app` gains `layers` in its `open` field and a `show` command that opens the section on a
  colour axis (delivered to the open app).

**For agents.** The section adds no action that changes anything. What it shows is two reads
(`GET …/trajectory` and `GET …/flows`, `/cluster`'s table and OP-L3), and it is opened by `show`
with `open: ["layers"]` and `color` (`/app` OP-1).

**Particulars decided while building, Claude's:** each plot is its layer's own best flat view
(above); a node's colour is the mix of its members on the colour axis, as in the 3-D view, because
a node's number at one layer has nothing to do with the same number at the next, so a colour per
number would say something untrue across the row; the colour axis is the address's; the section is
first among a lens's sections; a visitor may switch between node and item, and not change the axis
or the value shown alone, as in the observatory.

**What was NOT tested, and why:**

- **A large lens.** The largest lens here has 499 items (12,000 points over 24 layers), drawn at
  once. A lens can hold 4,095 items; the vocabulary set would be 3,000 (72,000 points). Not
  drawn, because no such lens exists yet; if it is slow, the 3-D view's own answer applies (draw
  a sample, with a slider).
- **A lens with a second axis sharing the colour, or a faded value,** in the browser: the unit
  tests cover the colours; the room has no control for them, and they arrive only by an address.
- **A legacy schema's own 3-D fit.** A legacy schema has no sections on the bench, as built in
  Part A, so it has no flat plots either.
- **A critic's look.** No helper agents, as for the room.

**Left out of that step, as suggestions (L66):** a click on a point opening the observatory at
that layer with its node chosen; a held-out score in each plot's corner. Andrew approved both the
same night; they are the next section.

## The two small additions to the layers at a glance (added 2026-12-27, night)

**Status: new (approved, 2026-12-27; L66).** Andrew's answer came in chat: Claude's
recommendation, which was to build both. App only; the backend was not touched.

**What they are:**

- **A click on a point opens the observatory there.** The lens opens in the observatory with the
  point's node chosen, the layer before the point's own first in view (so the node's arrivals
  show beside where its items go), and the colour axis as the plots have it. Before, the way was
  the button "Open in the observatory" and then finding the layer and the node by hand. Over a
  point the pointer shows that a click does something, and a line under the plots says what. A
  visitor's click does nothing, as the bench's button is off for a visitor.
- **A held-out score under each plot, on a validated lens.** A line under each plot reads, for
  example, "held out κ 0.57": how well that layer's nodes match an axis on held-out items, at
  the version's k, from the lens's validation. A lens that is not validated has no such line and
  is drawn exactly as before.

**Particulars decided while building, Claude's:**

- **The score is on the colour axis** when the validation scored that axis, which is the label
  unless another is chosen. With the plots coloured on the register, a score on the label would
  be about something else; this way muddy plots sit over low numbers and clean ones over high
  numbers. When the validation did not score the colour axis, the first axis it scored is used,
  and the line under the plots says so.
- **It is κ**, the first line of the validation's own chart and the number in the lens's badge,
  so the same number is read in three places.
- **It sits under the plot**, not in the line above it: at the laptop size a plot is 111 pixels
  wide and the line above already holds the layer, the k and the share kept.
- **A tuned lens's line says so:** its own validation reuses items that chose its settings, and
  its tuning's test scores are the honest ones (the validation's panel says the same).
- **The click puts the layer before the point's own first in view**, not the point's own.

**Check decision, as carried out:**

| Decision | Carried out |
|---|---|
| `unit` for the rules | 11 more cases (37 in all): the grid with room under each plot; the score at the version's k on the colour axis, none where the validation has none, the fallback to the first axis scored; a score written to two places with a true minus; what the line under the plots says; where a click leads (the layer before, the first layer, a point with no node); the line's text and place under its plot; the pointer; the export's new field |
| `unit in jsdom` for the section and the page | 5 more for the section: the scores drawn and following the colour axis; no validation asked for and no score on a lens not validated; the plots drawn without scores when the validation cannot be read; a click handed on with the layer and the node; a visitor's click doing nothing. 1 more for the page: the observatory opens at the clicked node with the colour axis and the open panels kept |
| `e2e` | 2 new checks at each window size, and the part's other 7 run again, below |
| `capture (for the owner)` | 2 new pictures at each size; the part's other pictures taken again, now with the scores |

**What ran:**

- The app's suite: **485 tests in 49 files, all passing** (468 before). Types and lint clean.
- The MUD's gate (`make -C mud verify SCENARIO=smoketest`): passed. Its live smoke was not run:
  the MUD's containers are stopped.
- **The walk's part for the plots: 18 checks, 9 at 1600 by 900 and 9 at 1280 by 800, all
  passing**, with no console errors and no refused request, and the room's first check with it.
  The walk's other checks were not run again. The two new ones:
  1. on the validated tank lens, something is written under every one of the 24 plots; the
     exported data holds each layer's score, and all 24 equal the validation's own held-out κ at
     k 5, on the label and then, with the axis changed, on the register; a lens that is not
     validated has no line, the chart as tall as before, and no scores in its export;
  2. a click on a point of L12 opens the observatory with that point's node chosen (the node the
     hover named), L11 first in view and the colour axis kept; the observatory lists that node's
     members; Back returns to the room with the section open.
- **Three faults on the way, all the walk's own:** its first check wanted the note to end where
  it now goes on; the new click check looked for a point by its colour while the plots were
  coloured by node on the register, where nodes are grey mixes (it now colours by item first);
  and the chart library lays a second canvas over a lit point, which the walk's reader of the
  plots now steps past.
- **The skills' lines, each command run as written:** `/cluster` gains a command that prints a
  lens's held-out κ per layer (0.15 at L0 rising to 0.62 at L13 on the tank lens, as the plots
  show); `/app` gains the click as a `show` command (delivered; the observatory opened at L12C2
  with L11 first in view).

**For agents.** The click is `show` with `workspace: observatory`, `sel` and `layer` (`/app`
OP-1); the scores are a read of `GET …/validation` at the lens's `k_per_layer` (`/cluster`, under
its table of panels, and OP-L4). Neither changes anything.

**What was NOT tested, and why:**

- **A visitor in the browser.** The walk has no visitor (the MUD is stopped); the jsdom tests
  hold a visitor's click off.
- **A validation that did not score the colour axis,** in the browser: every validation in this
  lake scored every axis its capture has. A unit test holds the fallback.
- **A large lens**, as above.
- **A critic's look.** No helper agents.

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
  the same hook, so they follow too. **He kept it** (L64, answered 2026-12-27).
- **Throwaway lenses, six, all on the tank capture and about 4 MB together:** `walk-timing`,
  `walk-bench`, `walk-bench-tuned`, `walk-axis` (the timing and the walk), `walk-skill` and
  `walk-skill-tuned` (the skill's commands run as written). No route deletes a lens. **They stay
  until this plan is finished, and their folders are removed by hand then** (L65, answered
  2026-12-27).
- **The layers at a glance:** his look at the plots beside the 3-D view, on the pictures page; its
  particulars are Claude's (the section above). The two small additions he approved (L66) are
  built: a click on a point opens the observatory at its node, and a validated lens has each
  layer's held-out κ under its plot; their particulars are Claude's too (the section above).
- **Waiting, as before:** the backend's own wording still says scene families whatever field holds
  them, and the analysts' packets carry it; the backend is closed for that.
- **Next:** Part B, the new kinds of lens, starting with its reading and design.
