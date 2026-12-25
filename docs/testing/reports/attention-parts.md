# Report: the two attention parts

Related: docs/plans/attention-parts.md (the plan), docs/attention-parts.md (the run log),
docs/testing/walks/observatory.js (the walk), docs/design/design.md (`#attention`, and particulars
52 to 70 under `#layers`), docs/architecture/plan.md (the roadmap)

2026-12-22. Planned in the evening, approved by Andrew in chat the same evening, and built that
night in seven steps, with no helper agent and without the model loaded. Four local commits;
nothing is pushed.

## What changed

- **A lens can be built on what attention writes** [LENS-55]. `load_states` has a third source,
  `attention_write`: the layer's output, less the output of the layer before, less the experts'
  write; before layer 0, the read token's row of the embedding table, read from the model's
  files on the CPU. It is worked out from the two columns every capture stores, at the read
  token only. Every lens tool runs on it unchanged, and the build form offers it.
- **The attention row** [APP-37, LENS-57]. The observatory has a third chart under the cluster
  chart and the expert chart: the Sankey of the lens on attention's write that holds the same
  items. It is one line until opened, sits on the other charts' columns, and is lit by the same
  selection; its own nodes (`L3A2`) and routes can be selected. With no such lens the line
  offers to build one.
- **Brought by attention** [LENS-56]. Each lens has a record, `brought.json`, written with its
  build and with its pipes and hubs: for every item and layer, the four experts the router
  would give with the item's own attention at that layer replaced by the mean over the lens's
  items. An expert's card counts from it at the rank in view, the bar's hover says it in a
  line, and the expert's evidence packet holds it as facts.
- **The table over the fingerprints** crosses any two of the three views while the row is open:
  clusters against experts, attention's nodes against experts, clusters against attention's
  nodes.
- **The reports' evidence.** Packets of a lens built on a write say first what the lens groups,
  and such a lens's node details say what they were read from.
- **Records:** the design document (nineteen particulars, one question card), six requirements,
  the roadmap, two skills, the pictures page.

By file: in the backend, `services/lenses/data.py`, `model_weights.py`, `options.py`, `build.py`,
`routes.py`, `details.py`, the new `brought.py`, `services/llm/packets.py`, `api/routers/lenses.py`
and `commands.py`, with tests in `backend/tests/test_lens_attention.py` (and one line in
`test_lens_details.py`). In the app, new: `utils/attentionRow.ts`, `utils/brought.ts`,
`utils/lensSource.ts`, `hooks/useBrought.ts`, `types/brought.ts`, and in `components/observatory/`
`AttentionLine.tsx` and `BroughtBlock.tsx`; changed: the observatory's `FlowsPanel`,
`ReadingView`, `DetailsSide`, `TablesPanel` and `CrossTable`, the reading hooks, `utils/network.ts`,
`utils/lighting.ts`, `utils/layerGeometry.ts`, `utils/readingExport.ts`, the view state. Shared
with the Layers page, additions only: `useLensContext` (the capture's lens list), `lighting.ts`
(one path function behind two), the panel stack (a layout key), `NodeDetails.tsx` (one line for
a lens on a write), the build form's label for the new source. The Layers page reads as it did.

## What it found

At rank 1, an item's own attention mostly changes the order of its four experts, not which four
they are. On the tank lens, 9.4% of item-and-layer pairs have another first expert without
their own attention (1,123 of 11,932), and 99.6% of those keep the captured first expert among
their four. Expert 5 at layer 2, the routing study's example, holds 54 items; 48 are there
because of their own attention, and all 48 would still have it among their four. Counted at
all four ranks, 1 of the 492 items with that expert among their four would not have it. The
October study counted the first expert only. The card therefore gives both numbers.

## Check decisions, as carried out

| Step | Decision in the plan | Carried out |
|---|---|---|
| 0 Pictures before | none needed | twelve pictures of the room as it was, in `screens/new-app/observatory/before-attention/` |
| 1 The source | unit tests on a planted capture; against the study | the tests pass; the framing sentences' attention lens, built and validated, gives the October test's scores at every layer with no difference |
| 2 Brought, in the backend | unit tests on a planted router; against the study | the tests pass; all 158 of the study's expert nodes on the tank lens reproduced, expert 5 at layer 2 at 48 of 54 |
| 3 The row | unit tests; the walk on the framing lens | the pairing, the ids, lighting through three charts and the narrowed row tested; six walk checks at each size, among them that a row node's members, taken from the row lens's own record, light exactly the bars the other two lenses' records put them in |
| 4 The card and the hover | unit tests at each rank, at all four, narrowed; the walk | eight unit tests on a six-item table, seven component tests; the walk reads the lens's record, counts it by the card's rule and compares the card and the hover |
| 5 The table | unit tests; one walk line; a picture | two unit and two component tests; the walk counts the rows and one cell from the two lenses' own records |
| 6 The reports' lines | the packet holds the facts with step 2's numbers; three cluster cards' hashes unchanged; no analyst | the packet reads 48, 0.889, 0.104 and 48; seven of ten packets hashed before and after are unchanged, the other three being the expert's own and two of an attention lens; no analyst started |
| 7 Records | the near-quote scan and the pages' check; the whole walk once more | both run (below); the walk run whole after the last change |

Added beyond the plan: one test that the backend's count for an expert and the app's agree on
the same table; node details worked out once on an attention lens, which the plan claimed
would work and had not been run; a check that no written card went out of date, made by
hashing thirteen packets under three versions of the code.

## What ran, with results

- **The app:** the type check (`tsc -p tsconfig.app.json`) and `eslint src` clean; vitest,
  38 files, **309 tests, all pass** (250 before the attention parts).
- **The backend:** ruff clean; mypy clean (98 source files); pytest, **347 passed, 1 expected
  failure** (336 before).
- **The MUD's gate** (`make -C mud verify`): passes.
- **The walk** (`docs/testing/walks/observatory.js`, the Playwright tool against the real
  backend without the model): **102 lines, all pass**, at 1600 by 900 and 1280 by 800, with no
  refused request and no console error. Sixteen of the lines are the attention parts' (eight
  checks at each size).
- **The near-quote scan** over every changed file: only lines that were there before.
  **The pages' check:** every marked line cited, no citation fault.

## Andrew's decision

Everything about how the parts are done is Claude's: nineteen particulars, numbered 52 to 70 in
the design document, put to him in one question card (L56). He kept them all on 2026-12-24, so
each is **changed (approved, 2026-12-24)**.
Three stand out:

- the row sits under the expert chart and above the 3-D view; it was first set below the 3-D
  view (APP-35);
- at 1280 by 800 three open charts do not fit their panel, which scrolls to the row;
- the card says two numbers, and calls the second a change of order.

One departure from the plan's own words: an expert's evidence has four facts where the plan
had three.

## Limits and what is not done

- The tank sentences' attention lens was built through the row's own offer and is not
  validated. The framing sentences' one is.
- A row's lens of a tuned lens is not tuned itself: the offer copies the lens-wide settings and
  the k per layer.
- In a narrowed view the count is of the items shown against the whole lens's mean.
- No report was written from the new evidence; the first expert cards come with the bulk run.
- Thirteen older cards read out of date. They did before these parts; why was not looked into.
- The visitor's view of the offer and a list of several attention lenses are component tests,
  not walk lines: the walk cannot be a visitor, and no capture has two such lenses.
- The backend's check on GitHub still fails on one studies test, for a reason outside these
  parts (`backend/src/services/studies.py`, which is not opened).
