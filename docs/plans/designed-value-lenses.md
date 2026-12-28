# Two new lens sources: mass-mean with one axis per value, and logistic regression

Related: docs/architecture/plan.md "The two new lens sources: the plan" (the roadmap), docs/design/design.md
"Lenses" (the design: LENS-62, LENS-63), docs/plans/new-app-step-7.md (the lens workshop's plan,
closed; this plan's model), docs/RECOMMENDATIONS.md (the calculation of 2026-12-28 this plan rests
on), docs/designed-value-lenses.md (this plan's run log, started on approval)

**Status:** planned on 2026-12-28 and **approved by Andrew the same day** as designed (L71), with
the old Build page left as it is (L72). The backend is open for these two sources only. The run
log, `docs/designed-value-lenses.md`, says where the work stands.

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

## Steps

Each step ends with its check, a commit and the run log ticked; its check decision is written in
the run log before any code.

| Step | What | Check decision |
|---|---|---|
| 0. Reading and design | Every reader of a lens read whole (14 places in the backend and 14 files in the app ask what a lens answers or test its kind, listed from a search); the record's shape and the new `answers` entry written into this plan; a fixture copied from a real record. Shown to Andrew if it changes the plan | none (reading; its output is this plan's design section, which steps 1 and 2 test) |
| 1. The build and the record | One module with the two fits, the build job, its route, readings at once; the options route lists each axis's values; the methods list names the two methods | unit (the fits against hand-worked examples; with two values the answer equals today's lens's sign; no item is ever answered by a fit that saw it, shown to fail once); measurement (on the tank capture the mass-mean line equals the calculation's and the logistic line the stored ceiling, at 24 of 24 layers) |
| 2. Everything that reads a lens | `answers` extended; each route either works on such a lens (flows, members, fingerprints, pipes and hubs, node details, the 3-D points, the list's headline, saving) or refuses in plain words (validate, tune, a new k, preview, the reading job, the axes analysis, marks, cards) | unit (one table of routes and their outcomes on a lens of each new kind; the old kinds' suites unchanged) |
| 3. The workshop | The new-lens panel's switch gains the choice; its form (axis, method, token position, name); the list's group; the bench (results per layer and per value, positions of any capture, open in the observatory); the compare chart's line | unit (the form's rules, a lens's panels, the compare line); e2e (the walk's new lines at 1600×900 and 1280×800, one lens of each method built from the room on about 100 items); capture (for the owner) |
| 4. The observatory and the old pages | Opening such a lens where lenses with nodes open: flows, the 3-D view in the space of its positions, a node's panel. Build and Layers are pictured with one, none of their files touched | e2e (the walk's lines); capture (for the owner, beside a lens with nodes) |
| 5. The skill, the first lenses, the records | `/cluster` gains the operation, each command run as written; three lenses on the whole tank capture (mass-mean on the label and on the register, logistic regression on the label), compared with the six kinds in the workshop; the report; the pages | e2e (the skill's commands as written); measurement (times, sizes, scores) |

## What changes on screen

| Where | The original | The proposal | Status |
|---|---|---|---|
| The workshop's new-lens panel | a switch of two: nodes per layer, one mass-mean axis | a third choice, designed values, with its own short form | new (approved); not built yet |
| The workshop's list | three groups: lenses with nodes, mass-mean axes, legacy schemas | a fourth group for these lenses, so one approach is shown at a time | new (approved); not built yet |
| The bench | a lens with nodes or a mass-mean axis | for these lenses: results, positions, open in the observatory | new (approved); not built yet |
| The compare chart | lines of lenses with nodes | their line beside them, on their own axis only | new (approved); not built yet |
| The observatory | lenses with nodes | opens these too | new (approved); not built yet |
| Build (frozen) | lists every lens of the capture | lists these as lenses with nodes; four of its buttons (tune, rebuild with, k per layer, axes) do not apply and answer with the backend's refusal | changed (approved, 2026-12-28); not built yet |

## Where the new files go

```
backend/src/services/lenses/supervised.py     the two fits, the build job, readings at once
backend/tests/test_lens_supervised.py         its tests, and the table of routes
backend/src/services/lenses/store.py          the two kinds, the `answers` entry, the headline on the lens's own axis
backend/src/services/lenses/options.py        each axis's values with their counts; the two methods
backend/src/services/jobs/kinds.py, api/routers/lenses.py, api/app_events.py    one job kind, one route, the refusals
frontend/src/utils/valuesForm.ts (+ test)     the form's rules
frontend/src/components/workshop/ValuesPanel.tsx
frontend/src/components/lenses/ValuesResults.tsx, ValuesReadings.tsx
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
| Such a lens opens wherever a lens with nodes opens, with few changes | a lens is opened from four files the build can write; flows, members, fingerprints, pipes and hubs are worked out from that (read). The 3-D view, node details and saving read more and were skimmed | 75%: the lowest. Step 0 reads each whole before anything is built; a reader that proves large is refused in plain words and listed |
| One new `answers` entry covers every reader | the 14 backend places and the 14 app files listed; `nodes` and `position` keep their meanings | 80%. Step 2's table of routes proves it for the backend, the walk for the app |
| Old lenses and records are unchanged | two added kinds; the two-value lens's code is not touched; both suites | 90% |
| The workshop's additions are small | the mass-mean panel is 59 lines on a pure rules module; the same pattern | 85% |
| What Build would show | its file read: these lenses fall under its "not mass-mean" branches | 85%. The walk pictures it |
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
