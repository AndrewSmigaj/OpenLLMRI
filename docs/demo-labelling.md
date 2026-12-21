# Run log: the demonstration lenses, labelled and reported

Related: docs/plans/demo-labelling.md (the plan this log follows), docs/design/design.md (#analysis)

The plan was approved by Andrew's answers in the design page's form on 2026-12-21 (L43), with the order
changed: a vocabulary run on single words first, the five demonstration lenses after it.

## Part A: what needs neither the model nor another answer

- [x] A1. `friend-foe-t1` brought level: routes, validation, node details (2026-12-21)
- [x] A2. The analysts' test for Sonnet 5.5 on the tank lens (2026-12-21: passed)
- [ ] A3. The backend: the network of latent space, its card, token use per call
- [ ] A4. The observatory: cluster pipelines' chips, one hover card, the network report's tab, clusters against experts
- [ ] A5. The observatory: a view narrowed to chosen values

## Part B: the vocabulary run (waits for L45.1 and L45.2)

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
