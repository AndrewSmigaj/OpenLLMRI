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

Approved 2026-12-28. Step 0, reading and design, is done: the design is in the plan's section
"Designed after the reading". Nothing is built. Step 1, the build and the record, is next.
One question is open for Andrew (L73, the old Build page read more closely); it touches
nothing before step 3.

## In flight

Nothing.

## Checklist

- [x] 0. Reading and design: every reader of a lens read whole; the record's shape and the two new `answers` entries written into the plan; the shapes checked against real records (the app's fixture is copied in step 3 from a real lens of step 1: none exists before)
- [ ] 1. The build and the record: one module with the two fits, the build job, its route, readings at once; the options route lists each axis's values; the methods list names the two methods
- [ ] 2. Everything that reads a lens: `answers` gains `values` and `supervised`; each route works on such a lens or refuses in plain words
- [ ] 3. The workshop: the switch's third choice, the form, the list's group, the bench, the compare chart's line
- [ ] 4. The observatory and the old pages: flows, the 3-D view, a node's panel; Build and Layers pictured, none of their files touched
- [ ] 5. The skill, the first lenses, the records: `/cluster` gains the operation; three lenses on the whole tank capture; the report; the pages

At the plan's end:

- [ ] The plan tier: the app's and the backend's whole suites, lint and types, the walk whole at both sizes
- [ ] The report, `docs/testing/reports/designed-value-lenses.md`, saying what was not tested and why
- [ ] The throwaway lenses listed for Andrew's own removal

## Lenses this plan made

None yet.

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
