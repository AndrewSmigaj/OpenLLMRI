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

Approved 2026-12-28. Step 0, reading and design, is in hand. Nothing is built.

## In flight

Step 0: every reader of a lens is being read whole; the record's shape and the new entry in what a
lens answers are to be written into the plan's design section; no code.

## Checklist

- [ ] 0. Reading and design: every reader of a lens read whole; the record's shape and the new `answers` entry written into the plan; a fixture copied from a real record
- [ ] 1. The build and the record: one module with the two fits, the build job, its route, readings at once; the options route lists each axis's values; the methods list names the two methods
- [ ] 2. Everything that reads a lens: `answers` extended; each route works on such a lens or refuses in plain words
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
