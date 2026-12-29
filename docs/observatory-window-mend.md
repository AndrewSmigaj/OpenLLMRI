# Run log: the observatory's window of layers, a mend

Related: docs/plans/observatory-window-mend.md (the plan), docs/architecture/plan.md (the roadmap),
docs/design/design.md "The observatory" (APP-18, APP-37), docs/RECOMMENDATIONS.md (the entry of
2026-12-28), docs/testing/reports/observatory-window-mend.md (the report, written at the end)

## Read this first

The plan is `docs/plans/observatory-window-mend.md`, approved by Andrew on 2026-12-28 by his
answer to L74 (mend it now, as a small step of its own in the app). It mends one fault: on a
busy machine the observatory can be left with the address and the charts on different layers.

Open for this plan: `frontend/src/components/observatory/FlowsPanel.tsx`, its tests, a small
module beside it if needed, and the observatory's walk. Closed: the backend, the Build and
Layers pages and the forms only Build uses, hooks, settings and workflow files. No agents. The
model is not loaded; the backend runs as before (`LOAD_MODEL=0 JOB_WORKERS=2`).

The address used throughout is the framing capture's lens with its attention row, opened at
layer 3: `/rooms/observatory?session=session_673360a5&lens=framing-k4-auto-levels&attn=framing-k4-auto-levels-attention&tab=experts&layer=3`.
At 1600 by 900 one column of the charts is 171 px, so layer 3 is a sideways scroll of 512.

Walks are run when the machine is quiet (`mlock status` and `uptime` first). The app's files are
not edited while a walk runs.

## State

**Closed on 2026-12-28.** All three steps are done: the cause named from a record, the mend in
the app with its tests, the walk whole at both sizes and the sampler again. The report is
`docs/testing/reports/observatory-window-mend.md`. The app is closed again until the next plan
opens it.

## In flight

Nothing. The plan is closed.

## Checklist

- [x] 0. Reading and measurement: what moves the charts, named from a record
- [x] 1. The mend, tests first (each new test shown failing once)
- [x] 2. The walk whole at both sizes, the sampler again, the report and the records

## Entries

### 2026-12-28 19:45 PST: the plan written, and every step's check decision

Written before any code, as the plan has them:

- **Step 0:** `measurement (the slowed sampler shows the fault in at least one round of ten and
  its record names the call or the draw that moved the charts or rewrote the address; if ten
  slowed rounds show nothing, the slowing is raised once and, failing that, the step is reported
  as not reproduced and the design rests on the reading alone, said so)`.
- **Step 1:** `unit (tests in the panel's own test file that fail without the mend: a scroll
  event the room caused does not rewrite the address's layer; a scroll of the reader's still
  does, once it rests; the charts found away from the address's layer with no scrolling by the
  reader are brought back; each shown failing once before the mend)`.
- **Step 2:** `e2e (the observatory's walk whole at 1600 by 900 and 1280 by 800 on a quiet
  machine, with a new check: opened at a layer other than the first, the attention row open, the
  address and the charts agree on that layer once the page rests, and again with the processor
  slowed)`; `measurement (the slowed sampler, ten rounds before the mend and ten after: after,
  every round ends with the address and the charts on the layer the address named)`.

No critic gate and no capture for the owner: nothing on screen is meant to change.

### 2026-12-28 19:55 PST: step 0 done, the cause named

**The check, as decided** (`measurement`): met. The tracing sampler
(`docs/scratchpad/observatory_window_trace.js`; a page of its own, the processor slowed four
times through the browser's own tools, the machine itself at a load average of 1 to 2) ran
thirteen rounds: three whole records first, all right, then ten, of which **five were faulty**.
Its record names the calls (`docs/scratchpad/observatory_window_trace.txt`):

- In every round the room asks for its glide to layer 3 (`FlowsPanel.tsx`, the layer effect).
- In the five faulty rounds the attention row's data arrived on a later draw, so the room's
  jump down to the row (`FlowsPanel.tsx`, the row effect: it sets the vertical position) came
  400 to 700 ms after the glide was asked for and cut it short at layer 0, 1 or 2.
- The room then wrote the layer where the charts had stopped into the address (four rounds; in
  the fifth the page took 17 s and the sampling ended first).
- No input of a reader's was recorded in any round; the scroller was one element throughout.

So the card's first guess was half right. The room does mistake its own scroll events for the
reader's. But what stops the glide is the room's own jump to the attention row, which the code's
comment had foreseen for one draw and not for a row whose data comes later.

**A second way, found while reading** (`docs/scratchpad/observatory_window_fold_probe.js`, no
load): fold both charts and open one again. The address stays at layer 3 and the charts stand at
layer 0, for good. This is the shape of the one sampled round of 18:00 (address 3, charts 0)
that the slowed record did not reproduce; whether that round came about this way is not known.

**Not reproduced:** that one round as sampled (the charts going from layer 3 back to 0 seconds
after resting, under load, with nothing pressed). The design covers its shape by two rules (the
room brings the charts back when they rest away from the address's layer with no hand of the
reader's on them; opening a chart asks for the layer again), but the round itself was not seen
again, so it is not shown mended.

The design is in the plan. One thing it adds beyond the card's wording: whose scroll it was is
told by the reader's own input in the charts' area, not by waiting for the glide to end, since a
cut-short glide never ends where it was going.

### 2026-12-28 20:06 PST: step 1 done, the mend and its tests

**Tests first.** `frontend/src/components/observatory/layerWindow.test.tsx`, ten tests on the
charts' panel itself (the charts mocked, their area given a size, the room's glides recorded and
not carried out, each test putting the charts where a browser would have left them). Run against
the code before the mend: **five failed, five passed**, as meant.

| Test | Before the mend | After |
|---|---|---|
| glides the charts to the layer the address names | passes | passes |
| does not take its own glide, cut short before it had moved, for the reader's scrolling: it asks for the layer again | **fails** (it wrote layer 0 into the address) | passes |
| the same, cut short part of the way | **fails** (it wrote layer 2) | passes |
| writes the layer where the reader's own scrolling rests, and leaves the charts there: by a wheel, by a press, by a key (three tests) | pass (the old code wrote any resting place) | pass |
| holds the charts again once it has moved them itself, after the reader's scrolling | **fails** (a second write) | passes |
| asks for the layer again when a chart opens after both were folded | **fails** (nothing asked) | passes |
| asks for the layer again after its own jump down to the attention row, when the charts are not there yet | **fails** (nothing asked) | passes |
| asks for nothing after that jump when the charts already stand at the layer | passes | passes |

The three tests of the reader's own scrolling are guards, not tests that fail without the mend:
they hold what the old code did right and the mend must keep.

**The mend.** A hook beside the panel, `frontend/src/components/observatory/useLayerWindow.ts`
(78 lines), takes over the panel's scroll handling; `FlowsPanel.tsx` loses 38 lines and gains 14.
What it does is the plan's design, unchanged: the reader's own input in the charts' area (a wheel,
a press, a key) says whose scroll it was; with no hand of the reader's on the charts the room
brings them back when they rest away from the address's layer, and writes nothing; the jump down
to the attention row asks for the layer again; a chart opened where none was open asks for it
too. No file outside the plan's list was touched.

**The check, as decided** (`unit`): met, with the table above. Also run: the app's types (clean),
lint (clean), the whole unit suite (**637 passed in 59 files**; 627 before, and the ten new) and
the build (passes).

**In the browser, before the walk:** the fold probe, which left the address at layer 3 and the
charts at layer 0 before the mend, now ends with both at layer 3. The slowed sampler's record
after the mend is in step 2's entry.

### 2026-12-28 20:33 PST: step 2 done, the walk, the sampler again, the records

**The check, as decided** (`e2e`, and `measurement`): met.

**The sampler after the mend** (the same slowed page as step 0, three runs of ten): thirty of
thirty rounds right, the address at layer 3 and the charts at layer 3, the address rewritten 0
times. The last twenty rounds also say what each went through: the glide was asked for twice in
every one, and in four the jump down to the attention row came on a later draw than the glide,
which is the case that went wrong before the mend. All four ended right. The record is
`docs/scratchpad/observatory_window_trace.txt`.

**Two new checks in the room's walk** (`docs/testing/walks/observatory.js`, now 56 checks a size):

- opened at a layer with the attention row open, the charts come to rest on that layer and the
  address keeps it; then the same four times on a page slowed four times;
- the reader's own scrolling of the charts sets the address's layer and is left where it rests;
  both charts folded and one opened again, the charts are back on that layer.

Run alone at 1600 by 900 on a loaded machine (load average 5), both pass with the mend. With the
panel as it was before the mend put back for one run, both fail ("the charts rest on layer 0, not
3; the address says 0"; "the charts rest on layer 0, not 7; the address says 0"). The mended panel
was put back and compared with its copy before going on.

**The walk whole,** run when the machine had quietened (load average 1.3 at the start of the
first, 3.4 at the start of the second):

| Size | Result |
|---|---|
| 1600 by 900 | 56 of 56 checks ok, with the hall's map at three sizes and the count of refused requests (0 in the observatory and in Layers); no page error |
| 1280 by 800 | 56 of 56 checks ok, with the hall's map at three sizes and the count of refused requests (0 in the observatory and in Layers); no page error |

**The records:** the report `docs/testing/reports/observatory-window-mend.md`; an entry in
`docs/RECOMMENDATIONS.md`; the design's line on the charts' sideways scroll and its changelog;
the roadmap's status and changelog.

**Not tested, and why** (the report has the list): the backend's suite (no backend file
changed), the MUD's live smoke (its containers are stopped), the lens workshop's walk (none of
its files changed), the one sampled round of 18:00 as such (not reproduced), touch screens and a
scroll bar's drag in the browser, browsers other than Chromium.
