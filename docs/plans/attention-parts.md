# Plan: the two attention parts

Related: docs/design/design.md (#attention; requirements LENS-55, LENS-56, LENS-57, APP-35, APP-37,
ORDER-21, and APP-38 for L52), docs/research/attention_and_experts.md (sections 9 and 11: the tests
this plan builds from), docs/studies/attention_experts/analysis/ (`routing.py`, `attention_lens.py`,
`common.py`: the scripts whose arithmetic moves into the backend), docs/architecture/plan.md (the
roadmap), docs/plans/demo-labelling.md (this plan sits between its Part A and Part B),
.claude/skills/cluster/SKILL.md and .claude/skills/app/SKILL.md (updated at the end)

Status: **approved 2026-12-22, in chat, the evening it was written; in hand.** Andrew asked to
see this plan before anything was built (L50), and said yes to it as Claude's message put it:
the plan with its backend changes (L53), and, by Claude's reading of that yes, the row above the
3-D view (L54) and attention lenses for the framing and the tank sentences (L55). L52 is not
answered, so the backend's own narrowing is not part of this work. The run log is
`docs/attention-parts.md`.

The names in this plan (`attention_write`, `attn`, `L3A2`, `brought.json`, the lens names) are
Claude's proposals.

## Context

Andrew decided on 2026-12-21 that two attention parts are built with the observatory (L35.1,
L35.2), and on 2026-12-22 that they come after the labelling's observatory steps and before the
vocabulary set (L50) [ORDER-21]:

1. **a lens on what attention writes,** shown as the attention row: the third view of a lens's
   items, beside the latent nodes and the expert routes [LENS-55, LENS-57, APP-37];
2. **the share brought by attention,** on the expert node cards [LENS-56].

Both were tested in October without the model, from what captures already store. Blocking and
swapping attention are not in this plan: they wait for slice 8 (L48).

## What was read at source (2026-12-22)

| Fact | Where |
|---|---|
| A lens is built on one of two stored columns, the token's state or the experts' write. Every lens tool loads its states through one function, `load_states`, with the lens's own source: the build, the preview, validation, tuning, readings, node details, the axes analysis and mass-mean lenses (ten calls in eight files) | `backend/src/services/lenses/data.py`, and a search for its callers |
| A capture's sources are listed for the build form by which files it has | `services/lenses/options.py` |
| The backend already reads each layer's router and the norm before it from the model's files on the CPU, with no model loaded; its tests stand in a fake for those files | `services/lenses/model_weights.py`, `backend/tests/test_lens_details.py` |
| The study's arithmetic: attention's write is the layer's output, minus the output of the layer before (the read token's embedding row before layer 0), minus the experts' write. The routing is worked out again from those and the router's weights | `docs/studies/attention_experts/analysis/common.py`, `routing.py` |
| The study scored a lens on attention's write with the validation's own function, folds and seed, so a lens built by the backend on the same input must give the same numbers | `attention_lens.py`, `services/lenses/validate.py` |
| The study's results are kept as files, for all seven captures | `docs/studies/attention_experts/analysis/results/` |
| The read token's id is stored for every item; the context word's is not | `backend/src/schemas/tokens.py` |
| The lens list names each lens's source, read position, filters and item count, so the app can tell which lenses hold the same items | `GET /api/sessions/<session>/lenses` |
| The observatory's two charts share one area that scrolls sideways, one layer strip and one selection; the charts fold to their title lines; what a selection lights is worked out by functions that do not care which chart they serve | `frontend/src/components/observatory/FlowsPanel.tsx`, `frontend/src/utils/lighting.ts` |
| An expert node's card has a place for more, under its figures and reports (where a cluster node's details go) | `frontend/src/components/observatory/DetailsSide.tsx` |
| A `show` command refuses a view field the backend's list lacks | `backend/src/api/routers/commands.py` |
| The framing capture (session_673360a5, 400 sentences, lens `framing-k4-auto-levels`) and the model's files are on this computer | the lake, `data/models/gpt-oss-20b` |

## Today and proposed

| | Today | Proposed |
|---|---|---|
| What a lens can be built on | the token's state, or the experts' write | also attention's write at the read token [LENS-55] |
| The observatory's charts | clusters over experts, lit together | a third chart, attention, under them: the paired attention lens's Sankey, lit by the same selection [APP-37, LENS-57] |
| With no attention lens for the lens in view | nothing | the row is a title line that offers to build one |
| An expert node's card | its size, make-up, reports | also how many of its items their own attention brought there, beside the layer's share [LENS-56] |
| Node ids in a selection | `L3C2`, `L3E17` | also `L3A2`, a node of the attention lens |
| The address | no key for the row | one key, `attn`: the attention lens the row shows; without it the row is folded |

The left column of the observatory, today and proposed:

```
today                                   proposed
+------------------------------+        +------------------------------+
| bar                          |        | bar                          |
| layers strip                 |        | layers strip                 |
| > Clusters   [chart]         |        | > Clusters   [chart]         |
| > Experts    [chart]         |        | > Experts    [chart]         |
|                              |        | > Attention  (one line; open: a third chart, columns lined up)
| 3-D view                     |        | 3-D view                     |
+------------------------------+        +------------------------------+
```

## Part 1: attention's write as something a lens is built on [LENS-55]

- **In the backend.** `load_states` gains a third source, `attention_write`. It is worked out,
  not stored: for each layer, the stored output, minus the stored output of the layer before,
  minus the stored experts' write; before layer 0, the read token's row of the embedding table,
  read from the model's files. Worked out in double precision from the stored values and handed
  on in single, as the study did. Because every lens tool reads through `load_states`, the build,
  the preview, validation, tuning, readings, node details, the axes analysis and the reports work
  on such a lens with no change of their own.
- **Offered** in the build form when a capture has both stored columns, at the read token only
  (position 1): layer 0 needs the token's id, which captures store for the read token alone.
- **Said where it is read.** A lens's node details and its report packets say that the lens
  groups items by what attention wrote, so that a card does not describe a write as the token's
  state. The details' list of favoured tokens becomes, for such a lens, the tokens its mean write
  points toward. Packets of other lenses do not change, so no card goes stale.
- **Not stored, so nothing in the lake changes** but the new lenses themselves.
- **Memory.** Two columns are held at once in place of one: about 2.3 GB for a lens of 4,095
  items, the largest a lens can be. Measured in step 1.

## Part 2: the attention row [APP-37, LENS-57]

- **Pairing.** The row shows a lens of the same capture built on attention's write, at the same
  read position and with the same filters as the lens in view, so that both hold the same items.
  The newest such lens is the row's; with several, the row's line has a list to choose from.
- **Folded until opened.** The row starts as one title line under the expert chart, naming the
  paired lens. Opening it shares the charts' height three ways; filling the room with the charts
  gives the three the whole room. The room opens as it does today, one line taller.
- **No paired lens.** The line says so and offers "Build one" (not to visitors): a build with
  the viewed lens's filters, read position, hold-out design, seed, lens-wide UMAP settings and k
  per layer, on attention's write, named after the viewed lens with `-attention` added. The
  line shows the job's progress; the row opens when it is done.
- **One selection, three charts.** An item, a node, a route or a pipeline lights its path
  through the attention chart as it does through the other two. An attention node or route can be
  selected in turn (`L3A2`, `L3A2>L4A0`): its members light their paths through the clusters and
  the experts, and are listed.
- **Its details.** A selected attention node's card gives its size and make-up, its node details
  and its report, read from the attention lens, and a link that opens that lens as the lens in
  view (where every tool works on it as on any lens).
- **The table.** The table of clusters against experts gains a choice of which two of the three
  views it crosses, at a layer [LENS-55's cross-reading].
- **Narrowed views** (APP-38) narrow the row as they narrow the other charts.
- **Exports** carry a recipe naming both lenses [APP-17].
- **When the lens in view is itself on attention's write,** its cluster chart's title says so
  and there is no row.
- **A step read through the lens** lights the two charts as today, not the row.

## Part 3: brought by attention [LENS-56]

- **What is counted.** At each layer the router reads the token after that layer's attention.
  The four experts are worked out again with the item's own attention at that layer replaced by
  its mean over the lens's items. At the rank in view, an item counts as brought to an expert
  when that expert is its expert at that rank and would not be without its own attention. The
  card says beside it how many of those would still keep the expert among their four (a change of
  order, not of company). With all four ranks in view, an item counts when the expert is among
  its four and would not be.
- **The check it carries.** The routing worked out from the stored states is compared with the
  captured routing at every layer; the few items where the two differ (at most 1.2% of a layer's
  items in the study) are counted apart and not called brought.
- **In the backend.** A new module works it out for a lens's items; the result is kept beside
  the lens's routes (`brought.json`), written by every build and by the job that works the routes
  out again, and served by one new route. It holds, for each item and layer, the four experts it
  would have without its own attention, so the app can count for any node, rank and narrowed
  view. Without the model's files it is left out with a line saying why, and the build goes on.
- **In the room.** The expert node's card gains a block: the count, its share of the node's
  items, the layer's share, and the make-up of the brought items by the colour axis. The hover
  on an expert bar gains one line. The mean is the whole lens's, so a narrowed view counts fewer
  items against the same baseline.
- **In the reports (a step that can be struck).** An expert node's evidence packet gains three
  facts: the items brought, their share, and the layer's share. Analysts writing an expert's card
  then know whether its items were sent there by their context.

## What changes, by file

**Backend (opened for these changes by Andrew's yes of 2026-12-22):**

| File | Change |
|---|---|
| `services/lenses/data.py` | the third source in `load_states` |
| `services/lenses/model_weights.py` | reading rows of the embedding table |
| `services/lenses/options.py` | offering the source at the read token |
| `services/lenses/brought.py` (new) | the count for a lens's items, and its check against the captured routing |
| `services/lenses/build.py`, `services/jobs/kinds.py` | a build and the routes job write `brought.json`; a failure is logged and the build goes on |
| `api/routers/lenses.py` | one route that serves it |
| `services/lenses/details.py`, `services/llm/packets.py` | saying where a write lens is read; the expert packet's three facts |
| `api/routers/commands.py` | `attn` in the list of view fields a `show` accepts |
| `backend/tests/` | tests for each |

**App:** `frontend/src/utils/` (pairing, the row's node ids, the count; pure, with tests),
`frontend/src/hooks/` (the row's flows, the count's fetch, the view key), the observatory's
`FlowsPanel`, `ReadingView`, `DetailsSide`, `TablesPanel`, `CrossTable`, and the label of the new
source in the build form. The Layers page stays as it is: shared chart components and shared
functions get additions only.

**Not touched:** the capture, the lake's stored files, the MUD, settings and hooks.

**The model is not loaded.** Its files on disk are read on the CPU, as node details already do.

## Steps

Each step ends with its check, a local commit and the run log ticked. Heavy commands run under
`mlock heavy`. The backend is restarted in full after each backend step, without the model.

| # | Step | Check decision |
|---|---|---|
| 0 | Pictures of the observatory as it is, on the framing lens and the tank lens, at both window sizes | none needed: they are the "before" |
| 1 | The source in the backend (Part 1), the build form's label | **Unit tests** on a planted capture: the worked-out states equal output minus the layer before minus the experts' write, layer 0 takes the embedding row off, another position is refused. **Against the study:** build and validate the framing capture's attention lens with the study's settings; its held-out agreement with the label at two nodes must equal the study's file at every layer, to two decimals (0.87 at layer 18). Memory measured on the build. The backend's own test suite, type check and lint |
| 2 | Brought by attention in the backend (Part 3) | **Unit tests** on a planted router: an item whose attention flips its expert is counted, one whose does not is not, a mismatch with the captured routing is set apart, missing model files leave it out. **Against the study:** on the tank lens, expert 5 at layer 2 holds 54 items of which 48 are brought, and every layer's match with the captured routing is at least the study's. Worked out for the demonstration lenses |
| 3 | The row in the observatory (Part 2), but for the table | **Unit tests** for pairing, the node ids, lighting through three charts and the narrowed row. **The walk** extended on the framing lens: the row is one line when the room opens; opened, its columns sit at the same places as the other charts' (measured); a selected attention node's members equal what it lights in the other two; the build offer shows on a lens with no pair and is off for a visitor. **By eye,** pictures before and after at both sizes |
| 4 | Brought by attention on the expert card and the hover | **Unit tests** for the count at each rank, at all four, and narrowed. **The walk:** the tank lens's expert 5 at layer 2 reads 48 of 54. Pictures |
| 5 | The table crossing any two of the three views | **Unit tests** for the counts; one walk line; a picture. Can be cut without loss to the others |
| 6 | The reports' lines: a write lens says what it reads; the expert packet's three facts | The tank lens's packet for expert 5 at layer 2 holds the three facts with step 2's numbers; three cluster cards' packet hashes are the same before and after (nothing goes stale). No analyst is started |
| 7 | Records: the design document's section and its particulars with their status words, the requirements, the roadmap, the skills (`/cluster`: the source and the count; `/app`: the key), the pictures page, the report in `docs/testing/reports/attention-parts.md` | The near-quote scan and the pages' check; the whole walk once more; the MUD's gate before each commit of code |

If L52 is answered yes, the backend's own narrowing (one filter on the lens view, and `keep` in
the list a `show` accepts) becomes a step of its own after step 2, with its own plan section
shown first.

## What will wait for a decision after it is built

How each of these is done is Claude's, so each is built as **changed (waiting for a decision)**
and shown with pictures: the row's place and its fold; the name `L3A2`; the pairing rule and the
list when several lenses pair; what the build offer copies and the name it gives; the row's
absence on a lens that is itself on attention's write; the card's block and its words; counting
at ranks 2 to 4 and at all four, which the October study did not test (it counted rank 1); the
items set apart; the table's choice.

A suggestion, not in this plan: marking on the expert chart the nodes mostly filled by context,
as the cluster chart outlines nodes that raw space groups differently.

## Agents

None. No analyst, critic or sub-agent is started by this plan. The critics' allowance is used
up, so the row is judged by Andrew's look at the pictures. Cards on an attention lens belong to
the labelling's Part C.

## How sure

| What | Right | Will work | Maintainable, no smells | What it rests on | What would raise it |
|---|---|---|---|---|---|
| Attention's write as a source inside `load_states` | 90% | 95% | 85% | the study did the same arithmetic on the same stored columns; all ten calls read through the one function (searched) | writing it: a worked-out source beside two stored ones must not turn the function into a switch |
| The built lens gives the study's numbers | 90% | 85% | n/a | the same scoring function, folds and seed (read in both); the study's files to compare with | step 1's comparison. Layer 0 may differ in the third decimal: the study left the embedding row on when every item read one token |
| The lens is worth having | 70% | n/a | n/a | the design's own figure: useful in one capture of four (framing), ahead at one layer in a second | a set made for it, in the builder (slice 3) |
| Brought by attention at rank 1 | 80% right to build | 95% | 85% | the study's script; the routing worked out again matches the captured for 98.8% to 100% of items | step 2's comparison with the study's file |
| Brought by attention at ranks 2 to 4 and at all four | 65% | 90% | 85% | the same arrays; not tested in October. Order among the four changes more easily than membership, which is why the card says both | step 2 reports how often a change at ranks 2 to 4 is only a change of order |
| Keeping each item's four experts without its attention, for the app to count | 80% | 90% | 80% | lets a narrowed view and any rank count without a new call; about 1 MB for the largest lens | L52: if the backend narrows, it could serve counts instead |
| The row as a third chart in the same scrolling area | 85% | 85% | 85% | the chart component and the lighting functions are reused as they are (read); a third instance and a third path | step 3's measured columns |
| The row's room on a small window | 65% | 75% | n/a | by Claude's sum, not measured: three charts at their least need more height than the charts' panel has at 1280 by 800, so its area would scroll or the 3-D view give way; folded by default for that reason | step 3's pictures at both sizes |
| Pairing by capture, position and filters | 80% | 85% | 85% | the lens list carries all three (read from the live list) | a lens built with other filters beside it, in the walk |
| The build without the model's files (the tests on GitHub) | n/a | 85% | 85% | the tests already stand in a fake for those files | the suite run in step 2 |

The weakest link is the row's room on a small window; it decides nothing in the backend, and its
answer is in the pictures.

## Decisions this plan touches

| Decision | How the plan keeps it |
|---|---|
| L35.1, L35.2, L50: the two parts, built with the observatory, after Part A and before the vocabulary set, on a plan shown first | this plan |
| L35.4: the withdrawn attention parts stay out | no word-by-word rows, no heads, no tracing back |
| L48: blocking and swapping wait for slice 8 | not here; the worked-out write is what swapping will reuse |
| L41, L44, L46, L49: the observatory as built | the room opens as today, one line taller |
| APP-35: a row for attention below the charts and the 3-D view | **differs:** the plan puts the row above the 3-D view (L54 asks) |
| The Layers page stays frozen | additions only to what it shares |
| The model is loaded only for the vocabulary capture (L45.2) | not loaded; its files are read on the CPU |
| No agents without a yes | none |
| Backend changes need his word | asked as L53; given 2026-12-22 |

## Open for Andrew

Items 1 to 3 were answered on 2026-12-22, in chat, by a yes to the plan as Claude's message put
it: go ahead as written; the row above the 3-D view; the framing and the tank sentences. Item 4
is still open.

1. **L53. The plan, with its backend changes.** Go ahead as written; go ahead without the
   reports' lines (step 6); or change it.
2. **L54. Where the row sits.** Under the expert chart and above the 3-D view, so its columns
   line up and scroll with the two charts (Claude's recommendation); or below the 3-D view, as
   first set down on 2026-10-19 [APP-35], with its own scrolling kept in step with the charts'.
3. **L55. Which captures get an attention lens for the demonstration.** The framing sentences,
   where it shows the most, and the tank sentences, where it shows less than the state lens
   (Claude's recommendation: both ends shown honestly); or those and the friend-or-foe ticks; or
   every demonstration lens. On single words it has little to show: there is no context to bring
   in.
4. L51 and L52 are still open on the design page; L52 decides whether the backend's narrowing
   joins this work.

## Not in this plan

Blocking and swapping attention (slice 8). Word-by-word attention, heads, tracing back (L35.4).
Attention's share of a split on the node card (L33). The count for the edges between expert
nodes, which the design keeps for after the nodes prove useful. Another read position than the
read token's. Cards written on an attention lens (Part C). A set made to show the attention lens
(the builder, slice 3).
