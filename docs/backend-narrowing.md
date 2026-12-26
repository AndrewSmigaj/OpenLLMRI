# Run log: the backend narrows a lens's view

Related: docs/plans/backend-narrowing.md (the plan this log follows), docs/architecture/plan.md
(the roadmap), docs/design/design.md (#layers)

One line per step: ticked when its check has passed and it is committed.

- [x] 0. The four routes' times on the largest lens, and pictures of the four places that say
  what cannot be narrowed (2026-12-25)
- [x] 1. The backend: the narrowed view, and `keep` on the four routes (2026-12-25)
- [x] 2. Agreement with the app's own counting on the five demonstration lenses (2026-12-25)
- [x] 3. The app: narrowed flows, fingerprint and members from the backend; its own counting and
  the four lines removed (2026-12-25)
- [x] 4. The records, the two skills, the report (2026-12-25:
  `docs/testing/reports/backend-narrowing.md`)

## Notes

**2026-12-23.** Andrew answered L52 on the design page: yes, as a step of its own before the
vocabulary set. The plan was written the same day and waits for his word (L58). Nothing is built.

**2026-12-25.** Andrew answered L58 on the design page on 2026-12-24: go ahead as written. Steps
0 to 2 were done the next day, without the model and with no agent.

### Step 0: the times, and the four places

Timed on the animals lens (`animals-k8-n15-tuned`, 524 items, 24 layers) on the running backend,
five requests each, with nothing else of ours running (the shared machine's quiet run; the only
load it saw was the backend answering):

| Route | Time, once warm | Answer's size |
|---|---|---|
| cluster flows | 0.11 to 0.35 s | 0.6 MB |
| expert flows, rank 1 | 0.10 s | 0.6 MB |
| expert flows, rank 3 | 0.14 s | 1.0 MB |
| expert flows, all four ranks | 1.0 to 1.8 s | 3.2 MB |
| fingerprint | 0.012 s | 8 kB |
| members (a page of 50) | 0.012 s | 24 kB |

Where the time goes, in the backend's own process: opening the lens from its files takes 6 to
8 ms once the files are warm (0.3 s the first time), the cluster flows 64 ms, the expert flows
at one rank 65 ms, at all four ranks 0.9 to 1.0 s, the fingerprint 3 ms. The experts' order
takes 1.5 s once per lens and is kept. On the tank lens (499 items) the all-ranks flows take
0.3 to 0.5 s.

**What it says for the plan:** reading the lens again on each request costs under a hundredth of
a second, so views kept in memory are not needed, and the plan's weakest link (70%) is settled.
A narrowed request counts fewer items, so it is faster than the whole one. The one slow chart is
all four ranks, whole or narrowed, and it is slow today.

The four places that say what cannot be narrowed, as they were (tank lens, kept to "scuba",
1600 wide), in `screens/new-app/observatory/before-backend-narrowing/`:
`all-four-ranks-1600.png` (the chart not drawn, with its line), `fingerprint-1600.png` (every
item's, with its line), `expert-card-1600.png` (L12E13: 48 items, no mean weight; the whole lens
shows "Weight 33%"), `output-column-1600.png` (a bar of the output column and its card).

### Step 1: the backend

- `backend/src/services/lenses/view.py`: `parse_keep` reads the choice as the address writes it;
  `narrowed(view, keep)` returns a view of the kept items' rows that remembers the whole view
  (`Narrowing`: the choice and the view it was cut from).
- `backend/src/services/lenses/flows.py`: the axes, the output axes and whether there is an
  output column are read from the whole view, so they do not move with the choice. A narrowed
  output column has only the bars its kept items reach (the whole lens, grouped by an output
  axis, draws every value), as a narrowed chart has only their bars.
- `backend/src/api/routers/lenses.py`: `keep` on the cluster flows, the expert flows, the
  fingerprint and the members; the experts' order is still worked out from every item; a
  narrowed answer's recipe says the choice and "N of M".
- `backend/src/services/lenses/experts.py` did not need a change: the fingerprint and the
  population were safe with no item kept.
- One departure from the plan's list of files: the shared cases are a file of their own,
  `docs/testing/cases/keep-rule.json` (fifteen cases: how the choice is read, and which of six
  items are kept), which the backend's test reads now and the app's test will read in step 3.

Check: `backend/tests/test_lens_narrowing.py`, eleven tests on a made-up lens of six items over
two layers, every expected number counted by hand (the flows at one rank and at all four, the
output column, the fingerprint, the members, the experts' order, a choice no item has, the four
routes). The backend's whole suite: 359 passed, 1 expected failure. Lint and the type check
clean. The backend restarted.

### Step 2: agreement with the app's own counting

Run in the open app against the restarted backend: for each of the five demonstration lenses and
two choices (one value of the label; two values of the label together with one value of a second
axis), the backend's narrowed answer was compared with what the app counts itself from the whole
lens's flows, at the cluster chart and at expert ranks 1 and 3: every bar and band with its
make-up on every designed axis, the output column, each item's path and output, the axes, the
experts' order, and the recipe's "N of M".

| Lens | Choice | Items kept | Bars | Bands | Differences |
|---|---|---|---|---|---|
| tank-k5-n15 | label: aquarium | 100 of 499 | 429 | 1,126 | none |
| tank-k5-n15 | label: aquarium, clothing · register: casual | 53 of 499 | 398 | 883 | none |
| framing-k4-auto-levels | label: factual | 200 of 400 | 251 | 459 | none |
| framing-k4-auto-levels | label: factual, roleplay · agent_type: human | 294 of 400 | 280 | 560 | none |
| objects-k3-n15-tuned | label: benign | 127 of 321 | 641 | 1,826 | none |
| objects-k3-n15-tuned | label: benign, dual · domain: armoury | 4 of 321 | 160 | 197 | none |
| onto-k8-n15 | label: amphibian | 15 of 524 | 371 | 567 | none |
| onto-k8-n15 | label: amphibian, arachnid · covering: bare skin | 15 of 524 | 371 | 567 | none |
| animals-k8-n15-tuned | label: amphibian | 15 of 524 | 375 | 584 | none |
| animals-k8-n15-tuned | label: amphibian, arachnid · diet: carnivore | 23 of 524 | 428 | 779 | none |

3,704 bars and 7,548 bands, all equal. An expert's mean weight is left out of the comparison:
the app never had it. Narrowed requests on the animals lens (122 of 524 items kept): 0.05 s for
a chart at one rank, 0.14 to 0.2 s for all four ranks, 0.013 s for the fingerprint.

### Step 3: the app

The room now sends the choice with its requests and the backend counts: the cluster chart, the
expert chart at any rank and at all four, the attention row, the fingerprint and a selection's
members. The app's own counting of the flows is gone from `utils/narrowing.ts`, with the lines
that said all four ranks and the fingerprint could not be narrowed. What the room still filters
itself: the 3-D view, a reading's items, the outlines, the sentences listed, what a selection
lights. The charts still wait for the items' values, so a narrowed chart is never drawn beside
lists that are not yet narrowed.

Departures from the plan's list of files: `hooks/useReadingLists.ts` and `types/lens.ts` changed
where the plan named `hooks/useSelectionMembers.ts`, which already asks again when its question
changes; `FlowsPanel.tsx`, `DetailsSide.tsx`, `ReadingView.tsx` and the backend's `experts.py`
needed no change. The panel the Layers page shares, `FingerprintPanel.tsx`, got two optional
properties and nothing else.

One thing the plan did not settle: a fingerprint set by class outlines the experts involved in
each value, and those are worked out on every item. In a narrowed view the outlines are left
off, with a line saying why. It is put to Andrew (L59).

One thing that changed without being meant to, and is told to him in the same card: narrowed, a
selection's members now come fifty at a time with a press for more, as in the whole lens. The
app used to filter the whole list itself and show it all.

Checks: the app's type check and lint clean; its unit suite, 38 files and 319 tests, passes,
with the fifteen shared cases of the rule among them.

The walk (`docs/testing/walks/observatory.js`) has six new lines in the narrowed view's check and
one new check: the fingerprint is asked for with the choice and is of the selected node's kept
members; it says it is of the items shown and offers "every item shown"; all four ranks are
drawn, the backend's first layer holding a weight equal to the number of kept items; nothing
says it cannot be narrowed; an expert at all four ranks lists the kept members the backend
counts; its card gives a weight; and on the friend-or-foe lens kept to friends, the unknown
answers' card gives the four kept items' ground truth. Run at both window sizes: 103 of its 104
lines passed, with no refused request and no console error. The one that failed was a new line
whose expectation was wrong: it summed the chart's own bars at the first layer and expected the
number of kept items, but the chart gives a bar of less than one item's weight one item's
height, so its sum read 99.7 for 99 items. The backend's answer was right (99.0). The line now
checks the backend's sum and allows the chart's floor; that check was run again alone at both
sizes and passes. The whole walk was not run a second time.

The Layers page: its requests carry no choice (`flows?legacy=false`,
`expert-flows?legacy=false&rank=1`), and its picture is the same as the original's.

Pictures, before and after, in `screens/new-app/observatory/before-backend-narrowing/` and
`after-backend-narrowing/` (not tracked), and as the first section of the pictures page.

### Step 4: the records

The design document: particulars 46 and 48 of the narrowed view rewritten, each changed (waiting
for a decision), one question card (L59), the day's entries in the changes log and the decision
log. The requirements: APP-38 built, ROOM-36 brought up to date. The roadmap. The `/cluster`
skill (the `keep` parameter, under OP-L3) and the `/app` skill (one clause on `keep`). The
labelling's plan and run log, the attention parts' run log and report, and the vocabulary set's
guide and the lexical README, for his answers of 2026-12-24 (L56, L57, L58). The report. The
recommendations: the expert chart at all four ranks is the slow one whole, and should be timed
on the first vocabulary lens.

The near-quote scan found only the known older lines; the pages' check gave its healthy marks
line and the 25 known lines.

### After the plan: his answer and the push (2026-12-25)

He kept the two changed particulars as built (L59), and allowed pushing as the work goes. The
eight local commits were pushed (`origin/main` at `0b8e53f`). GitHub's checks on `0b8e53f` both
pass: the backend check (4 min 58 s), which had failed on the studies list since 2026-12-23, and
the app's check (50 s).

