# Plan: the backend narrows a lens's view

Related: docs/design/design.md (#layers, particulars 40 to 51; requirements APP-38, ROOM-36),
docs/plans/demo-labelling.md (this step sits before its Part B's capture),
docs/architecture/plan.md (the roadmap), .claude/skills/app/SKILL.md and
.claude/skills/cluster/SKILL.md (updated at the end)

Status: **built 2026-12-25.** He answered on 2026-12-23 that the backend may narrow too, as a
step of its own before the vocabulary set (L52), and on 2026-12-24 to go ahead with this plan as
written (L58). The run log is `docs/backend-narrowing.md`; the report is
`docs/testing/reports/backend-narrowing.md`. The plan below is as he passed it; where the build
left it, the run log says so.

The names in this plan (`keep` as a route's parameter, `narrowed`) are Claude's proposals.

## Context

The observatory can be narrowed to the items with chosen values of the designed axes [APP-38].
Since 2026-12-22 the app does it alone: it counts the charts again from each item's path. Four
things it cannot count, because it does not hold each item's gate weights or output values, and
each says so in the room (particular 48): the expert chart at all four ranks, the fingerprint, an
expert's mean weight, and part of the output column's make-up. The vocabulary lens is the reason
narrowing exists (3,000 words, read one kind at a time), so those four gaps would show there most.

## What was read at source (2026-12-23)

| Fact | Where |
|---|---|
| Every chart route works from one object, the lens view: the items, each item's node per layer, its four experts and their weights. Flows, members and the fingerprint take nothing else | `backend/src/services/lenses/view.py`, `flows.py`, `experts.py` |
| The routes open that view in one place | `_open` in `backend/src/api/routers/lenses.py` |
| A chart's axes and their values are read from the view's items, so a view cut down to some items would lose values, and colours would move | `axes_of` in `flows.py` |
| The expert chart's order is worked out once per lens, from every item, and kept | `_expert_order` in the router |
| The fingerprint of no items is a grid of zeros, not an error | `fingerprint` in `experts.py` |
| The app counts the narrowed flows itself in one function, used in two places (the lens's charts, the attention row); the 3-D view, a reading and the outlines are filtered item by item | `frontend/src/utils/narrowing.ts`, `frontend/src/hooks/useReadingData.ts`, `useLensMarks.ts` |
| The room says what it cannot narrow in fixed lines | `frontend/src/components/observatory/TablesPanel.tsx`, `FlowsPanel.tsx`, `DetailsSide.tsx` |
| What attention brought is counted from a stored record, each item against the whole lens's mean; counting it against the kept items' mean would need every item's states again | `backend/src/services/lenses/brought.py` |
| A new lens's files are read again on every request; nothing is kept in memory | `open_lens` in `view.py` |

## Today and proposed

| | Today | Proposed |
|---|---|---|
| Who counts a narrowed chart | the app, from each item's path | the backend: the chart routes take the choice and answer for the kept items |
| The expert chart at all four ranks | not drawn while narrowed, with a line saying why | drawn for the kept items |
| The fingerprint | every item's, with a line saying so | the kept items' |
| An expert's mean weight on its card | left out while narrowed | the kept items' mean |
| The output column's make-up | given only where one value holds the whole bar | complete |
| A hub's press (it sets all four ranks) | meets the line that says the chart is not drawn | works |
| The 3-D view, a reading's items, the outlines | filtered in the app | as today: each is a plain filter, with nothing the app lacks |
| What attention brought | counted for the items shown, against the whole lens's mean, and says so | as today. The design page said this would narrow with the rest; it cannot by a filter, see below |
| The lens, its nodes, its reports, the pipes and hubs, the network | the whole lens's | as today |
| The Layers and Build pages | no narrowing | unchanged |

## How

- **One function, `narrowed(view, keep)`,** beside the view: it returns a view holding the kept
  items' rows of every table, and carries the whole lens's axes with their values and its item
  count. An item is kept exactly as the app keeps it today: on every axis with a choice its value
  is one of those chosen, and an item with no value on such an axis is left out.
- **One parameter, `keep`,** on four routes: the cluster flows, the expert flows (ranks 1 to 4 and
  all four), the fingerprint and the members. It is written as the address writes it
  (`axis:value|value;axis:value`). An axis or value the lens does not have is dropped, as the app
  drops it; without the parameter a route answers as it does today.
- **What stays the whole lens's in a narrowed answer:** node names, the axes and their values (so
  a value keeps its colour), and the expert chart's order (so a bar keeps its place).
- **The answer says it is narrowed:** its recipe names the choice and "N of M items", as the app
  writes into a narrowed figure's recipe today.
- **The app** asks for narrowed flows, fingerprint and members where it counted or said it could
  not; its own counting of flows and the four lines go. It keeps the control, the address key and
  the item-by-item filters. The rule for which items are kept then lives in two places (the
  backend for the lens's items, the app for a reading's items and the 3-D view); one shared list
  of cases is tested in both.
- **Not by a filter: what attention brought against the kept items' own mean.** It needs each kept
  item's states again and the routing worked out again: a job, not a question a chart can ask. The
  card keeps its line. Claude's suggestion is to leave it until someone needs it.

## What changes, by file

| File | Change |
|---|---|
| `backend/src/services/lenses/view.py` | `narrowed`, the reading of `keep`; the view carries the whole lens's axes and item count when narrowed |
| `backend/src/services/lenses/flows.py` | the axes come from the view's carried axes when it has them; safe with no item kept |
| `backend/src/services/lenses/experts.py` | only if the tests show a case with no item kept that fails |
| `backend/src/api/routers/lenses.py` | `keep` on the four routes; the order still worked out from every item; the recipe's lines |
| `backend/tests/test_lens_narrowing.py` (new) | a made-up lens counted by hand: flows, expert flows at one rank and at all four, fingerprint, members; a value the lens lacks; no item kept; the shared cases |
| `frontend/src/api/client.ts` | an optional `keep` on the four calls |
| `frontend/src/hooks/useLensFlows.ts`, `useReadingData.ts`, `useSelectionMembers.ts` | pass the choice (optional; the Layers page passes none) |
| `frontend/src/components/layers/FingerprintPanel.tsx` | an optional `keep` handed to its request (shared with Layers: addition only) |
| `frontend/src/utils/narrowing.ts` and its test | the flows' counting removed; the shared cases added |
| `frontend/src/components/observatory/TablesPanel.tsx`, `FlowsPanel.tsx`, `DetailsSide.tsx`, `ReadingView.tsx` | the four lines and the cases behind them removed |
| `docs/testing/walks/observatory.js` | lines for the four things now narrowed |
| the design, its requirements, the roadmap, the two skills, the report | the records |

## Steps

| # | Step | Check decision |
|---|---|---|
| 0 | Measure and picture what is there: the four routes' times on the largest lens (animals, 524 items), and pictures of the four places that say what cannot be narrowed | no test: a measurement and pictures, kept in the run log |
| 1 | The backend: `narrowed`, `keep` on the four routes | unit: the new tests; the backend's whole suite; the backend restarted |
| 2 | Agreement on the five demonstration lenses, before anything in the app is removed: the backend's narrowed flows against the app's own counting, at the cluster chart and expert ranks 1 and 3, for one value and for two axes chosen together | a comparison run in the open app, its counts in the run log; any difference stops the step |
| 3 | The app: narrowed flows, fingerprint and members from the backend; its own counting and the four lines removed | the app's suite; the walk at both window sizes with the new lines; pictures after, beside step 0's |
| 4 | The records, the two skills, the report | the pages' check; the near-quote scan |

Two commits: after step 2 (the backend) and after step 4. The MUD's gate runs before each.

## What will wait for a decision after it is built

- how the expert chart at all four ranks and the fingerprint read when narrowed (pictures);
- the wait: a change of the choice asks the backend again, where the app recounted at once. Step
  0's times say how long; if it shows, Claude's proposal is to keep opened views in memory.

## Agents

None.

## How sure

| What | How sure | It rests on | What would raise it |
|---|---|---|---|
| the four routes work on a narrowed view without being rewritten | 90% | read at source: flows, members and the fingerprint take only the view's tables | step 1's tests |
| colours and the experts' order do not move when narrowed | 85% | the axes are read from the items today, so they must be carried; the order is already per lens | a test that a narrowed answer's axes and order equal the whole lens's |
| a choice no item has is answered, not refused | 80% | the fingerprint is safe; the flows of no rows give no bars; the all-ranks flows were not read to the end | step 1's test with no item kept |
| the backend's counts equal the app's | 90% | the app's counting was checked against the backend on five lenses on 2026-12-22, bar by bar | step 2, the same check the other way |
| it is fast enough | 70% | not measured; a lens's files are read again on each request | step 0's times; the fallback is views kept in memory |
| the Layers and Build pages are unchanged | 90% | optional parameters only; the shared panel gets an addition | the suite's Layers tests; a picture of Layers before and after |
| the design stays simple to keep | 85% | one function and one parameter; no second way of counting; the app loses about a hundred lines | the keep rule in two places is the one smell: the shared cases pin it |

Weakest link: the time. It is measured first, before anything is changed.

## Decisions this plan touches

- L52 (2026-12-23): the backend may narrow, as a step of its own before the vocabulary set.
- L51 (2026-12-23): the narrowed view's twelve particulars are kept. This plan changes two of
  them: 48 (what the app cannot narrow) goes, and 46 no longer says the app counts. Both are put
  to him again after the build, with pictures.
- The Layers and Build pages stay as they are.

## Open for Andrew

L58 was answered on 2026-12-24: go ahead as written. After the build, the two particulars this
plan changed are put to him with pictures (L59 on the design page).

## Not in this plan

- what attention brought, counted against the kept items' own mean (a job, not a filter);
- pipes and hubs, the network of latent space and the experts involved for the kept items alone;
- the 3-D view, readings and outlines narrowed by the backend;
- views kept in memory (only if step 0's times call for it, and then put to him first).
