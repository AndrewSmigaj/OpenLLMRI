# Plan: the demonstration lenses, labelled and reported

Related: docs/design/design.md (#analysis, #sets, #layers; requirements LLM-17 to LLM-19, ORDER-26,
ORDER-27, SET-31, APP-38, LENS-58, LENS-59), docs/architecture/plan.md (the roadmap),
.claude/skills/analyze/SKILL.md and .claude/skills/cluster/SKILL.md (the procedures this plan
runs), data/sentence_sets/lexical/README.md (how a single-word set is written and audited),
docs/testing/critics/ (the two critic gates of the same day)

Status: **approved 2026-12-21 by Andrew's answers in the design page's form (L43), with the order
changed**: a vocabulary run on single words comes first, and the five lenses after it. Part A below
needs nothing more and has started (A1 and A2 are done: the friend-or-foe lens is level with the
others, and Sonnet 5.5 passed the analysts' test). Part B waits for two answers (L45): the vocabulary set's size,
and loading the model for its capture. The run log is `docs/demo-labelling.md`.

## Context

Andrew decided on 2026-12-21 that the analysts finish the labelling of the demonstration lenses, so
that the software can be shown with them [LLM-17, LLM-18, ORDER-26]: every cluster and every route
named, each with a card that says more; a report on the network of expert routes and a general one
on the network of latent space, for each chart; the two read side by side.

## What his answers settled (2026-12-21)

| Question | Answer |
|---|---|
| how far to go first (L43.1) | first a run on single words: a large vocabulary over parts of speech and kinds of meaning, unambiguous words only [SET-31]; the five lenses after it [ORDER-27] |
| asked for with that run | views narrowed to chosen categories while the lens stays the one fitted on all the words [APP-38]; PCA as a view too, and other ways of clustering [LENS-58]; an agent able to tinker with them [LENS-59] |
| the analysts' model for the cards (L43.2) | Sonnet 5.5 once it passes the analysts' test [LLM-19] |
| which routes get a card (L43.3) | those of 10 items or more [LLM-19] |
| the network of latent space (L43.4) | go ahead: the backend may be changed for it, with the two definitions below [LLM-18] |

## Where the lenses stand (counted 2026-12-21)

| Lens | Items | Clusters | Routes (10 items or more) | Cards written | Missing before a card can be written |
|---|---|---|---|---|---|
| the vocabulary lens | about 3,000 proposed (L45.1) | not built | not built | none | the set, its capture and the lens |
| `tank-k5-n15` (session_1434a9be) | 499 | 120 | 316 (179) | 15: the lens report, k, pipes and hubs, 5 split points, 7 clusters | nothing |
| `objects-k3-n15-tuned` (session_2be574c4) | 321 | 154 | 473 (221) | 12, of which 4 clusters | nothing |
| `onto-k8-n15` (session_5cd7091d) | 524 | 192 | 665 (266) | 16, of which 8 clusters | nothing |
| `animals-k8-n15-tuned` (session_6e485e10) | 524 | 204 | 751 (317) | 16, of which 8 clusters | nothing |
| `friend-foe-t1` (session_b629b6c5) | 479 | 120 | 217 (142) | none | nothing (its routes, validation and node details were worked out on 2026-12-21, step A1) |
| **The five** | | **790** | **2,422 (1,125)** | 27 clusters, no route | |

The four saved in the repo and the lens on an agent's ticks are the five demonstration lenses
[ORDER-26]. No route has a card anywhere. Two analysts have passed the test (decoys, planted
findings, predictive descriptions) at the prompts as they are now: Opus 5.5, and since 2026-12-21
Sonnet 5.5.

## What exists and what does not

- **Exists:** a card for a cluster, a route, an expert, an expert route and a split point; the lens
  report (two drafts, reconciled); the report on expert pipelines and hubs (the routes card); the
  number checker; the analysts' test; cards written in the background within a budget of calls
  (`/analyze` OP-2).
- **Does not exist:** anything on the network of latent space. Pipelines and hubs are worked out for
  experts only. **Tested for this plan** (read-only, the finder as it is, given each item's cluster
  in place of its experts): it finds the chains a reader would call highways. On the tank lens: a
  chain of 14 layers holding 65 items, 98% clothing; one of 21 layers, 98% vehicle; one of 19
  layers, 98% aquarium; one of 14 layers, all scuba; one of 20 layers, 81% septic. On the animals
  lens: 14 layers all mammal, 14 layers all bird. Hubs need a stricter rule than the experts': by
  the experts' rule 26 of the tank lens's 115 later clusters and 95 of the animals lens's 195 would
  count, so the report ranks them and keeps the strongest.
- **Does not exist:** a card's name shown on the charts. A cluster's ring in the 3-D view gives its
  card's name on hover; the flow charts' bars and bands do not.
- **Does not exist:** a view narrowed to chosen categories [APP-38]. The legend's click that shows
  one class alone with the rest greyed [ROOM-32] is decided and not built; the filter leaves the
  rest out.
- **Not recorded:** how many tokens a call used. A job records its calls and seconds only, so the
  token figures below are estimates until step A3 records them.

## Steps

Each step ends with its check, a commit, and the run log ticked.

### Part A: what needs neither the model nor another answer

| # | Step | Check decision |
|---|---|---|
| A1 | `friend-foe-t1` brought level with the others: its routes, validation and node details worked out (`/cluster` OP-L9, OP-L4, OP-L6: background jobs on the CPU, no model, no analyst) | e2e: the three routes answer 200; the observatory's walk no longer reports the refused request |
| A2 | The analysts' test run for Sonnet 5.5 on the tank lens (`/analyze` OP-5, about 20 calls) | the test's own verdict; a model that fails is not used, and the question of the model goes back to Andrew |
| A3 | **Code, the backend** (allowed by L43.4): the network of latent space worked out for a lens's version (cluster pipelines and hubs, by the experts' finder), with the cross-reading (which cluster pipelines' items keep which expert pipelines, against all items' shares); a `network` card with its evidence packet and its question; each call's token use recorded on the card (the CLI's JSON result carries it). The new question changes the prompts' version, which the analysts' tests are matched to, so the test is run again for both models afterwards (about 35 calls), and no card is written in bulk before that | unit: the finder on a planted network (two streams that merge, one that splits) and the packet's facts; e2e: the card passes the checker on the tank lens; both analysts pass at the new prompt version; a full restart after the change |
| A4 | **Code, the observatory:** cluster pipelines as chips on the cluster chart, lit in every chart and the 3-D view as the expert pipelines are; one hover card for a bar, a band and a 3-D mark, with the written card's name first; the network report in the "Pipes and hubs" tab beside the experts'; a table of clusters against experts for the selection | unit: the selection's lighting, the hover's facts; e2e: walk lines for a chip, a hover's name, the tab and the table; pictures before and after |
| A5 | **Code, the observatory:** a view narrowed to chosen values of any designed axis [APP-38], beside the legend's click [ROOM-32]: the charts, the 3-D view and the tables hold only those items; the lens is untouched. Worked out in the app from each item's path where the routes already give it; if the backend must change, that part waits for Andrew's word | unit: the narrowed flows against a hand count; e2e: a walk line on the animals lens (one group alone: its item count, its bars); pictures |

### Part B: the vocabulary run (waits for L45.1 and L45.2)

| # | Step | Check decision |
|---|---|---|
| B1 | **The set**, written by Claude in the main conversation [SET-28], kind by kind, with its guide: about 3,000 single words (L45.1) over nouns, verbs, adjectives, adverbs and function words; each word with its part of speech, kind, family (held out), concrete or abstract, feeling, and one token or split. Words common as two parts of speech or with two common meanings are left out | the single-word audits (`docs/studies/lexical_audit.py`): balance by kind and family, no duplicates, no word of the prompt's own text, split words counted per kind; 100 words drawn at random and read by me for a second sense; the shape shown to Andrew before the capture |
| B2 | **The capture** (needs the model loaded: L45.2; the graphics card held through `mlock`) | every item captured once, its token count recorded; the backend put back without the model |
| B3 | **The lens**, fitted on all the words: built, k per layer chosen from the held-out profile, validated on held-out families, node details and routes worked out, a version saved | the build's self-check; held-out scores beside raw space's; the lens opens in the observatory, narrowed to one kind (A5) |
| B4 | **Its cards:** every cluster and every route of 10 items or more, in the background on the tested model. The first 30 are read by me against their packets before the rest run, and the measured tokens a card are reported | every card through the number checker; **stop rules:** more than 10 in any 100 cards flagged or failed; or the measured cost projecting past this plan's upper estimate by a quarter |
| B5 | **Its reports** on Opus 5.5: the routes card, the network card, and the lens report with the two read side by side | the checker; each report read by me against its packet |

### Part C: the five lenses

| # | Step | Check decision |
|---|---|---|
| C1 | Cards for the five by the same recipe, the tank lens first, then two lenses at a time: every cluster without a card (763) and every route of 10 items or more (1,125) | as B4 for each lens, with the same stop rules |
| C2 | Reports for each lens on Opus 5.5: the routes card again where its evidence is stale, the new network card, and the lens report rewritten with the two read side by side | the checker; each report read by me against its packet; its "stale" flag clear |
| C3 | The demonstration checked end to end on each lens: the walk, the storyboard pictures, a report in `docs/testing/reports/demo-labelling.md` with what was not checked | plan tier: the fast suite, the walk, the critic gates' state |

**What a cluster pipeline and a cluster hub are** (Claude's proposal, approved as tried, L43.4): a
pipeline is a chain of clusters over three layers or more that a group of items (5% of the lens, 10
at least) stays in, followed from each cluster toward the one most of its members go to next; it is
kept when both halves of the folds find it again. A hub is a cluster whose items arrive from several
clusters of the layer before, ranked by the effective number of sources, the strongest fifteen
kept. A split point already has its card.

**PCA and other groupings as lenses** [LENS-58] are not steps of this plan unless L45.3 puts them
before the vocabulary lens's labelling; otherwise they are planned with the lens workshop (step 7).

## The agents this plan starts

All of them are the backend's analysts: one `claude -p` call each, no tools, from an empty folder,
every number checked. No free-standing agent writes a card, and none reads the repo. The set of
step B1 is written by Claude in the main conversation, by no agent.

| What | Model, and why | Calls | Tokens, roughly |
|---|---|---|---|
| the analysts' test (A2) | Sonnet 5.5: the model being tested | 17 (done) | about 0.2 million |
| the analysts' test again after A3 changes the prompts | Sonnet 5.5 and Opus 5.5: each is trusted only at the prompt version it passed | about 35 | 0.4 million |
| the vocabulary lens's cards (B4) | Sonnet 5.5 if it passes: a card describes one group from a page of evidence, which is reading and describing | not known until the lens exists; at 10 clusters a layer and three routes of 10 or more per cluster, about 1,150 (960 cards, a retry for one in five) | 6 to 11 million |
| the five lenses' cards (C1) | the same | about 2,250 (1,888 cards) | 13 to 23 million |
| the reports (B5, C2): routes, network, the lens report, per lens | Opus 5.5: the tested analyst, and a report weighs evidence across a whole lens | about 12 a lens, 72 in all | 1.2 to 1.8 million |

Together that is 20 to 36 million tokens, most of it on Sonnet. The figures rest on a card's
evidence being about 1,000 tokens (measured), the rules about 900 (measured), an answer about 600
and the CLI's own overhead (not measured: taken as 3,000 to 7,000). Step A3 records each call's use,
and B4's first 30 cards replace the estimate with a measured one before the rest run. At about 30
seconds a call the vocabulary lens takes about ten hours of background running and the five lenses
eight to sixteen with two running at a time.

## How sure

| Claim | How sure | Rests on | What would raise it |
|---|---|---|---|
| the counts of clusters, routes and cards on the five lenses | 97% | counted from each lens's flows and cards routes on 2026-12-21 | nothing needed |
| the existing card kinds cover "every cluster and route named, with a fuller card" | 90% | the card's fields (a name of at most eight words, a summary, points, caveats), read at source | his look at three cards |
| Sonnet 5.5 writes sound cards | 85% | it passed the analysts' test on 2026-12-21 (17 calls: no decoy called clear, every planted value named, predictive descriptions 0.90 against Opus 5.5's 0.93); on two of three nodes its description did no better than the majority-label baseline | B4's first 30 cards read against their packets |
| the token estimate per call | 50% | the CLI's overhead is not measured, and jobs don't record tokens | step A3, then B4's first 30 cards |
| the finder gives sound cluster pipelines | 85% | run on four lenses, read-only: the chains match the designed classes (98% of one sense over 14 to 21 layers) | A3's planted-network test; whether both halves of the folds find them |
| the hub rule for clusters | 60% | by the experts' rule a quarter to a half of clusters count; ranking is Claude's proposal, approved as tried | the ranked list on two lenses, read against the charts |
| the cross-reading is informative | 55% | on the tank lens one expert pipeline is 94% clothing, so one pair should stand out; elsewhere the experts follow the classes weakly | computing the table on the four lenses before writing its packet |
| a view can be narrowed in the app without a backend change | 60% | lit paths already draw a selection's items through every layer, so each item's path reaches the app; not yet read at source for the flows' counts | reading the routes and the charts' inputs at the start of A5 |
| 3,000 unambiguous single words can be found in kinds of 50 | 75% | the three single-word sets hold 321 to 861 words in a narrower range; function words and adverbs are few, and plain-form verbs that are not also nouns thin out | writing two kinds of each part of speech first and counting what is left out |
| a lens on about 3,000 items builds, validates and opens in the charts | 75% | the lens holds up to 4,095 items by design; the largest built so far has 861, and the charts have not drawn six times as many paths | B3's build on the capture; the 3-D view's frame rate with every path drawn, and with one kind alone |
| the code of A3 to A5 is maintainable and without smells | 80% | the finder is reused unchanged on a different array; the card, packet and chip follow the experts' own pattern; the narrowing is one pure function over items' paths | the review at each step's end |
| friend-foe-t1's jobs run without the model | 90% | the skill says node details read the model's files on the CPU; the other four lenses were done this way | step A1 |

## Decisions this plan touches

- LLM-17, LLM-18, LLM-19, ORDER-26, ORDER-27, SET-31, APP-38 (2026-12-21): carried out by this plan.
- LLM-5, LLM-7, LLM-10: the cards and reports it writes are these, on the lenses named.
- LLM-3: an analyst is tested before it is trusted; step A2 does it for a second model.
- LLM-4: reports have a budget; every job here is given one.
- GOAL-4, PRIN-1, PRIN-17: the names and pipelines are shown on the charts, and a node's card is
  what a reader opens at a branching point.
- SET-28, SET-30: the vocabulary set is written in the main conversation and audited before its
  capture.
- The standing rules on agents (a yes in the same message; each agent's model named; no several at
  once unsaid): the cards come from the backend's analysts through the number checker, on the
  model and the scope Andrew answered.
- Code changes: the backend's side of A3 is allowed by L43.4; the observatory's side (A4, A5) falls
  under what he allowed for the room. Any other backend change waits for his word.
- The model is loaded only on his word (L45.2).

## Open for Andrew (L45)

1. **How large the vocabulary set is:** about 3,000 words (Claude's recommendation), about 1,500,
   or about 4,000.
2. **Loading the model for its capture:** once the set has passed its audits, with the backend put
   back without the model after (Claude's recommendation); or he says when.
3. **When PCA and the other groupings become lenses:** with the lens workshop (Claude's
   recommendation), or before the vocabulary lens is labelled.

## Not in this plan

A card for every expert and expert route (the expert network gets its report; cards on demand, as
now); lenses outside the six; PCA and other groupings as lenses, unless L45.3 says so; step 7 of
the new app (the lens workshop), which follows on the roadmap.
