# Run log: the two new lens sources (mass-mean with one axis per value, logistic regression)

Related: docs/plans/designed-value-lenses.md (the plan), docs/architecture/plan.md "The two new lens
sources: the plan" (the roadmap), docs/design/design.md "Lenses" (the design: LENS-62, LENS-63),
docs/RECOMMENDATIONS.md (the calculation of 2026-12-28 the plan rests on),
docs/testing/reports/designed-value-lenses.md (the report, written at the plan's end)

## Read this first

The plan is `docs/plans/designed-value-lenses.md`, approved by Andrew on 2026-12-28 as designed
(L71), with the old Build page left as it is (L72); each answer is Claude's recommendation. It
builds two sources of a lens as one family: at each layer one direction for each value of one
designed axis, fitted as a mass-mean direction (each value against the rest) or by logistic
regression. A node is one value, the same nodes at every layer; the lens's own items are placed by
their held-out answers; the lens is validated as it is built.

The backend's code is open **for these two sources only**. Today's two-value mass-mean lens is not
touched. The Layers page and the Build page stay frozen: `pages/BuildWorkspace.tsx` and the forms
only it uses (`LensForm`, `LayerPreview`, `LensTune`, `LensVersions`, `MassMeanForm`) are not
edited; shared components, hooks and utilities get additions only. Hooks, settings and workflow
files are closed; skills are open.

The backend runs without the model (`LOAD_MODEL=0 JOB_WORKERS=2`); the model is not loaded for this
plan. No agents: no critics, no analysts; a saved version, if one is ever sent, goes with a budget
of none. Heavy steps run through `mlock heavy`, each on its own; jobs started from the browser or
by curl run under the holder script.

The capture used throughout is the tank capture, `session_1434a9be` (499 items; five senses of
"tank" as the label; the register and the structure as two more designed axes; no scene field, so
its folds are stratified). Throwaway lenses made by this plan are named `walk-…`; they are lake
data, no route deletes a lens, and they stay until Andrew removes them by hand (L65). Each is
listed under "Lenses this plan made".

The numbers this plan must meet, from the calculation before it (`docs/scratchpad/lens_linear_reads*`;
held out on the label, mean κ over the 24 layers): logistic regression 0.787, equal to the stored
validation's ceiling at 24 of 24 layers; mass-mean with one axis per value 0.677.

## State

Approved 2026-12-28. Steps 0 to 2 are done: the design is in the plan's section "Designed after
the reading"; the backend builds a lens of designed values by either method, as a job, with its
record, its validation and its readings; and every route that reads a lens either works on such
a lens or refuses it with the reason. The backend's part is finished. Step 3 is done too: the
lens workshop has the third approach and its form, the list's own group, a bench with such a
lens's results and readings, and its line in the compare chart; the walk passes whole at both
sizes (commit `1b0a75b`, pushed). Step 4 is done as well: such a lens opens in the observatory
as a lens with nodes does, worded for what it is and asked for nothing the backend refuses, and
the old Build and Layers pages are pictured with one, none of their files touched; both walks
pass whole at both sizes (commit `4bbb75a`, pushed). Step 5 is done, and with it the plan: the
`/cluster` skill has the operation, three first lenses stand on the whole tank capture, the
report is written and the closing checks have run (the last entry below). **The plan is
closed, and the backend is closed again.**
L73 (the old Build page read more closely) is answered: Andrew keeps his answer to L72, so
none of Build's files is touched and its shared panels show such a lens's own results. One
question is open for him beside the standing last one (L25): **L74**, a fault the closing's walk
found in the observatory's window of layers, older than this plan and left as found. Left of
the plan itself: the throwaway lenses, which he removes with his own line (in the report).

## In flight

Nothing. The plan is closed.

## Checklist

- [x] 0. Reading and design: every reader of a lens read whole; the record's shape and the two new `answers` entries written into the plan; the shapes checked against real records (the app's fixture is copied in step 3 from a real lens of step 1: none exists before)
- [x] 1. The build and the record: one module with the two fits, the build job, its route, readings at once; the record's kind and field, and what such a lens answers; the options route lists each axis's values; the methods list names the two methods
- [x] 2. Everything that reads a lens: each route works on such a lens or refuses in plain words (the `answers` entries came with step 1)
- [x] 3. The workshop: the switch's third choice, the form, the list's group, the bench, the compare chart's line
- [x] 4. The observatory and the old pages: flows, the 3-D view, a node's panel; Build and Layers pictured, none of their files touched
- [x] 5. The skill, the first lenses, the records: `/cluster` gains the operation; three lenses on the whole tank capture; the report; the pages

At the plan's end:

- [x] The plan tier: the app's and the backend's whole suites, lint and types, the walk whole at both sizes (both walks; the last entry has the results)
- [x] The report, `docs/testing/reports/designed-value-lenses.md`, saying what was not tested and why
- [x] The throwaway lenses listed for Andrew's own removal (five of this plan, in the report with the one line for all eighteen; not removed)

## Lenses this plan made

All on the tank capture, `session_1434a9be`.

**Kept, three** (step 5; built with the `/cluster` skill's OP-L13, each command as written;
all 499 items; none saved, no cards; the names are Claude's proposals). Both walks read them:

- `tank-label-mass-mean`: mass-mean on the label's five values; mean κ 0.677, best 0.752 at
  L16; 1.9 MB.
- `tank-register-mass-mean`: mass-mean on the register's three values; mean κ 0.572, best 0.707
  at L18; 1.3 MB.
- `tank-label-logistic`: logistic regression on the label's five values; mean κ 0.787, best
  0.830 at L10; 1.9 MB.

**Throwaway** (for Andrew's own removal, with the others named `walk-…`):

- `walk-values-mass-mean`: mass-mean on the label, 100 items (20 of each sense), built by curl at
  step 1's live check; 1.4 MB.
- `walk-values-logistic`: logistic regression on the label, the same 100 items; 1.4 MB.
- `walk-designed-mass-mean`: mass-mean on the label's five values, all 499 items, built from the
  workshop's form by step 3's walk (23 s); 1.9 MB. The walk reads it on every later run.
- `walk-designed-logistic-two`: logistic regression on two of the label's values (aquarium,
  scuba), their 199 items, built from the form by the same walk (10 s); 0.7 MB.
- `walk-kinds-values`: mass-mean on the label, 100 items, built by the skill's worked example
  run as written at step 5; 1.4 MB.

The workshop's walk builds `walk-designed-mass-mean` and `walk-designed-logistic-two` from the
form whenever they are missing, so they come back with its next run after a removal. The
observatory's walk reads only kept lenses since step 5.

## Entries

### 2026-12-28 13:52 PST: approved; step 0 begins

Andrew's answers were read from the design page's form: L71, go ahead as designed (nodes and
flows, the lens's own items placed by their held-out answers); L72, the old Build page is left as
it is. Both are recorded in the design document's decision log and changelog, in the roadmap and
in the plan's status.

**Step 0's check decision: none (reading; its output is the plan's design section, which steps 1
and 2 test).** The step changes no code. What it must produce, written into the plan: the shape
of the lens's record and of its validation, checked against every reader; the new entry in what a
lens answers, with the outcome of each reader (works, or refuses in plain words); the limits; and
anything the reading finds that changes the plan, shown to Andrew before step 1.

### 2026-12-28 14:06 PST: step 0 done, the design written into the plan

**What was read.** In the backend, whole: `store.py`, `view.py`, `build.py`, `versions.py`,
`frame.py`, `options.py`, `flows.py`, `details.py`, `atlas.py`, `massmean.py`, the lens routes
(879 lines) and the cards' routes; in part, for their gate and their record's shape:
`validate.py`, `raw.py`, `search.py`, `axes.py`, `readout.py`, `routes.py`, `network.py`,
`brought.py`, the cards' evidence, the job kinds and the app's event kinds. In the app: the lens
types, the workshop's panel rules, the shared validation, badges, summary and schema components,
the kinds' descriptions, every place that reads a lens's settings outside the build and tune
forms, the cards' and marks' hooks, the layers at a glance, and the Build page's lens list with
the frozen forms behind its buttons (`lensForm.ts`, `tuneForm.ts`).

**Checked against real records** of the tank capture, read with a listing script and not typed
from memory: `tank-k5-pca50-kmeans` (its `lens.json`, `validation.json` with a layer's entry,
`v1/version.json`, the files in its folder) and the two-value lens `walk-axis` (its `lens.json`
and `validation.json`).

**The design** is in the plan under "Designed after the reading": the files a build writes, the
fits as one shape (a weight and an offset for each value at each layer), held out everywhere,
the request and its limits, the two new answers, and a table of every reader with its outcome.

**What the reading changed in the plan** (each is in the plan's list of the same name):

1. Two new answers, not one. `values` says what the lens is; `supervised` says it was fitted on
   the design. Five gates that today ask "has it nodes?" were really asking the second (validate,
   tune, the axes route and its job, cards) and move to it; the two-value lens is refused there
   as before.
2. The one-layer preview is not a reader of a lens (it takes a capture and settings), so it left
   the list of refusals. A new k joined it: its route has no check today, and a two-value lens
   sent there fails on a missing file. The marks' route gains a check for the same reason.
3. Positions as well as nodes are held out for the lens's own items: in the 3-D view, and in a
   reading of the lens's own capture at its site.
4. A build may take some of an axis's values. Limits: 2 to 20 values, 10 items or more for each,
   10 to 4,095 items; refused in words when a fold's training items lack one of the values.
5. Saving such a lens queues no reports (the plan has no analysts).
6. Names, Claude's proposals: `services/lenses/designed_values.py`, the job kind
   `designed_values_build`, the route `POST /api/lenses/designed-values`, the record's field
   `fitted_on`, the kinds `mass_mean_values` and `logistic`.
7. The old Build page, more exactly than L72's card said: five buttons do not apply, not four;
   "rebuild with…" opens the ordinary build form (a build from it makes an ordinary UMAP lens);
   the validation panel, badges and summary line are shared components and would print words
   untrue of such a lens unless each gains a branch for it, as each has one for the two-value
   lens. Verified in `pages/BuildWorkspace.tsx` 126 to 202 and `utils/lensForm.ts` `startForm`:
   with no reduction or grouping in the lens's entry the frozen forms fall back to UMAP and Ward
   and nothing throws. Put to Andrew as **L73**, with keeping his L72 answer recommended.

**Certainty after the reading** (the plan's table): that such a lens opens wherever a lens with
nodes opens, 88% (75% before); that the new answers cover every reader, 88% (80%); what Build
shows, 85%, to be pictured in the walk with each of the five buttons pressed.

**Shown to Andrew:** items 1 to 6 are choices inside the design he approved (L71) and are
recorded here, in the plan and on both pages; item 7 is his to rule (L73) and waits on nothing
before the workshop's step, so step 1 goes on.

**Not done in this step, and why:** the app's fixture for such a lens. No lens of the new kinds
exists until step 1, and a fixture is copied from a real record, so it is taken in step 3 from
the list's entry for a lens step 1 built. No code was changed and no suite was run.

### 2026-12-28 14:11 PST: step 1 begins, its check decision

**Step 1's check decision: unit (the two fits against hand-worked examples and against
scikit-learn's own scores; with two values the answer equals today's two-value lens's sign; no
item of the lens is ever placed or read by a fit that saw it, shown to fail once; the limits and
the fold refusal, each refused in words; a build leaves a whole lens that opens; a reading of
the lens's own capture and of other items; the options and the methods list); measurement (on
the tank capture, with the folds its lenses use, the mass-mean line equals the calculation's
0.677 and the logistic line equals the stored validation's ceiling at 24 of 24 layers, from a
committed read-only script that calls the module's own functions and builds nothing).**

Why these: the fits and the held-out placing are the lens; a mistake there is silent (a lens
whose items were placed by a fit that saw them would look excellent), so the critical test is
the one shown to fail. The measurement ties the module to numbers already on record. No
end-to-end walk in this step: nothing on screen changes until step 3.

Two things settled while reading for this step, before code:

- **The kind is one, the method inside it.** The record's `kind` is `designed_values` and the
  method (`mass_mean` or `logistic`) sits in `fitted_on` beside the axis and its values. The
  plan's section said the kind would be the method (`mass_mean_values`, `logistic`); one kind is
  cleaner, since every test of `kind == "mass_mean"` in the app keeps meaning the two-value lens
  exactly, and a third method would need no new kind. The plan's lines are corrected with this
  step's commit.
- **The `answers` entries come with this step, not the next.** A build ends by working out the
  lens's pipes and hubs, which opens the lens as a lens with nodes; so what such a lens answers
  must exist as soon as one can be built. Step 2 keeps every other reader and the refusals.
- The folds' seed and count are the ones a validation uses (the lens settings' seed, 42 by
  default; five folds when the items name no families), so the lens's line stands beside the
  other lenses' on the same folds. The logistic model is defined once, in `raw.py`, for the
  ceiling and for this lens.

### 2026-12-28 14:31 PST: step 1 done, the build and the record

**Built.** `backend/src/services/lenses/designed_values.py` (the two fits behind one shape, a
layer's held-out placing, its scores, the plan of a build with its refusals, the job, readings at
once, what the methods list says); in `store.py` the kind `designed_values`, the record's
`fitted_on`, the two new answers (`values`, `supervised`), a seed read from the record whatever
its kind, the headline on the lens's own axis (it now names its axis); in `raw.py` the ceiling's
model defined once (`ceiling_model`), used by the ceiling and by this lens; the job kind
`designed_values_build`; the route `POST /api/lenses/designed-values`, which refuses at once, in
words, what cannot be built; `GET …/readings` answers for such a lens; the options route's
`designed_axes` (each axis's values with their counts among the items the default filters keep);
the methods list's `designed_values`. Today's two-value lens's code is not touched.

**Unit: 12 tests in `backend/tests/test_lens_designed_values.py`, all passing.** A mass-mean
direction against a hand-worked example (the value's mean at +1, the others' at -1); with two
values, positions and answers equal to today's two-value lens's reading and sign; logistic
directions equal to scikit-learn's own decision scores and to the ceiling's answers, with three
values and with two; a layer places every item by the fit on the other folds (both methods); a
build leaves a whole lens that opens as a lens with nodes (files, record, shapes, the planted
values found, the validation's shape, the list's entry, flows, members); a lens on a categories
field, and on some of an axis's values; seven refusals in words, and a wrong method and a missing
capture refused by their own codes, with nothing queued; a reading
keeps the lens's own items held out and reads every other item, and another capture, by the whole
fit; the options and the methods list; the other kinds answer that they have no designed values.

**The critical test, shown to fail once.** With the held-out placing replaced on purpose by the
all-items fit (one line in `fit_layer`), three tests failed: the layer test for both methods, and
`test_no_item_of_a_lens_is_placed_or_read_by_a_fit_that_saw_it` with `assert 1.0 < 0.6` (states
that say nothing of the label, in more dimensions than items: the all-items fit hands every item
its own label, where held out they sit at chance). The module was restored from its copy and the
three pass.

**Measurement, on the tank capture (499 items, 24 layers, its lenses' own stratified folds),**
from `docs/scratchpad/designed_values_check.py`, which builds nothing (results beside it,
`designed_values_check_tank.txt` and `.json`):

| Read | Mean κ | The record | Layers equal |
|---|---|---|---|
| mass-mean on the label (5 values) | 0.677 | the calculation's 0.677 | 24 of 24 (κ to four decimals) |
| mass-mean on the register (3 values) | 0.572 | 0.572 | 24 of 24 |
| mass-mean on the structure (2 values) | 0.361 | 0.361 | 24 of 24 |
| logistic regression on the label | 0.787 | the calculation's 0.787, and the ceiling stored in `tank-k5-n15`'s validation | 24 of 24, and against the ceiling κ, accuracy, worst fold and AMI all equal at 24 of 24 |

An answer moves 1.77 times across the layers (mass-mean) and 1.38 (logistic), as calculated.
The logistic fits took 113 s of processor time, 60 s on the clock with two workers.

**Live, after a full restart of the backend (task `bnu2s3y0r`, without the model):** the methods
list and the tank capture's designed axes serve the new entries; two requests that cannot be
built were refused with their reasons and made nothing; one lens of each method was built by
curl through the real job queue on 100 items (3.2 s and 4.6 s; 1.4 MB each; both under the
holder script), and each was read back: the list's entry with its answers, 120 nodes in its
flows, its routes, and a reading of the whole capture at once (499 items, the lens's 100 held
out, 570 KB in 0.85 s).

**The suites.** Backend: 418 passed, 1 expected failure (405 before; the new file's 12 with its
parametrized one; two older tests that list a lens's answers exactly gained the two new
entries). Lint clean; the type check clean in a new cache folder. The MUD's static gate passed;
its live smoke was not run (the MUD's containers are stopped). The app's suite was not run: no
file of the app changed.

**Not tested, and why:** a capture with scene families beyond the synthetic one (the tank
capture has none); more than five values or more than 499 items (times for larger captures are
not measured); the app with the list's new entries (`fitted_on`, the two answers, the headline's
`axis`): they are additions the app does not read yet, and steps 3 and 4 walk it. Until step 2,
a lens of designed values opened through the other routes shows UMAP's starting settings in a
figure's recipe and is not yet refused by validate, tune, a new k, the axes analysis, the marks
or the cards: that is step 2's table, and the two throwaway lenses are what it will be run on.

**Found on the way:** the type check does not take a `Field` default given by position for a
model built in code (`Field(5, …)`): the new params spell it `default=5`.

### 2026-12-28 14:33 PST: step 2 begins, its check decision

**Step 2's check decision: unit (one table, as tests, of every route that reads a lens and its
outcome on a lens of designed values of each method: works, with what it must return, or
refuses, with the words; the same refusals for the two-value lens where it shares the gate; a
saved version queues no reports; the old kinds' suites unchanged).** No measurement: nothing is
fitted in this step. No end-to-end walk: nothing on screen changes until step 3; the live check
is the same table's routes asked of the two throwaway lenses on the tank capture.

Why a table: the step's whole risk is a reader left out, and a table that names every route
makes a missing row visible.

### 2026-12-28 14:46 PST: step 2 done, everything that reads a lens

**Changed.** The record says three more things about itself, so that no reader looks into
reduction settings a lens may not have: its seed (step 1), what made it, for a figure's recipe
and an atlas entry (`made_with`: its settings, or what it was fitted on), and how wide its own
space is at a layer (`width`: its reduction's dimensions, or one for each value). A refusal names
the lens by what it is ("a mass-mean lens", "a lens of designed values"), from one place in the
store. The gates:

| Reader | On a lens of designed values | What changed |
|---|---|---|
| The lens's record, flows, expert flows, fingerprints, members | work | the record is served without settings; a recipe carries what the lens was fitted on, and its site |
| Pipes and hubs (the job and its result), the network of latent space, brought by attention | work | they draw with the record's seed |
| Node details (the job and its result) | work; the record's `kind` is `designed_values`, in the shape of a lens with nodes | none |
| The 3-D points | work; three values or fewer are kept as they are, more are shown on their three main directions | the record's width |
| Its validation, its readings | work | none (step 1) |
| Saving a version | works: the version is frozen, the atlas entries are written with what the lens was fitted on, and **no reports are queued**, whatever the budget | the save asks whether the lens was fitted on the design |
| A new k | refused: its nodes are its values, so there is no other k to cut it at | the route asks `versions` |
| Validate | refused: it is validated when it is built | the gate asks `supervised` |
| Tune | refused: a direction for each value, with no settings to tune | the same |
| The axes analysis: the request, the job, and its result | refused: the analysis asks what a lens finds without the labels, and this one was fitted on them | the same, in one function the three share; the result's route says why in place of "run it" |
| The marks against raw space | refused: it reads raw space itself, so there is no raw grouping to mark it against | a check the route lacked |
| Cards: the list, a card, a packet, a submitted card, a question, the questions, the analysts' run and their tests | refused: cards are for lenses whose nodes were found without the labels | the gate asks `supervised` |
| The reading job | refused: its readings need no job | none (`places`); the refusal names the lens |
| Its search record, a re-score | 404, not made by a tuning, as for any lens that was not tuned | none |

The two-value lens keeps each refusal's words as they were. Two things about it are mended on
the way: **a new k asked of a two-value lens answered 404 with a missing file's path, and is now
refused in words** (a bug older than this plan, found at the reading step), and the two refusals
that printed the record's kind as `mass_mean` now say "a mass-mean lens".

**Unit: the table as tests, in `backend/tests/test_lens_designed_values.py`** (16 tests in the
file now). One test, run for each method, asks every route above of a small lens and checks the
reply or the refusal's words, that nothing refused was queued, that the axes job itself refuses,
the two jobs run in-process, and the save (frozen, atlas entries with `fitted_on`, no job
queued with a budget of 25). One test for the two-value lens's new k and marks. One for the
record's width, what made it and its seed. **Shown to fail once:** with the new-k gate taken out
on purpose, three tests failed with `assert (404 == 400)`; restored, they pass.

**Live, after a full restart (backend task `bclz7b0l4`, without the model),** the same table
asked of `walk-values-mass-mean` and `walk-values-logistic` on the tank capture by a scratch
script: every row as above, nothing queued by a refusal. With five values the 3-D points keep
79% to 96% of the positions' variance on their three directions. The routes job (0.6 s, and what
attention brought written again in 2.1 s) and the node details job (28.6 s, read from the
model's files on the processor; the model was not loaded) ran on `walk-values-logistic` under
the holder script: at L10 the node for the aquarium sense favours " aquarium", " Aquarium",
" Pond".

**The suites.** Backend: 422 passed, 1 expected failure (418 before; the four new). Lint clean;
the type check clean in a new cache folder. The MUD's static gate passed; its live smoke was not
run (the MUD's containers are stopped). The app's suite was not run: no file of the app changed.

**Not tested, and why:** saving on the real capture (a save writes records into the repo, and
the two lenses there are throwaways); a capture without the expert outputs is the only case the
unit test has for what attention brought (the live check has the other); the app with such a
lens: it still asks for cards and settings it will not get, which steps 3 and 4 change and walk.

**Suggestions, for Andrew's word, none built:** the 3-D view of such a lens turns each layer's
positions onto the one before, as it does for a reduction whose orientation is arbitrary; these
positions have fixed axes (one a value), so a view that keeps the axes as they are would say
more (to look at in the observatory's step, with pictures). A reading's reply holds every item
at every layer on every value (570 KB for 499 items, 5 values): a `layer` filter would keep it
small for large captures.

### 2026-12-28 14:47 PST: step 3 begins, its check decision

**Step 3's check decision: unit (the form's rules against the capture's own axes and the
backend's limits; which panels and which list group a lens of designed values gets; the words
for such a lens from the one helper, wherever a lens was worded from reduction settings; the
results' numbers from a real validation; the compare chart's line; the three shared components'
branches), with the fixture for the new kind copied from the real list entry, validation and
reading of a lens step 1 built; e2e (the walk `docs/testing/walks/workshop.js` gains its lines:
at 1600×900 and 1280×800, one lens of each method built from the room on about 100 items, its
results, a reading of the whole capture, the compare chart with a lens with nodes, the jump to
the observatory; every earlier line still passing); capture (for the owner: pictures of the
form, the list's group and the bench in `screens/new-app/workshop/`, beside the two-value
lens's).**

No critic gate: the allowance is used up, and none is asked for. The on-screen design is the
plan's table "What is on screen", which Andrew approved with L71; anything that table does not
settle is built the way the two-value lens's form and results are, and listed in the step's
entry as Claude's own.

### 2026-12-28 15:24 PST: step 3 done, the workshop

**What was built,** in the app only (no backend file, no file of Build's or of Layers', no hook
or settings file):

- **The third approach in the new-lens panel,** "Designed values", beside nodes per layer and
  one mass-mean axis; one form is in view at a time, and the address names it (`open=values`).
  Its form (`ValuesPanel.tsx`, rules in `utils/valuesForm.ts`): the axis, from the capture's own
  designed axes with two values or more that can be fitted; the method; the token position; the
  values as chips with their item counts, a value with fewer than 10 items listed as left out; a
  name that follows the axis, the method and the position until one is typed
  (`label-mass-mean-p1`); Build. The limits are the backend's, read from the methods list (2 to
  20 values, 10 items a value, 4,095 items), and a build that would break one is refused in the
  form, in words, before it is sent.
- **The list's fourth group,** "Lenses of designed values", so one approach is listed at a time;
  each line has the method beside the name and "label: 5 values · κ 0.75 at L16" under it.
- **The bench for such a lens:** the summary line ("5 nodes/layer, one for each value of label
  fitted by mass-mean on residual stream activations"), its values, token position, state and
  build line, two badges (held out on its axis with κ and the layer; fitted on the design), the
  way to the observatory, and no Validate and no "Rebuild with…". One section, Results:
  held-out κ, accuracy against chance and the worst fold per layer; each value's own items
  answered right per layer; the table of answers at a chosen layer, opening at the best layer
  (`ValuesResults.tsx`); and a reading of any capture at the lens's site, each class's median
  and middle half on one value's direction, the lens's own items read by the fits that did not
  see them (`ValuesReadings.tsx`). Every chart has its exports, with the lens's `fitted_on` in
  the recipe. The numbers come through pure rules in `utils/valuesResults.ts`.
- **The compare chart:** such a lens has a line on the axis it was fitted on only, named
  "(fitted on the values)", with a sentence under the chart on what that line is; on another
  axis it has none, and the chart says why. Kinds are worded by one helper that asks the lens
  (`lensKind`), which the list and the chart share.
- **Three shared components gained a branch each** (additions; a lens with nodes and a
  two-value lens read as before): the badges, the summary line, and the validation panel, which
  is now a wrapper choosing between the old panel and the new results, so Build shows such a
  lens's own results through it (as L72 and L73 describe).
- **The `/app` skill** names `values` among the panels `open` takes.

**Checks.**

- Unit: 598 tests in 55 files pass (551 in 52 before the step). Type check clean, lint clean, the production build done. The fixture for the new
  kind (`src/test/designedValues.ts`) was copied by script from the real list entry, validation,
  reading, methods list and options reply of the lenses step 1 built, not typed.
- Shown to fail once: with the own-axis rule taken out of `compareLenses.ts`, its test for
  "draws no line on any other axis, and says why" failed (1 failed, 5 passed), and passed again
  with the file restored.
- e2e: the walk `docs/testing/walks/workshop.js` gained six checks at each size and passes
  whole: 94 checks, 46 at 1600 by 900 and 48 at 1280 by 800 (82 before), every earlier check still passing. The six: the form (axes and counts against the options route, the name
  following the choices, one value alone and a taken name refused); a mass-mean lens on the
  label's five values built from the form and read on the bench (list group, header, badges,
  the chart's κ and the table's row against the validation route, the layer select); a logistic
  lens on two chosen values built from the form (199 items, a two-by-two table); a reading of
  the whole capture through it (the note, the direction select, each class's drawn median
  against the readings route to six decimals); the comparison (the line's 24 values against the
  validation, the note, no line and a warning on the register); and a `show` command opening the
  form and the lens, then the way to the observatory, where the lens's flows are drawn.
- Found by looking at the pictures, and mended, with tests: the reading listed its classes in
  the order the capture's items come and coloured the ones outside the lens's values by that
  order, so a legend's order differed between two charts of one lens. Classes now come in the
  lens's own order, any other class after them, and a value keeps one colour across the lens's
  charts (`valueBands`, `classColours`).
- Pictures, beside the two-value lens's in `screens/new-app/workshop/new/`:
  `workshop-<size>-values-form`, `-values-top`, `-values-results` (two parts),
  `-values-reading`, `-values-compare`, `-values-observatory`, and the two forms as sent.

**Not tested, and why.**

- An axis with more than 20 values, a value with fewer than 10 items, and a capture with no
  fittable axis are tested as units only: the tank capture has none of them.
- A reading of another capture through such a lens was not walked (the walk reads the lens's
  own capture, where 199 or all of the items are the lens's own); the capture select is a unit
  test in the app, and a reading of another capture is one of step 1's backend tests.
- Save was not pressed, as in every walk, so a saved lens of designed values has not been seen
  in the app; the backend's test holds that a save queues no reports.
- A visitor's controls and a command sent from the MUD were not walked: the MUD is stopped.
- The observatory with such a lens was only opened: that its charts draw. Its wording, its
  node panel and its two refused requests (cards and marks, each 400) are step 4. Build and
  Layers with such a lens are step 4 too.
- The backend's suite was not run again: no backend file changed.

**Departures, each Claude's own.**

- The check decision said "about 100 items". The form builds on every item that has a chosen
  value, as the plan's form has no cap, so the walk's lenses hold 499 and 199 items (23 s and
  10 s to build, 1.9 MB and 0.7 MB).
- The workshop's prop `onAxisBuilt` is renamed `onFittedBuilt`, since two forms now use it.
- Beyond the plan's table "What is on screen": values as chips; the name's pattern; the badge
  "fitted on the design"; the table's "right" column and its layer select; the reading's
  direction select; the sentence under the compare chart.

**Suggestions (none built).** A cap on items in the form, by class, as the form for nodes has,
so a quick try on a large capture stays quick. The layers at a glance for a lens of designed
values (its bench has one section). Both wait for Andrew's word.

### 2026-12-28 16:05 PST: L73 answered; step 4 begins, its check decision

**L73 is answered.** The card's form on the design page was still empty when read once more;
Andrew gave his answer in chat with the hand-over after step 3: Claude's recommendation stands.
His answer to L72 is kept with the fuller account before him, so none of Build's own files is
touched, the panels it shares with the workshop show such a lens's own results, and Build goes
away with the old views. Written into the design document, the roadmap and the plan.

**What the reading for this step found** (the observatory's files read whole, and what the
backend serves for the two walk lenses):

- The observatory asks for such a lens's cards and marks (each refused, 400) and offers "Write
  report" on it, on a node and on its two networks; the tables link to those reports.
- Its 3-D note is UMAP's sentence: the view reads the reduction from settings such a lens does
  not have.
- A node is drawn and carded as `L7C2` with nothing saying it stands for the lens's third value.
- **A fault, not a wording:** for a lens with no lens on attention's write, the attention row
  offers "Build one". For a lens of designed values that build would be an ordinary UMAP lens
  on every item of the capture, because such a lens chooses its items by its values and not by
  its filters; the row says it copies settings such a lens does not have. Seen in the code, not
  yet in the browser.
- The frozen Layers page asks for the same cards and marks; it cannot be told otherwise without
  touching its file, so there the two refusals stay (they are caught, and nothing shows).
- Build's "report" button hands the shared panel only the lens's name, so the panel cannot ask
  the lens; it can show the backend's own refusal where it now offers "Write report".

**Step 4's check decision: unit (the observatory asks for no cards and no marks of a lens fitted
on the designed values, and offers no report on it or links to one; what it says in their
place; a node's and a route's value in the hover summary and in the card; the 3-D note and the
cluster chart's note from the one helper; the attention row offers no build from such a lens
and says why, shown to fail once without its fix, since the fault would start a wrong job; the
lens picker's group; the shared axes panel's sentence and the shared report panel showing a
refusal, each with every other lens's behaviour unchanged); e2e (the observatory's walk
`docs/testing/walks/observatory.js` gains a part for such a lens at 1600×900 and 1280×800: its
charts, a node selected, the 3-D note, narrowing to one value, the attention row with and
without a pair, and no request refused; the workshop's walk gains the old pages: Build with
such a lens and each of its five buttons pressed, never Build's own build button, and Layers
opened from it; both walks whole at both sizes afterwards, since hooks every lens goes through
change); capture (for the owner: the observatory with such a lens beside a lens with nodes at
the same size, and Build and Layers with one, in `screens/new-app/`).**

No critic gate: the allowance is used up, and none is asked for. The walk reads the two
throwaway lenses step 3 made; step 5 points its lines at the first kept lenses. Nothing in
`pages/BuildWorkspace.tsx`, `pages/LayersWorkspace.tsx` or the forms only Build uses is
changed; no backend file is expected to change.

### 2026-12-28 16:45 PST: step 4 done, the observatory and the old pages

**What was built,** in the app only (no backend file, no file of Build's or of Layers', no hook
or settings file):

- **Nothing is asked that the backend refuses.** The observatory asks for a lens's cards and
  for its marks against raw space only when the lens found its own groups (`reported` in
  `hooks/useReadingData.ts`, from the lens's own `answers.supervised`). For a lens of designed
  values it asks for neither, offers no "Write report" on the lens, on a node, on a route or on
  the two networks, and the tables link to none (`useReadingLists`, `TablesPanel`). The same
  holds for the attention row's own lens.
- **What it says in their place:** one line in Details while nothing is selected: "No reports on
  this lens: reports describe what a lens found without the labels, and this one was fitted on
  them. Its scores are its results, in the lens workshop." (`NO_REPORTS` in the new
  `utils/valueNodes.ts`).
- **What a node is.** Beside the cluster chart's title: "each node is one value of label: the
  items answered with it, held out". A node's hover begins "items answered scuba, held out",
  then its size and what it holds as for any node. Its card says "The items this lens answers
  scuba at layer 12. Each item is answered by the fit that did not see it, so the node holds
  what the lens gets right and what it takes for scuba." A route's card says the answers at its
  two ends (`nodeValue`, `valueName`, `valueCardLine`, `valuesChartNote`).
- **The 3-D view's two lines.** The note under the scene comes from the lens, not from UMAP's
  settings (`lensNearness`): "Each point is an item's positions on the values' directions, seen
  along their three main directions" for more than three values, and without the last clause
  for three or fewer, which are drawn as they are. The line in the panel's header read "three
  main directions (100–100% of the variance)" for any space of three dimensions or fewer; it
  now reads "the lens's own space as it is (three dimensions or fewer)". That second wording
  also changes for a lens with nodes whose layers in view were all reduced to 3-D.
- **The attention row** (the fault the reading found, now seen in the browser and mended): with
  no lens on attention's write, the row offered "Build one" from a lens of designed values, and
  the build would have been an ordinary UMAP lens on every item of the capture. `attentionBuild`
  now offers nothing from such a lens, and the button is off with its reason: such a lens has
  no settings or grouping to copy, and it chooses its items by its values, not by filters.
- **The top bar's lens list** has a group "Lenses of designed values", after the mass-mean axes
  and before the legacy schemas, from the same rule the workshop's list uses (`approachOf`).
- **The two panels Build shares with the workshop.** The axes panel says "No axes analysis for
  this lens: the analysis asks how much of the design a lens finds without the labels, and this
  lens was fitted on them." and asks the backend nothing (`LensAxes`). The report panel shows
  the backend's own reason where it offered "Write report": "None: 'walk-designed-mass-mean' is
  a lens of designed values: cards are for lenses whose nodes were found without the labels."
  (`useCardList` now carries a refusal; `AnalysisReport`, `LensReport`). Build's k advisor uses
  the same panel and says the same.

Files changed: `hooks/useReadingData.ts`, `useReadingLists.ts`, `useReadingSummaries.ts`,
`useReadingSpace.ts`, `useCard.ts`; `components/observatory/ReadingView.tsx`, `DetailsSide.tsx`,
`TablesPanel.tsx`, `AttentionLine.tsx`; `components/lenses/LensAxes.tsx`, `LensReport.tsx`;
`components/analysis/AnalysisReport.tsx`; `components/shell/LensPickers.tsx`;
`utils/attentionRow.ts`, `utils/lensKinds.ts`; new: `utils/valueNodes.ts`. Shared components
got optional additions only; every other lens goes through them as before.

**Checks.**

- **Unit:** 29 new tests, 627 in all, passing: the attention row's rule (2), the value a node
  stands for and the sentences made from it (11), what the observatory asks for and offers (4,
  new file `hooks/useReadingData.test.tsx`), the details panel (3), the room with such a lens
  (3), the shared axes and report panels (5, new file `components/lenses/supervised.test.tsx`,
  its refusal copied from the running backend's reply), the 3-D note for three values or fewer
  (1), and two more lines in the test of the 3-D header. **Two were shown to fail once:** the
  attention row's (1 failed of 22: the offer named `walk-values-logistic-attention`, a UMAP
  build) and the rule for what is asked (2 failed of 4 with the rule taken out).
- Types, lint and the app's build: clean.
- **The observatory's walk** gained four checks a size for such a lens: it opens in its own
  group with its notes and no report, and nothing is refused; a node's card, its hover in the
  3-D view, its members and a route; narrowing to one value; the attention row with a pair
  (`tank-k5-n15-attention`, opened as a third chart) and without one (the build off, with its
  reason, on the two-value lens, whose 3-D lines are the ones for three values or fewer).
  Whole: 54 checks a size where there were 50, the hall's map at three sizes and the comparison with
  Layers: every line ok at 1600×900 and at 1280×800, no request refused, no console error.
- **The workshop's walk** gained three checks a size for the old pages, and its check of the
  way to the observatory now fails if the observatory is refused anything for the lens. Whole:
  100 checks where there were 94 (49 at 1600×900, 51 at 1280×800), every line ok. Its refused
  requests are the two it has always listed (an axes analysis not run, and the failure the walk
  injects itself) and four from the old pages on `walk-designed-mass-mean`: Build's report
  asking for cards, the tune and the cut the walk presses to see them refused, and Layers'
  marks. None comes from the observatory or the workshop.
- **Pictures** (for Andrew), in `screens/new-app/observatory/new/`: `values-lens`,
  `values-beside-nodes` (the tank lens with nodes, same size, for the pair), `values-node`,
  `values-node-hover`, `values-narrowed`, `values-attention-row`, `values-two`, each at 1600
  and 1280; in `screens/new-app/workshop/new/`: `workshop-<size>-values-build-card`,
  `-validation`, `-axes`, `-report`, `-tune`, `-k`, `-rebuild` and `-values-layers`. Looked at
  before this entry was written.

**How the old pages stand with such a lens** (pictured; their files are not touched, L72 and
L73):

- **Build** lists it with its summary line and its two badges, and offers no Validate. Its
  validation button opens the shared results. Axes and report say the sentences above. Its own
  tune form opens with an estimate for a search ("9 settings × 24 layers…"), and pressing Tune
  ends in the backend's words: "a direction for each value, with no settings to tune". Its k
  table shows 5 at every layer; a changed k and "Cut a new version" end in: "its nodes are its
  values, so there is no other k to cut it at". No job started and no version was cut (counted
  before and after). "Save v1" sits beside the cut and was not pressed.
- **"rebuild with…" in Build** fills Build's own form as for a lens that found its groups:
  "Rebuild walk-designed-mass-mean with other settings", 15 neighbours, 6 dimensions, k 5, the
  name `walk-designed-mass-mean-r1`. Its Build button would make an ordinary UMAP lens on all
  499 items under that name: the attention row's fault again, in Build's own file. It was
  never pressed, and it stays as it is by L73 until Build goes.
- **Layers** draws the flows and the 3-D view, asks for the cards and the marks (two refusals,
  caught, nothing shows) and offers "Write report", which the backend would refuse. Not pressed.

**Not tested, and why.**

- A hover over a bar of the cluster chart for such a lens: the walk reads the hover of a mark
  in the 3-D view, and both hovers are made by the one summary. The summary's wiring
  (`useReadingSummaries`) has no unit test of its own; the walk's hover check is its check.
- "Work out" for node details, "Save", "Write report" in Layers and Build's Build button: none
  pressed. The first is a job the backend's own tests cover for such a lens; a save or a
  report belongs to Andrew; the last would make a wrong lens.
- The step control and readings of another step through such a lens: the tank capture has no
  steps, and such a lens places nothing (`answers.places` is false), so the room offers no
  reading. Not seen in a browser on a capture with steps.
- The backend's suite: no backend file changed in this step. It runs with the plan's closing
  checks.
- `/verify`'s live smoke: the MUD's containers are stopped; its static gate ran before the
  commit.

**Claude's own particulars** (beyond the plan's table): the wording of every line above; the
value as a hover's first line; the line in Details shown only while nothing is selected; the
chart's note joined to the attention-write note by a semicolon when both apply; the reason on
the row's button, as the "no k per layer" case has; the group's place in the top bar's list;
Build's report panel showing the backend's own refusal (it is handed only a name, so it asks
once and is refused once); the 3-D header's wording for three dimensions or fewer; the room
asking for cards once the lens is listed, so a lens with nodes shows its report box a moment
later than before.

**Seen and left, older than this plan:** with nothing selected, the Members table counts the
capture's sentences (499) on a lens built on part of them (199 here, 100 for `walk-bench`); at
1280 the 3-D header's line is cut after two letters.

**Suggestions,** none built: the attention row offering a build from a lens of designed values,
with the usual settings on that lens's own items; the cluster chart's bars named by their
values in place of `C0` to `C4`; a 3-D view that keeps the values' own axes (a lens of two
values draws as a line, both coordinates carrying the same number); the Members count on a
lens built on part of a capture.

### 2026-12-28 17:18 PST: step 5 begins, its check decision

The last step: the `/cluster` skill's operation, the first three lenses on the whole tank capture,
the walks' lines moved onto kept lenses, the report, the records and the pages. No code of the
backend or of the app is expected to change; if something has to, it is said here first.

**What the reading for this step found** (the skill's file, the route and its parameters, both
walks' lines for these lenses):

- The skill names three approaches and its worked example builds one of each; its table of what
  a lens answers has six of the eight entries (`values` and `supervised` are missing), and its
  list of `kind` has three of the four. The room's table of panels has no line for the form of
  designed values.
- The observatory's walk reads the two throwaway lenses the workshop's walk builds
  (`walk-designed-mass-mean`, `walk-designed-logistic-two`), so it fails on a lake where the
  workshop's walk has not run. Three of its four checks need only a lens on the label's five
  values; the fourth also needs a lens of three values or fewer (for the 3-D view's wording) and
  a lens whose items no lens on attention's write holds (for the row's refusal to build).
- Of the three first lenses, the one on the register has three values, so it serves the first of
  those two needs. None serves the second: all three hold the capture's 499 items, which the
  lens on attention's write holds too. That case stays with the lens the workshop's walk builds
  itself, and moves into that walk.

**Step 5's check decision: e2e (every command of the skill's new operation, and every changed
command of its worked example and of its list's reading, run as written against the running
backend, with only the capture's id, the names and the values put in; each reply read; both
walks whole at 1600×900 and 1280×800 once the observatory's reads kept lenses only and the
workshop's has the no-pair case and the comparison of the three first lenses with the six
kinds); measurement (for each of the three lenses: its build's time from the job's record, its
size on disk, its held-out κ at every layer against step 1's read-only check, which gave 0.677
for mass-mean on the label, 0.572 on the register and 0.787 for logistic regression on the
label, each to be equal at 24 of 24 layers; the comparison beside the six kinds quotes each
number with its footing); capture (for the owner: the workshop's comparison with the three
first lenses beside the six kinds, on the label and on the register, and the pictures page
refreshed with this plan's pictures). No unit test: nothing that runs in the product changes.**

The names are Claude's proposals: `tank-label-mass-mean`, `tank-register-mass-mean`,
`tank-label-logistic`. They are built through the skill's own commands, as jobs under the
holder script; none is saved (a saved version is the repo's record of a lens chosen for the
demonstration, which is Andrew's choice and still open). No critic gate: the allowance is used
up, and none is asked for. Then the plan's closing checks: the app's whole suite, types, lint
and build; the backend's lint, type check and whole suite; the two cross-checks on the tank
capture; the pages' check and the near-quote scan.

### 2026-12-28 17:33 PST: one change to the app after all, its check decision

The first picture of the comparison (the three kept lenses beside the six kinds) showed what no
test had: with nine lenses ticked the chart's palette of eight colours comes round, so on the
register the lens fitted on the register and the first lens with nodes are drawn in the same red.
The colours coming round is older than this plan and stays (a suggestion below). What belongs to
this plan is that a line fitted on the values looks like any line found without them: only the
legend's words tell them apart.

**The change:** in the shared compare chart (`components/lenses/LensCompare.tsx`, an addition for
these lenses only), a lens of designed values' line is drawn with diamonds, and the chart's key
says so. Every other line is as it was, in the workshop and in Build.

**Its check decision: unit (the line of a lens of designed values carries the mark and a lens
with nodes' line does not; the key's sentence); e2e (the walk's two comparison checks again, and
the picture).** Claude's own particular, under ROOM-38.

### 2026-12-28 18:31 PST: step 5 done, and the plan closed

**What was done.**

- **The skill.** `/cluster` has OP-L13, a lens of designed values: what there is to fit on, the
  build, what it found, any capture's positions, what such a lens is not asked, how to read it
  beside the others. Its list of what a lens answers has the two new entries, its table of the
  room's panels has the form, and its worked example builds a lens of designed values beside
  the other three. Every new or changed command was sent as written against the running
  backend. Three things of mine were found wrong that way and corrected: the reason given for
  the marks' refusal; the time for logistic regression ("about a minute", measured at 20
  seconds); and the worked example's listing, which would have stopped with an error on any
  capture that holds a lens of designed values.
- **The first lenses.** `tank-label-mass-mean`, `tank-register-mass-mean` and
  `tank-label-logistic`, built with the skill's command on all 499 items, as jobs under the
  holder script (29 s, 8 s and 20 s on the clock; the fits 2.2 s, 2.2 s and 14.3 s). Mean
  held-out κ 0.677, 0.572 and 0.787, each equal to the calculation at 24 of 24 layers; five
  draws of the folds move each by 0.02 at most. On the same folds the six kinds of lens with
  nodes read the label at 0.454 to 0.519 and the register at 0.076 to 0.169
  (`docs/scratchpad/designed_values_first_lenses.py`, which builds nothing, and its results).
- **The walks.** The observatory's reads the three kept lenses and no throwaway one: the label's
  mass-mean lens for its first three checks and the attention row, the register's for a lens of
  three values (pictured coloured on the register), the logistic one opened the same way. The
  one case no kept lens serves, a lens whose items no lens on attention's write holds, moved to
  the workshop's walk, on the two-value lens that walk builds. The workshop's walk gained one
  check, the three first lenses beside the six kinds in the compare chart, on the label and on
  the register: 59 checks in the file, 102 over the two sizes.
- **One change to the app,** by the entry of 17:33: a line fitted on the values has diamonds
  for its points in the compare chart, and the key says so. Its test was shown to fail first
  (1 failed of 10), then passed.
- **The records:** the report; two entries in `docs/RECOMMENDATIONS.md`; the design and roadmap
  documents; the plan's status; `CLAUDE.md`'s line for `/cluster`.

**The closing checks, and what each showed.**

- The app: type check clean, lint clean, 627 tests in 58 files pass, the build passes.
- The backend: ruff clean, mypy clean from a fresh cache (101 files), 422 passed and 1 expected
  failure (173 s).
- The observatory's walk whole: 54 checks at 1600 by 900 and 54 at 1280 by 800, all passing,
  nothing refused. The workshop's whole: 50 and 52, all passing.
- The two cross-checks on the tank capture: held, on the three kept lenses.
- The pages' check and the five-word scan: only the known older lines.

**What the closing found.** The observatory's first whole run at 1600 by 900 failed two checks
that this plan did not change, while three other sessions' heavy jobs loaded the machine. Both
passed alone, and the whole run passed at both sizes once the machine was quiet.

- The jump box's `lens show` gave the address four seconds, and the box first asks for the
  capture's lenses. The check now waits for the box's own "Looking…" to go (the walk changed,
  not the app).
- The table under the fingerprints read layer 0 where the room was opened at layer 3. That one
  is a fault in the app: on a slow page the room's window of layers can slip, and the room can
  be left with the address and the charts on different layers (two rounds of five, sampled
  with nothing pressed: `docs/scratchpad/observatory_window_race.js` and `.txt`). It is in the
  charts' scroll handling of 22 December, older than this plan and outside its list, so it was
  left as found and put to Andrew as L74, with the recommendation to mend it as a small step of
  its own. `docs/RECOMMENDATIONS.md` has the cause as far as it was read.

**Not tested, and why:** in the report.

**Claude's own in this step:** the three lenses' names; none saved; where OP-L13 sits and how
it is worded; the worked example's fourth lens; the observatory's walk reading kept lenses only;
the diamonds and the key's sentence; `CLAUDE.md`'s one line being the row for `/cluster`; the
wait in the jump box's check.

**Left for Andrew:** L74; the eighteen throwaway lenses (the line is in the report); the
suggestions in the report and in `docs/RECOMMENDATIONS.md`.
