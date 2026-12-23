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
- [ ] 3. The attention row in the observatory, but for the table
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
