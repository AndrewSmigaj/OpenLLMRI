# The observatory's window of layers: a mend

Related: docs/architecture/plan.md (the roadmap), docs/design/design.md "The observatory" (the
design: APP-18, APP-37), docs/plans/new-app-step-6.md (the observatory's plan),
docs/RECOMMENDATIONS.md (the entry of 2026-12-28 on the window of layers),
docs/scratchpad/observatory_window_race.txt (the samples that showed the fault),
docs/observatory-window-mend.md (this plan's run log)

**Status:** approved by Andrew on 2026-12-28: his answer to L74 is to mend it now, as a small step
of its own in the app. Nothing else in the app is opened by that answer.

## Context

The observatory's charts scroll sideways, and the first layer in view is kept in the address
[APP-18]. Two things move the charts: the room itself, which glides them to the layer the address
names, and the reader, whose scrolling the room writes into the address once it rests. The room
tells the two apart only by timing. On 2026-12-28 the observatory's walk, run while three other
sessions loaded the machine, showed that this can fail: opened at layer 3 with nothing pressed,
the room was left in two rounds of five with the address and the charts on different layers, and
the tables under the charts then read one layer while the charts showed another. On a quiet
machine it does not show.

What is known before this plan, from reading `frontend/src/components/observatory/FlowsPanel.tsx`
and from the samples:

- 150 ms after any scroll event, the room reads where the charts stand and, if that is not the
  address's layer, writes it into the address as the reader's own scrolling. A scroll event the
  room caused itself (the start of its own glide, or the jump down to the attention row) counts
  the same as one the reader caused.
- After such a write the room does not glide, because it takes the new layer to be where the
  reader already is.
- In one round the charts went back to layer 0 seconds after the glide had rested, with no write
  to the address. What moved them is **not known**: step 0 finds out before anything is designed.

## What this plan opens, and what it does not

- **Open:** `frontend/src/components/observatory/FlowsPanel.tsx`, its tests in
  `frontend/src/components/observatory/`, a small module beside it if the scroll handling reads
  better apart, and the observatory's walk `docs/testing/walks/observatory.js`.
- **Open only if step 0 shows the cause is there:** the file step 0 names, as an addition; a
  change to a shared hook or a shared chart is put to Andrew first if it alters what another
  page does.
- **Closed:** the backend; the Build and Layers pages and the forms only Build uses; hooks,
  settings and workflow files. No agents. The model is not loaded.

Nothing on screen is meant to change: the charts stand at the layer the address names, as
designed. Status word for the result: **as designed (a fault mended)**.

## Steps

0. **Reading and measurement.** A sampler that also records every scroll the page asks for, every
   scroll event and every write to the address, run with the browser's processor slowed so the
   fault shows without other sessions' load. It names what moves the charts in each faulty round.
   The mend is designed from that, and written into this plan ("Designed after the measurement").
1. **The mend, tests first.** Unit tests that show the fault and fail; then the mend; then the
   app's types, lint, unit suite and build.
2. **The walk, the sampler again, the records.** The observatory's walk whole at both window
   sizes, with a check of its own for this fault; the sampler before and after; the report, the
   roadmap, the design document, the pages.

## Designed after the measurement

Step 0's record (`docs/scratchpad/observatory_window_trace.txt`) names the cause. With the page's
processor slowed four times, five rounds of ten went wrong, all the same way:

1. The room asks for its glide to the address's layer.
2. The attention row's data arrives on a later draw, and the room jumps down to the row. That
   jump, the room's own, **cuts the glide short** where it stands (at layer 0, 1 or 2).
3. 150 ms after the scroll events that follow, the room reads where the charts stopped, **takes
   it for the reader's scrolling**, and writes that layer into the address.

A second way was found with no load at all (`docs/scratchpad/observatory_window_fold_probe.js`):
fold both charts and open one again. Folded, the charts' area has nothing to scroll and falls to
layer 0; opened again, nothing asks for the address's layer. This leaves the address at 3 and the
charts at 0, the shape of the one sampled round that the slowed record did not reproduce.

**The mend, in the panel alone:**

- **Whose scroll it was is told by the reader's own input, not by timing.** A wheel, a press or
  a key in the charts' area means the reader has a hand on the charts. From then until the room
  next moves them, where they come to rest is the reader's and is written to the address, as
  now. The room's glide makes the same scroll events as a reader's scrolling, and on a slow page
  it can stand still for longer than any pause chosen to tell them apart, so no pause is used
  for that.
- **At any other time the room holds the charts at the address's layer.** If they come to rest
  on another layer with no hand of the reader's on them (a glide cut short, a draw that moved
  them), the room brings them back and writes nothing.
- **The jump down to the attention row asks for the layer again** when it has cut a glide.
- **Opening a chart when none was open asks for the layer again.**

The scroll handling moves out of `FlowsPanel.tsx` into a small hook beside it,
`frontend/src/components/observatory/useLayerWindow.ts`: the panel is 290 lines and this is one
concern with its own state. The 150 ms pause stays, only as the moment to look once scrolling
has stopped. A re-ask that moves nothing makes no scroll event, so the room cannot loop.

Left as it is: the reader's resting place is kept where they left it (the charts are not snapped
to the column's edge), and an address naming a layer further than the charts can start at is
rewritten only by the reader's scrolling.

## Check decisions

| Step | Check decision |
|---|---|
| 0 | `measurement (the slowed sampler shows the fault in at least one round of ten and its record names the call or the draw that moved the charts or rewrote the address; if ten slowed rounds show nothing, the slowing is raised once and, failing that, the step is reported as not reproduced and the design rests on the reading alone, said so)` |
| 1 | `unit (tests in the panel's own test file that fail without the mend: a scroll event the room caused does not rewrite the address's layer; a scroll of the reader's still does, once it rests; the charts found away from the address's layer with no scrolling by the reader are brought back; each shown failing once before the mend)` |
| 2 | `e2e (the observatory's walk whole at 1600 by 900 and 1280 by 800 on a quiet machine, with a new check: opened at a layer other than the first, the attention row open, the address and the charts agree on that layer once the page rests, and again with the processor slowed)`; `measurement (the slowed sampler, ten rounds before the mend and ten after: after, every round ends with the address and the charts on the layer the address named)` |

No critic gate: nothing on screen changes. No capture for the owner: the walk's own pictures of
the charts are retaken by the walk.

## Where new files go

- The sampler: `docs/scratchpad/observatory_window_trace.js`, its results beside it as `.txt`.
- Tests: `frontend/src/components/observatory/observatory.test.tsx` (the panel's tests), or a test
  file beside a new module.
- The report: `docs/testing/reports/observatory-window-mend.md`.

## Certainty

| What | How sure | It rests on | What would raise it |
|---|---|---|---|
| The room mistakes its own scroll events for the reader's | 90% | Read in the code; fits rounds 1 and 3 of the samples | Step 0's record of the calls and events in a faulty round |
| What put the charts back at layer 0 in round 1 | 30% | Not found by reading; three guesses (the scroller drawn again, the charts' width changing, the jump down to the attention row cutting a glide) | Step 0 |
| A mend inside the panel alone is enough | 70% | The address, the glide and the scroll reading all live in the one file | Step 0 naming the cause; the walk whole |
| The fault can be shown in a unit test | 80% | The panel's tests already render it with the charts mocked; scroll positions can be set by hand there | Writing the test in step 1 |
| The mend changes nothing the reader sees on a quiet machine | 85% | Three walk checks cover the scroll code (presses in a row, the layers in view, a pipeline's layers) | The walk whole at both sizes |
| The design stays small and free of timing guesses | 75% | The plan is to tell the reader's scrolling by the reader's own input, not by a longer pause | The design written after step 0 |

## Verification

At the plan's end: the app's types, lint, unit suite and build; the observatory's walk whole at
both sizes on a quiet machine; the slowed sampler after the mend; the MUD's static gate before
the commit. The backend's suite is not run: no backend file changes. The report says what was
not tested, and why.

## Decisions this plan touches

- L74 (2026-12-28): mend it now, as a small step of its own in the app.
- L41 (2026-12-21): the observatory is kept as built; this plan changes no design of it.
- L72, L73 (2026-12-28): Build and Layers stay untouched.
