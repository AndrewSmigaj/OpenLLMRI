# Two new lens sources: mass-mean with one axis per value, and logistic regression

Related: docs/architecture/plan.md "The two new lens sources: the plan" (the roadmap), docs/design/design.md
"Lenses" (the design: LENS-62, LENS-63), docs/plans/new-app-step-7.md (the lens workshop's plan,
closed; this plan's model), docs/RECOMMENDATIONS.md (the calculation of 2026-12-28 this plan rests
on), docs/designed-value-lenses.md (this plan's run log, started on approval)

**Status:** planned on 2026-12-28 and **approved by Andrew the same day** as designed (L71), with
the old Build page left as it is (L72). **Built and closed the same day:** all six steps are
done, and the report is `docs/testing/reports/designed-value-lenses.md`. The backend is closed
again. The run log, `docs/designed-value-lenses.md`, has each step's own entry. One change went
beyond this plan's lists, at the last step, and is Claude's own: in the workshop's compare
chart, the line of a lens of designed values has diamonds for its points (the run log's entry of
17:33 gives its check decision).

## Context

The lens workshop's plan left two sources of a lens to a short plan of their own: a mass-mean
lens with one axis per value (L68) [LENS-62], and a lens made by logistic regression, which
Andrew added to the sources on 2026-12-28 [LENS-63]. Both are told the design: at each layer they
fit one direction for each value of one designed axis, read an item as its position on every
direction, and answer with the value it sits highest on. They differ only in how a direction is
fitted. So this plan builds them as one family, here called **lenses of designed values** (the
name is Claude's proposal), beside the lenses that find their own groups and beside today's
two-value mass-mean lens, which stays as it is.

**Measured before planning** (the tank capture, 499 items, the lenses' own folds; the script and
its results are in `docs/scratchpad/lens_linear_reads*`):

| Read of the label, held out | Mean κ over 24 layers | Best layer |
|---|---|---|
| logistic regression | 0.79 | 0.83 |
| mass-mean, one axis per value | 0.68 | 0.75 |
| the best lens with nodes, as built | 0.52 | 0.63 |

The logistic line equals the stored validation's ceiling at 24 of 24 layers, so these numbers
stand beside the lenses' own. On the register, an axis that cuts across the word's senses,
mass-mean with one axis per value reads 0.57 where the lenses with nodes read 0.08 to 0.17.

## What such a lens is (the design proposed)

- **Made from:** a capture, a site, one designed axis with two values or more (the label, or a
  field of the items' categories), and a method: `mass_mean` (each value's mean against the mean
  of all the other items, scaled as today's lens scales its one axis) or `logistic` (the model
  behind a validation's ceiling line: logistic regression on standardized states).
- **Positions:** any capture at the lens's site is read at once, with no job: each item's
  position on every value's direction, at every layer [LENS-62].
- **Nodes and flows:** at each layer a node is one value, the same nodes at every layer, and an
  item sits in the node of its answer. The lens's own items are placed by their **held-out**
  answers: each by a fit that did not see it. Fitted on all its items, logistic regression gives
  99.4% of them their own label at every layer (2,880 directions for 499 items), so the flows
  would be five straight bands; held out, an item's answer changes 1.4 times across the layers,
  and the flows show where the read mistakes one value for another [LENS-63].
- **Validated as it is built,** on the folds every other lens of the capture uses: κ, accuracy,
  the worst fold and AMI per layer, and each value's own share right. Its record is written so
  the compare chart and the list's headline read it as they read any lens's [LENS-60].
- **What it answers** [LENS-61]: nodes and flows, yes; positions at once, yes; a new k, no (its
  nodes are the axis's values); validating again, tuning, the one-layer preview and the reading
  job, no, each refused in plain words. One new entry in a lens's `answers` says so in the one
  place every reader asks.
- **What it cannot do:** find a group the design did not name. It stands beside the lenses that
  are not told the labels, never in their place.

## Designed after the reading (step 0, 2026-12-28)

**What was read.** The backend's lens code whole where such a lens goes through it (`store.py`,
`view.py`, `build.py`, `versions.py`, `frame.py`, `options.py`, `flows.py`, `details.py`,
`atlas.py`, `massmean.py`, the lens routes and the cards' routes), and the gate and the record's
shape in the parts that will refuse it (`validate.py`, `raw.py`, `search.py`, `axes.py`,
`readout.py`, the cards' evidence). In the app: every place that asks what a lens answers or
tests its kind (a search gives 14 files beside Build and the tests), the shared validation,
badges and summary components, the workshop's panel rules, and the Build page's lens list with
the frozen forms behind its buttons. The record shapes below were checked against real records
of the tank capture (`tank-k5-pca50-kmeans` and the two-value lens `walk-axis`).

### The records

A lens of designed values lives where every lens lives and holds the files a lens with nodes is
opened from, so the code that opens a lens needs no second path:

| File | Holds |
|---|---|
| `lens.json` | the record: `kind` is `designed_values`; a new field `fitted_on` holds the axis, its values in order, the method (`mass_mean` or `logistic`), the seed and the number of folds; no reduction or grouping settings (as the two-value lens has none); `versions: ["v1"]` |
| `items.parquet` | the lens's items: those with one of the values on the axis, in capture order |
| `fit/values.npz` | the directions fitted on all the items, for reading other captures: `weight` [layers, values, 2,880] and `offset` [layers, values]; a position is `state · weight + offset` for both methods |
| `fit/embed.npz` | the lens's own items' held-out positions [layers, items, values]: the 3-D view draws them, as it draws any lens's own space |
| `fit/top4.npz` | the model's own routing of the items, as every lens with nodes keeps |
| `v1/version.json`, `v1/assign.npz` | the one version: each item's node at each layer is the index of the value it sits highest on, held out; k is the number of values at every layer |
| `validation.json` | written by the build, in the shape a lens with nodes has, at the one k it has: `layers[layer][k].heldout[axis]` holds κ, accuracy, the worst fold and AMI (the function the other validations score with); `agreement` holds the answers' AMI with every designed axis; `confusion` counts, for each true value, the answers given; `seeds` is null; there is no `comparison` |
| `routes.json`, `brought.json` | written after the build, by the functions a lens with nodes uses |

Because the validation nests at k as the others do, the compare chart, the layers at a glance and
the list's headline read it with the code they have; the headline reads the lens's own axis in
place of the label.

**The fits.** Mass-mean: for each value, today's function with the value as one side and all the
other items as the other, so the value's mean sits at +1 and the rest's at −1 on its own
direction; with two values the answer is today's lens's sign. Logistic regression: the model
behind a validation's ceiling (standardized states, `max_iter` 2000, the seed), its scores
written as weights and offsets on the raw states; with two values its one direction is kept as a
pair of opposite ones. Positions are served as these scores, not as probabilities.

**Held out, everywhere.** The folds are the label's, made as every other lens of the capture
makes them. Each of the lens's items gets its position, its node and its place in the 3-D view
from the fold's fit that did not see it; a reading of the lens's own capture at its own site
gives those same held-out positions for the lens's items, and the all-items fit for any other
item or capture. A build is refused, in words, when some fold's training items hold no item of
one of the values.

**The request and its limits.** `POST /api/lenses/designed-values` with the capture, a name, `axis` (the
label or a categories field), `method`, and optionally `values` (some of the axis's values; all
by default), the token position, filters, the families field, folds and seed; job kind
`designed_values_build`. Two to 20 values; 10 items or more for each value; 10 to 4,095 items, as every
lens. The options route gains each designed axis's values with their counts among the items a
build would take; the methods list gains the two methods and these limits.

### What such a lens answers

Two new entries in `answers`, where the plan sketched one, because two different questions were
being asked of `nodes`:

- **`values`**: the axis, its values and the method, or null. It reads any capture at once as a
  position on every value; its nodes are those values. (`position` keeps meaning one contrast
  with no nodes, which is what the app asks it for.)
- **`supervised`**: true for a lens fitted on the designed values (these, and the two-value
  lens), which is validated as it is built. Validating again, a search of settings, the axes
  analysis and cards check a lens that finds its own groups; today five gates ask `nodes` for
  that (validate, tune, the axes route and its job, cards), and they move to `supervised`. The
  two-value lens is refused there as before, in the same words.

So a lens of designed values answers: nodes and flows yes; `places` no (no reading job);
`versions` null (no k); `position` no; `values` yes; `supervised` yes; `seeded` no.

### Every reader, and what it does with such a lens

| Reader | Outcome | Change |
|---|---|---|
| The list, its headline | works | the headline reads the lens's own axis; the entry carries `fitted_on` |
| Opening it (`open_lens`), flows, expert flows, members, fingerprints | work | the view's settings for a figure's recipe come from the lens's record |
| Pipes and hubs, the network of latent space, brought by attention | work | they take the lens's seed, which no longer lives only in reduction settings: one accessor on the record |
| Node details (neurons, logit lens, surface check, routing effect) | work | none |
| The 3-D points | work | the width is the number of values |
| One lens's record (`GET` a lens) | works | served without the unused settings |
| Readings (`GET`) | work at once | a third branch beside the two-value lens's and a made reading's |
| Saving a version, the atlas entries | work | the atlas entry names the lens's own record; **no reports are queued** for such a lens |
| A new k (`POST` versions) | refused in words | it asks `versions`, which it did not before (a two-value lens got a missing-file error there) |
| Validate, tune, the axes analysis (route and job), cards (every card route) | refused in words | the five gates ask `supervised` |
| The marks against raw space | refused in words | a check the route lacked (today it says to validate first, which would mislead here) |
| The reading job | refused in words | none (`places`) |
| The one-layer preview | not a reader: it is of a capture and a form's settings, never of a lens | none; the plan's list named it by mistake |

### The app

- The lens list's entry carries `answers.values`; words for such a lens (its kind in a list, the
  nearness sentence under a 3-D view, the summary line) come from one new helper that asks the
  lens, where today they are read from reduction settings such a lens does not have.
- The workshop: a fourth approach in the panel rules; the new-lens panel's third form; its own
  results and readings components; the compare chart needs no change beyond the kind's words.
- Three shared components gain a branch for these lenses, as each has one for the two-value
  lens: the badges (no self-check badge and no Validate button), the validation panel (shows the
  lens's results), the summary line.

### What the reading changes in the plan

1. Two `answers` entries, not one, and five gates moved to the second (above); the marks' route gains a check.
2. The preview is dropped from the refusals; a new k joins them with a check the route lacked.
3. Positions as well as nodes are held out for the lens's own items, in the 3-D view and in a
   reading of its own capture.
4. A build can take some of an axis's values; the limits and the fold refusal are set.
5. Saving such a lens queues no reports.
6. Names (Claude's proposals): the module `services/lenses/designed_values.py`, the job kind
   `designed_values_build`, the route `POST /api/lenses/designed-values`, the record's field
   `fitted_on`, and one kind, `designed_values`, with the method (`mass_mean` or `logistic`)
   inside `fitted_on` (settled at step 1: every test of the two-value lens's kind keeps its
   meaning, and a third method would need no new kind).
7. **The old Build page, more exactly than L72's card said** (put to Andrew as L73). The card
   named four buttons that would refuse. Read closely: five buttons do not apply to such a lens.
   Two open shared panels (axes, report), which can say so in a sentence. Three open Build's own
   frozen forms: tune and k per layer end in the backend's refusal; "rebuild with…" opens the
   ordinary build form with its starting settings, and a build from it would make an ordinary
   UMAP lens under the new name, not a refusal. The validation panel, the badges and the summary
   line are shared components: without a branch for these lenses they would print words that
   are not true of them (a k profile of one column, "votes by its nearest training items",
   "validate again to compare with raw space", a self-check badge, a Validate button). With the
   branches above they print the lens's own results, in Build as in the workshop. No file of
   Build's is touched either way.

## Steps

Each step ends with its check, a commit and the run log ticked; its check decision is written in
the run log before any code.

| Step | What | Check decision |
|---|---|---|
| 0. Reading and design | Every reader of a lens read whole (14 places in the backend and 14 files in the app ask what a lens answers or test its kind, listed from a search); the record's shape and the new `answers` entry written into this plan; a fixture copied from a real record. Shown to Andrew if it changes the plan | none (reading; its output is this plan's design section, which steps 1 and 2 test) |
| 1. The build and the record | One module (`designed_values.py`) with the two fits, the build job, its route, readings at once; the record's new field and kind, and what such a lens answers (a build ends by opening the lens for its pipes and hubs, so the answers come with it); the options route lists each axis's values; the methods list names the two methods and the limits. **Done 2026-12-28** | unit (the fits against hand-worked examples; with two values the answer equals today's lens's sign; no item of the lens is ever placed or read by a fit that saw it, shown to fail once; the limits and the fold refusal); measurement (on the tank capture the mass-mean line equals the calculation's and the logistic line the stored ceiling, at 24 of 24 layers) |
| 2. Everything that reads a lens | each reader in the table above either works on such a lens or refuses in plain words (the five gates ask `supervised`; a new k and the marks gain their checks); saving queues no reports. **Done 2026-12-28** | unit (one table of routes and their outcomes on a lens of each new kind; the old kinds' suites unchanged) |
| 3. The workshop | The new-lens panel's switch gains the choice; its form (axis, values, method, token position, name); the list's group; the bench (results per layer and per value, positions of any capture, open in the observatory); the compare chart's line; the helper that words such a lens, and the three shared components' branches | unit (the form's rules, a lens's panels, the compare line); e2e (the walk's new lines at 1600×900 and 1280×800, one lens of each method built from the room on about 100 items); capture (for the owner) |
| 4. The observatory and the old pages | Opening such a lens where lenses with nodes open: flows, the 3-D view in the space of its positions, a node's panel. Build and Layers are pictured with one, none of their files touched | e2e (the walk's lines); capture (for the owner, beside a lens with nodes) |
| 5. The skill, the first lenses, the records | `/cluster` gains the operation, each command run as written; three lenses on the whole tank capture (mass-mean on the label and on the register, logistic regression on the label), compared with the six kinds in the workshop; the report; the pages | e2e (the skill's commands as written); measurement (times, sizes, scores) |

## What changes on screen

| Where | The original | The proposal | Status |
|---|---|---|---|
| The workshop's new-lens panel | a switch of two: nodes per layer, one mass-mean axis | a third choice, designed values, with its own short form | new (approved); built 2026-12-28 |
| The workshop's list | three groups: lenses with nodes, mass-mean axes, legacy schemas | a fourth group for these lenses, so one approach is shown at a time | new (approved); built 2026-12-28 |
| The bench | a lens with nodes or a mass-mean axis | for these lenses: results, positions, open in the observatory | new (approved); built 2026-12-28 |
| The compare chart | lines of lenses with nodes | their line beside them, on their own axis only | new (approved); built 2026-12-28 |
| The observatory | lenses with nodes | opens these too | new (approved); built 2026-12-28 |
| Build (frozen) | lists every lens of the capture | lists these as lenses with nodes. Five of its buttons do not apply: axes and report open shared panels that say so; tune and k per layer end in the backend's refusal; "rebuild with…" opens the ordinary build form. Its results panel, badges and summary line show the lens's own, through the shared components | changed (approved, 2026-12-28: L72, and this fuller description by L73); pictured 2026-12-28, as described |

## Where the new files go

```
backend/src/services/lenses/designed_values.py    the two fits, the build job, readings at once
backend/tests/test_lens_designed_values.py        its tests, and the table of routes
backend/src/services/lenses/store.py          the kind, `fitted_on`, the two `answers` entries, the seed's accessor, the headline on the lens's own axis
backend/src/services/lenses/raw.py            the ceiling's model, defined once for the ceiling and this lens
docs/scratchpad/designed_values_check.py      the read-only check against the tank capture's recorded numbers
backend/src/services/lenses/view.py, routes.py, network.py, atlas.py, search.py, axes.py    one line or two each (the table above)
backend/src/api/routers/analysis.py           the cards' gate
backend/src/services/lenses/options.py        each axis's values with their counts; the two methods
backend/src/services/jobs/kinds.py, api/routers/lenses.py, api/app_events.py    one job kind, one route, the refusals
frontend/src/utils/valuesForm.ts (+ test)     the form's rules
frontend/src/components/workshop/ValuesPanel.tsx
frontend/src/components/lenses/ValuesResults.tsx, ValuesReadings.tsx
frontend/src/components/lenses/LensBadges.tsx, LensValidation.tsx, LensAxes.tsx, LensReport.tsx; utils/lensAsSchema.ts    a branch each for these lenses (shared with Build)
frontend/src/utils/workshopPanels.ts, lensKinds.ts, compareLenses.ts, types/lens.ts, api/client.ts    additions
docs/testing/walks/workshop.js                new lines
.claude/skills/cluster/SKILL.md, CLAUDE.md    one operation; one line
docs/designed-value-lenses.md                 the run log
docs/testing/reports/designed-value-lenses.md the report
```

Not touched: `pages/BuildWorkspace.tsx` and the forms only it uses, the Layers page, today's
two-value lens (`massmean.py`, its route and its form), the MUD, hooks, settings, workflow files.
The file names are Claude's proposals.

## How sure

| Claim | Rests on | How sure, and what would raise it |
|---|---|---|
| The two sources are one family behind one module | both fit one direction per value and answer with the highest; the calculation ran both through one shape | 88% |
| The scores are right | measured on the tank capture; the logistic line equals the stored ceiling at 24 of 24 layers | 95% there. Other captures: not measured |
| Held-out placing gives flows worth reading | measured: a fit on all items hands the labels back (99.4%); held out, an answer moves 1.4 times in 24 layers | 80%. Whether the picture reads well is Andrew's look |
| Such a lens opens wherever a lens with nodes opens, with few changes | every reader now read whole (step 0): flows, members, fingerprints, pipes and hubs, the network, brought by attention, node details and the atlas work from the opened lens; three need a line (the seed, the 3-D width, the atlas's settings) | 88% (was 75% before the reading). Step 2's table of routes proves it |
| Two new `answers` entries cover every reader | each backend gate and each app reader listed with its outcome (step 0); `nodes` and `position` keep their meanings, and the two-value lens answers as before | 88% (was 80% with one entry). Step 2's table of routes proves it for the backend, the walk for the app |
| Old lenses and records are unchanged | two added kinds; the two-value lens's code is not touched; both suites | 90% |
| The workshop's additions are small | the mass-mean panel is 59 lines on a pure rules module; the same pattern | 85% |
| What Build would show | its file and the forms behind its buttons read (step 0): no path throws, because such a lens's entry names no reduction or grouping the frozen forms would look up | 85%. The walk pictures it, with each of the five buttons pressed |
| A build is quick | mass-mean: seconds. Logistic: 1.1 s a fit, 144 fits, so 1.5 to 3 minutes for 500 items | 85%. Larger captures and axes with many values: not measured |
| The design is maintainable | one module beside `massmean.py`; the reductions' and groupings' interfaces are not bent to take a fit that needs labels. Known smell, flagged: two mass-mean code paths until the two-value lens is folded in (a suggestion below) | 85% |

## Verification

At every step: the backend's whole suite, ruff, mypy and a full restart; the app's suite, the type
check, lint and the build when the app changed; the MUD's static gate before each commit of code
(its live smoke is not run while the MUD's containers are stopped). At the plan's end: the walk
whole at both sizes; the two cross-checks on the tank capture; the pages' check and the
near-quote scan; the report in `docs/testing/reports/designed-value-lenses.md`, which says what
was not tested and why. Heavy steps run through `mlock heavy`, each on its own; jobs started from
the browser or by curl run under the holder script. The model is never loaded; no agents.

## What needed his word, and his answers

1. **L71, go ahead:** the backend opened for these two sources, as designed above (nodes and
   flows by held-out answers), or the smaller form (positions and the score only, no nodes).
   Claude recommended the first. **Answered 2026-12-28: go ahead as designed.**
2. **L72, the old Build page:** leave it as it is (these lenses show in its list, four buttons
   refuse), or leave them out of its list (one line in Build's file, an exception to its freeze).
   Claude recommended leaving it: Build goes with the old views. **Answered 2026-12-28: left as
   it is.**
3. **L73, the same page, after the reading:** what Build would show is fuller than L72's card
   said (item 7 above). Claude recommended the same answer, with the shared panels saying what
   does not apply. **Answered 2026-12-28: the answer to L72 is kept.**

The walk again builds small throwaway lenses named `walk-…` (two here). They are lake data, no
route deletes a lens, and they stay until Andrew removes them by hand, as he chose for the others
(L65).

## Decisions this plan touches

- **L68** (2026-12-27) and **LENS-62:** one axis per value, each value against the rest; the
  highest is the answer; the two-value lens stays. Built here as decided.
- **LENS-63** (2026-12-28): logistic regression joins the sources; Claude's reading of it is
  settled here and put to him (L71); he approved it as designed the same day.
- **LENS-60, LENS-59, LENS-61, APP-39:** no approach set aside and one shown at a time; every
  action has a route and a skill operation an agent can use; a lens says what it answers;
  ordinary desktop screens.
- **ROOM-38:** the workshop's particulars are Claude's; the additions above are listed as new.
- **The review of 2026-12-20, L64, L69, L70:** Layers and Build frozen until the retirement;
  what shared code changes in Build is shown to him (L72); he leaves Build as it is.
- **L65:** throwaway lenses are removed by his hand.
- **L67:** the comparison inside a validation uses the exact PCA; not touched.
- **ORDER-6, WAY-11:** nothing is removed. **LLM-19:** no analysts. **ORDER-28:** the capture
  stays set aside; nothing here loads the model. **WAY-22:** live checks with guest accounts.

## Not in this plan

Cards and reports on these lenses (analysts, his yes); any search of logistic regression's
strength; the axes analysis and the disagreement marks from such a lens; building one through
the command channel; other captures than the tank one.

**Suggestions recorded, waiting for his word:** a route that deletes a draft lens (none exists,
so every trial lens stays until removed by hand; it would refuse a saved lens or one with cards);
folding the two-value lens into this family, so mass-mean has one code path; grouping items in
the space of the designed directions (a lens that is told the axis and still finds its own
groups); the nearest class mean as a third method (it reads the same as mass-mean here, 0.67).
