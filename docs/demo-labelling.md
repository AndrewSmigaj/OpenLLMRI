# Run log: the demonstration lenses, labelled and reported

Related: docs/plans/demo-labelling.md (the plan this log follows), docs/design/design.md (#analysis)

The plan was approved by Andrew's answers in the design page's form on 2026-12-21 (L43), with the order
changed: a vocabulary run on single words first, the five demonstration lenses after it.

## Part A: what needs neither the model nor another answer

- [x] A1. `friend-foe-t1` brought level: routes, validation, node details (2026-12-21)
- [x] A2. The analysts' test for Sonnet 5.5 on the tank lens (2026-12-21: passed)
- [x] A3. The backend: the network of latent space, its card, token use per call (2026-12-21: built and checked without an analyst)
- [ ] A3, the part that starts analysts (waits for Andrew's yes): the analysts' test at the new prompts (version `dd54d5ba812a`) on Sonnet 5.5 and Opus 5.5; the network card written on the tank lens
- [x] A4. The observatory: cluster pipelines' chips, one hover card, the network report's tab, clusters against experts (2026-12-21, night: built and walked; its ten particulars are L49)
- [ ] A5. The observatory: a view narrowed to chosen values

## Part B: the vocabulary run (answered by L45 on 2026-12-21; after Part A)

- [ ] B1. The set written and audited
- [ ] B2. The capture
- [ ] B3. The lens built, validated, saved
- [ ] B4. Its cards
- [ ] B5. Its reports

## Part C: the five lenses

- [ ] C1. Cards for the five
- [ ] C2. Reports for each
- [ ] C3. The demonstration checked end to end, with its report

## Log

- **2026-12-21.** Andrew's answers read and recorded (design.md, requirements.yaml, plan.md); the
  plan rewritten around them.
- **2026-12-21, A1.** Three background jobs on the backend, without the model, one after another
  under `mlock heavy`: the routes (5 seconds: 7 pipelines, all found again in both halves of the
  folds, and 15 hubs), the validation (about three and a half minutes) and the node details. The
  lens now answers 200 for all three. Its validation folds are stratified with identical texts kept
  together, and marked weaker: an agent's runs name no scene families. Check: the three routes
  answer 200; the walk's refused request is looked for in the next run of the walk.
- **2026-12-21, A2.** The analysts' test for `claude-sonnet-5-5` at the prompts as they are
  (version `6adec8f4b5b7`), on `tank-k5-n15` at L13: **passed**, in 17 calls and about two and a
  half minutes. No decoy was called a clear pattern (two random nodes and the shuffled lens "none",
  the shuffled routes "weak"); every planted value was named (aquarium, vehicle, septic, and
  vehicle in the routes); the predictive descriptions scored 0.90 on average (0.85, 0.95, 0.90)
  against the rule's 0.7, where Opus 5.5 scored 0.93. Two things to keep in view: on two of the
  three nodes the description scored the same as the majority-label baseline (0.95 and 0.90), so
  the margin over the baseline comes from one node (0.85 against 0.75); and the shuffled lens's
  report had a number that did not trace, which in a real run is retried once and then flagged.
  Tokens are not recorded yet (step A3).
- **2026-12-21, found while reading for A3.** The prompts' version is a hash of the rules, every
  card kind's question and the answer shapes (`services/llm/prompts.py`). A3 adds the network
  card's question, so the version changes and both analysts' passes stop applying. A3 therefore
  comes before any bulk writing of cards, and the test is run again for Sonnet 5.5 and Opus 5.5
  after it. The CLI's JSON result carries each call's token use, so recording it is a small change.
- **2026-12-21, evening.** Andrew's answers to L44 and L45 read and recorded: the picks from the
  critics' suggestions kept; the vocabulary set at about 3,000 words in the shape proposed; the
  model loaded for its capture once the set has passed its audits; PCA and the other groupings as
  lenses with the lens workshop. Part B no longer waits for an answer. A3 planned in detail in the
  plan (its own section).
- **2026-12-21, evening, A3.** Built as its section of the plan says. `services/lenses/network.py`
  works out a version's cluster pipelines and cluster hubs with the experts' finder, reads each
  pipeline's members against the expert pipelines, and lists the pipelines that run into each
  hub; `GET .../network` serves it; the `network` card has its packet and its question, and the
  lens report's packet holds a digest of it; the analysts' test gained a shuffled network and a
  planted cluster pipeline; each call's tokens are read from the CLI's result onto the card, the
  job's result and the test's record. Three pieces of `compute_routes` became functions the
  network shares. The budgets of calls were left as they are (the plan first said 28 to 30).
  **Checks run:** 7 new unit tests, and new assertions in four existing ones (the planted network gives its four pipelines with their
  members and the one hub that names both streams; random nodes give none; the cross-reading
  against a hand count; the route; the packet's facts; a card through the checker with the fake
  runner; the planted pipeline named and the shuffled network no pattern; the tokens summed over
  two models, a retry and a report's drafts); the backend's whole suite, 334 passed and 1
  expected failure; mypy and ruff clean; the MUD's static gate. The reworked routes code,
  run again on the tank, animals and friend-or-foe lenses, gives the stored `routes.json` exactly.
  After a full restart without the model: the route answers for the five lenses in 0.04 to 0.08
  seconds (7 to 20 pipelines, 8 to 15 hubs) and for an old schema in 0.17; the tank lens's
  network packet has 173 facts in 12,900 characters; the lens reports now show as out of date,
  as the plan said they would, and the routes cards do not.
  **Not run:** any analyst. The prompts' version is now `d4303c457f32`, which no analyst has
  passed, so cards written now would show as untested; the app's walk (no app code changed, and
  the routes it reads are unchanged).
  **Found:** the hub rule as tried keeps few of the nodes where cluster pipelines meet (3 of 8
  on the tank lens, 0 of 3 on objects, 1 of 6 on the animal ontology, none on animals, 2 of 4 on
  friend or foe); the strongest hubs are early-layer reshuffles. Asked as L47.
- **2026-12-21, night.** Andrew's answers to L46, L47 and L35 read and recorded: the seven
  particulars of his two changes kept; the meetings listed beside the hubs; the lens on what
  attention writes and the share brought by attention to be built with the observatory; the
  withdrawn attention parts left out; blocking attention handed back to Claude, whose answer is
  in the design's attention section and goes to him as L48. Where the two attention parts go in
  the order is L50. A4 planned in detail in the plan (its own section).
- **2026-12-21, night, the meetings (L47).** `services/lenses/network.py` lists cluster meetings
  (CM1 and on): the nodes that cluster pipelines run into from two nodes or more of the layer
  before, the larger second stream first, each saying whether the hub rule also keeps it. The
  network card's packet and the lens report's digest read them; the analysts' introduction names
  them, so the prompts' version is now `dd54d5ba812a`. **Checks run:** one new unit test (an
  uneven merge, 120 items and 40, is a meeting and no hub) and new assertions in the planted
  merge, the trunk and the packet tests; after a full restart without the model, the five lenses
  give 8, 3, 6, 0 and 4 meetings, of which the hub rule keeps 3, 0, 1, 0 and 2: the figures L47
  gave.
- **2026-12-21, night, A4.** Built as its section of the plan says, in the app alone. The room
  reads the network (`useLensNetwork`); the cluster chart's line offers the cluster pipelines as
  chips, a chosen one lights its members and rings its chain in the 3-D view, and the chips that
  line up with the other chart's choice are ringed; the Pipes and hubs tab has a side for each
  network (`NetworkPanel` for the clusters'); a cluster pipeline opens the network card, and
  with nothing selected the details show both networks' reports; one summary for every hover
  (`nodeSummary`, `useReadingSummaries`), the written name first; a table of clusters against
  experts over the fingerprint (`CrossTable`) and the one press against every item. The charts
  the Layers page shares gained three optional settings (the hover's lines, the place of the
  hover box, the fingerprint's press) and are otherwise as they were.
  **Found and mended on the way:** the charts' hover box was cut off at the top, name first,
  whenever it was taller than the room above its bar (so before this step too); the room's
  charts now draw it over the page and keep it whole. The tab's report link led to the
  selection's report when a node was selected; it now opens the report it names.
  **Checks run:** the app's unit tests, 228 passed (205 before: the network's helpers against
  hand counts, the two summaries, the chips, the two panels, the hover's lines and its place,
  the card ids and titles, a cluster pipeline's lighting); its type check, lint and build; the
  walk at both sizes, every line ok with no console error and no refused request, with four new
  checks (a cluster chip lights, rings and marks; the tab's two sides and their reports; the
  table over the fingerprint with its layers and its press; no control cut at a panel's edge)
  and the hover checks now reading a bar and a band of each chart; the report link by hand in
  the browser after its last change; the backend's whole suite, 335 passed and 1 expected
  failure; mypy and ruff clean; the MUD's static gate.
  **Not run:** any analyst, so the network card is still unwritten and the room's report on the
  network of latent space says so; the walk was not run again after the report link's last
  change (four lines, checked by hand). No critic judged how it reads: the allowance is used
  up, and Andrew is the gate (L49).
  **Pictures:** the room before in `screens/new-app/observatory/before-network/`, after in
  `after-network/`, and the walk's own in `new/`; the pairs are on the pictures page.
  **Seen on the tank lens:** the clothing pipeline's chip rings the one expert pipeline its
  members keep at 91% where all items keep it at 14%. The 15-point floor also marks the trunk
  for five cluster pipelines (88% to 98% against 72%), which says little; noted for L49.
