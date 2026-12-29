# Report: the observatory's window of layers, a mend (2026-12-28)

Related: docs/plans/observatory-window-mend.md (the plan), docs/observatory-window-mend.md (the run
log), docs/RECOMMENDATIONS.md (the entries of 2026-12-28), docs/design/design.md "The observatory"
(APP-18, APP-37), docs/scratchpad/observatory_window_trace.txt (the record before and after)

Andrew's answer to L74 on 2026-12-28 was to mend this now, as a small step of its own in the app.
This is its report. The plan had three steps; all three are done.

## What was wrong

The observatory's charts scroll sideways through the layers, and the address names the first layer
in view. The two were kept in step by timing alone. Opened at a layer other than 0 with the
attention row open, on a slow page, the room could be left with the address and the charts on
different layers, or with the address's layer overwritten.

**The cause, named from a record** (the page's processor slowed four times, every scroll and every
write to the address logged with what asked for it; 5 of 10 rounds faulty, all the same way):

1. the room asks the charts to glide to the address's layer;
2. the attention row's data arrives on a later draw, and the room's own jump down to the row cuts
   that glide short (at a sideways scroll of 0, 238, 354 or 415 where 512 was asked for);
3. the room reads where the charts stopped, takes it for the reader's scrolling, and writes that
   layer into the address.

No input of a reader's was recorded in any round. The card's first account of the cause was half
right: the room does take its own scroll for the reader's, but what stops the glide is the room's
own jump to the attention row, which only the record showed.

**A second way, with no load:** with both charts folded their area has nothing to scroll and its
position falls to 0; when a chart was opened again nothing asked for the address's layer, so the
address stayed at layer 3 and the charts at layer 0, for good.

## What changed

| File | Change |
|---|---|
| `frontend/src/components/observatory/useLayerWindow.ts` | new, 78 lines: a hook that keeps the address's layer and the charts' sideways scroll in step |
| `frontend/src/components/observatory/FlowsPanel.tsx` | 14 lines added, 38 removed: the panel's own scroll handling handed to the hook |
| `frontend/src/components/observatory/layerWindow.test.tsx` | new: ten tests on the panel itself |
| `docs/testing/walks/observatory.js` | two new checks (56 a size, 54 before) and three small helpers |
| `docs/scratchpad/observatory_window_trace.js`, `.txt`, `observatory_window_fold_probe.js` | the tracing sampler, its record before and after, the fold probe |

**The rule the hook keeps.** Whose scroll it was is told by the reader's own input in the charts'
area (a wheel, a press, a key), never by timing:

- from the reader's first touch until the room next moves the charts, the place where the charts
  rest is the reader's, and is written to the address;
- at any other time, charts resting away from the address's layer are brought back, and nothing is
  written;
- the jump down to the attention row asks for the layer again;
- a chart opened where none was open asks for the layer again.

Nothing on screen is meant to look different. No file outside the plan's list was touched: not
the backend, not Layers or Build.

## Check decisions, as carried out

| Step | Decided before any code | Carried out |
|---|---|---|
| 0. Reading and measurement | `measurement (what moves the charts and what writes the address, on a slowed page)` | done: 10 rounds, 5 faulty, the cause named from the record; a fold probe found the second way |
| 1. The mend, tests first | `unit (tests on the panel that fail without the mend)` | done: ten tests; against the code before the mend five failed and five passed, as meant; all ten pass with it |
| 2. The walk, the sampler again | `e2e (the observatory's walk whole at both sizes, with two new checks)`; `measurement (the slowed sampler after the mend)` | done: results below |

## What ran, with results

| Check | Result |
|---|---|
| The ten new tests, before the mend | 5 failed, 5 passed (the five that pass are guards on the reader's own scrolling, which the old code did right) |
| The ten new tests, after | 10 passed |
| The app's types and lint | clean |
| The app's whole unit suite | 637 passed in 59 files (627 before, and the ten new) |
| The app's build | passes |
| The slowed sampler, before the mend | 5 of 10 rounds faulty |
| The slowed sampler, after | 30 of 30 rounds right in three runs of ten; the address rewritten 0 times; 4 of the 20 rounds that say what they went through met the jump on a later draw (the faulty case), and all 4 ended right |
| The fold probe | before: address at layer 3, charts at layer 0; after: both at layer 3 |
| The walk's two new checks alone, machine loaded (load average 5) | both pass with the mend; with the panel as it was before the mend put back for one run, both fail ("the charts rest on layer 0, not 3; the address says 0") |
| The observatory's walk whole at 1600 by 900 | 56 of 56 checks ok, with the hall's map at three sizes and the count of refused requests (0 in the observatory and in Layers); no page error; load average 1.3 at its start |
| The observatory's walk whole at 1280 by 800 | 56 of 56 checks ok, with the hall's map at three sizes and the count of refused requests (0 in the observatory and in Layers); no page error; load average 3.4 at its start |
| The MUD's static gate | passes (gates, the compose file, the content check, the probes at 290 passing with none failing, the tests); its live part not run, the containers being stopped |
| The documents' checks (near-quotes, citations, marks) | no near-quote in any new or changed file beyond the known older ones; citations and marks clean (the check still prints its 25 known older lines) |

## What was not tested, and why

- **The backend's suite:** not run; no backend file changed.
- **The MUD's live smoke:** not run; its containers are stopped. Nothing in the MUD changed.
- **The lens workshop's walk:** not run; none of its files changed, and the panel mended here is
  the observatory's alone.
- **The one sampled round of 18:00** in which the charts went back to layer 0 seconds after
  resting at layer 3: not reproduced as such. It has the shape of the fold probe's fault, which is
  mended, and under the new rule charts that come to rest away from the address's layer with no
  hand of the reader's on them are brought back whatever moved them.
- **Other ways a reader scrolls:** a drag of the scroll bar is covered by a unit test of a press
  only, not in the browser; touch screens and the middle button's autoscroll were not exercised
  (both begin with a press inside the charts' area, which the rule counts as the reader's).
- **Other browsers:** Chromium only, as for every walk.
- **Timings:** nothing was measured for speed; the mend adds no work per frame.

## Claude's own particulars

- Any press inside the charts' area counts as the reader's hand, a press on a chart's own
  controls included. A narrower test (only presses that scroll) would let the room pull the charts
  from under a reader's drag; the wider one costs nothing, because the room's next own move takes
  the charts back in hand.
- The 150 ms pause after the last scroll event stays, now only as the moment to look.
- Left as they were: the reader's resting place is not snapped to a column's edge; an address
  that names a layer beyond the last one that can be first in view is rewritten only by the
  reader's scrolling.

## Suggestions, none built

- The slowed page (the processor slowed four times through the browser's own tooling) found in
  ten rounds what the walks on a loaded machine had only hinted at. It could be one round
  of every room's walk for the steps that open a room at a place the address names.
- The sampler in `docs/scratchpad/observatory_window_trace.js` logs what asked for each scroll.
  It is general enough to keep for the next fault of this kind.
