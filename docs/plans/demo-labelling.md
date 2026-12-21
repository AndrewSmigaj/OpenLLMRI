# Plan: the demonstration lenses, labelled and reported

Related: docs/design/design.md (#analysis; requirements LLM-17, LLM-18, ORDER-26),
docs/architecture/plan.md (the roadmap), .claude/skills/analyze/SKILL.md and
.claude/skills/cluster/SKILL.md (the procedures this plan runs), docs/testing/critics/ (the two
critic gates of the same day)

Status: **proposed 2026-12-21, waiting for Andrew's go-ahead** on the scope, the model and the budget
(the three questions at the end). Nothing in it has run.

## Context

Andrew decided on 2026-12-21 that the analysts finish the labelling of the demonstration lenses, so
that the software can be shown with them [LLM-17, LLM-18, ORDER-26]: every cluster and every route
named, each with a card that says more; a report on the network of expert routes and a general one
on the network of latent space, for each chart; the two read side by side. Which lenses, which
routes, which model and what budget were left to this plan.

## Where the lenses stand (counted 2026-12-21)

| Lens | Items | Clusters | Routes (10 items or more) | Cards written | Missing before a card can be written |
|---|---|---|---|---|---|
| `tank-k5-n15` (session_1434a9be) | 499 | 120 | 316 (179) | 15: the lens report, k, pipes and hubs, 5 split points, 7 clusters | nothing |
| `objects-k3-n15-tuned` (session_2be574c4) | 321 | 154 | 473 (221) | 12, of which 4 clusters | nothing |
| `onto-k8-n15` (session_5cd7091d) | 524 | 192 | 665 (266) | 16, of which 8 clusters | nothing |
| `animals-k8-n15-tuned` (session_6e485e10) | 524 | 204 | 751 (317) | 16, of which 8 clusters | nothing |
| `friend-foe-t1` (session_b629b6c5) | 479 | 120 | 217 (142) | none | its routes, its validation and its node details are not worked out |
| **All five** | | **790** | **2,422 (1,125)** | 27 clusters, no route | |

The four saved in the repo and the lens on an agent's ticks are my proposal for "the demonstration
lenses". No route has a card anywhere. The analyst that has passed its test (decoys, planted
findings, predictive descriptions) is Opus 5.5 at the prompts as they are now; no other model has
been tested.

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
  count, so the report would rank them and keep the strongest.
- **Does not exist:** a card's name shown on the charts. A cluster's ring in the 3-D view gives its
  card's name on hover (built 2026-12-21); the flow charts' bars and bands do not.
- **Not recorded:** how many tokens a call used. A job records its calls and seconds only, so the
  token figures below are estimates until a step records them.

## Steps

Each step ends with its check, a commit, and the run log (`docs/demo-labelling.md`) ticked.

| # | Step | Needs | Check decision |
|---|---|---|---|
| 1 | `friend-foe-t1` brought level with the others: its routes, validation and node details worked out (`/cluster` OP-L9, OP-L4, OP-L6: background jobs on the CPU, no model, no analyst) | nothing new | e2e: the three routes answer 200; the observatory's walk no longer reports the refused request |
| 2 | The analysts' test run for Sonnet 5.5 on the tank lens (`/analyze` OP-5, about 20 calls) | question 2 | the test's own verdict; a model that fails is not used and the question comes back |
| 3 | **The pilot: the tank lens whole.** Every cluster without a card (113) and every route of 10 items or more (179), in the background | questions 1 to 3 | every card through the number checker; the share flagged or failed; 12 cards read against their packets by me (4 clear, 4 weak, 4 none); calls, seconds and, from step 5 on, tokens per card; pictures of the hovers |
| 4 | The other four lenses by the same recipe, two lenses at a time | the pilot's figures shown to Andrew first | as step 3 for each lens; **stop rule:** more than 10 in any 100 cards flagged or failed stops the run |
| 5 | **Code (needs code-change mode):** the network of latent space worked out for a lens's version (cluster pipelines and hubs, by the experts' finder), with the cross-reading (which cluster pipelines' items keep which expert pipelines, against all items' shares); a `network` card with its evidence packet and its question; each call's token use recorded on the card | his yes to code, and to what a cluster pipeline and hub are (below) | unit: the finder on a planted network (two streams that merge, one that splits) and the packet's facts; e2e: the card passes the checker on the tank lens |
| 6 | **Code, the observatory:** cluster pipelines as chips on the cluster chart, lit in every chart and the 3-D view as the expert pipelines are; a card's name in the hover of a bar and of a band; the network report in the "Pipes and hubs" tab beside the experts' | step 5; the observatory's standing permission covers the room's side | unit: the selection's lighting; e2e: walk lines for a chip, a hover's name and the tab; pictures before and after |
| 7 | The reports for each lens on the tested analyst: the routes card again where its evidence is stale, the new network card, and the lens report rewritten with the two read side by side | steps 4 to 6 | the checker; each report read by me against its packet; its "stale" flag clear |
| 8 | The demonstration checked end to end on each lens: the walk, the storyboard pictures, a report in `docs/testing/reports/demo-labelling.md` with what was not checked | all of the above | plan tier: the fast suite, the walk, the critic gates' state |

**What a cluster pipeline and a cluster hub would be** (my proposal, mirroring the experts' and
tested above): a pipeline is a chain of clusters over three layers or more that a group of items (5%
of the lens, 10 at least) stays in, followed from each cluster toward the one most of its members go
to next; it is kept when both halves of the folds find it again. A hub is a cluster whose items
arrive from several clusters of the layer before, ranked by the effective number of sources, the
strongest fifteen kept. A split point already has its card.

## The agents this plan would start (nothing starts without his yes)

All of them are the backend's analysts: one `claude -p` call each, no tools, from an empty folder,
every number checked. No free-standing agent writes a card, and none reads the repo.

| What | Model, and why | Calls | Tokens, roughly |
|---|---|---|---|
| the analysts' test (step 2) | Sonnet 5.5: the model being tested | about 20 | 0.2 million |
| cluster and route cards, the pilot (step 3) | Sonnet 5.5 if it passes: a card describes one group from a page of evidence, which is reading and describing | about 350 (292 cards, a retry for one in five) | 2 to 3.5 million |
| cluster and route cards, the other four lenses (step 4) | the same | about 1,900 (1,596 cards) | 11 to 19 million |
| the reports (step 7): routes, network, the lens report, per lens | Opus 5.5: the tested analyst, and a report weighs evidence across a whole lens | about 12 a lens, 60 in all | 1 to 1.5 million |

The token figures rest on a card's evidence being about 1,000 tokens (measured), the rules about 900
(measured), an answer about 600 and the CLI's own overhead (not measured: taken as 3,000 to 7,000).
The pilot replaces them with measured ones before step 4 starts. At about 30 seconds a call the pilot
takes two to three hours and the other four lenses eight to sixteen with two running at a time.

## How sure

| Claim | How sure | Rests on | What would raise it |
|---|---|---|---|
| the counts of clusters, routes and cards | 97% | counted from each lens's flows and cards routes today | nothing needed |
| the existing card kinds cover "every cluster and route named, with a fuller card" | 90% | the card's fields (a name of at most eight words, a summary, points, caveats), read at source | his look at three pilot cards |
| Sonnet 5.5 passes the analysts' test | 65% | only Opus 5.5 has been tested; a card is a small, well-fenced task | step 2 |
| the token estimate per call | 50% | the CLI's overhead is not measured, and jobs don't record tokens | the pilot, once calls record their use (step 5), or one call measured by hand |
| the finder gives sound cluster pipelines | 85% | run today on four lenses, read-only: the chains match the designed classes (98% of one sense over 14 to 21 layers) | step 5's planted-network test; whether both halves of the folds find them |
| the hub rule for clusters | 60% | by the experts' rule a quarter to a half of clusters count; ranking is my proposal | his view of what a hub should mean in latent space; the ranked list on two lenses |
| the cross-reading is informative | 55% | on the tank lens one expert pipeline is 94% clothing, so one pair should stand out; elsewhere the experts follow the classes weakly | computing the table on the four lenses before writing its packet |
| the code of steps 5 and 6 is maintainable and without smells | 80% | the finder is reused unchanged on a different array; the card, packet and chip follow the experts' own pattern | the review at the step's end |
| friend-foe-t1's jobs run without the model | 90% | the skill says node details read the model's files on the CPU; the other four lenses were done this way | step 1 |

## Decisions this plan touches

- LLM-17, LLM-18, ORDER-26 (2026-12-21): carried out by this plan.
- LLM-5, LLM-7, LLM-10: the cards and reports it writes are these, on the lenses named.
- LLM-3: an analyst is tested before it is trusted; step 2 does it for a second model.
- LLM-4: reports have a budget; every job here is given one.
- GOAL-4, PRIN-1: the names and pipelines are shown on the charts (step 6), not only in a table.
- The standing rules on agents (a yes in the same message; each agent's model named; no several at
  once unsaid) and on corpus content (not written by free-standing agents): the cards come from the
  backend's analysts through the number checker, which is the designed route, and nothing starts
  before the three answers below.
- Code changes need his word: steps 5 and 6. The observatory's side of step 6 falls under what he
  allowed for the room; the backend's side of step 5 does not.

## Questions for Andrew

1. **Scope.** (a) The pilot on the tank lens, then the figures back to you before the rest (my
   recommendation); (b) all five lenses in one go; (c) the pilot only, for now.
2. **Model for the cards.** (a) Sonnet 5.5 once it passes the analysts' test (my recommendation);
   (b) Opus 5.5, tested already, several times the cost against your limits.
3. **Routes.** (a) those of 10 items or more: 1,125 across the five lenses (my recommendation);
   (b) those of 25 or more: 721; (c) every route: 2,422.
4. **The network of latent space** (steps 5 and 6) needs code-change mode for the backend, and your
   view of the two definitions above.

## Not in this plan

A card for every expert and expert route (the expert network gets its report; cards on demand, as
now); lenses outside the five; anything that needs the model loaded; step 7 of the new app (the lens
workshop), which follows on the roadmap.
