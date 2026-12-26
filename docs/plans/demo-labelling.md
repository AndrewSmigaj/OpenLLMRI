# Plan: the demonstration lenses, labelled and reported

Related: docs/design/design.md (#analysis, #sets, #layers; requirements LLM-17 to LLM-19, ORDER-26,
ORDER-27, ORDER-28, SET-31, APP-38, LENS-58, LENS-59), docs/architecture/plan.md (the roadmap),
.claude/skills/analyze/SKILL.md and .claude/skills/cluster/SKILL.md (the procedures this plan
runs), data/sentence_sets/lexical/README.md (how a single-word set is written and audited),
docs/testing/critics/ (the two critic gates of the same day)

Status: **approved 2026-12-21 by Andrew's answers in the design page's form (L43), with the order
changed**: a vocabulary run on single words comes first, and the five lenses after it. A1 and A2
are done (the friend-or-foe lens is level with the others, and Sonnet 5.5 passed the analysts'
test). His answers to L45 the same day settled Part B: about 3,000 words in the shape proposed, and
the model loaded for the capture once the set has passed its audits. What still needs his word is
the analysts' test run again after A3 (the agents table below). A3 is planned in detail in its own
section and was built the same evening, all but the part that starts analysts. His answers that
night settled the meetings (L47) and the seven particulars (L46); A4 is planned in its own
section and was built that night, and he kept its ten particulars on 2026-12-22 (L49). The same
day he placed the two attention parts after Part A and before Part B (L50); they get a plan of
their own, shown to him first. A5 is planned in its own section and was built the same day
(2026-12-22), in the app alone; he kept its twelve particulars and answered that the backend may
narrow too, as a step of its own before the vocabulary set (L51, L52, 2026-12-23; the plan is
`docs/plans/backend-narrowing.md`, passed by him on 2026-12-24, L58, and built on 2026-12-25).
B1 was started that day: the set's outline and a sample of 350 words, its shape put to him
before the rest is written (L57; he agreed it on 2026-12-24). The rest was written on 2026-12-25,
and the audit passes on all 3,000 words; a read of the whole set for second senses comes before
the capture (Claude's addition, after six of 100 drawn words had a common second use). It was
made on 2026-12-26: 131 words replaced, and the audit passes again; the capture is next. That evening he gave his word for the analysts' part of A3: the test was run
again at the new prompts (Sonnet 5.5 passed; Opus 5.5 did not, on a decoy that held a real
pattern and is now corrected) and the first network card was written on the tank lens by Sonnet
5.5. Later that evening, on his yes, Opus 5.5's test was run again on the corrected decoy and
passed, so Part A is done and both analysts hold a pass at the present prompts. The plan for the
two attention parts is `docs/plans/attention-parts.md`, approved by him the same evening and in
hand. The run log is `docs/demo-labelling.md`.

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
| how large the vocabulary set is (L45, L45.1) | about 3,000 words, in the shape proposed (kinds of 50, five families of ten) [SET-31] |
| loading the model for its capture (L45.2) | once the set has passed its audits; the backend put back without the model when the capture is done [ORDER-28] |
| when PCA and the other groupings become lenses (L45.3) | with the lens workshop, step 7 of the new app [LENS-58] |
| the nodes where cluster pipelines meet (L47) | listed beside the hubs [LLM-18] |
| the seven particulars of the two changes he chose for the room (L46) | kept, all of them [ROOM-32, ROOM-33] |
| the ten particulars of the network as the room shows it (L49, 2026-12-22) | kept, all of them [ROOM-35] |
| where the two attention parts go (L50, 2026-12-22) | after this plan's Part A and before Part B, on a plan of their own shown to him first [ORDER-21] |

## Where the lenses stand (counted 2026-12-21)

| Lens | Items | Clusters | Routes (10 items or more) | Cards written | Missing before a card can be written |
|---|---|---|---|---|---|
| the vocabulary lens | about 3,000 (L45.1) | not built | not built | none | the set, its capture and the lens |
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
| A3 | **Code, the backend** (allowed by L43.4): the network of latent space worked out for a lens's version (cluster pipelines and hubs, by the experts' finder), with the cross-reading (which cluster pipelines' items keep which expert pipelines, against all items' shares); a `network` card with its evidence packet and its question; each call's token use recorded on the card (the CLI's JSON result carries it). The new question changes the prompts' version, which the analysts' tests are matched to, so the test is run again for both models afterwards (about 40 calls), and no card is written in bulk before that | unit: the finder on a planted network (two streams that merge, one that splits) and the packet's facts; e2e: the card passes the checker on the tank lens; both analysts pass at the new prompt version; a full restart after the change |
| A4 | **Code, the observatory:** cluster pipelines as chips on the cluster chart, lit in every chart and the 3-D view as the expert pipelines are; one hover card for a bar, a band and a 3-D mark, with the written card's name first; the network report in the "Pipes and hubs" tab beside the experts'; a table of clusters against experts for the selection | unit: the selection's lighting, the hover's facts; e2e: walk lines for a chip, a hover's name, the tab and the table; pictures before and after |
| A5 | **Code, the observatory:** a view narrowed to chosen values of any designed axis [APP-38], beside the legend's click [ROOM-32]: the charts, the 3-D view and the tables hold only those items; the lens is untouched. Worked out in the app from each item's path where the routes already give it; if the backend must change, that part waits for Andrew's word | unit: the narrowed flows against a hand count; e2e: a walk line on the animals lens (one group alone: its item count, its bars); pictures |

**Between Part A and Part B** (L50, 2026-12-22): the lens on what attention writes, as the
attention row, and the share brought by attention on the expert node cards
[LENS-55, LENS-56, APP-37]. They are not steps of this plan: they need backend changes, so they
get a plan of their own, shown to Andrew before anything is built [ORDER-21]. That plan is
`docs/plans/attention-parts.md` (written 2026-12-22; it waits for his word, L53 to L55).

### Part B: the vocabulary run (answered by L45; after Part A and the two attention parts)

| # | Step | Check decision |
|---|---|---|
| B1 | **The set**, written by Claude in the main conversation [SET-28], kind by kind, with its guide: about 3,000 single words (L45.1) over nouns, verbs, adjectives, adverbs and function words; each word with its part of speech, kind, family (held out), concrete or abstract, feeling, and one token or split. Words common as two parts of speech or with two common meanings are left out | the single-word audits (`docs/studies/lexical_audit.py`): balance by kind and family, no duplicates, no word of the prompt's own text, split words counted per kind; 100 words drawn at random and read by me for a second sense; the shape shown to Andrew before the capture |
| B2 | **The capture**: the model loaded once B1's audits have passed, as he answered (L45.2) [ORDER-28]; the graphics card held through `mlock` | every item captured once, its token count recorded; the backend put back without the model |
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

## Step A3 in detail (planned 2026-12-21, evening)

**Tried first, read-only, on the five lenses** (the experts' finder as it is, given a one-hot array
of each item's cluster):

| Lens | Cluster pipelines | Found again in both halves | Items in a pipeline | Hubs by the experts' rule | Time |
|---|---|---|---|---|---|
| `tank-k5-n15` | 12 | 12 | 361 of 499 | more than 15 (the strongest: 3.2 sources) | 0.40 s |
| `objects-k3-n15-tuned` | 14 | 10 of the first 12 | 232 of 321 | more than 15 (6.7) | 0.08 s |
| `onto-k8-n15` | 26 | 9 of the first 12 | 438 of 524 | more than 15 (5.5) | 0.03 s |
| `animals-k8-n15-tuned` | 18 | 10 of the first 12 | 337 of 524 | more than 15 (5.1) | 0.04 s |
| `friend-foe-t1` | 7 | 7 | 429 of 479 | 8 (2.4) | 0.09 s |

The cross-reading is worth showing. On the tank lens 91% of the clothing pipeline's members keep
expert pipeline P2, which 14% of all items keep. On friend-or-foe the first cluster pipeline (all
foe) keeps P1 at 97% against 50% of all items, the second keeps P4 at 91% against 16%, and the
third keeps P5 at 76% against 9%. On the animals lens P3 holds 79% and 80% of two cluster
pipelines and 3% of another, against 39% of all items. The strongest hubs sit mostly in the early
layers, where the clusters of one layer do not follow from those of the layer before; so each hub
also lists the cluster pipelines that run into it, which tells a meeting of streams from a
reshuffle.

**What is built** (the backend only, as L43.4 allows):

1. `services/lenses/network.py`, new: the network of latent space of one version of a lens.
   Cluster pipelines (CP1, CP2, …) and cluster hubs (CH1, …) by the experts' finder; for each
   pipeline its chain of nodes, its members, their make-up beside all items', whether both halves
   of the folds find it again, the nodes its members sit in before and after, and the
   cross-reading (the share of its members that keep each expert pipeline, beside all items'
   share). For each hub its sources and the cluster pipelines whose members run into it. Worked
   out when asked, and not stored: it takes under half a second, it depends on the version's nodes
   (the experts' routes do not), and a version's nodes never change.
2. `services/lenses/routes.py`: three pieces of `compute_routes` become functions the network
   shares (a population's make-up, whether a chain is found again in both halves, the expert
   pipelines without the slower permutation test). Its output does not change; its tests say so.
3. A route, `GET /api/sessions/<session>/lenses/<name>/network` (with `version`, and `legacy` for
   an old schema), beside the `routes` one.
4. The `network` card: its evidence packet, its question, one sentence in the analysts' shared
   introduction saying what a cluster pipeline and a cluster hub are, and a digest of the network
   in the lens report's packet with the report's question asking for the two networks read side
   by side. A save's first reports include it, within the budget of calls a save already has:
   the node cards come last in a save's order, so a save with many retries may write one or two
   fewer of them.
5. The analysts' test gains two cards for the new kind: the network of the lens with its values
   shuffled (a decoy) and a planted cluster pipeline. That makes the run after this step about 20
   calls a model, 40 in all, about 0.45 million tokens (the agents table said about 35 and 0.4).
6. Token use: each call's tokens read from the CLI's result (its `modelUsage`, summed over the
   models a call used) onto the card, the job's result and the test's record.
7. The records: the design document's analysis section, `docs/ANALYSIS.md`, and a list of the
   lines the `/analyze` and `/cluster` skills need, which wait for Andrew's yes (skill files are
   not Claude's to change).

Existing lens reports will show as stale, because their packet gains the digest; step C2 rewrites
them. Not in this step: anything in the app (A4), the atlas entries, a job kind.

**Check decisions:**

| Part | Check | Why |
|---|---|---|
| the finder on clusters | unit: a planted network (two streams that merge into one cluster, one that splits) gives the two pipelines with their members, the hub at the merge with both pipelines named, and no pipeline in random assignments | the rule is the product; a wrong member list would light the wrong paths in A4 |
| the cross-reading | unit: planted expert routing for one stream, read against a hand count | a share is a published number |
| the refactor of `compute_routes` | the existing 12 tests of `test_lens_routes.py`, unchanged | behaviour must not move |
| the route | unit through the API's test client: 200 with the shape, 404 for a lens that is not there, 400 for a mass-mean lens | a contract the app will read |
| the packet and the card | unit: the packet's facts against the network; a card through the checker with the fake runner; the lens packet holds the digest | every number a card cites must be a fact |
| the analysts' test | unit: the two new test cards are built and judged, with the fake runner | the test is what trust rests on |
| token use | unit: `parse_result` on a result with two models; the card's record sums its calls | the cost estimate rests on it |
| the whole | the backend's fast suite, mypy and ruff as the repo runs them; a full restart without the model; live: the route on the five lenses, and the `network` packet read on the tank lens | no model, no analyst call |
| the card on the tank lens, and both analysts at the new prompts | waits for Andrew's yes (it starts analysts) | his standing rule |

**How sure:**

| Claim | How sure | Rests on | What would raise it |
|---|---|---|---|
| the finder gives sound cluster pipelines | 92% | the trial above on five lenses: chains of 14 to 24 layers that are 98% to 100% one designed class, most found again in both halves | the planted-network test |
| the hub rule is useful | 70% | approved as tried; the strongest hubs are early-layer reshuffles, so the pipelines running into each hub are added as evidence | reading the ranked hubs against the charts in A4 |
| the cross-reading is informative | 85% | the trial: 91% against 14%, 97% against 50%, 76% against 9% | nothing needed before building |
| working it out when asked is fast enough | 90% | 0.03 to 0.4 s on five lenses of 321 to 524 items; the array grows with items times layers times k, so 3,000 words is about six times that | timing it on the vocabulary lens (B3); a stored file is the fallback |
| the token fields are read rightly | 85% | a real result of the CLI seen earlier (its keys, and `modelUsage` by model with input, output and cache tokens) | the first real call after his yes |
| both analysts pass at the new prompts | 80% | the rules change by one sentence and one question; both passed before | the run itself |
| the code is maintainable and without smells | 85% | one new module that reuses the finder; three extractions with tests; the card follows the routes card's pattern | a read of the diff at the step's end |

**PCA and other groupings as lenses** [LENS-58] are not steps of this plan: he answered that they
come with the lens workshop (step 7), and they are planned there (L45.3).

## Step A4 in detail (planned 2026-12-21, night)

**His answers first** (the form, that night): the seven particulars of the two changes he chose
are kept (L46); the nodes where cluster pipelines meet are listed beside the hubs (L47). The
second is a backend change for the network of latent space, which L43.4 allows, and it is done
before the room's side: `network.py` gives **cluster meetings** (CM1, CM2, …), the nodes that
cluster pipelines run into from two nodes or more of the layer before, the larger second stream
first; the `network` card's packet and the lens report's digest read them; the analysts'
introduction gains one clause, so the prompts' version changes again (to `dd54d5ba812a`), which
costs nothing because no analyst has passed since A3. Counted on the five lenses it gives 8, 3,
6, 0 and 4 meetings, of which the hub rule keeps 3, 0, 1, 0 and 2: the figures L47 gave.

**The room today beside the proposal.** Pictures of today's are in
`screens/new-app/observatory/before-network/`; the built room's are taken by the walk.

| Part | Today | Proposed |
|---|---|---|
| chips on a chart's line | the expert chart's line has up to six expert pipelines (P1, …); a press lights the pipeline's chain in the expert chart and its members in the cluster chart and the 3-D view | the cluster chart's line gets the same for cluster pipelines (CP1, …): a press lights its members' paths in both charts and the 3-D view, and rings its chain's nodes in the 3-D view |
| the two networks on the chips | nothing | with a cluster pipeline chosen, the expert pipeline its members keep most is ringed among the expert chips, and its hover gives the two shares (its members', all items'); with an expert pipeline chosen, the cluster pipelines that keep it most are ringed the same way. "Most" is the widest gap over all items' share, 15 points at least |
| a bar's hover | the bar's id, "Cluster" or "Expert" and its number, its layer, "Token Count", and its label counts | the card a 3-D mark has: the written card's name first when there is one, then the id with its items and their share of the lens, what it holds on the colour axis and two more, the tokens it favours; then the chart's own lines (how much of it is lit, whether it is outlined) |
| a band's hover | "Route", its two ends, "Flow", and the route's signature | the same card for a route: the written card's name first, then its two ends with its items and their share of each end, and what it holds |
| a 3-D mark's hover | the id and size first, the written name under it | the name first, as on the charts |
| the Pipes and hubs tab | the expert pipelines, the expert hubs, the experts involved, and a link to the report on pipes and hubs | a switch at its top, clusters or experts. Clusters: the cluster pipelines, each with the expert pipeline its members keep most; a table of cluster pipelines against expert pipelines; the meetings; the cluster hubs; a link to the report on the network of latent space. Experts: as today. It opens on the side the selection belongs to, and on clusters when nothing is selected |
| Details, with nothing selected and that tab open | the report on pipes and hubs | both reports: the network of latent space, then the expert network |
| Details, with a cluster pipeline selected | not possible | the report on the network of latent space |
| the Expert fingerprints tab | the fingerprint grid | above it, clusters against experts at one layer for the selection: a row per cluster the selection's items sit in, a column per expert they take, each cell the share of the row, with a first row for every item. With a node selected, one press sets the fingerprint against every item |

**What is built** (the app only; the Layers page is untouched, its shared charts gain optional
settings and nothing else):

1. The network read from the backend (`useLensNetwork`, the client's call, its types).
2. Pure functions, unit-tested (`utils/network.ts`): the expert pipeline a cluster pipeline's
   members keep most and the cluster pipelines that keep an expert pipeline most; a pipeline's
   chain as node ids; the table of clusters against experts for a set of items at a layer.
3. Lighting: a cluster pipeline's members join the pipelines a selection can stand for
   (`pipe:CP1` beside `pipe:P1`); the 3-D view rings the chain.
4. The chips on the cluster chart's line, and the rings on both lines' chips.
5. One summary for a node and a route (`utils/nodeSummary.ts`), used by the two charts' hovers
   (an optional setting on the shared chart) and the 3-D marks.
6. The tab: a `NetworkPanel` for the clusters' side, the switch, and the two reports' links.
7. The table of clusters against experts (`CrossTable`), over the fingerprint; the one-press
   "minus every item" (an optional setting on the shared fingerprint panel).
8. The card ids: a cluster pipeline opens the `network` card; the report titles tell the two
   networks apart.

Not in this step: the `network` card itself (it starts an analyst, which needs Andrew's yes); the
strip of classes by layers (its measure is not defined yet); anything on the Layers page.

**Check decisions:**

| Part | Check | Why |
|---|---|---|
| the meetings (backend) | unit: the planted merge is one meeting naming both streams and the hub; an uneven merge (120 and 40) is a meeting and no hub; none in a trunk. Live: the five lenses' counts against L47's table | a published list; the counts were already told to Andrew |
| what a pipeline lights | unit: `litItems` gives a cluster pipeline's members; the chain's node ids | lighting the wrong items would mislead a reader |
| the rings on the chips | unit: the pure functions against a hand count (the widest gap, the 15-point floor, none when nothing stands out) | a ring is a claim that two networks line up |
| the hover's summary | unit: a node and a route, named and unnamed, with their shares | published numbers in a text every hover shows |
| clusters against experts | unit: the table for a planted set of items against a hand count, with the row for every item | published numbers |
| the room | e2e, the walk: a cluster chip pressed is in the address and lights; a bar's hover starts with the written name on a node that has one; the tab's clusters side lists pipelines and meetings and its link opens the network report; the table stands over the fingerprint with a node selected. The walk's three lines on the 3-D hover are updated for the name coming first | wiring and layout, which no unit test sees; one line that every panel's last control is inside its panel at 1280 (the lesson of the picks) |
| the whole | the app's unit tests, its type check and build, its lint; the backend's touched test files, mypy and ruff; the MUD's gate before the commit; pictures before and after | commit tier |
| how it reads | not judged by a critic: the allowance is used up. Andrew's look, with the particulars as a question on the design page | experience has no test; the owner is the gate |

**How sure:**

| Claim | How sure | Rests on | What would raise it |
|---|---|---|---|
| a cluster pipeline lights rightly through the existing lighting | 92% | read at source: a selection's items come from one map of pipeline members, and both charts and the 3-D view draw whatever items it gives | the unit test and the walk's line |
| the hover can be changed without touching the Layers page | 90% | the shared chart takes its hover text from one function; an optional setting replaces it only where given; Layers gives none | the Layers page's own tests staying green |
| the ring's rule (the widest gap, 15 points at least) marks what a reader would | 70% | on the tank lens the gaps that matter are 77 points; on friend or foe 47, 75 and 67; small gaps of a few points are common and should not be ringed. The floor is Claude's number | his look; the figure is one named constant |
| clusters against experts at one layer answers what the critic asked | 75% | it gives, in numbers, how far an expert is over its usual share for a cluster's items; a selection that spans layers is read one layer at a time | his look; the walk's picture on a node at a branching point |
| the tab reads well with a switch | 70% | the side column is 448 pixels at its narrowest, too narrow for the two networks side by side; stacked, the experts' part would sit far below | his look |
| the code is maintainable and without smells | 85% | pure functions with tests; one new panel and one new table; the shared charts gain optional settings only | a read of the diff at the step's end |

## Step A5 in detail (planned 2026-12-22)

**His answers first** (the form, 2026-12-22): the ten particulars of the network's view are
kept (L49); blocking attention goes in slice 8 as thought through (L48); the two attention parts
come after this part and before the vocabulary set (L50).

**Read at source before planning.** The room holds what a narrowed view needs, with three
exceptions:

- each item's node at every layer comes with the cluster flows, and its expert at the chart's
  rank with the expert flows (`assignments`); each item's output node too (`output_of`);
- each item's designed values (its label and categories) come with the 3-D view's points, which
  the room always loads; a read step's items carry theirs;
- the items that raw space groups differently are listed per layer (`marked`), so the outlines
  can be counted again for the items kept;
- **not held by the app:** each item's gate weights. So three things cannot be narrowed from
  what the app holds: the expert chart at all four ranks (it weighs every item's four experts),
  the fingerprint grid (mean weights of a population the backend picks), and an expert node's
  mean weight. Counts on an output axis the output column is not grouped by are a fourth, small
  one. These wait for Andrew's word on a backend change, as the step's row above says.

**The room today beside the proposal.** Pictures of today's are in
`screens/new-app/observatory/before-narrowing/` (the animals lens, whole and with one class shown
alone); the built room's are taken by the walk.

| Part | Today | Proposed |
|---|---|---|
| the bar | the colour axis, the gradient, Stripes, More, the legend, the steps | one more control after More: "Items", which reads "all 524" or, narrowed, "60 of 524 · label: bird", with a press beside it that shows every item again |
| choosing | not possible | the control opens a list of the designed axes, each with its values as buttons carrying their item counts; several values of an axis may be chosen, and several axes. An item is kept when, on every axis with a choice, its value is one of those chosen. An axis of more than twelve values gets a box that filters its buttons (the animals lens's `order` has 171) |
| beside the legend's click | a press on a value shows it alone, the rest greyed [ROOM-32] | unchanged; while a value is shown alone, a press beside the legend, "leave the rest out", turns it into the narrowing (that value kept on the colour axis) and ends the greying |
| the two charts | every item | the kept items only: the bars and bands are counted again from the kept items' paths, each with its make-up on every designed axis; nodes and bands no kept item takes are not drawn; ids, order and colours stay as they are |
| the expert chart at all four ranks | every item, weighted | while narrowed, not drawn, with the reason said in its place and ranks 1 to 4 a press away |
| the 3-D view | every item (a sample of 600 at first) | the kept items only, and each node's mark at the centre of its kept members |
| lighting | a selection lights its items | a selection lights its kept items; a pipeline lights its kept members |
| every hover | a share "of the lens" | a share "of the items shown" |
| Members | a node's or a route's members, a page at a time from the backend; with nothing selected, every sentence | the kept ones, listed from the capture's sentences as a pipeline's members are; with nothing selected, the kept sentences |
| Output | every item's outputs | the kept items' |
| Pipes and hubs | the lens's two networks | unchanged, with a line saying they are the lens's, worked out on every item, and that a pipeline lights its kept members |
| Expert fingerprints | clusters against experts for the selection; the fingerprint grid | the table counts the kept items; the grid is every item's, with a line saying so |
| outlines (items raw space groups differently) | counted over every item | counted over the kept items |
| the reports | about the lens | unchanged: a card is about the lens's node on all its items |
| exports | the figure and its rows, with the recipe | the narrowed figure and rows; the recipe holds the narrowing (the address's `keep`, and the counts) |
| the address | | one more key, `keep`: `axis:value|value;axis:value` |

**What is built** (the app only):

1. `utils/narrowing.ts`, pure and unit-tested: the address key read and written; the items a
   choice keeps; **the flows counted again for those items**, in the shape the backend sends
   (so everything after it reads a narrowed lens exactly as it reads a whole one, and a backend
   filter could later take this function's place without touching the rest); a reading and the
   3-D view's points narrowed the same way; the outlines counted again.
2. `useReadingData`: loads the 3-D view's points (moved up from `useReadingSpace`), works out
   the kept items, and hands on narrowed flows, points, reading and sentences. The axes and the
   layers keep coming from the whole lens, so a value keeps its colour and a narrowing that
   keeps nothing can still be undone from the bar.
3. `NarrowControl`, new, in the bar; the press beside the legend.
4. `useReadingLight` and `useReadingLists`: a pipeline's kept members; the members list worked
   out in the app while narrowed.
5. The chart that cannot be narrowed says why (`FlowsPanel`); the two lines in the tables.
6. `nodeSummary`: what a share is a share of.
7. The walk, the pictures, the records.

Not in this step: any backend change; the Layers page (the hooks it shares gain optional
settings only); the `/app` skill's line for the new key (a skill file, which waits for his yes).

**Check decisions:**

| Part | Check | Why |
|---|---|---|
| the flows counted again | unit: planted flows (six items, three layers, an output column) narrowed to three items against a hand count of every bar, band and make-up; narrowed to all items it equals the whole; to none, it is empty | every number on the narrowed charts comes from this function |
| the address key | unit: read and written back for names holding the separators; values and axes the lens does not have are dropped | a link must reopen the same view |
| the items kept | unit: several values of one axis, two axes together, an item without the axis | the rule is the product |
| outlines, a reading, the points | unit: each against a hand count on the planted items | published marks and counts |
| a pipeline's kept members | unit: `litItems` through the narrowed map | lighting the wrong items would mislead |
| the control | unit (rendered): the counts on the buttons, a press adds and removes a value, the filter box appears past twelve values, the line reads the choice | the one new control |
| the room | e2e, the walk, on the animals lens at both sizes: narrowed to one class the address holds `keep`, the control reads its count, the cluster chart's first layer holds that many items, the 3-D view's count is that many, the sentences list is that long; all four ranks says why; "leave the rest out" turns a class shown alone into the narrowing; every item again restores the count | wiring and layout, which no unit test sees |
| the whole | the app's unit tests, type check, lint and build; the MUD's gate before the commit; pictures before and after | commit tier |
| how it reads | Andrew's look, with the particulars as a question on the design page | experience has no test; the critic allowance is used up |

**How sure:**

| Claim | How sure | Rests on | What would raise it |
|---|---|---|---|
| the narrowed counts are right | 93% | the backend counts the same way (`_flows`: one code per item and layer, tallied); read at source; lighting already counts paths in the app | the unit test against a hand count; one live check against the whole lens (narrowed to every value it must equal the backend's flows) |
| the room needs no backend change for the two charts at one rank, the 3-D view and the lists | 92% | read at source: `assignments`, `output_of`, the points' items, `marked` | the walk |
| narrowing after the flows keeps the rest of the room unchanged | 85% | every panel reads the flows through `useReadingData`; the charts, the summaries, the lighting and the tables take them as given | the room's existing 228 tests and the walk's 80 lines staying green with nothing narrowed |
| the control reads well with many values | 65% | the animals lens's 171 orders are the test; the vocabulary lens will have some 60 kinds and 300 families | his look; the vocabulary lens itself |
| it is fast enough at 3,000 items | 80% | one pass over items times layers (72,000 steps) per chart and change; the 3-D view draws fewer points narrowed than whole | timing it on the vocabulary lens (B3) |
| the code is maintainable and without smells | 85% | one pure module at one seam; hooks shared with Layers gain optional settings only | a read of the diff at the step's end |
| leaving three things un-narrowed is acceptable for now | 60% | each says so in its place and nothing wrong is drawn; a backend filter would mend all three and take the pure function's place | his answer |

**As built (2026-12-22).** As planned, with four things the plan did not have: the output
column's make-up on an output axis it is not grouped by is a fourth thing left whole; the
legend takes a line of its own when little room is left beside the controls; a `show` command
could not carry a narrowing until the backend listed the key (added that evening, on Andrew's
word); and the walk's lines read the tank
lens for the counts (it has an output column) and the animals lens for the many-valued axis and
the empty choice. The live check against the backend raised the first row above to what a
check can give: equal on five lenses, at three charts each. The run log has the checks.

## The agents this plan starts

All of them are the backend's analysts: one `claude -p` call each, no tools, from an empty folder,
every number checked. No free-standing agent writes a card, and none reads the repo. The set of
step B1 is written by Claude in the main conversation, by no agent.

| What | Model, and why | Calls | Tokens, roughly |
|---|---|---|---|
| the analysts' test (A2) | Sonnet 5.5: the model being tested | 17 (done) | about 0.2 million |
| the analysts' test again after A3 changes the prompts | Sonnet 5.5 and Opus 5.5: each is trusted only at the prompt version it passed | about 40 (two more cards a model, for the network). **Run 2026-12-22: 38** (Sonnet 22, passed; Opus 16, not passed) | 0.45 million. **Measured: 0.35 million** (Sonnet 0.195, Opus 0.152) |
| Opus 5.5's test once more, with the decoy corrected | Opus 5.5: the reports' analyst, trusted only at a prompt version it has passed | 16 to 29. **Run 2026-12-22 on his yes: 18, passed** | 0.15 to 0.25 million. **Measured: 0.17 million** |
| the first card on the network of latent space, on the tank lens | planned on Opus 5.5; **written 2026-12-22 on Sonnet 5.5,** the analyst that had passed | 1 | 0.011 million (measured) |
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
- The model is loaded only on his word, which L45.2 gives for one case: the vocabulary set's
  capture, after its audits [ORDER-28].

## Open for Andrew

1. *(Answered 2026-12-22.)* Opus 5.5's analysts' test once more: he said yes, and it passed
   on the corrected decoy at the prompts' version `dd54d5ba812a` (18 calls). Sonnet 5.5 passed
   at that version the same evening, so the cards are written on Sonnet and the reports on
   Opus, as planned.
2. **The particulars of the narrowed view** (step A5, built 2026-12-22), twelve of them, as
   L51 on the design page; and **whether the backend may narrow too** (L52), for what the app
   cannot narrow from what it holds (A5's section says which). A `show` command carries a
   narrowing since `keep` joined the backend's list of view fields (2026-12-22).

## Not in this plan

A card for every expert and expert route (the expert network gets its report; cards on demand, as
now); lenses outside the six; PCA and other groupings as lenses (with step 7, L45.3); step 7 of
the new app (the lens workshop), which follows on the roadmap.
