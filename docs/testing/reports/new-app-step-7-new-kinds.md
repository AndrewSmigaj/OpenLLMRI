# Report: the new app, step 7 (the lens workshop), Part B: the new kinds of lens

Related: docs/plans/new-app-step-7.md (the plan; "Part B, designed" is the design that was built),
docs/new-app-step-7.md (the run log, with each step's own entry),
docs/testing/reports/new-app-step-7.md (Part A's report, and the layers at a glance),
docs/testing/walks/workshop.js (the walk), docs/RECOMMENDATIONS.md (the entries of 2026-12-28),
docs/architecture/plan.md "The new app" (the roadmap)

2026-12-28. Part B was opened by Andrew's answer to L62 (the backend opened for the new kinds of
lens, and for nothing else) and built on 2026-12-27 and 2026-12-28 in seven steps, each committed
and pushed (`83b0a51` to `905482b`), with one small change on his word beside them (`aa0fb47`).
Three calculations he asked for after the first lenses are recorded with it (`e8dd780`,
`c7a303c`, `964255a`). This report closes the plan. One thing is not done: the thirteen throwaway
lenses are still in the lake (the last section says why).

## What changed

- **A lens is one reduction and one grouping.** Until this plan a lens with nodes was UMAP with a
  Ward tree. Now the reduction is UMAP or PCA (exact; 2 to 200 components, 50 when left out) and
  the grouping is Ward, spectral or K-means, in any pairing: six kinds [LENS-58].
- **The backend** (`backend/src/services/lenses/`): `reductions.py` and `groupings.py` hold the
  two interfaces. UMAP and Ward sit behind them unchanged (the same lens to the last number). A
  grouping without a tree keeps its groups for every k from 1 to 20, so a new k is still a new
  version with no refit. A lens says what it can answer (`answers` in the lens list), and
  everything that reads a lens asks it: validation, tuning, readings, routes, the axes analysis,
  node details and the reports' evidence. A search tries the lens's own reduction's settings and
  keeps its grouping. 27 files, about 2,240 lines added and 460 removed, three new test files
  among them.
- **The raw-space comparison** inside a validation, a search and the axes analysis is worked out
  by the exact PCA, and each record names the method that made its lines (`raw_pca`); a record
  made before keeps its numbers and is served as `approximate` (L67).
- **A mass-mean lens** lists without UMAP settings it never used (his word, 2026-12-28).
- **The workshop** (`frontend/src`): the new-lens form shows one reduction and one grouping at a
  time, each keeping its settings while the other is in view; the one-layer preview has its own
  two switches; the tune form lists the lens's own reduction's settings; k per layer stops at
  what the grouping kept and offers no levels without a tree; every label that said UMAP names
  the lens's own reduction and grouping (`utils/lensKinds.ts` is the one description of each
  kind). 55 files, about 2,000 lines added and 630 removed.
- **One bug mended, with a test written first:** a chart stayed blank after its box was taken
  away and put back (`hooks/useEChart.ts`; three tests).
- **Skills and the guide:** `/cluster` names the new kinds in every operation that takes them and
  has a worked example of three approaches on one capture; `/app` and `/analyze` gained a clause
  each; `CLAUDE.md`'s five lines on what a lens is.
- **Requirements:** LENS-58 to LENS-63. LENS-62 (a mass-mean lens with one axis per value) and
  LENS-63 (a lens made by logistic regression) are decided and not built: the next small plan.

**What shows in Build**, which stays frozen until the retirement (no file of Build's changed;
each line follows the backend's list or a shared chart):

| In Build | Status |
|---|---|
| the grey line under "Grouping and site" names three groupings | changed (approved, 2026-12-27, L69) |
| the note beside the "levels" choice ends with "(a grouping with a tree only)" | changed (approved, 2026-12-28, L70) |
| a chart is drawn again when its box is taken away and put back | a bug fix (2026-12-28) in the shared hook whose change he kept at L64 |
| the tuning table names a metric other than Euclidean in a layer's settings | a bug fix: two layers tuned to different metrics read alike |
| the compare chart's note for a capture with no such lens says "lenses with nodes", not "UMAP lenses" | changed (approved, 2026-12-27, with the plan's rule that shared charts name a lens's own kind); a UMAP lens reads as it did |
| it lists a lens of a new kind and opens its results; its own forms still build and tune UMAP with Ward only | as in the original, by the plan |

## Check decisions, as carried out

| Step | Decision | Carried out |
|---|---|---|
| Reading and design | `none (a document)` | the lens code read whole; three probes; the design written into the plan; six corrections to the plan; two questions put (L67, L68) |
| Reductions | `unit`, the whole suite, lint, types, a restart | 13 tests; suite 373 passed. Beyond the tests: the tests' capture built, validated and read with the code before and after, all 16 saved arrays identical |
| Groupings | `unit`, the same | 19 new cases; suite 393. Ward unchanged shown the same way; all six kinds pass the build's self-check at 100 items |
| Everything that reads a lens | `unit`, and a cross-check on the tank capture | 10 tests; suite 403. Old against new: 22 arrays and every record entry identical; thirteen evidence packets letter for letter; layer 13 validated again gives its stored profile. **One check did not hold as written** (below) |
| The workshop's form and the labels | `unit` and `e2e` | app 548 tests (507 before); eleven rules broken one at a time, each seen by a test; the walk at 82 checks, with a PCA lens with K-means built, validated, cut, searched and analysed from the room |
| The `/cluster` skill | each command run as written | every command the skill gained was sent as written, the refusals included; two sentences of mine found wrong and corrected |
| First lenses and records | `capture (for the owner)`, with measurements | six lenses on the whole tank capture, validated; 32 pictures; times and sizes; the tables below |

**The check that did not hold:** with the approximate PCA switched in, the new code gives the
tank lens's stored raw-space Ward line and ceiling exactly, but not its spectral line (31 of 216
cells, by up to 0.02). The code before each step and after agree with each other in every cell,
so the difference is older than this plan (the record is from October); its cause was not looked
for.

## What ran at the plan's end (2026-12-28), with results

- **The app:** type check clean; lint clean; **551 tests in 52 files, all pass** (5 s); the build
  passes (8 s).
- **The backend:** ruff clean; mypy clean from a fresh cache (100 files); **405 passed, 1
  expected failure** (167 s).
- **The walk, whole:** **82 checks, all passing**, 40 at 1600 by 900 and 42 at 1280 by 800, in
  about six minutes; no page error. It found the lenses its job parts make and read them without
  building again; it ran four one-layer previews (one cancelled by its own check). Two refused
  requests, both meant: 404 for an axes analysis not yet run, as in Build, and the 500 the walk
  itself makes to see a panel fail alone. This is its first whole run since the chart hook's
  mend.
- **The MUD's gate** (`make -C mud verify SCENARIO=smoketest`) passed before each commit of code.
  Its live smoke was never run: the MUD's containers are stopped.
- **Documents:** the pages' check and the near-quote scan with each records commit.

Not run again at the end: the cross-checks on the tank capture (nothing in the code changed after
them) and the skill's commands (the same).

## The first lenses, and what his three questions showed

Six lenses on the whole tank capture (499 items, k 5, stratified folds, the weaker kind), one of
each kind. Their best held-out κ on the label sits between 0.612 and 0.632: neither choice
decides the best score here. They differ in where they reach it and how they hold across layers
(mean over 24 layers 0.454 to 0.519). A PCA lens with Ward scores exactly what its validation
reports for Ward in raw space, in all 216 cells. A PCA lens takes 15 to 20 s to build and 17 MB;
a UMAP lens 1 to 2 minutes and 1.8 MB.

After them, at his asking (each in `docs/RECOMMENDATIONS.md` with its script in
`docs/scratchpad/`):

- **Combined:** a soft vote of the six reads a little better than the best single lens (mean κ
  0.552 against 0.519); a consensus lens does not.
- **Which lens where:** a chooser (a tree, or a lens picked per layer) gains about as much as the
  vote. Raw space read plainly gives 0.70 where the lenses give 0.52. One mixed node, labelled
  septic, takes in half the scuba items and about a quarter of the aquarium and clothing ones at
  the middle layers.
- **Searched per layer:** searching settings and k gains 0.03 to 0.07 for five of the six kinds,
  more than combining, and brings the kinds level (five-draw means; the first draw is the
  easiest). Never searched: the grouping's own settings, UMAP's minimum distance and metric, k
  above 10.

## Lenses this plan left in the lake

**Kept, ten** (tank capture; each validated, none saved, no cards): `tank-k5-pca50`,
`tank-k5-pca50-spectral`, `tank-k5-pca50-kmeans`, `tank-k5-n15-spectral`, `tank-k5-n15-kmeans`,
and the searched `tank-k5-pca50-tuned`, `tank-k5-pca50-kmeans-tuned`,
`tank-k5-pca50-spectral-tuned`, `tank-k5-n15-spectral-tuned`, `tank-k5-n15-kmeans-tuned`. The
names are Claude's proposals.

**Throwaway, thirteen, still there** (tank capture, about 100 items each, 37 MB together):

| Lens | Made on purpose for | Needed after this plan | What stands in its place |
|---|---|---|---|
| `walk-timing` | timing a small lens's jobs (step A0) | no | the times are in the run log |
| `walk-bench`, `walk-bench-tuned`, `walk-axis` | the walk's jobs from the room | only by the walk, which builds them again when they are missing | the walk itself |
| `walk-pca-kmeans`, `walk-pca-kmeans-tuned`, `walk-pca-ward` | the walk's jobs on a lens of a new kind | the same | the walk itself |
| `walk-skill`, `walk-skill-tuned` | the skill's small build and search run as written | no | the skill's lines, already checked |
| `walk-kinds-pca-kmeans`, `walk-kinds-spectral`, `walk-kinds-axis`, `walk-kinds-pca-kmeans-tuned` | the skill's worked example run as written | no | the ten kept lenses |

None is saved and none holds a card, a report or a reading. Andrew said to remove them (L65, and
again on 2026-12-28). **The removal was tried once and refused:** a forced recursive delete is
denied to Claude by this computer's permission rules, no route deletes a lens, and a refused
action is not done another way. They go when he runs the one line himself (in the run log's last
entry). A later run of the walk makes six of them again.

## What was NOT tested, and why

- **The look, by anyone but Claude.** No critic ran: the allowance is used up. The pictures are
  on the pictures page for Andrew.
- **Node details of a lens of a new kind.** Working them out reads the model's files, and the
  model stayed off for the whole plan.
- **A saved version, cards and reports on a lens of a new kind.** Saving starts analysts, and
  none is started without Andrew's yes. The evidence packets name a PCA lens's settings in its
  own words (a unit test); no analyst has read one.
- **A reading of another capture through a PCA lens on real data.** The tank capture has no
  second step to read; the unit tests read a synthetic capture through one.
- **A spectral lens built from the room's form.** The form's switch, its graph slider and the
  suggested name are walked; the build itself was sent through the route by the skill's command.
- **Build's own forms on a new kind:** they build and tune UMAP with Ward only, by the plan.
- **Titles and legends drawn inside charts:** they are on a canvas; they are judged from the
  pictures.
- **More than 4,095 items, more than two job workers, another seed for the first lenses.** The
  first lenses are one build each at the UMAP lens's own settings; the times are for two workers.
- **Other captures.** Every measurement of the new kinds is on the tank capture, on one axis.
  Whether the six kinds draw level elsewhere is not known.
- **Why October's spectral line differs** (above): bounded to before this plan, not explained.
- **The MUD's live smoke, a visitor's controls in the browser:** the MUD is stopped.
- **Widths under 1280 pixels:** the room is laid out for desktop screens [APP-39].

## For Andrew

- **The removal line**, since Claude's delete was refused: one line in the run log's last entry
  removes the thirteen throwaway folders.
- **What shows in Build** changed in the five ways of the table above, none through a file of
  Build's; say if any should go back.
- **His look** at the six kinds side by side, on the pictures page ("The first lenses of the new
  kinds").
- **Waiting for his word, none blocking** (each in `docs/RECOMMENDATIONS.md`): validate the
  demonstration lenses again before their cards (their raw-space lines are October's); which
  tank lens to save for the demonstration, now that the kinds read level; mark where lenses
  disagree; validation by value; a plain raw-space read as one more comparison line; a look at
  the tank capture's mixed node; kinds compared only once searched, with the spread over draws; a
  search's winner chosen by the measure it is read by; a search of the grouping's own settings;
  the axes chart's title cut at 1280 and the tuned chart's legend over the layer names.
- **Next:** a short plan of its own for a mass-mean lens with one axis per value [LENS-62] and,
  planned with it, a lens made by logistic regression [LENS-63], shown to him before anything is
  built.
