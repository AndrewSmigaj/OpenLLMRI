# Run log: the two attention parts

Related: docs/plans/attention-parts.md (the plan this log follows), docs/architecture/plan.md
(the roadmap), docs/design/design.md (#attention), docs/testing/reports/attention-parts.md (the
report, written at the end)

One line per step: ticked when its check has passed and it is committed.

- [x] 0. Pictures of the observatory as it is, on the framing lens and the tank lens, at both
  window sizes (2026-12-22: twelve pictures in `screens/new-app/observatory/before-attention/`)
- [x] 1. Attention's write as something a lens is built on, in the backend; the build form's
  label (2026-12-22: the built lens gives the study's scores at every layer, with no difference)
- [x] 2. Brought by attention, in the backend (2026-12-22: all 158 of the study's expert nodes
  on the tank lens reproduced; expert 5 at layer 2 reads 48 of 54)
- [x] 3. The attention row in the observatory, but for the table (2026-12-22: the walk's 98
  lines pass at both window sizes, 12 of them the row's; a row node's members are what it lights
  in the other two charts)
- [ ] 4. Brought by attention on the expert card and the hover
- [ ] 5. The table crossing any two of the three views
- [ ] 6. The reports' lines
- [ ] 7. Records, pictures page, the report

## Notes

**2026-12-22, evening.** Andrew said yes to the plan in chat (recorded in the design's decision
log). Before step 0, two repairs he said yes to in the same message: `keep` added to the
backend's list of view fields (the backend's suite passes whole: 336 passed), and the backend's
workflow file given the runner image it last passed on.

**Step 0, 2026-12-22.** Twelve pictures, at 1600 by 900 and 1280 by 800: each lens as the room
opens, with a node selected (the tank lens's expert 5 at layer 2, whose card step 4 changes; the
framing lens's cluster 0 at layer 18), and with the charts filling the room.

**Step 1, 2026-12-22.** `load_states` takes a third source, `attention_write`, worked out from
the two stored ones at the read token; the build form offers it when a capture stores both from
layer 0 up (the form's list is the backend's, so only its label was added in the app).
- Unit tests (`backend/tests/test_lens_attention.py`, five for this step): the planted write
  comes back, layer 0 takes each item's own embedding row off, a few layers equal the same
  layers of the whole, another position and a missing layer before are refused, the form offers
  the source only with both stored, and a lens on it finds classes the state does not hold.
- Against the study: `framing-k4-auto-levels-attention` (session_673360a5; the framing lens's
  filters, hold-out, seed, UMAP settings and k per layer) built in 47 s and validated in 185 s.
  Its held-out agreement with the label at two nodes equals the study's file at all 24 layers,
  with no difference (0.868 at layer 18, 0.850 at layer 14, 0.841 at layer 6); all 192
  axis-by-layer scores agree to two decimals. The plan expected layer 0 to differ in the third
  decimal, since the study left the embedding row on there; it does not differ.
- Memory, measured on the largest lens today's captures give under the default filters (1,119
  items of the friend-or-foe capture): the load peaks at 2.85 GB against 2.45 GB for the state
  alone, and holds 0.29 GB after. Most of the peak is the file reader's, whatever the lens's
  size. The extra is one more column and a layer's working copies: by that rate about 1.5 GB
  more for a lens of 4,095 items. The plan's 2.3 GB was the two columns held; that holds.
- One mismatch with the plan: none in the files. `SOURCES` is now the three names, and the two
  stored ones are `STORED`.

**Step 2, 2026-12-22.** `services/lenses/brought.py`: the routing worked out again at every
layer, with and without each item's own attention; `brought.json` beside a lens's routes,
written by a build and by the routes job (in `routes.py`, where the job's body is, not in
`kinds.py` as the plan's table said); `GET .../lenses/<name>/brought` serves it with the
captured four beside.
- The record keeps the four experts worked out from the stored states only for the items and
  layers where they are not the captured four in order (44 of 11,976 on the tank lens). A first
  version flagged the whole item at that layer, which set two of expert 5's items apart for a
  difference at ranks 2 to 4; with the worked-out four kept, the app sets an item apart only at
  the rank where it differs.
- Unit tests (three for this step): an item whose attention brings it to an expert it would not
  have, one whose attention changes nothing, one whose attention only reorders its four; a build
  keeps the record and it is served; a captured routing that is not the one worked out is listed
  with the four worked out; without the model's files the build goes on, the route answers 404
  with what to do, and the routes job writes it once the files are back.
- Against the study, on the tank lens: every one of the study's 158 expert nodes has the same
  items and the same count brought. Expert 5 at layer 2: 54 items, 48 brought (33 of them
  vehicle), read through the route too. The match with the captured routing equals the study's
  at every layer, on all five captures the study and the demonstration share.
- **What the study did not look at, and this step did.** On the tank lens, 9.4% of items change
  their first expert at a layer without their own attention, and 99.6% of those keep that expert
  among their four: at rank 1, attention almost always changes the order of an item's four, not
  which four they are. All 48 of expert 5's items are of that kind. Lower ranks differ: at rank
  4, 29% change and 43% of those keep the expert. On the single-word lenses the share kept at
  rank 1 is lower (84% and 88%). The card in step 4 says both numbers for that reason.
- Worked out for seven lenses: the five demonstration lenses and the two framing ones. Their
  `routes.json` files were left as they are: working the routes out again would add two keys
  under `rules` and could mark cards out of date, so the record was written by its own function.
- The backend's suite: 345 passed. Lint and the type check clean.

**Step 3, 2026-12-22.** The row in the observatory: one title line under the expert chart naming
the lens on attention's write that holds the same items; opened, a third chart on the other two
charts' columns. Its functions are in `frontend/src/utils/attentionRow.ts` (pairing, the row's
node ids, the build offer), its line in `components/observatory/AttentionLine.tsx`, and the
address key is `attn` (the row's lens; empty when folded), which a `show` accepts.
- **How a row selection is read.** `L3A2` is node 2 at layer 3 of the row's lens, where it is
  `L3C2`: its members, card, node details and report are read from that lens, and the card has a
  link that opens it as the lens in view. The parsers the Layers page shares were left as they
  are; an id with an A is nothing to them.
- **Unit and component tests:** 19 for the row's functions (pairing, ids, one selection through
  three charts, the narrowed row, the build offer), 4 for the three-way heights, the address key,
  the export's file name and both recipes; 8 component tests for the row's line (folded, opened
  and folding ending a row selection, open with both other charts folded and saying why it is
  not drawn, several paired lenses as a list, no pair with the offer and its recipe, a visitor's
  offer off, a read step not placed in the row, a lens on attention's write having none) and one
  for the card. The app's suite: 286 tests of this step pass (299 with step 4's first two test
  files, written while the walk ran). Type check and lint clean.
- **The walk** (`docs/testing/walks/observatory.js`), on the framing lens, six new checks at each
  size: the folded line (24 pixels, under the expert chart, above the 3-D view, nothing
  scrolling); the opened row (three charts starting at the same place, every layer's column at
  the same x in all three, folding it leaves the room exactly as it was); a row node (the 104
  members of `L3A2`, taken from the row lens's own record, light exactly the bars the two other
  lenses' records put them in, are listed, and are carded from the row's lens; the link opens
  that lens at `L3C2`); a route of the row; the row narrowed with the view, and a `show` with
  `attn`; the build offer on a lens with no pair (not pressed), and no row on a lens that is
  itself on attention's write. All 98 lines pass, with no refused request and no console error.
- **Measured.** At 1600 by 900 the folded line takes its 24 pixels from the two charts (211 and
  141 pixels, from 226 and 151) and the 3-D view keeps its 267. Opened, the three charts are 122,
  120 and 120 pixels and the 3-D view gives up 17. At 1280 by 800 folded: 166 and 120 (from 186
  and 125). Opened there, three charts at their least of 120 are 81 pixels taller than their
  panel, which scrolls; the panel is brought to its foot when the row opens, so the row is in
  view and the cluster chart is partly scrolled out. Filling the room with the charts shows all
  three whole.
- **The build offer, used once.** The tank lens had no lens on attention's write (L55 names it
  for one), so it was built through the offer itself: `tank-k5-n15-attention`, with the line
  showing each stage, and the row opening when it was done. It is not validated yet.
- **Not in the walk, and why.** The walk cannot be a visitor (the MUD is down, and a visitor
  comes from the room's role), so the visitor's offer is a component test. It starts no job, so
  the build's progress on the line was seen once, by hand, in the build above, and has no test.
  No lens today has two lenses on attention's write, so the list is a component test too.
- **Departures from the plan's words, each changed (waiting for a decision):**
  - the plan had the room open one line taller; the line's 24 pixels come out of the two charts
    instead, because the 3-D view was given more room on purpose in step 6 of the new app;
  - in a short window the opened row makes its panel scroll (above);
  - a row node gets no split-point card (the split is the row lens's own, a link away);
  - the offer copies a tuned lens's lens-wide settings, not its per-layer ones, as the plan says,
    so the row's lens of a tuned lens is not tuned itself.
- **Shared code, additions only:** `useLensContext` also returns the capture's lens list and a
  `reload`; `lighting.ts` has one `nodePath` behind the cluster and expert paths and takes the
  row's assignments; `FoldStack` takes a `layoutKey` so that a panel needing another height is
  laid out again; `layerGeometry.ts` has `rowHeights`. The Layers page is as it was.
- The backend's suite: 345 passed, 1 expected failure (the one change is `attn` in the list of
  view fields). Lint, the type check and the MUD's gate pass.
