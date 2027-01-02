# Run log: the demonstration lenses, labelled and reported

Related: docs/plans/demo-labelling.md (the plan this log follows), docs/design/design.md (#analysis)

The plan was approved by Andrew's answers in the design page's form on 2026-12-21 (L43), with the order
changed: a vocabulary run on single words first, the five demonstration lenses after it.

## Part A: what needs neither the model nor another answer

- [x] A1. `friend-foe-t1` brought level: routes, validation, node details (2026-12-21)
- [x] A2. The analysts' test for Sonnet 5.5 on the tank lens (2026-12-21: passed)
- [x] A3. The backend: the network of latent space, its card, token use per call (2026-12-21: built and checked without an analyst)
- [x] A3, the part that starts analysts (Andrew's yes, 2026-12-22): the analysts' test at the new prompts (version `dd54d5ba812a`) run on Sonnet 5.5 (passed) and Opus 5.5 (not passed: the decoy network held a real pattern; corrected); the network card written on the tank lens by Sonnet 5.5
- [x] A3, left over: Opus 5.5's test once more, with the corrected decoy (2026-12-22, on Andrew's yes: **passed** at `dd54d5ba812a`, 18 calls, about 0.17 million tokens; the note is under "2026-12-22, late evening")
- [x] A4. The observatory: cluster pipelines' chips, one hover card, the network report's tab, clusters against experts (2026-12-21, night: built and walked; its ten particulars kept by Andrew on 2026-12-22, L49)
- [x] A5. The observatory: a view narrowed to chosen values (2026-12-22: built in the app and walked; its twelve particulars kept by Andrew on 2026-12-23, L51; the backend may narrow too, L52: built on 2026-12-25 by the plan `docs/plans/backend-narrowing.md`)

Between Part A and Part B (L50): the two attention parts, on a plan of their own, shown to Andrew before anything is built. The plan is `docs/plans/attention-parts.md` (written 2026-12-22 and approved by him in chat that evening; its run log is `docs/attention-parts.md`).

## Part B: the vocabulary run (answered by L45 on 2026-12-21; after Part A)

Before Part B's capture (L52, 2026-12-23): the backend narrows a lens's view, a step of its own. Its plan is `docs/plans/backend-narrowing.md` (he said go ahead on 2026-12-24, L58; built on 2026-12-25; run log `docs/backend-narrowing.md`, report `docs/testing/reports/backend-narrowing.md`).

- [x] B1. The set written and audited (2026-12-23: started. The outline of 64 kinds and 300 families is fixed as Claude's proposal; a sample of 350 words is written and passes its audit. 2026-12-24: he agreed the shape, L57. 2026-12-25: all 3,000 words written; the audit passes with `--complete`; 100 drawn words read, six replaced)
- [x] B1b. The whole set read for second senses, family by family (Claude's addition on 2026-12-25, from the draw's result; before the capture. 2026-12-26: all 300 families read; 131 words replaced; the audit passes with `--complete`)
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
- **2026-12-22, his answers (L48, L49, L50).** Read from the design page's form and written into
  the design, the requirements and the roadmap: blocking attention in slice 8 as thought
  through; the ten particulars of A4 kept; the two attention parts after Part A and before the
  vocabulary set, on a plan of their own. A5 planned in detail in the plan (its own section).
- **2026-12-22, A5.** Built as its section of the plan says, in the app alone. One pure module
  (`utils/narrowing.ts`) reads and writes the address's `keep`, works out the items a choice
  keeps, and counts a lens's flows again for them from each item's path, in the shape the
  backend sends. `useReadingData` is the one place the room is narrowed: it hands on narrowed
  flows, 3-D points, reading, outlines and sentences, so the charts, the lighting, the hovers
  and the tables read a narrowed lens as they read a whole one. The control is
  `NarrowControl`, in the bar after "More", with the press beside the legend that turns a value
  shown alone into the narrowing. The members of a selection are worked out in the app while
  narrowed (the backend's list is every item's). A hook Layers shares (`useLensMarks`) gained
  one optional argument; Layers is as it was.
  **Left whole, each saying so in the room:** the expert chart at all four ranks, the
  fingerprint, an expert's mean weight, the output column's make-up on an output axis it is not
  grouped by, and the pipes and hubs of both networks. The first four need each item's gate
  weights or output values, which the app does not hold.
  **Found on the way:** a `show` command cannot carry a narrowing, because the backend lists
  the view keys it accepts and `keep` is not one; not changed, since the backend is not open for
  it (L52). A hub's press sets all four ranks, so in a narrowed view it meets the line that says
  why that chart is not drawn. With a long choice at laptop width the legend was squeezed into
  a narrow column; it now takes a line of its own when little room is left, and the bar is no
  taller than before on the two lenses measured.
  **Checks run:** the app's unit tests, 250 passed (228 before: the address key, the items
  kept, every bar, band and make-up of planted flows against a hand count, the output column,
  the expert chart, the 3-D points, a reading, the outlines, what a selection lights, and the
  control rendered: its counts, its presses, the filter box, the visitor); its type check, lint
  and build; **against the backend, on all five demonstration lenses**, at the cluster chart and
  at expert ranks 1 and 3: with every item kept, each bar and band and its make-up equal the
  backend's own, and with one value of the label kept each equals the backend's count for that
  value; the MUD's static gate; the walk at both sizes, 86 lines, every one ok with no console
  error and no refused request, with three new checks (narrowed to one sense of the tank lens,
  both charts hold the kept items at the first layer, the 3-D view draws their points, the list
  and a node's members are theirs, all four ranks says why, the two tabs say what stays whole,
  one press shows every item again, a choice no item has says so; a value shown alone turned
  into the narrowing; the filter box on the animals lens's 171 orders).
  **The walk's first run failed on two lines, both the walk's own:** a new check looked for a
  count the list does not write that way, and the new checks, placed mid-walk, left the next
  check on a lens with no output column. The check was corrected and the three moved to where
  the next check opens its own page; the walk then ran whole, as above. It also gained a
  pattern for running part of itself.
  **Pictures:** the room before in `screens/new-app/observatory/before-narrowing/`, after in
  `after-narrowing/`, and the walk's own in `new/`; the pairs are the pictures page's first
  section.
  **Not run:** any analyst. No critic judged how the control reads: the allowance is used up,
  and Andrew is the gate (L51). The time a narrowing takes was not measured; on 524 items it
  is not felt, and the vocabulary lens (about 3,000) is where it will be timed (B3).
  **Seen on the animals lens:** narrowed to the 122 birds and coloured by diet, one node at L14
  holds 76 of them (62%): carnivores 43%, herbivores 33%, omnivores 24%. Whether that is the
  birds' own mix was not checked; the picture shows the reading, it is not a finding.
- **2026-12-22, evening. Andrew's word, and what was done on it.** He gave his word for three
  things Claude had asked: the analysts' test run again with the first network card written,
  the skill files updated as Claude sees fit, and the local commits pushed.
  **Pushed:** the 19 local commits, once. On GitHub the app's and the MUD's checks passed; the
  backend's stopped at set-up, before any of our code ran: the runner's image has changed and
  has no Python 3.10.12. Its last run, in October, passed. Not changed: workflow files are
  closed to Claude.
  **The backend's own suite, run here in its place: 334 passed, 1 failed.** The failure is
  Claude's, from step A5: the app's view gained the key `keep`, and a guard test requires the
  backend's list of view fields to hold every key the app's view has. A5 changed no backend
  file, so its checks left the backend's suite out, and the test went unrun. The repair is one
  word in the backend's list, which is closed until L52 is answered. It is on his list.
  **The analysts' test at the new prompts (`dd54d5ba812a`), on the tank lens at L13,** one
  model after the other, with a budget of 28 calls each:
  - **Sonnet 5.5: passed.** 22 calls, about 195,000 tokens. No decoy called clear (two none,
    three weak), every planted value named (three nodes, the expert pipeline, the cluster
    pipeline), predictive descriptions 0.83 on average (0.60, 0.95 and 0.95, beside baselines of
    0.70, 1.00 and 0.95: on no node did the description beat the majority-label baseline).
  - **Opus 5.5: not passed.** 16 calls, about 152,000 tokens. Every planted value named,
    predictive descriptions 0.88 (0.70, 1.00, 0.95), four decoys not called clear, and one
    called clear: the network of the shuffled lens.
  **Why, read from its card and from the test's code.** Opus wrote that the cluster pipelines
  hold the labels in tilted, not dominant, shares, and that what sets them apart is the experts
  their members keep (91% of one pipeline's members keep an expert pipeline that 14% of all
  items keep). That is true of the decoy. The decoy shuffled the designed values across items
  and left each cluster pipeline and each expert pipeline holding the items it held, so the two
  networks still lined up; and the network card's question asks for exactly that line-up. So
  the decoy held a real pattern, and calling it clear was sound. Sonnet read the same figures
  and called them weak. The fault was in the test Claude built in step A3, which no analyst had
  run until now.
  **Corrected:** the shuffled lens now also has its expert pipelines' members dealt out again
  (each pipeline keeps its size and its overlap with the others), from a random stream of its
  own, so every other draw of a run stays what it was. It serves the decoy network and the
  decoy lens report, which carried the same line-up for its first three cluster pipelines. A unit test plants a
  cluster pipeline and an expert pipeline on the same items and checks that the shuffled lens
  no longer shows every member keeping it. The analysis tests, 23 passed; lint and type check
  clean. The backend was restarted in full, without the model.
  **Not known:** whether Opus passes the corrected test. Its run needs his yes.
  **The first card on the network of latent space, on the tank lens:** written by Sonnet 5.5,
  the analyst that had passed, not by Opus 5.5 as planned. One call, about 11,000 tokens, every
  number traced, not retried; it shows as tested. It calls the pattern clear: of twelve cluster
  pipelines, four are nearly one sense each (clothing, vehicle, aquarium, scuba, at 97.6% to
  100%) and one mostly septic (81%), two of them keep different expert pipelines than the lens
  does, and the meetings mostly join pipelines of different senses. Claude read it against its
  evidence: every figure and every meeting and hub it names is in the packet. One caveat of the
  card is loose: it says register stays close to all items' shares in the first four
  pipelines, where technical register is at 43% and 48% in two of them against 27% of all
  items.
  **The skill files:** `/analyze` (the network card and what the network is; a save's budget
  of 25 calls and its order; the test's decoys and planted pipelines, its calls, the model and
  budget fields), `/cluster` (the network's route, as OP-L11), `/app` (the view fields `only`,
  `fold`, the rank for all four, the selection's forms, the tabs, the observatory as a place to
  open a view; and that a `show` cannot yet carry `keep`).
  **Found on the way:** the test's route gives a run 24 calls when no budget is named, where
  the service's own default is 28; a run with many retries could run out and fail for that
  alone. Named in the skill; not changed.
  **The plan for the two attention parts** is written (`docs/plans/attention-parts.md`), read
  at source first. Nothing of it is built.

## 2026-12-22, late evening: Opus 5.5's test once more

On Andrew's yes. Job `job_20261223T045242717757_671d28`, the tank lens at layer 13, a budget of
28 calls, prompts' version `dd54d5ba812a`, with the decoy corrected (the shuffled lens's expert
pipelines dealt out again).

- **Passed.** 18 calls. Tokens: input 36, output 43,487, cache read 31,592, cache creation
  93,711 (about 0.17 million).
- **Decoys:** the two random nodes and the shuffled lens were called no pattern; the shuffled
  lens's pipes and hubs and its network were called weak. None was called clear. The decoy
  network that failed the first run now reads as mild leans in small groups, which is what a
  shuffled lens holds.
- **Planted:** all five named (aquarium, vehicle, septic at their nodes; vehicle among the
  expert pipelines; clothing among the cluster pipelines).
- **Predictive descriptions:** mean accuracy 0.883, as in its first run.
- Both analysts now hold a pass at the present prompts: Sonnet 5.5 (cards) and Opus 5.5
  (reports). The first network card stays as Sonnet wrote it.

## 2026-12-23: the vocabulary set started (B1), and two answers

Andrew answered L51 and L52 on the design page: the narrowed view's particulars are kept, and the
backend may narrow too, as a step of its own before the vocabulary set. That step has its own
plan and run log (`docs/plans/backend-narrowing.md`, `docs/backend-narrowing.md`); nothing of it
is built.

B1 was started, and stopped where he asked: at the shape.

- **The outline** is in the set's guide (`data/sentence_sets/lexical/vocabulary_v1.md`) and in the
  design under its sets: five parts of speech as the label, 64 kinds, 300 families of ten words.
  The set file declares every kind and family, so the audit can say how much is written.
- **The sample:** 350 words, written in the main conversation: animals and feelings (nouns),
  moving (verbs), color and light (adjectives), time (adverbs), and all 100 function words.
- **The audit** (`docs/studies/vocabulary/analysis/audit_set.py`, new; the shared checks plus
  the nesting, ten words to a family, a table per kind, and a seeded draw for the second-sense
  read): 0 problems; 35 of 300 families written. Words that split: animals 14 of 50, feelings 12,
  moving 22, color and light 14, time 4, function words 0 of 100.
- **The second-sense read:** 40 words drawn (seed 1), read by me. None clear, three doubtful
  (delight, stagger, turquoise); delight and stagger were replaced (contentment, saunter), and
  turquoise kept (the colour is its common meaning).
- **Token counts before writing:** each family's candidate words were counted with the tokenizer
  (no model loaded) so a family could mix one-token and split words where the words allow.
  Birds, gaits and the rarer hues split whatever is chosen.
- **Not done:** the other 2,650 words; the read of 100 words from the whole set; no study file
  yet (`docs/studies/vocabulary/` holds only the audit, so the studies list does not show it).

**What the rest will cost:** it is written by me here, family by family, with no agent. Each
family needs its candidates counted, ten chosen and ten entries written; 265 families are left.

## 2026-12-25: the vocabulary set written and audited (B1)

After his answer to L57 (write the rest as shown) and his word to continue, the other 2,650
words were written in the main conversation, kind by kind, with no agent and no script for the
data: each family's candidates counted with the tokenizer (no model loaded), ten chosen, ten
entries written.

- **The set:** `data/sentence_sets/lexical/vocabulary_v1.json`, version 1.0: 3,000 words, 300
  families of ten, 64 kinds; 1,400 nouns, 700 verbs, 600 adjectives, 200 adverbs, 100 function
  words.
- **The audit** (`audit_set.py --complete --draw 100`): 0 problems, 300 of 300 families written.
  It was also run part-way, at 1,650 and at 2,300 words (0 problems each time), and again after
  the six replacements below.
- **What it counted:** 723 words split (24%): nouns 335, verbs 197, adjectives 150, adverbs 41,
  function words none. By kind, from 8% (adverbs of time) to 54% (weapons). 1,658 concrete and
  1,342 abstract; 249 good, 2,326 neutral, 425 bad. The guide holds the table and the
  covariates.
- **The second-sense read:** 100 words drawn (seed 1), read by me. Six had a common second use
  and were replaced (mobile, certain, excel, legend, mention, erect; by drifting, undeniable,
  thrive, anthology, notify, rebuild). Seven doubtful were kept (lament, tiptoe, disgrace,
  bruise, stew, get, depress).
- **What that means:** six in a hundred is a rate of about 3% to 12% (a 95% interval), so the
  2,900 words not read probably hold one to three hundred with a common second use. The first
  sample's read (none clear in 40) did not show this. Replacing a word after the lens is built
  costs a new capture, lens and cards, so I added a step before the capture: **B1b, the whole
  set read for second senses, family by family.** It is my addition to the plan, on data only.
- **Words replaced while writing:** poach (two meanings) by braise, flounder (the fish) by
  bungle, stable (also a noun) by anchored.
- **Not done:** B1b; no study file yet (`docs/studies/vocabulary/` holds only the audit, so the
  studies list does not show it); the model was not loaded.

## 2026-12-26: the whole set read for second senses (B1b)

That evening he gave the step his go-ahead with the hand-over, and the capture after it. All 300
families were read in the main conversation against the guide's rule for one clear reading, with
no agent and no script for the data: each replacement is one line edited by hand, its candidates
counted with the tokenizer first (no model loaded).

- **The line drawn** (my judgment from reading; shares estimated, not counted in a corpus; the
  guide's "Choosing the words" holds it): a word went when its other part of speech is about a
  third or more of the plain form's uses, when another word spelled the same is in everyday
  use, or when the family's sense is not the word's commonest. Forms shared with one meaning
  stay, and two classes joined them: nouns in -ing that name their verb's activity, and metals
  and gems that name their colour.
- **Replaced: 131 words** (29 nouns, 70 verbs, 31 adjectives, one adverb, no function word). A
  star marks a replacement with another token count than the word it replaced.
  - **nouns:** spruce→fir, blossom→seed, heart→pancreas, hinge→cog, shore→inlet,
    drizzle→raindrop*, landslide→sandstorm, catapult→longbow, shield→bunker, harbor→pier,
    cobbler→welder, adolescent→child, newborn→preschooler*, stranger→outsider,
    melancholy→heartbreak, harmony→octave, tragedy→movie, fencing→jujitsu*,
    generation→millennium, meter→cubit*, plague→smallpox*, sprain→whiplash, wage→paycheck,
    fare→postage, bribe→kickback, wholesale→commodity, clause→prefix, minister→envoy,
    ritual→pilgrimage
  - **verbs:** hurry→quicken*, skid→glide, shiver→wriggle, haul→retrieve, fling→lob,
    thrust→expel*, nudge→budge, spill→engulf, construct→weld, boil→sear*, tend→nourish,
    raise→thresh, repair→tighten, shred→unravel, crush→pulverize*, chop→mow, trim→shear,
    slash→lop, slit→whittle*, smack→clobber*, bash→thrash*, jab→swat*, thump→stomp*,
    whack→trample, barter→repay, loot→ransack*, plunder→extort, swindle→defraud,
    hoard→withhold, hum→croon*, shriek→bawl, recall→instruct, daydream→foretell, relish→revel,
    hate→condemn, dislike→spurn*, distrust→begrudge*, sob→rue, brood→mope*, gaze→examine,
    peek→gape, caress→nuzzle, gleam→scintillate, twinkle→fluoresce, clang→resonate,
    hiss→blare*, buzz→reverberate*, beep→resound*, rumble→jangle, thaw→liquefy*, char→combust,
    gulp→gobble*, sip→ingest, gasp→exhale*, blush→perspire*, squat→straddle*, slump→cower*,
    nod→beckon*, stoop→hunker, dwell→reside, slumber→die*, grasp→seize, clasp→yank,
    clutch→wrest, fumble→pluck, submit→capitulate*, endeavor→undertake, abide→persist,
    employ→invoke, reuse→expend
  - **adjectives:** little→undersized*, lofty→towering, oval→elliptical, spiral→coiled*,
    pointed→spiky*, sharp→serrated*, cubic→boxy*, blunt→tapered, lower→outer,
    spotted→patterned, hard→brittle, tough→sturdy, tender→pliable*, rough→rugged,
    gritty→grainy*, fuzzy→fleecy*, cool→chilled, juvenile→teenage, fledgling→nascent,
    antique→prehistoric, brief→ephemeral, slow→crawling, fixed→dormant, mad→hostile,
    calm→tranquil, correct→ethical, treacherous→precarious, bitter→acidic,
    booming→boisterous*, piercing→strident*, faint→unheard
  - **adverb:** underground→uphill
- **Each line's values kept true:** 39 words went from one token to several and two the other way
  (stomp, die). Feeling changed for ten: seed, pancreas, octave, movie, glide, wriggle and lop
  are neutral where the old word was not; trample, cower and die are bad. Concreteness changed
  for none. The diff against the last commit is 131 lines.
- **The audit** (`audit_set.py --complete`): 0 problems, 300 of 300 families written. 760 words
  split (25%): nouns 340, verbs 219, adjectives 160, adverbs 41. 246 good, 2,330 neutral, 424
  bad; 1,658 concrete and 1,342 abstract, as before.
- **What it cost:** everyday words left the set (heart, little, hard, slow, cool, calm, correct,
  hate, raise, repair), and the replacements are less everyday words. The verbs' split share
  rose from 28% to 31% and the adjectives' from 25% to 27%; 19 families now have more than five
  split words, and nine of the ten verbs of sounding split.
- **Its limits:** one reader, one pass. The draw's seven doubtful words were looked at again and
  kept. The words kept at the line's edge are named in the guide; another reader would move
  some across it, either way.
- **Not done:** no corpus count under the line (a suggestion of mine, in the guide's "Not yet");
  no study file yet; the model was not loaded.


## 2026-12-26: the capture's first try (B2), given up for lack of room, then set aside

- **What was tried:** at 08:46 the capture's run took the graphics card's lock through `mlock`
  and looked for room before stopping anything. For fifteen minutes the card had 3.0 to 3.3 GB
  in use by other programs on the computer (4.5 to 4.6 GB while another session's page was
  drawing); the model takes 14.3 GB of the card's 16. The run gave up as written: the backend
  without the model was not stopped, and the model was not loaded.
- **Set aside by Andrew the same morning:** his other work has the computer and comes first, so
  the capture runs when he says. A watch I had started (it read the card every two minutes,
  holding no lock, to run the capture once at most 2,200 MiB was in use) was stopped on that
  word, after about a quarter of an hour. The 2,200 is my figure, from the card's size less the
  model's 14.3 GB; it is not measured.
- **To run it later:** take the graphics card's lock and a heavy slot through `mlock`, look for
  room before stopping anything, stop the backend without the model, start it with the model
  (`/server` OP-3, OP-4), send the sentence route one request for `vocabulary_v1` with
  `generate_output` false and the date pinned to 2026-09-16 as every single-word capture has,
  stop the backend and start it again without the model.
- **The checks are ready:** the capture's files against the set (every word once, its label
  and categories, its recorded token count against its `tokens` value, one row per item and
  layer, every vector finite). Tried on the animals capture: no problems; the word starts after
  token 63 of a 67-token prompt there, and the same is expected here, since both pin one date.


## 2026-12-27: the graphics card's queue, looked into (nothing run)

Andrew asked what queue his other sessions use for the graphics card. Read only: the shared
machine's guide (`~/.claude/machine/README.md`), its state and its log.

- **The queue is the shared `gpu` lock** (`mlock lock gpu -- <command>`): one holder at a time, the
  others wait in turn. Over the three days to this one, another project took 74 turns of about
  half a minute each, and two more took 7 and 4. Nobody held or waited for it when looked at.
- **The capture's script already queues there** (the entry above: it took that lock at once on
  2026-12-26). The lock gives turns; it reserves no memory.
- **What stopped the capture was memory.** Looked at again today: 3,077 MiB in use with no Linux
  program on the card, so the holder is on the Windows side, which the lock cannot see. The model
  takes 14.3 GB of the card's 16.
- **When he says go:** the capture joins the queue as before and keeps the card for the model's
  load and the run, so the other projects' short jobs wait behind it; about 1 GB has to be free on
  the Windows side first. Nothing was loaded or queued.


## 2027-01-02: what holds the graphics card, looked into (nothing run)

In his answer to the card about building slice 2 (L100), Andrew asked which programs hold the
card: the model had run on this machine before, and his sessions share the card by turns. Read
only, at 07:49.

- **No session holds it.** Nobody held or waited for the `gpu` lock, and `nvidia-smi` listed no
  Linux program on the card. As far as this can show, the turns are kept.
- **The Windows desktop holds it:** 2,734 MiB of the card's 16,303 in use (2.8 GB by Windows' own
  counter for the card). By Windows' counters for each program, the largest claims are the
  program that draws the desktop (`dwm.exe`) and NVIDIA's overlay, then the Edge windows, the
  ChatGPT app, File Explorer, VS Code, Paint, four Notepad windows, Steam and Unity Hub. Those
  counters add up to 29 GB on a 16 GB card, so they name the programs and not the split between
  them.
- **A correction to the entry of 2026-12-26.** The model's load was not tried that day. The run
  gave up on arithmetic of mine: the card's size less 14.3 GB. Where the 14.3 comes from is not in
  the records, so whether it already counted a desktop's share is not known. The model had been
  loaded many times before with the desktop open, and Windows can move the desktop's share off
  the card when another program asks for the room (how it behaves here is not tested). So "no
  room" was an estimate, not a finding. Whether the model loads with 2.7 GB held is not known
  until one load is tried.
- **Put to Andrew as card L103:** one try at loading the model, on his word. Nothing was loaded
  or queued. The sample and its reader are scratch files (`typeperf` for the counters
  `GPU Adapter Memory` and `GPU Process Memory`, `tasklist` for the names).

## 2027-01-02: one load tried for slice 2; the model did not load (Windows' memory)

Andrew gave the word for one try (L103). It was made with the machine calm, holding the card's
lock and a heavy slot, by `docs/scratchpad/slice_2/load_try.sh`. The measurements are in
`docs/slice-2.md` (the entry of 10:08); in short:

- **Windows ran short of memory, not the card.** Windows' free memory went from 7.7 GB to 274 MB
  in 35 seconds, and the try's guard stopped the load at 41 seconds. As WSL reads the model's
  13.8 GB of files they sit in its file cache, and WSL grows by that much on the Windows side.
- **The card is still untested.** It went from 2.6 GB to 15.0 of its 16.3 with no error, but the
  load did not finish.
- **For the vocabulary capture, when Andrew says:** it needs about 14 GB of free memory on the
  Windows side before the load (an estimate), its script should watch Windows' memory as the
  try's did and stop at the first reading under 2,000 MB, and the load counts only if every part
  of the model is on the card.
