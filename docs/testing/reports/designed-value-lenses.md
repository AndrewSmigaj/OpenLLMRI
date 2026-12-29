# Report: the two new lens sources (lenses of designed values)

Related: docs/plans/designed-value-lenses.md (the plan; "Designed after the reading" is the design
that was built), docs/designed-value-lenses.md (the run log, with each step's own entry),
docs/testing/walks/workshop.js and docs/testing/walks/observatory.js (the walks),
docs/RECOMMENDATIONS.md (the entries of 2026-12-28), docs/architecture/plan.md "The two new lens
sources: the plan" (the roadmap), .claude/skills/cluster/SKILL.md (OP-L13)

2026-12-28. The plan was approved by Andrew that day (L71: as designed; L72 and L73: the old Build
page left as it is) and built the same day in six steps, each committed and pushed (`569862f`,
`49fe00e`, `d829511`, `1b0a75b`, `4bbb75a`, and the last step's commit, which carries this
report). This report closes the plan. One thing is not done: the throwaway lenses the walks and
the skill's examples made are still in the lake (the last section says why, and gives the line).
One question came of the closing and waits for Andrew: L74, a fault its walk found in the
observatory, older than this plan and left as found.

## What changed

- **Two new sources of a lens, built as one family** [LENS-62, LENS-63]: a mass-mean lens with
  one axis per value, and a lens made by logistic regression. Both are told one designed axis
  (the label, or a field of the items' categories) and fit, at every layer, one direction for
  each of its values; an item is read as its position on every direction and answered with the
  value it sits highest on. A node is one value, the same nodes at every layer, so such a lens
  has flows and opens wherever a lens with nodes opens. The family is called lenses of designed
  values (Claude's name); in the records it is one kind, `designed_values`, with the method
  inside what it was fitted on.
- **No item is answered by a fit that saw it.** The lens's own items are placed by the fit on
  the other folds, the folds the capture's other lenses are validated on. Fitted on all of them,
  logistic regression hands 99.4% of the tank items their own label at every layer; held out,
  the flows show what a linear read of each layer gives. The lens is validated as it is built,
  has no k to choose, and reads any capture at once, with no job.
- **The backend** (`backend/src/services/lenses/designed_values.py`, 405 lines, and a line or two
  in fourteen other files): the two fits behind one shape, the build as a job with its route,
  readings at once, and two new entries in what a lens answers (`values`, `supervised`). Every
  route that reads a lens works on such a lens or refuses it with its reason: a new k,
  validating, tuning, a reading by job, the axes analysis, the marks against raw space and every
  card are refused in words; a save queues no reports. 15 files, 636 lines added and 65 removed;
  one new test file of 16 tests.
- **The lens workshop:** a third approach in the new-lens panel with its own form, a fourth
  group in the list, a bench for such a lens (held-out scores per layer, each value's own items
  answered right, the table of answers at a chosen layer, a reading of any capture on one
  value's direction), and its line in the compare chart, on the axis it was fitted on only, with
  diamonds for its points.
- **The observatory:** such a lens opens as a lens with nodes does. Its own group in the lens
  list; a line saying what a node is; a node's hover and card naming its value; no report or
  mark asked for or offered, with one line saying why; the 3-D view's own note; and no build
  offered from it in the attention row. That last mended a fault found by reading: the row's
  build would have made an ordinary UMAP lens on every item of the capture.
- **The app, in all:** 56 files of `frontend/src`, 1,946 lines added and 126 removed.
- **Skills and the guide:** `/cluster` has the operation OP-L13 (what there is to fit on, the
  build, what it found, any capture's positions, what such a lens is not asked, how to read it
  beside the others), its list of what a lens answers has the two new entries, its table of the
  room's panels has the form, and its worked example builds a lens of designed values beside the
  other three; `/app` names the `values` panel; `CLAUDE.md`'s line for `/cluster`.
- **Two older faults mended on the way, each with a test:** a new k asked of a two-value
  mass-mean lens answered 404 with a missing file's path and is now refused in words; the 3-D
  view's header printed "three main directions (100–100% of the variance)" for any space of
  three dimensions or fewer.

**What shows on screen,** with its status:

| Where | Status |
|---|---|
| The workshop's new-lens panel: a third choice, designed values, with its own form | new (approved, 2026-12-28, L71); built and walked |
| The workshop's list: a fourth group for these lenses | new (approved, 2026-12-28, L71); built and walked |
| The bench for such a lens: its results, a reading, the way to the observatory | new (approved, 2026-12-28, L71); built and walked |
| The compare chart: such a lens's line on its own axis only, said to be fitted on the values, its points diamonds | new (approved, 2026-12-28, L71); the diamonds are Claude's own particular, added at the last step |
| The observatory: opens such a lens, worded for what it is | new (approved, 2026-12-28, L71); built and walked |
| The observatory's 3-D header for any space of three dimensions or fewer: "the lens's own space as it is" | a bug fix; it also changes a lens with nodes whose layers in view are all 3-D |
| The attention row: no build offered from such a lens, with the reason on the button | a bug fix (the build would have been a UMAP lens on every item) |
| Build (frozen): lists such a lens as a lens with nodes; the shared panels show its own results; five of its buttons do not apply | changed (approved, 2026-12-28: L72, and the fuller account by L73); pictured, none of its files touched |
| Layers (frozen): draws such a lens's flows; still asks for cards and marks and offers a report the backend refuses | as in the original, by L72 and L73; pictured, none of its files touched |

## The first lenses, and what they read

Three lenses on the whole tank capture (`session_1434a9be`, 499 items, 24 layers), built with
the skill's own commands as written. None is saved; such a lens has no cards. Beside them, the
capture's six kinds of lens with nodes as built. All nine are on one footing: the same items,
the same five stratified folds (the weaker kind: the capture names no scene families), mean
held-out κ over the 24 layers. The script is `docs/scratchpad/designed_values_first_lenses.py`,
which builds nothing; its results are beside it (`designed_values_first_lenses_tank.txt`,
`.json`).

| Lens | Fitted on | Mean κ | The number calculated before the plan | Layers equal | Best layer | Over five draws of the folds | Fits | The job | On disk |
|---|---|---|---|---|---|---|---|---|---|
| `tank-label-logistic` | the label's 5 values, logistic regression | 0.787 | 0.787 | 24 of 24 | 0.830 at L10 | 0.786 (0.779 to 0.788) | 14.3 s | 20 s | 1.9 MB |
| `tank-label-mass-mean` | the label's 5 values, mass-mean | 0.677 | 0.677 | 24 of 24 | 0.752 at L16 | 0.679 (0.676 to 0.682) | 2.2 s | 29 s | 1.9 MB |
| `tank-register-mass-mean` | the register's 3 values, mass-mean | 0.572 | 0.572 | 24 of 24 | 0.707 at L18 | 0.572 (0.559 to 0.581) | 2.2 s | 8 s | 1.3 MB |

| Lens with nodes, as built (k 5 at every layer) | Mean κ on the label | On the register |
|---|---|---|
| `tank-k5-pca50-kmeans` (PCA, K-means) | 0.519 | 0.080 |
| `tank-k5-n15-spectral` (UMAP, spectral) | 0.497 | 0.082 |
| `tank-k5-pca50` (PCA, Ward) | 0.476 | 0.087 |
| `tank-k5-pca50-spectral` (PCA, spectral) | 0.469 | 0.076 |
| `tank-k5-n15-kmeans` (UMAP, K-means) | 0.464 | 0.169 |
| `tank-k5-n15` (UMAP, Ward) | 0.454 | 0.159 |

- **The two cross-checks held.** Each built lens gives the number calculated before the plan at
  24 of 24 layers (κ to four decimals). The logistic lens equals the ceiling stored in each of
  the six lenses' validations on all four scores (κ, accuracy, the worst fold, AMI) at 24 of 24
  layers, so the nine were held out on the same folds.
- **On the label,** logistic regression reads 0.27 to 0.33 above the six kinds as built, and
  mass-mean 0.16 to 0.22 above them. The gap says how much a layer's nodes give up by pressing
  it into five groups, not which lens is better: the lenses with nodes were not told the labels.
- **On the register the nodes say little (0.08 to 0.17) and a lens told the axis reads it at
  0.57,** rising with depth to 0.71 at L18: the nodes follow the sense of the word, and the
  register cuts across it.
- **Another draw of the folds moves these means by 0.02 at most.** The lenses with nodes have
  one draw of these folds only. Their five-draw means in the records (0.45 to 0.52 as built,
  0.50 to 0.55 searched) are on another footing, 100 test items a draw, and are not ranked
  against the numbers above; they sit in the same gap.
- **The times are not measurements of speed:** other sessions were using the machine. The first
  job read the capture cold. The plan allowed 1.5 to 3 minutes for logistic regression on 500
  items; its fits took 14 seconds.

In the workshop the nine are one chart (pictures `workshop-<size>-values-first-label` and
`-values-first-register` in `screens/new-app/workshop/new/`): by κ on the label, two lines with
diamonds over six without; on the register, the register lens's line over the six, and a line
of text saying why the two lenses fitted on the label have none there. The chart warns of
nothing, since the nine hold the same items on the same folds.

## Check decisions, as carried out

| Step | Decision | Carried out |
|---|---|---|
| 0. Reading and design | `none (reading)` | every reader of a lens read whole (14 places in the backend, 14 files in the app); the record's shape, the two new answers, each reader's outcome and the limits written into the plan; seven things the reading changed listed there; one question put (L73) |
| 1. The build and the record | `unit`; `measurement` | 12 tests; the held-out placing replaced on purpose by the all-items fit, three tests failed, restored; on the tank capture mass-mean and logistic regression equal the calculation at 24 of 24 layers and logistic the stored ceiling on all four scores; one lens of each method built by curl on 100 items |
| 2. Everything that reads a lens | `unit (one table of routes and outcomes)` | 4 more tests, one of them the whole table for each method; the new-k gate taken out on purpose, three tests failed with 404 for 400, restored; the same table asked live of the two small lenses; suite 422 passed, 1 expected failure |
| 3. The workshop | `unit`; `e2e`; `capture (for the owner)` | 47 new tests (598); the own-axis rule taken out of the compare chart, its test failed, restored; the fixture copied by script from real replies; the walk at 94 checks with a lens of each method built from the form; one fault found in the pictures and mended with tests (a legend's order differing between two charts of one lens) |
| 4. The observatory and the old pages | `unit`; `e2e`; `capture (for the owner)` | 29 new tests (627); two shown to fail once (the attention row's offer; what the room asks for); the observatory's walk with four new checks a size, the workshop's with three for Build and Layers; Build's five buttons pressed, never its own Build button |
| 5. The skill, the first lenses, the records | `e2e (the skill's commands as written)`; `measurement`; `capture (for the owner)`; and, for the one change to the app, `unit` | every command of OP-L13 and every changed command of the worked example sent as written, the refusals included; three lenses built with them, measured (the table above); the compare chart's diamonds, with a test shown to fail first; both walks whole at both sizes on the kept lenses |

## What ran at the plan's end (2026-12-28), with results

- **The app:** type check clean; lint clean; **627 tests in 58 files, all pass** (17 s); the
  build passes (18 s).
- **The backend:** ruff clean (139 files); mypy clean from a fresh cache (101 files); **422
  passed, 1 expected failure** (173 s). No backend file changed after step 2; the suite was run
  again because the plan's closing asks for it.
- **The walks, whole, at 1600 by 900 and 1280 by 800:** the observatory's, **54 checks at each
  size, all passing**, nothing refused and no page error; the workshop's, **102 checks, all
  passing** (50 and 52), with the six refused requests it means to see (the axes analysis not
  yet run, the failure it makes itself, and the four the frozen pages ask of a lens of designed
  values). These four runs were on a quiet machine. The observatory's first whole run at 1600 by
  900, on a loaded one, failed two checks; the next section says what they were.
- **The two cross-checks on the tank capture,** on the three kept lenses: each equal to the
  calculation at 24 of 24 layers, and the logistic lens equal to the ceiling stored in each of
  the six lenses with nodes on all four scores at 24 of 24 layers
  (`docs/scratchpad/designed_values_first_lenses.py`).
- **The skill's commands,** each as written, at this step: OP-L13's four parts, a build refused
  for one value alone, the seven things such a lens is not asked (each refused with its
  reason), and the worked example's changed commands.
- **The MUD's gate** (`make -C mud verify SCENARIO=smoketest`) passed before each commit of code.
  Its live smoke was never run: the MUD's containers are stopped.
- **Documents:** the pages' check (every marked line of the design cited; the 25 older quote
  lines it prints are known) and the five-word scan against Andrew's own words over every
  changed file, with each commit of records.

## A fault the closing found, and left: the observatory's window of layers on a busy machine

The observatory's first whole run at the closing failed two checks that this plan did not
change, with three other sessions' heavy jobs on the machine. Both passed alone a minute later.

- **The jump box's `lens show`** gave the address four seconds to change, and the box first asks
  for the capture's lenses, a list that is sometimes slow (an open item since the lens
  workshop's walk). The check now waits for the box's own "Looking…" to go. The walk changed;
  the app did not.
- **The table under the fingerprints, with the attention row open,** showed layer 0 where the
  room was opened at layer 3. The table was right for its layer: the room's window of layers
  had moved by itself. This is a fault in the app. Sampled five times with nothing pressed
  (`docs/scratchpad/observatory_window_race.js` and `.txt`), the room was left twice with the
  address and the charts on different layers. The cause as far as read: on a slow page the room
  takes the charts' position, read before its own glide has moved, for the reader's scrolling,
  and writes layer 0 into the address; and a draw that changes the charts' width can put them
  back at layer 0 with no new glide. No test proves that yet.

**Left as found.** The code is the charts' scroll handling of 22 December
(`components/observatory/FlowsPanel.tsx`), older than this plan and outside its list of changes.
It is put to Andrew as L74, with the recommendation to mend it as a small step of its own.
`docs/RECOMMENDATIONS.md` has the full entry.

One more check failed once under the same load, on a run of that check alone: the attention row
under a lens of designed values said the charts were not drawn in time. It passed in the run
before and in every run after.

## What was not tested, and why

- **Any capture but the tank one.** It has no scene families, so every fold here is stratified
  (the weaker kind). Whole families held out are tested on a synthetic capture only.
- **More than five values, more than 499 items, a value with fewer than 10 items, an axis with
  more than 20 values, a capture with no axis that can be fitted:** as unit tests only. The
  times for larger captures are not measured.
- **Another capture read through such a lens, in the app.** The skill's command read the objects
  capture through `tank-label-logistic` (321 items, none held out), and the backend's tests
  cover it; the walk reads the lens's own capture only.
- **A saved lens of designed values.** Save is never pressed in a walk (it starts analysts for
  other lenses), and the three first lenses are not saved: which lens the demonstration keeps
  is Andrew's choice. The backend's test holds that such a save freezes the version, writes the
  atlas entries and queues no reports.
- **Logistic regression on the register or the structure,** and any other strength of
  regularization than the validation ceiling's: not in the plan.
- **A visitor's controls and a command sent from the MUD:** the MUD's containers are stopped, so
  the walk says "not walked" for them and the MUD's live smoke was not run.
- **The spread over draws for the six lenses with nodes on this footing:** each has one
  validation, at one draw of the folds.
- **A critic's read of the room.** The allowance was used up before this plan, and none was
  asked for.


## Claude's own particulars

Each is a choice Andrew did not make and can change: the family's name and the kind's; every
file name and route; the three lenses' names; values as chips in the form and the name's
pattern; the badge "fitted on the design"; the table of answers' layer choice and the reading's
choice of direction; every sentence the room says of such a lens (what a node is, why there is
no report, why no build is offered, what the 3-D points are); the value as a hover's first line;
the group's place in the lens lists; Build's report panel showing the backend's own refusal; the
diamonds on the compare chart's line; the register lens's picture coloured on the register; the
no-pair case walked in the workshop's walk and not the observatory's.

## Seen and left

- **In the frozen pages (L72, L73):** Build's "rebuild with…" fills its ordinary form from such
  a lens and its Build button would make a UMAP lens on all 499 items (never pressed); its tune
  and k forms end in the backend's refusal; Layers asks for cards and marks (two refusals,
  caught) and offers "Write report", which the backend would refuse.
- **Older than this plan:** with nothing selected the Members table counts the capture's 499
  sentences on a lens built on part of them; at 1280 the 3-D header's line is cut short; the
  old pages open with the terminal unfolded; the compare chart's eight colours come round at
  the ninth lens (two lenses with nodes eight apart in the list still share a colour); the
  skill's worked example lists `walk-kinds-spectral` with no scores, because an earlier walk
  cut it at k 20, outside what a validation scores.
- **`CLAUDE.md`'s opening paragraph** still names two instruments; the plan allowed one line
  there.

## Suggestions, none built

Waiting for Andrew's word: a cap on items in the form of designed values; the layers at a glance
for such a lens; the attention row building from such a lens on its own items; the cluster
chart's bars named by their values; a 3-D view that keeps the values' own axes (a lens of two
values draws as a line); the Members count on a lens built on part of a capture; a `layer`
filter on a reading's reply; a second mark from the ninth lens on in the compare chart; a lens
of designed values on every designed axis of a demonstration capture, built with its first
lens; a route that deletes a draft lens; folding the two-value lens into this family; grouping
items in the space of the designed directions; the nearest class mean as a third method;
logistic regression's positions shown as probabilities.

## Lenses this plan left in the lake

**Kept, three** (tank capture, all 499 items, none saved, no cards): `tank-label-mass-mean`,
`tank-register-mass-mean`, `tank-label-logistic`. Both walks read them.

**Throwaway, five** (tank capture, 6.7 MB together), beside the thirteen of the plan before:

| Lens | Made on purpose for | Needed after this plan | What stands in its place |
|---|---|---|---|
| `walk-values-mass-mean`, `walk-values-logistic` | step 1's live check of the route, 100 items | no | the three kept lenses |
| `walk-designed-mass-mean`, `walk-designed-logistic-two` | the workshop's walk, which builds them from the form | only by that walk, which builds them again when they are missing | the walk itself |
| `walk-kinds-values` | the skill's worked example run as written, 100 items | no | the skill's lines, already checked |

None is saved and none holds a card or a report. No route deletes a lens, and a forced recursive
delete is denied to Claude by this computer's permission rules, so they go when Andrew runs the
line himself (L65). The line, for all eighteen:

```bash
cd ~/OpenLLMRI/data/lake/session_1434a9be/lenses && rm -rf walk-timing walk-bench walk-bench-tuned walk-axis walk-skill walk-skill-tuned walk-pca-kmeans walk-pca-kmeans-tuned walk-pca-ward walk-kinds-pca-kmeans walk-kinds-spectral walk-kinds-axis walk-kinds-pca-kmeans-tuned walk-values-mass-mean walk-values-logistic walk-designed-mass-mean walk-designed-logistic-two walk-kinds-values
```

The workshop's walk makes eight of them again at its next run (`walk-bench`, `walk-bench-tuned`,
`walk-axis`, `walk-pca-kmeans`, `walk-pca-kmeans-tuned`, `walk-pca-ward`,
`walk-designed-mass-mean`, `walk-designed-logistic-two`): about fifteen minutes of jobs, once.
