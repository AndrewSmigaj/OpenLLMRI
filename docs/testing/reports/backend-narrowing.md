# Report: the backend narrows a lens's view

Related: docs/plans/backend-narrowing.md (the plan), docs/backend-narrowing.md (the run log),
docs/testing/walks/observatory.js (the walk), docs/testing/cases/keep-rule.json (the rule's shared
cases), docs/design/design.md (`#layers`, particulars 40 to 51), docs/architecture/plan.md (the
roadmap)

2026-12-25. Planned on 2026-12-23, passed by Andrew on 2026-12-24 (L58), and built the next day in
five steps, with no helper agent and without the model loaded. Two commits (`0992f0d`, `0b8e53f`), pushed on
2026-12-25 once Andrew allowed pushing as the work goes.

## What changed

- **A lens's view can be cut down to the kept items** [APP-38]. `narrowed` in
  `backend/src/services/lenses/view.py` returns the same kind of view holding only the items
  whose values are among those chosen, and remembers the whole view it came from. Everything
  that counts from a view counts from it unchanged.
- **Four routes take the choice** (`keep`, written as the address writes it): the cluster flows,
  the expert flows at one rank and at all four, the fingerprint and the members. A narrowed
  answer keeps the whole lens's node names, axes and expert order, so a value keeps its colour
  and a bar its place, and its recipe says "N of M items" and by what choice. Without the
  parameter a route answers as before.
- **The room asks the backend** [ROOM-36] where it counted by itself or said it could not. What
  came right for the kept items: the expert chart at all four ranks, the fingerprint, an
  expert's mean weight, the output column's make-up on every output axis, an expert's members at
  any of the four ranks, and a hub's press. The app's own counting of the flows is removed
  (about a hundred lines), and so are the lines that said a thing could not be narrowed.
- **What stays filtered in the room:** the 3-D view, a reading's items, the outlines, the
  sentences listed and what a selection lights. A read step's items are not a lens's, so the
  backend's narrowing does not reach them.
- **The rule for which items are kept** now lives in two places, the backend and the app. One
  list of fifteen cases, `docs/testing/cases/keep-rule.json`, is tested by both suites.
- **Records:** the design document (two particulars changed, one question card), two
  requirements, the roadmap, two skills, the pictures page.

By file: in the backend, `services/lenses/view.py`, `services/lenses/flows.py` and
`api/routers/lenses.py`, with tests in `backend/tests/test_lens_narrowing.py`. In the app,
`api/client.ts`, `types/lens.ts`, `hooks/useLensFlows.ts`, `hooks/useReadingData.ts`,
`hooks/useReadingLists.ts`, `utils/narrowing.ts` with its test, `utils/attentionRow.test.ts`,
`components/observatory/TablesPanel.tsx`, and one addition to the panel the Layers page shares,
`components/layers/FingerprintPanel.tsx` (two optional properties).

## Departures from the plan

- **Views kept in memory were not needed.** The plan's weakest link was the time, with opened
  views kept in memory as the fallback. Measured first: a lens opens from its files in six to
  eight thousandths of a second once warm. Nothing is kept.
- **Files:** `hooks/useReadingLists.ts` and `types/lens.ts` changed where the plan named
  `hooks/useSelectionMembers.ts` (which already asks again when its question changes);
  `FlowsPanel.tsx`, `DetailsSide.tsx`, `ReadingView.tsx` and the backend's `experts.py` needed no
  change; the shared cases are a file of their own.
- **A narrowed fingerprint outlines no expert by class.** The plan did not say what becomes of
  those outlines. They are worked out on every item, so they are left off a fingerprint of the
  kept items, with a line saying why. It is Claude's choice and is put to Andrew (L59).

## Checks

| Check | Result |
|---|---|
| The four routes' times before any change, on the largest lens (524 items) | cluster flows 0.11 to 0.35 s; expert flows 0.10 s at rank 1 and 1.0 to 1.8 s at all four ranks; fingerprint and members 0.012 s |
| The backend's new tests: a made-up lens of six items over two layers, counted by hand | 11 pass |
| The backend's whole suite | 359 pass, 1 expected failure |
| The backend's lint and type check | clean |
| The backend's narrowed flows against the app's own counting, five lenses, two choices each, three charts, before that counting was removed | 3,704 bars and 7,548 bands, all equal |
| Narrowed requests on the largest lens (122 of 524 kept) | 0.05 s a chart at one rank; 0.14 to 0.2 s all four ranks; 0.013 s the fingerprint |
| The app's type check and lint | clean |
| The app's unit suite | 319 pass, the shared cases among them |
| The walk at both window sizes | 103 of 104 lines pass, with no refused request and no console error. The one that failed was a new line with a wrong expectation (it summed the chart's own bars, which the chart floors at one item's height); corrected to check the backend's sum, and that check run again alone at both sizes: passes |
| The Layers page | its requests carry no choice; its picture is the same as the original's |
| The MUD's gate before each commit | passes |
| The near-quote scan and the pages' check | only the known older lines |

The comparison of the two countings cannot be run again as it was, since one of them is removed;
the hand-counted tests and the shared cases stand in its place.

## Pictures

Before and after, on the tank lens kept to one sense, in
`screens/new-app/observatory/before-backend-narrowing/` and `after-backend-narrowing/` (not
tracked), and as the first section of the private pictures page: the expert chart at all four
ranks, the fingerprint, an expert's card, and the output column's make-up on the friend-or-foe
lens.

## Andrew's decision

Two of the narrowed view's twelve particulars changed. He kept both as built on 2026-12-25 (L59
on the design page):

- **46, reworded:** the backend counts the charts, the fingerprint and a selection's members. A
  change of the choice asks the backend again, and a selection's members come fifty at a time
  with a press for more, as in the whole lens.
- **48, replaced:** nothing is left that cannot be narrowed; in its place, a narrowed fingerprint
  outlines no expert by class and says why.

## Left open

- **The expert chart at all four ranks, whole, on a lens of 3,000 items.** It takes 1.0 to 1.8 s
  on 524 items and adds its make-up up item by item. Not measured at the vocabulary lens's size,
  since no such lens exists yet. Suggested: time it on the first vocabulary lens, and add the
  make-up up by matrix products if it is slow (`docs/RECOMMENDATIONS.md`, 2026-12-25).
- **What attention brought** is still counted for the items shown against the whole lens's mean.
- **GitHub's backend check,** which failed on the studies list: the repair was pushed with these
  commits on 2026-12-25, and the check passes on `0b8e53f` (the run log's last section).
