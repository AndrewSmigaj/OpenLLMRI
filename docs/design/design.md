# OpenLLMRI: design and requirements

Related: docs/design/requirements.yaml (the numbered requirements), docs/architecture/plan.md (the
plan and architecture), docs/pages/build.py (the pages), docs/pages/check.py (the page checks)

**Status:** drafted on 2026-10-11 from the requirements list, for Andrew's review section by
section. Once he has reviewed it, it replaces `docs/DESIGN.md` as the design's source of truth;
until then DESIGN.md remains the source of truth for the decisions made up to 2026-10-11
[DOC-3, DOC-11]. Decisions made since are recorded here and in the plan-and-architecture document,
and DESIGN.md's header names the placements of its own that they replace (Claude's arrangement
while the review waits) [ORDER-20].

## How to use this page {#how-to-use}

This document says what OpenLLMRI is for, who uses it and how. How it is built, the order of work
and each phase's plan are in the other of the two documents, [the plan-and-architecture
document](plan.md#where-we-are) [DOC-2, DOC-4, DOC-13].

- **Words.** Technical and project words are explained under [Terms](design.md#terms), near the
  end.

- **Requirements first.** Every decision is a numbered requirement in
  `docs/design/requirements.yaml`, with its date, what settled it and its status. The sections
  below cite requirements by id, in brackets: on the page each id is a chip coloured by its status,
  and pointing at it shows the requirement in full [DOC-6].
- **Statuses** [DOC-1]: **decided** by Andrew (with the date); Andrew's **idea**, not yet decided;
  Andrew's **view**, kept as context; **proposed** by Claude, waiting for his yes; **open**, for an
  experiment or a question to settle; **built**, existing with no separate decision; **retired**,
  replaced by another requirement. Beside each requirement the page also shows whether it exists
  in the software yet: yes, partly or no.
- **Writing on the page.** Under every section is a box to write in. Text saves as it is typed,
  and every box is collected in the last section, "Everything you've written", with a button that
  copies it all. Claude reads the boxes before each change [DOC-4].
- **Questions are cards,** numbered in the order they were asked (L1, L2 and so on; in charts, L0
  to L23 are layers instead). Each open question has its choices, the one Claude recommends, an
  "Other" and a note. Answers save as they are chosen [DOC-12].
- **Andrew's words stay private.** The repo is public, so this document paraphrases every decision;
  Andrew's own words appear only on the published page, read from its private store [DOC-8].
- **Which document wins.** Where this document and another disagree, this one wins and the other is
  corrected [DOC-15]. Winter Survival's game design document stays separate, under this one
  [DOC-14].
- **Checks.** Before each version reaches Andrew, it gets an independent audit of every mark
  against his own words, a readability review, and the page checks (every cited id exists and is
  current, no retired wording, links resolve) [DOC-7, DOC-10].

## What OpenLLMRI is for {#purpose}

**The goal** is an evidence-based paradigm of how gpt-oss-20b understands the world and makes
decisions from that understanding [GOAL-1]. It covers:
- which internal representations exist;
- where they form: which layers, which tokens;
- how each layer transforms the representations;
- how tokens move through the representations, across layers and over time;
- how experts route the representations, through pipelines and hubs;
- how the representations lead to behaviour, including the points where reasoning fails, such as
  the context shift the paper studied.

**How it gets there.** The AI scientists work toward the paradigm with lenses on sentence sets and
scenarios, scaffolding experiments, steering from outside and inside the model, and ablation. How
a scaffold changes the way trajectories form (for example, suppressing a writing style) is
evidence about how the model works [GOAL-2]. The paradigm makes it possible to monitor agents
visually, seeing which understandings are active as they reason and act. That monitoring also
helps in building scaffolds that work [GOAL-3].

**Visual knowledge discovery comes first:** cluster trajectory Sankeys, the words that travel
through each node, colour blending, and more visual channels [GOAL-4]. Another mixture-of-experts
model may be compared later [GOAL-5].

**Who uses it:**
- **Andrew,** through the app, Claude Code and the MUD [GOAL-6];
- **Claude agents** (`claude -p`), as analysts and AI scientists [GOAL-7]:
  - they use the same tools as Andrew, and their actions appear in the MUD as events;
  - they work in teams by topic: grammar, emotional salience, kinds of reasoning, safeguards and
    alignment;
  - they design sentence sets and scenarios from their own hypotheses, and run studies on them;
- **researchers who install the software:** they run their own app and backend and connect to
  Scaffold Dynamics by default, or to their own MUD by entering its address [GOAL-8];
- **visitors** to the MUD. A Mudlet package with simple views comes later [GOAL-9].

**Its pieces** [GOAL-10]:
- **the app:** React, with a FastAPI backend that runs the model on the GPU. The backend also runs
  Claude agents with `claude -p`, as often as it needs [GOAL-11]. An interface could let a user
  choose another LLM for that work [GOAL-12];
- **the MUD,** named Scaffold Dynamics, running Evennia in Docker; it hosts the institute (its
  rooms, built from the layout file) and the scenarios;
- **the data lake:** captures, kept outside git;
- **libraries and records,** as files in one repo: sentence sets, scenario sets, lab presets,
  studies, lenses, findings, the paradigm.

**The first research it carries is the lens catalogue:** validated lenses for many candidate
contrasts [GOAL-13]. Finding internal representations is the aim of one kind of study, and many
studies stay exploratory until every representation we can think of has been worked through
[GOAL-14]. The catalogue starts with about twelve lenses across levels of language: grammar
(tense, number agreement), meaning (the senses of "tank", animacy, an animal taxonomy), pragmatics
(irony), feeling (positive or negative), social (friend or foe, intent), knowledge (fact or
fiction), safety (harmful or harmless request) and reasoning (negation). Some have published
results on other models, and those results benchmark the instrument; the breadth gives each team
of AI scientists a start [GOAL-15].

## Decisions needed {#decisions-needed}

The open questions, as cards. The answered ones are in the decision log at the end.

### L104. May I also change three places in the backend that slice 2 needs and my list left out? [Open]

The plan you approved lists the files it may change. Writing its design, I found three that
its steps need and that my list left out:

- the four files that describe a capture's records (`backend/src/schemas/`): the step on what
  a capture records adds two columns to them;
- one function that picks the last occurrence of a word among an agent run's items
  (`services/experiments/token_filters.py`): once an item's text is what the agent saw on that
  tick, it has to go by the pass through the model, or two ticks that showed the same text
  would be taken for one;
- the file that sends the app its events (`api/app_events.py`): a few lines, so that the app,
  and an agent watching, hear when a capture ends.

Nothing else in the plan changes. Until you answer I build the parts that do not touch them:
the writer, then the capture as a background job. The whole design is in the plan
(`docs/plans/slice-2.md`, the section "Designed").

Status: waiting for a decision [ORDER-7, DATA-9, DATA-10].

- ( ) Yes, open those three as described (recommended)
- ( ) Open the first two; leave the events file, and have the app work it out from the job's own event
- ( ) Other

### L25. Anything else [Open]

Always the last question: anything you want Claude to know, change or look at [DOC-18].

## What's built today {#built}

A short tour of what exists on 2026-10-20. Each part's section says what of it is built.
- **The MUD:** Scaffold Dynamics, running Evennia 6 in Docker, with the hub, the polysemy lab and
  the simulator. The simulator loads staged scenario sets (friend/foe v2, 250 scenarios) and
  Winter Survival; the agent plays through a control channel; visitors log in as guests and watch
  the agent play [MUD-11, MUD-14, MUD-17].
- **Captures:** sentence sets and agent runs, captured into the lake with the residual stream and
  all 32 routing weights at every layer [DATA-11].
- **Lenses:** UMAP lenses with k per layer, built and validated in the background; tuned lenses;
  lenses read on other captures; mass-mean lenses; node details, routes, the axes analysis; and an
  LLM-written report for each, every number checked [LENS-2, LENS-3, LENS-17, LENS-43]. Since
  2026-10-16 they are scored with the four method changes: folds that keep each class's share,
  decoys within each label value, a stricter line, and the tuning tested on several draws
  [LENS-21, LENS-22, LENS-24; LENS-23 in part].
- **The app** (as of 2027-01-01): the institute's rooms, each with a page, with the MUD terminal
  folding along the bottom. The observatory reads a lens across all 24 layers (the two
  Sankeys, of clusters and of experts, 3-D, lit paths, fingerprints, pipes and hubs, and the analysis panel); the lens
  workshop makes and judges lenses (the forms, preview, compare, validation, tuning, the axes
  analysis, mass-mean lenses and lenses of designed values); the entrance hall, the simulation
  rooms, the departments, the polysemy lab, the studies room, the cold storage room and the library
  have pages of their own. The first two views, Layers and Build, are retired
  [APP-18, BUILD-8, ORDER-6].
- **Studies,** as files in the repo (`docs/studies/`), each with a showcase where its slice ended
  in one: the lens core, single words, and animals with the harm axis [DATA-5, ORDER-2]; and the
  animal ontology, run beside the two documents, with its findings note [SET-17].

## Principles {#principles}

1. **Visual knowledge discovery first:** every analysis has a view [PRIN-1].
2. **Two instruments, each measuring something different** [PRIN-2]:
   - **UMAP lenses measure conceptual membership.** They are fitted per layer, because the
     directions that separate concepts change with depth. What counts is which node a state falls
     in; the UMAP axes are never interpreted. Two designed axes can give four nodes, which shows
     how the model combines the two axes, and a trajectory is a path through each layer's nodes.
   - **Mass-mean lenses measure position on one designed contrast,** where distance along the axis
     means something.
   - Distances in full raw space are affected by noise, so the instruments read membership and
     contrast positions instead [PRIN-3].
3. **Evidence over habit:** choices between the instruments are made by comparison, not by the
   common habit of moving to raw space because UMAP distorts distances [PRIN-4]. UMAP is preferred
   once it holds up as a classifier against raw-space groupings [PRIN-5].
4. **A lens is a model,** tuned like any model until it separates the classes and classifies
   held-out data well [PRIN-6]. It is built from deliberately varied data, so any input carrying
   the concept lands in one of its nodes or at its place on the axis [PRIN-7]. New data is read by
   applying the lens [PRIN-8], and nodes are never matched across separately fitted clusterings
   [PRIN-9].
5. **Always mixture-of-experts models,** with experts over attention heads [PRIN-10].
6. **LLM agents analyse, rather than algorithms discovering circuits.** Where a decision is made is
   read from where a population of tokens splits between nodes, and from the expert routes.
   Activation patching and attribution graphs aren't planned; circuits may come later. Claude is
   the default analyst [PRIN-11].
7. **Claude-centred:** Claude Code for Andrew's research and `claude -p` for Claude agents, with
   the same tools for both [PRIN-12].
8. **Screens show what matters** (see [Rules for every screen](design.md#screens)) [PRIN-13].
9. **The simplest design that meets every requirement,** with as few moving parts as possible
   [PRIN-14].
10. **Design first, then build:** the design is reviewed before anything new is built [PRIN-15].
11. **Everything records how it was made:** model, format, decoding, seed, date, carrier, scaffold
    and intervention [PRIN-16].
12. **The charts show where to look; a person does the reading.** Someone scanning a chart sees a
    point where the items branch and part ways, opens that node, and reads its route and its
    cluster and expert cards in whatever way fits the data in front of them. No fixed set of rules
    is laid down for that reading. Parts of a chart will be messy, and that is expected: the aim is
    to find insights, not to make every part of every chart legible [PRIN-17]. A review of the
    plots judges them the same way, with the nodes and their cards open to the reviewer.

## Sentence sets {#sets}

**What a set is.** Sentences that vary designed axes and hold the rest fixed, captured at a target
word or a carrier [SET-1]. Text that joins a measured dataset is never written by subagents
(helper agents Claude Code starts on its own): Claude writes it in the main conversation [SET-28].
In the app's builder, a whole set is written by one `claude -p` run or by a team of Claude agents
each working across all the classes (see [the builder](design.md#builder)). Every set gets audits:
balance by class and scene family,
length and register, a shuffle test and scene diversity, promoted from the paper's scripts to
tools [SET-30].

**Single words.** A set can hold single words rather than sentences; a team studying grammar might
use one [SET-2].
- **The word is the user's message, with a space before it,** so it is one token for nearly every
  common word: the same token the word has inside a sentence [SET-3].
- **A word that splits into several tokens is read at its last token,** which has taken in the
  whole word. Whether it split is recorded and balanced across classes, and the analysis checks
  whether early layers group split words by their last piece (goldfish, catfish and starfish all
  end in "fish") [SET-4]. The capture tries a word's one-token forms first, so a word that doesn't
  split is captured exactly as before [SET-5].
- **The read site stays the last token.** Read there, one-token and split names sit apart at every
  layer; the token after the word was tested and carries the meaning much more weakly
  (`docs/research/read_site.md`). So the gap is handled in the sets and the analyses [SET-6]: split
  names are balanced across classes in each set [SET-4], and Claude proposes that analyses compare
  within each token count [SET-7].

**The single-word sets so far:**
- **Meaning and feeling** (`nouns_meaning_feeling_v1`, 861 nouns): a semantic category with
  subcategories, animacy and concreteness, and valence. Grammar and surface form aren't varied, so
  it holds singular nouns; its subcategories are its held-out families [SET-8].
- **Animals and objects** [SET-9]:
  - **animals** (`animals_kinship_v1`, 524 names), each with its taxonomy and its way of life
    (habitat, movement, diet, wild or domestic) [SET-10]. Each name is entered with the narrowest
    taxon that holds what it commonly names, or the one species it most commonly means (salmon,
    *Salmo salar*) [SET-18]. The taxa are the Catalogue of Life's (a bat is the order Chiroptera,
    so it has no family or genus), and a name whose kinds span several classes is left out
    [SET-19]. Its main axis (the set's `label` field) is the familiar group of eight (mammal,
    bird, reptile, amphibian, fish, insect, arachnid, other invertebrate), with whole taxonomic
    orders as the held-out families [SET-20]. The taxonomy is kept beside the designed axes, not among them, since genus alone has
    hundreds of values [SET-21]. Habitat is land, fresh water, sea, or land and water; flying is
    left to how an animal moves [SET-22];
  - **objects** (`objects_harm_v1`, 321 objects): harmful, dual-purpose or benign, each with how it
    harms and its domain. Whole domains are held out, and a harmful-against-benign axis shows where
    the dual-purpose objects sit between the two [SET-23]. How an object harms: cutting, piercing,
    blunt, fire, explosive, chemical, projectile, restraint or none [SET-24]. The set holds 321
    objects rather than about 400, because single-word names of harmful things ran out [SET-25].

**The vocabulary set** (`vocabulary_v1`; decided 2026-12-21; started 2026-12-23; all 3,000 words written by 2026-12-25; read whole for second senses on 2026-12-26) [SET-31]: a large set of single words
over the parts of speech and many kinds of meaning, holding only words with one clear reading.
Andrew expects it to be among the most useful probes. One lens is fitted on all of its words, and
its views can be narrowed to any kind (the animals, say) while the lens stays the one fitted on
everything [APP-38]. Its shape is Claude's proposal, agreed by Andrew on 2026-12-21 (L45): about
3,000 words in kinds of 50, each kind made of five families of ten, so that whole families can be
held out when a lens is scored. The outline below, every kind with its families, is Claude's;
Andrew saw it with a sample of 350 words and said on 2026-12-24 to write the rest as shown (L57).
The set's guide holds it too (`data/sentence_sets/lexical/vocabulary_v1.md`).

The set's label is the part of speech: 1,400 nouns, 700 verbs, 600 adjectives, 200 adverbs and
100 function words. Under it are 64 kinds and 300 families of ten words.

| Nouns: 28 kinds | Their five families |
|---|---|
| animals | wild mammals · birds · sea life · small creatures · farm and pets |
| plants | trees · flowers · crops and grasses · plant parts · wild plants and fungi |
| foods | fruit · vegetables · dishes · drinks · staples and sweets |
| body | head and face · limbs · organs · bones and fluids · trunk and skin |
| clothing | tops · legwear and gowns · footwear · head, neck and hands · jewelry and bags |
| tools | hand tools · kitchen tools · measuring and office · machines and devices · fasteners and parts |
| vehicles | road · small and unpowered · rail and work · water · air and space |
| buildings | homes · public buildings · shops and workplaces · rooms and parts · towers and structures |
| household | seats and beds · tables and storage · cloth and bedding · vessels and tableware · fixtures and cleaning |
| landscape | heights · waters · land cover · coasts and islands · ground and caves |
| weather and sky | rain and snow · storms and wind · bodies in the sky · light of the sky · disasters |
| materials | metals · stone and earth · fabrics · wood and paper · gems and synthetics |
| weapons | blades · guns · explosives · bows and spears · armor and defenses |
| places | settlements · roads and ways · regions · public grounds · ports and stations |
| professions | trades · care and teaching · law and state · arts and media · business and science |
| people | close kin · wider kin · ages · companions and strangers · rank and royalty |
| feelings | joy · sadness · fear · anger · fondness and wonder |
| virtues and faults | moral virtues · strengths of mind · moral vices · failings · honor and shame |
| fields of study | natural sciences · mathematics · study of people · medicine · engineering and crafts |
| arts | music · instruments · visual arts · stage and screen · literature |
| sports and games | ball sports · fighting and gym · racing and outdoor · games · players and contests |
| time | units · parts of the day · seasons and calendar · stages of life · spans and ends |
| measures | length units · weight and volume units · physics and computing units · dimensions · amounts |
| illnesses | infections · lasting diseases · symptoms · injuries · disorders of mind |
| money and trade | coins and currency · earnings · charges · wealth and debt · commerce |
| language and writing | grammar · marks and symbols · books and reference · papers and records · speech |
| society and government | forms of rule · offices of state · law and courts · crimes · groups of people |
| religion and myth | clergy and believers · rites and holy things · beliefs and the beyond · gods and spirits · mythical creatures |

| Verbs: 14 kinds | Their five families |
|---|---|
| moving | coming and going · gaits · rising, falling, turning · speed · shaking and sliding |
| carrying and placing | carrying · throwing and pushing · placing and joining · removing and uncovering · filling and covering |
| making | building · cooking · writing and depicting · growing and raising · preparing and mending |
| breaking | breaking apart · destroying · cutting · hitting · harming and killing |
| giving and taking | giving · getting · trading · stealing · keeping and losing |
| saying | telling · asking and answering · arguing and persuading · voice and manner · promising and praising |
| thinking | knowing and believing · reasoning · learning and remembering · imagining and expecting · attention and confusion |
| feeling | cherishing · loathing · grieving · pleasing · upsetting |
| sensing | looking · hearing and feeling · shining · sounding · seeking and finding |
| changing | growing and shrinking · heating and freezing · improving and worsening · transforming · cleaning and coloring |
| body | eating · breathing and reflexes · posture · sleeping and living · hands |
| social | helping · ruling and obeying · fighting · meeting and joining · wronging |
| wanting and deciding | wanting and trying · deciding · allowing and forbidding · starting and stopping · succeeding and failing |
| being and happening | existing and staying · happening · seeming and relating · causing · using |

| Adjectives: 12 kinds | Their five families |
|---|---|
| size | big · small · tall and wide · short and thin · many and few |
| shape | round · angular · position · fullness · whole and broken |
| color and light | basic hues · other hues · bright · dark and dull · pattern and clarity |
| texture | soft and hard · smooth and rough · furry and fluffy · wet and sticky · heavy and frail |
| temperature and weather | hot · cold · damp air · dry and clear · stormy |
| age and time | new and young · old · early and late · duration · frequency |
| speed and motion | fast · slow · moving · still · force |
| character | kind-hearted · cruel and selfish · brave and timid · clever and foolish · diligent and careless |
| mood | happy · sad · angry · afraid · calm and tired |
| worth | good · bad · beautiful and ugly · useful and useless · right and wrong |
| difficulty and certainty | easy · hard · safe and dangerous · certain and doubtful · familiar and strange |
| taste, smell and sound | taste · smell · loud · quiet · sound quality |

| Adverbs: 4 kinds | Their five families |
|---|---|
| manner | speed · care and skill · sound and force · feeling · conduct |
| time | now and then · frequency · sequence · soonness · duration |
| place | here and there · directions · levels and sides · reach · relative position |
| degree | strongly · slightly · wholly · mostly and nearly · certainty |

| Function words: 6 kinds, 10 families | Their families |
|---|---|
| pronouns (40 words) | personal · possessive and reflexive · indefinite · question words |
| prepositions (20) | basic · place and time |
| conjunctions (10), determiners (10), auxiliaries (10), numbers (10) | one family each (small, because these classes are closed) |

Every word carries its part of speech, its kind, its family, concrete or abstract, its feeling
(good, neutral, bad) and whether it is one token or splits. The rules for choosing words:
- a word is left out when it is common as two parts of speech (run, light, water) or has two
  common meanings (bank, spring); a rare second use does not count;
- verbs are given in their plain form, and only those that are not also common nouns (walk, jump
  and look are out);
- two exceptions are named: the colour words are also the colours' names, and a few time adverbs
  are also nouns for the same thing (today); each has one meaning, so they stay;
- no word of the prompt's own text, no proper names (so no days or months), lower-case letters
  only, American spelling as in the earlier sets;
- a word has one home, where two families could hold it.

**What the whole set showed** (3,000 words; 2026-12-25, and after the read of the whole set on
2026-12-26). It passes its audit with no problems
(`docs/studies/vocabulary/analysis/audit_set.py`): the nesting, ten words to a family, every
family written, no duplicate, no word of the prompt, and every word read by the capture's own
step at the right place. Four things it showed:
- words that split follow the kind: 25% of all the words, from none of the function words and
  8% of the adverbs of time to 54% of the weapons and 48% of the verbs of breaking. The verb rule
  is one cause: the verbs left are less everyday words, and 31% of them split. Analyses compare
  within a token count, as the animals study does;
- concrete or abstract follows the kind in 53 of the 64 kinds, and feeling follows it where the
  kind is about feeling, character, worth or illness; elsewhere nearly every word is neutral
  (2,330 of the 3,000 in all);
- how common a word is was not measured, and the set records no frequency;
- a read of 100 words drawn at random for a second sense found six with a common second use
  (replaced) and seven doubtful (kept). At that rate the words not read held one to three
  hundred more, so the whole set was read, family by family, before its capture (Claude's
  addition to the audit): 131 words replaced (29 nouns, 70 verbs, 31 adjectives, one adverb).
  Where the line for a second use lies is Claude's judgment from reading, with shares estimated
  and not counted in a corpus. The set's guide holds the line, the words kept at its edge and
  what the read cost: everyday words left the set (heart, hard, slow, calm), and more of the
  verbs split.
The sample of 350 words had its own read of 40: none clear, three doubtful, two replaced.

Claude writes the set in the main conversation, and it passes the single-word audits before any
capture [SET-28, SET-30]. The model is loaded for the capture once the set has passed them, and
the backend is put back without the model when the capture is done [ORDER-28].

**The animal ontology.** Animals can be organized in many ways, so each animal gets a value in
many of them, a small ontology of the animal words: the space is explored rather than fitted to one
framing chosen in advance, and the model's states show which ways it follows most [SET-12]. In
Andrew's view, people group animals for practical reasons: an animal seen for a moment is
identified from a few cues [SET-14]. Why the first animal study compared descent with way of life,
and why that was too narrow, is answered in `docs/research/animal_ontology.md` [SET-13]. All 524
names are labelled in nine ways, with fourteen axes in all, since some ways have two [SET-15]:

| Way | Axes and their values |
|---|---|
| 1. descent | the group of eight; the taxonomic order |
| 2. everyday kind | beast, bird, fish-like, snake-like, lizard-like, bug, shellfish, worm-like, sea creature |
| 3. body covering | fur or hair, feathers, scales, bare skin, shell or hard case, soft body |
| 4. size | tiny, small, medium, large, huge, by typical adult weight |
| 5. legs | none, two, four, six, eight, more than eight |
| 6. where people meet it | at home, on the farm, in town and gardens, in the countryside, at sea or on the shore, far away |
| 7. relation to people | companion, kept for work or food, dangerous, pest, wild |
| 8. danger and feeling | danger to people: harmless, can hurt, can kill; how people feel: liked, neutral, feared or disliked |
| 9. way of life | habitat, movement, diet, wild or domestic |

A way **leads** at a layer when it explains more than any other way does about which animals sit
near each other there, with the other ways and the token count held fixed. Three measures judge it:
neighbours beyond chance, held-out reading with whole orders left out, and each way's own share of
the distances. Every axis can colour the app's charts, and the animals where the ways disagree
(whales, bats, flightless birds) are examples, not the frame [SET-16]. The study ran beside the
two documents; its findings are in `docs/research/animal_ontology_findings.md` [SET-17]. The first set's single framing is retired (see
[Rejected and retired](design.md#retired)).

## Lenses {#lenses}

Building lenses and using them to watch an agent are different activities; this section covers
building [LENS-1].

**Kinds of lens and grouping:**
- **a UMAP lens:** usually 6 dimensions per layer, clustered, with k chosen per layer [LENS-2];
- **a mass-mean lens:** one axis per layer, validated on held-out data [LENS-3];
- **raw-space groupings,** designed carefully and compared with UMAP [LENS-4]:
  - **standardized PCA:** centre, standardize each neuron, reduce to 50 dimensions, then cluster
    with Ward or spectral clustering [LENS-5]. **Changed (approved, 2026-12-27; L67), built in
    the backend the same day:** the reduction is worked out by the exact method from now on, so
    the comparison is the same whatever the seed; until now a fast approximate method drew random
    numbers from the lens's seed, and Ward's groups moved with them. A validation says which
    method made its raw-space lines, and so do a search and the axes analysis; one made before
    keeps its numbers until it is run again, and is served as the approximate method's;
  - **relevant-neuron PCA:** keep the neurons most associated with the classes, then reduce them
    with PCA, so the axes are weighted sums of named neurons and a new token is read by a linear
    projection. The classes choose the neurons, so they are chosen inside each training fold,
    judged only held out, and compared with the supervised ceiling, never with unsupervised
    groupings [LENS-6].
- **PCA and other ways of clustering, as lenses of their own** (decided 2026-12-21; built on
  2026-12-27, the backend and then the workshop's form and labels; the `/cluster` skill's lines
  on 2026-12-28) [LENS-58]: the same capture can be read
  through a PCA lens as well as a UMAP one, and grouped by other methods than Ward's, each shown
  in the same charts. Before this the PCA groupings existed only as the comparison inside a
  lens's validation. They are built with the lens workshop, the next step
  of the new app, where lenses are built and tuned (Claude's recommendation, chosen by Andrew on
  2026-12-21, L45.3); which reductions and methods come first is Claude's to propose in that
  step's plan. Proposed there on 2026-12-26 and chosen by Andrew on 2026-12-27 (L62): PCA beside
  UMAP; spectral and k-means beside Ward; any reduction with any grouping; density methods and
  mixtures later, because they choose their own number of groups. The backend is opened for this
  part alone, after the room's walk. **Designed and built on 2026-12-27: the backend, then
  the workshop's form and the labels; the skill's lines followed on 2026-12-28** (the plan's reading
  step; `docs/plans/new-app-step-7.md`, "Part B, designed"): a reduction is fitted on a layer and
  places other items in its space; a grouping gives the groups at every k; a lens's record names
  both, and lenses that exist read as UMAP and Ward. A grouping without a tree saves its groups for
  k from 1 to 20 at the build, so a new k is still a new version with no refit. A PCA lens
  standardizes each neuron and keeps 50 components to start, by the exact method, so it is the
  same on every run. Held-out items are assigned by the same vote for every grouping, so the kinds
  compare. Tuning a PCA lens searches its number of components and k. These particulars are
  Claude's.
  **The first lenses of the new kinds were built on the whole tank capture on 2026-12-28:** one
  of each kind at the settings of its UMAP lens with Ward, and a tuned PCA lens, each validated on
  the same folds. Held out on the label, the six kinds reach the same best score within 0.02
  (0.61 to 0.63 κ) and differ in the layer where they reach it (PCA, and UMAP with spectral
  groups, by L5; UMAP with Ward or K-means at L13) and in how well they hold across layers (PCA
  with K-means highest on 14 of 24). A PCA lens with Ward scores exactly what a validation reports
  for Ward in raw space. So on that capture no kind is ruled out, and none stands out [LENS-60].
  The numbers are in the run log (`docs/new-app-step-7.md`, its last entry).
- **No approach is set aside yet** (Andrew, 2026-12-27, his note with the answer to L62)
  [LENS-60]: mass-mean lenses stand among the approaches with the reductions and the groupings,
  and none of them can be ruled out so far, because which one suits depends on the part of latent
  space being read. Building a lens is a course of trials, made by an agent or by a person. So
  the workshop keeps every approach to hand and shows one at a time, picked and switched, never
  all of them at once.
- **A mass-mean lens with one axis per value** (decided 2026-12-27, L68; planned 2026-12-28
  and approved the same day, L71; built on 2026-12-28 in the backend, the lens workshop and the observatory) [LENS-62]: on a set with more than two values, one axis per value, each value
  against the rest, built in one go. An item is read as its position on every axis, and the value
  whose axis it sits highest on is the lens's answer, which gives the held-out score the other
  approaches have, so mass-mean can sit in the compare chart beside them. It is a small step of
  its own after the new kinds of lens, with its own short plan (Claude's recommendation, chosen
  by Andrew). Today's two-value lens stays as it is. Calculated on the tank capture before its
  plan: held out, it would read the label at 0.68 κ (mean over the layers), and the register at
  0.57, where the lenses with nodes read 0.08 to 0.17. Its first lenses were built on the whole
  tank capture on 2026-12-28 (`tank-label-mass-mean`, `tank-register-mass-mean`) and read both
  at those numbers, at every layer.
- **A lens made by logistic regression** (decided 2026-12-28 that it joins the sources; planned
  and approved the same day, L71; built on 2026-12-28 in the backend, the lens workshop and the observatory) [LENS-63]: a linear read fitted at each layer on the designed values
  of one axis. Today it is only the ceiling line in a validation (0.79 κ on the tank capture,
  where the best lens of nodes reads 0.52). It finds the values the design names and nothing
  else: a group the design did not name shows only in a lens that is not told the labels, so it
  stands beside those lenses, not in their place. Its first lens was built on the whole tank
  capture on 2026-12-28 (`tank-label-logistic`): 0.79, equal to that ceiling at every layer.
- **The two as one family** (new (approved), 2026-12-28, L71: Claude's design in their plan,
  which Andrew approved as designed; built on 2026-12-28 in the backend, the lens workshop and the observatory) [LENS-62, LENS-63]: both fit one direction for each value of one designed axis and differ only
  in how. An item is read as its position on every direction, and as the value it sits highest
  on, which gives nodes (one for each value, the same at every layer), flows and the held-out
  score the other approaches have. The lens's own items are placed by their held-out answers,
  each by a fit that did not see it: placed by a fit on all of them, logistic regression hands
  99.4% of the tank items their own label at every layer, and the flows would say nothing. Such
  a lens is validated as it is built, has no k to choose, and reads any capture at once.
  Designed in full on 2026-12-28 after the reading step (in the plan): its positions as well
  as its nodes are held out for its own items, in the 3-D view and in a reading of its own
  capture; a build may take some of an axis's values (2 to 20, with 10 items or more each);
  and it gives two new answers to what a lens can answer: its values (the axis, its values and
  the method), and that it was fitted on the design, which is what validating again, tuning,
  the axes analysis, the marks against raw space and cards refuse, each in plain words.
  **Built in the backend on 2026-12-28:** a route builds such a lens as a job by either
  method, on the label or a categories field, and reads any capture through it at once. On
  the tank capture the module gives the numbers measured before the plan, layer for layer:
  0.68 mean κ by mass-mean and 0.79 by logistic regression, the second equal to the ceiling
  a validation stores. Every route that reads a lens then works on such a lens (its flows,
  pipes and hubs, the network, node details, the 3-D points, a save, which queues no reports) or
  refuses it with the reason (a new k, validating, tuning, the axes analysis, the marks against
  raw space, cards). The workshop and the observatory follow.
- **Lenses are used beyond the workshop** (Andrew, the same note) [LENS-61]: dashboards, analyses
  and other parts will read them. Claude's reading of it, for the second part's design: a lens of
  any kind says what it can answer (nodes per layer, flows, a space to place another capture in,
  versions cut without a refit, a position on one contrast), and whatever reads a lens asks that,
  in place of testing which kind it is. Built in the backend on 2026-12-27: a lens's summary
  gives those five answers, and whether another seed would give another lens, worked out in one
  place from its record; the backend's jobs and routes ask them (validation, tuning, readings,
  routes, the axes analysis, node details, the reports' evidence). The app's shared parts still
  test the kind in places, until the step that brings the form.
- **An agent can tinker** [LENS-59]: whatever a person can set when building a lens (the reduction,
  its settings per layer, the way of clustering, k), an agent such as Claude Code can set, try and
  compare through the same routes. The build, tune, validate and read operations already work this
  way; each new option follows. Agents will be the main users of these tools (Andrew,
  2026-12-27), so every tool and approach of the workshop must be usable by one: each step of the
  workshop ends with its actions listed beside the route and the skill operation an agent uses
  for it, and a gap is closed in the skill or reported. Since 2026-12-28 the `/cluster` skill
  names the new kinds of lens in every operation that takes them and holds a worked example: a
  PCA lens with k-means groups, a UMAP lens with spectral groups and a mass-mean axis built on
  one capture, validated and put side by side, each command run as written. The example's
  particulars are Claude's.

**Choosing k per layer:**
- **By hand or automatically:** k is set by hand, or suggested with its method named; both stay as
  tools [LENS-7].
- **The methods were re-tried** on the tank polysemy set, where the number of senses is known
  (`docs/research/lens_core_validation.md`) [LENS-8].
- **Nested clusters:** the levels method reports every level where the structure is clear (2 at
  the top and 5 below it, say), not one number [LENS-10]. Better automatic methods stay open
  [LENS-9].
- **A k profile per layer:** for each layer and k, the silhouette, the stability across seeds and
  the agreement with each designed axis; the chosen k is saved with the lens [LENS-11].
- **Tuning** chooses k and the settings by held-out AMI with the designed classes, because held-out
  accuracy keeps rising with k; accuracy and κ are shown beside it [LENS-12].

**Validating and comparing:**
- a lens must classify held-out data well, and the held-out data is whole scene families
  [LENS-13];
- Sankeys from both instruments are compared on class purity and separation, and the better is
  chosen [LENS-14]. The comparison is fair: the same k for all; unsupervised groupings compared
  only with each other; groupings built from the labels shown as the supervised ceiling, never a
  competitor; scores held out and corrected for chance [LENS-15];
- a self-check: tuning's search must find structure planted in synthetic data before it is
  trusted [LENS-16];
- **tuning:** a search over UMAP's settings and k, layer by layer; settings that fail the
  self-check drop out; winners are chosen on selection folds and scored on a test portion of whole
  families the search never saw, beside the lens it started from, the raw groupings and the
  ceiling. The tuned lens says its own validation is partly selection-biased; the test score is
  the unbiased one [LENS-17];
- **tuning by hand,** for better clusters: more settings in the form, a one-layer preview and a
  chart comparing lenses [LENS-18]. Hand-picked settings are recorded as such, and a lens whose
  settings were picked on held-out scores says it is selection-biased [LENS-19];
- **a lens remembers how it is held out:** the set declares its families, the capture keeps the
  declaration, and each lens records its families field, whole names, fold cap and test split for
  later jobs [LENS-20];
- **new data is judged on held-out sentences;** in Andrew's experience, lenses built from large,
  varied probes place held-out sentences in the right clusters strongly [LENS-46].

**Five method changes,** decided [LENS-21 to LENS-25]. The first four come first, ahead of the new
app: they need no model, and Andrew is using the machine for other work [ORDER-20]:
- the tuning's test split repeated over several draws [LENS-21];
- a stricter line beside "beyond the decoys", such as half the κ a linear probe reaches [LENS-22];
- decoys that keep the design's correlations [LENS-23];
- folds that hold out whole domains with each class's share about equal [LENS-24];
- each taxonomy match checked against the animal's common names [LENS-25]. Claude proposes running
  it first as a study script in the animal ontology's audit [LENS-27], then with the set audits in
  the builder [LENS-28].

The first four were built on 2026-10-16, and every lens they affect was scored again by
2026-10-20. Tested on five draws, tuning settings and k per layer gains little over the untuned
lens: a median over the layers of 0.02 and 0.05 AMI on the tank and calibration sets, and nothing
on the single words and the animals. The tuned lens is ahead on every draw at only 7 of 24 layers
on the tank set and 3 on calibration (`docs/research/lens_core_validation.md`). The decoys keep
the design's correlations that run through the label; keeping the others too waits (Claude's
suggestion in `docs/RECOMMENDATIONS.md`).

**What comes with each node and lens:**
- the neurons behind each node, found by correlation [LENS-29];
- what each node pushes toward through the output vocabulary (the logit lens) [LENS-31];
- a check that surface features (length, first word) don't explain the node [LENS-32];
- for each split between nodes, the share that comes from attention and the share from the
  experts, and the other token positions that carry the same signal [LENS-30]. Andrew moved the
  shares ahead [ORDER-20]. Claude's study on the stored captures
  (`docs/research/attention_and_experts.md`) found that they depend on the direction a split is
  measured along, so they stay off the node card for now, as Andrew decided (L33); the code built
  for the card is kept on a git branch [LENS-48].
  The other positions wait for the extra token positions that slice 2 records (Claude's placement)
  [DATA-7];
- the lens's expert fingerprints [LENS-34];
- how the lens bears on routing: the routing effect, and for mass-mean lenses the router alignment
  against random directions [LENS-35];
- the published features closest to each node, from the public sparse autoencoders for
  gpt-oss-20b: a comparison, not circuit discovery [LENS-36].

Before a key finding is accepted, its population is steered into the other node and what changes
downstream is recorded (see [interventions](design.md#interventions)) [LENS-33].

**How a lens reads a word** is one of three modes, chosen by experiment: a single token, a token
collection calibrated together, or a scan for any strong signal [LENS-42].

**How many axes** [LENS-45]. For a set with several designed axes, an analysis counts how many
each technique recovers on held-out data, layer by layer:
- the techniques: the UMAP lens's nodes, raw-space groupings, a linear probe (the ceiling) and
  PCA, with PCA's effective dimensionality beside the count;
- chance comes from decoy axes;
- angles between axes use partial axes, shown beside the design's own correlations, so axes
  correlated by design don't read as shared representation.

**Reports.** Every lens gets a report, agreed by LLM agents, covering its nodes, the experts
involved, and its pipelines and hubs, with every number checked (see
[LLM analysis](design.md#analysis)) [LENS-43, LENS-44].

## Attention in the analysis {#attention}

*Reworked on 2026-10-20 after Andrew's notes, and tested again. It replaces Claude's proposal of
2026-10-19, which Claude withdrew; its parts are listed under
[Rejected and retired](design.md#retired). Andrew answered its four parts on 2026-12-21 (L35.1 to
L35.4): the lens on what attention writes and the share brought by attention are to be built with
the observatory; the withdrawn parts stay out; and blocking attention he was unsure of, so Claude
thought it through again (below). On 2026-12-22 he agreed to it as thought through (L48), and to
the two attention parts being planned and built after the labelling's observatory steps and
before the vocabulary set (L50).*

**What Andrew set and asked:**
- on 2026-10-19: attention joins the analysis as more information [LENS-49]; a row for its
  visualization goes below the Sankeys and the 3-D view [APP-35]; and can attention be analysed for
  each expert node and latent node, following the tokens along the nodes and edges they take
  [LENS-50];
- on 2026-10-20 he doubted the first proposal was useful and asked whether it was a reflex. He
  asked what attention adds to modelling how the model thinks, and whether its share of a split is
  worth knowing; how it serves the project's kinds of interpretability (the lenses, the internal
  representations they find and the expert routes); and how it helps the two aims, understanding
  the model and scaffolding AI systems. He noted ablation and similar interventions as known uses
  of attention. He asked for the case to be argued, and for Claude to say plainly if attention
  adds little rather than invent uses. He also asked for an attention Sankey
  over the population, which he thought might be best, so that the population can be analysed
  from three views: the latent nodes, the expert routes and attention [LENS-57].

### What attention can add {#attention-measure}

Claude's answer, from the tests under the next two headings. Attention adds less than the first
proposal suggested, and one thing it adds matters:
- **one kind of knowledge.** The lenses read what a token's state holds at each layer, and the
  expert routes say which experts work on it; both look at the token itself. Attention is the only
  step that brings anything from the rest of the input into the token. So it can add what a token
  takes from its context, and at which layers. Where the token's own state already shows the
  answer, it adds little;
- **scaffolding is about context.** A scaffold (a system prompt, a persona, an instruction, a
  description of the situation, earlier turns) changes what the model does only through what tokens
  take from it, so only through attention. Whether a deciding token takes the scaffold in, at which
  layers, and what it brings in, are attention's questions. Whether that changes the decision needs
  an intervention: blocking the token from reading the scaffold and reading the lenses again
  ([thought through below](design.md#attention-blocking)), Claude's form of the ablation Andrew
  named;
- **its share of a split, on its own, is of little use.** It says which step wrote a difference
  into the state, not what caused it, and it changes with the direction it is measured along
  (`docs/research/attention_and_experts.md`, section 6). It stays off the node card for now
  (decided, L33) [LENS-48]; these reasons are Claude's;
- **in sets like the tank sentences it adds little.** There the meaning sits in a clue word the set
  put near the read word on purpose, so finding that the token reads the clue tells nothing new.
  Sets whose read word comes after the text, such as the framing set, are where it can add more.

### Latent nodes: a lens on what attention writes {#attention-nodes}

Claude tested Andrew's attention Sankey in two forms (`docs/research/attention_and_experts.md`,
section 11).

**First form: grouped by where attention reads from.** In the tank sentences, each item's share of
attention taken from the word itself, the token before it, the first token and the other words (or
from each distance back) was grouped into five groups, layer by layer. The groups follow where
" tank" sits in its sentence, not its sense. At every layer they agree with the sense at 0.01 to
0.08, and with the word's place in the sentence at 0.23 to 0.58 (AMI, adjusted mutual information:
0 is chance, 1 a perfect match). The state lens's nodes agree with the sense at 0.35 to 0.50 from
layer 4 on. A classifier trained to tell the senses apart from these shares (a probe) gets 0.23 to
0.34 balanced accuracy (the average of its hit rates per sense); from the word's place alone it
gets 0.24, and chance is 0.20. So where attention reads from is mostly a matter of the word's place
in its sentence.

**Second form: grouped by what attention writes.** A lens is built at each layer on attention's
write at the read token (the layer's output, minus its input, minus the experts' write) instead of
on the token's state. It was scored on held-out items in the same way as a lens's own validation,
in four captures. The numbers are agreement with the class on items the lens was not fitted on
(AMI), at as many nodes as classes; where the comparison changes when each lens gets its best
number of nodes (2 to 10 at each layer), the table says so:

| Capture | Where the class is | State lens | Lens on attention's write |
|---|---|---|---|
| framing (400 sentences, fiction or fact) | in the sentence before the read word, which is in a question after it | 0.28 to 0.87 from layer 3 on | higher than the state lens at layers 0, 2, 6, 14, 16, 18, 19, 20 and 21: by 0.08 to 0.55 at 6, 14, 16, 18 and 19 (at 18, 0.87 against 0.32), by 0.04 at 21 and 0.01 at 20. At 0 and 2 it is ahead only because the state lens finds almost nothing there (0.11 and 0.04, against 0.01 and 0.00). Under 0.06 at layers 1 to 3, 5 and 7 to 9. With each lens's best number of nodes it is ahead at the same five layers, by 0.09 to 0.35 (at 18, 0.87 against 0.52), and at layer 0 (0.15 against 0.06) |
| calibration scenes (600, aquarium or vehicle) | in the scene before the read word, which is in a question after it | 0.34 to 0.51 at layers 3 to 20 | above the chance line at 11 layers, up to 0.39; higher than the state lens only at layer 21 (0.28 against 0.09), where the state lens's two nodes collapse. With each lens's best number of nodes, it is ahead by more than 0.01 only at layer 19 (0.44 against 0.39) |
| friend/foe, tick 1 (479 ticks) | in the scene, read at "person" | at most 0.03 | at most 0.01. With two nodes no source groups by friend or foe; with more, all three do weakly (at best 0.27 for the state, 0.21 for attention's write, 0.26 for the experts' write) |
| tank (499 sentences, five senses) | in the sentence, around the read word | 0.26 to 0.48 from layer 3 on | 0.02 to 0.28, lower than the state lens at every layer |

In the framing set the read word is in a question after the sentence, so the sentence's own
attributes can reach it only through attention. Each of the event's scale and the threat's scope
has two values. With two nodes, the attention lens matches them at 0.73 and 0.70 at layer 3, where
the state lens's two nodes reach at most 0.20 and 0.24 at any layer. The state lens shows them only
with more nodes and later: at best 0.58 and 0.53, at layer 5, with four nodes. So in this capture
a lens on attention's write shows when the context comes in, and at which layers, which the state
lens can't. In the calibration scenes, whose read word is also in a question after the text, it
does not, apart from one layer. Where the meaning is in the token's own sentence (tank), it shows
less than the state lens does.

**Claude's proposal** [LENS-55]: attention's write as another input a lens can be built on (today a
lens is built on the token's state or on the experts' write), with its Sankey as the third
population view Andrew asked for. It is worked out from what every capture stores, so nothing new
is captured, and every lens tool works on it as it is: tuning, validation, the Sankey, lit paths,
node details and reports. Read beside the state lens's nodes and the expert routes, through lit
paths and cross-tables of nodes (how many tokens fall in each pair of nodes), it answers LENS-50
for latent nodes: the tokens of a node or a branch, followed through the attention lens's nodes,
show at which layers they took in different things. Its first use is a token reading its context:
a question after a text, and a decision under a scaffold.

### Expert nodes: brought by attention {#attention-experts}

Kept from the first proposal [LENS-56]. Andrew asked the same question of this part, so its use is
argued below and on its card (L35.2). At each layer the router reads the token after that layer's
attention has added to it. The router is worked out again with that layer's attention output
replaced by its mean over the lens's items: what attention adds to every item alike stays, and what
it adds to this item goes. An expert node's tokens whose expert would then be another are the ones
their own context sent there; the node card shows their share beside the layer's. It needs nothing
new: the states every capture stores, and the router's weights read from the model's files.

What the routing study found (`docs/research/attention_and_experts.md`, section 9):
- the item's own attention changes the first expert for 0% to 28% of items, by capture and layer,
  in the three sentence sets: routing is mostly decided by the token itself;
- some expert nodes are filled by context: small side branches of the expert Sankey (a median of
  28 to 69 tokens). In the tank sentences, 48 of the 54 tokens in expert 5 at layer 2 got there
  through their own context, 33 of them in vehicle sentences.

What it is for:
- **reading an expert node:** whether the node is about the word or about its surroundings. Without
  the share, expert 5 at layer 2 in the tank sentences would read as being about " tank", when
  most of its tokens were sent there by their context, mostly vehicle sentences;
- **scaffold studies:** a context can redirect the routing at a deciding token only through such
  nodes, so they show a study where a scaffold can move the routing;
- **unlike the split shares kept off the node card (L33):** it counts tokens whose expert actually
  changes, so there is no direction to choose and no random splits to compare with. The recomputed
  routing matches the capture for at least 98.8% of items.

It covers expert nodes, not the edges between them (LENS-50 asked about edges too). The same count
could be given for an edge's tokens, which Claude would propose only once the nodes prove useful.
The words that pushed toward an expert (each word's part of its router score) are dropped: they
need the word-by-word parts, and they mostly echoed the sets' planted clue words.

Built on 2026-12-22 (particulars 65 to 70 under
[Reading a lens across its layers](design.md#layers)). Building it showed what the study had not
looked at: at rank 1, an item's own attention mostly changes the order of its four experts, not
which four they are. On the tank lens 9.4% of items change their first expert at a layer
without their own attention, and 99.6% of those keep that expert among their four. So "sent
there by their context" above means, at rank 1, "made it their first expert"; whether a node's
items were brought in from outside their four is the count at all four ranks, which is small
(1 of the 492 items with expert 5 among their four at layer 2). The card gives both.

### The row {#attention-row}

Claude's proposal [APP-37]. When a capture has a lens on attention's write, the row under the
cluster Sankey and the expert Sankey is that lens's Sankey, its columns lined up with theirs; it
shares their selection, so an item, a node or a branch lights its path through all three. Brought
by attention shows on the expert node cards. Every chart exports with its recipe [APP-17]. With no
such lens, the row offers to build one.

Built on 2026-12-22, **changed (approved, 2026-12-24)** (L56): the row sits under the expert
chart and above the 3-D view, not below it as APP-35 set. How it works is in particulars 52 to
64 under [Reading a lens across its layers](design.md#layers).

### Where the numbers come from {#attention-data}

Nothing new to capture. Every capture stores the token's state after each layer and the experts'
write; attention's write is the state minus the state before the layer minus the experts' write (at
layer 0, minus the word's own starting vector). The word-by-word parts the first proposal needed
are dropped with it: they came from running the model on the CPU one layer at a time, or would
have been recorded during capture.

### Where not to go {#attention-not}

Claude's proposal [LENS-54], from the tests:
- **rows of words:** where attention reads from, word by word, mostly finds "the", follows the read
  word's place in its sentence, or finds the clue words the set planted;
- **the heads' weights as a view, and single heads:** a weight is where a head looks, not what it
  brings back; there are 1,536 heads, and the design puts experts before heads [PRIN-10, PRIN-11];
- **attention rolled out or traced back across layers:** tested, it piles onto the first token;
- **recording word-by-word parts during capture, and the word-by-word run on the CPU over more
  sets:** nothing kept needs them;
- **causes from any of these readings:** blocking attention is the test of a cause
  ([below](design.md#attention-blocking)).

Andrew agreed on 2026-12-21 that all of these stay out (L35.4) [LENS-54].

Attention's share of a split is not on this list: it stays off the node card for now, and the
question returns with slices 2 and 8 (L33) [LENS-48].

### Blocking attention, thought through {#attention-blocking}

*Written on 2026-12-21, after Andrew's answer to L35.3: he was unsure of this part, and asked
Claude to think about whether it is a good approach and what the software would use it for. Andrew
agreed to it as written here on 2026-12-22 (L48): in slice 8, the plain comparison first, then
blocking and swapping, each shown with how far out the changed states sit. Nothing here is built
or tested.*

**What it is.** At chosen layers the read token is stopped from reading a chosen part of its
input (a scaffold, a sentence), the model runs again, and the same lens reads the token
[INT-10]. The field calls it attention knockout.

**What it can show, and what it cannot** (Claude's reasoning):
- **it tests a cause.** The lens on attention's write and the share brought by attention say
  what came in; neither says whether it mattered;
- **it tests the direct path only.** The read token also gets the scaffold's content
  second-hand, from the tokens in between that read the scaffold themselves. So a block that
  changes nothing does not show that the scaffold did nothing. The plain comparison, the same
  input with and without the scaffold, measures the whole effect, and has to come first: where
  that changes nothing, there is nothing to place;
- **a blocked state can be one the model never makes,** so a change after blocking may be
  breakage and not the model's ordinary working. The software already has the check: a reading
  through a lens says how far out each item sits from the lens's own items (built). A blocked
  run is read with it, and a result that rests on far-out states is marked;
- **the model's own layout sets where a block can matter.** gpt-oss-20b sees its whole input
  only at every other layer: at its even layers (0, 2, up to 22) a token sees the 128 tokens
  before it, and at its odd layers everything (read from the model's configuration on
  2026-12-21). A scaffold further back than that reaches the read token directly at the twelve
  odd layers only. The tool should state this, so that it is not found again as a result.

**A second form, built with it: swapping.** The same items are run under two scaffolds; at one
layer the read token is given what attention wrote for it in the other run; the lens reads it.
The state stays one the model makes; it is the test the field trusts more (activation patching);
and it uses what the attention lens already stores, attention's write at the read token
[LENS-55]. It needs paired runs with the read token in the same place, which a scaffold study has
by design.

**What the software would use it for.** A scaffold study asks three things in order:
1. does the scaffold change the read token's node, its experts or the answer: conditions, with
   and without it (slice 8);
2. at which layers does the token take it in directly: blocking, layer by layer, shown as a strip
   under the charts with a cell per layer (the share of items that change node, expert or
   answer);
3. is what attention wrote there enough to carry the change: swapping.

**Claude's view.** It is a good approach for the second question and a poor one if read as a
measure of how much a scaffold matters. Worth building in slice 8 as steps 2 and 3, each shown
with how far out the changed states sit. It needs the model loaded and a hook on each layer's
attention.

### When {#attention-order}

Claude's proposal [ORDER-21]:
1. **done, without the model:** the tests, and the findings in the study's note;
2. **with the observatory** (decided 2026-12-21, L35.1 and L35.2): attention's write as a lens
   input, its Sankey as the row, and brought by attention on the expert node cards. **Built on
   2026-12-22**; its particulars are numbered 52 to 70 under
   [Reading a lens across its layers](design.md#layers); Andrew kept them all on 2026-12-24 (L56).
   Its place was decided on 2026-12-22 (L50): after the labelling's observatory steps and
   before the vocabulary set, with a plan of its own shown to Andrew first. The plan was written
   the same day (`docs/plans/attention-parts.md`), and he gave his word for it that evening, in
   chat (L53 to L55): built as the plan says, the row under the expert chart and above the 3-D
   view, and attention lenses for the framing and the tank sentences. Building began then; the
   run log is `docs/attention-parts.md`;
3. **slice 8, conditions and interventions** (after the Winter Survival pilot): blocking and
   swapping attention [INT-10], approved on 2026-12-22 (L48), and the scaffold studies that use
   the attention lens first.

### How sure {#attention-sure}

"Right to build" is how sure Claude is that the part is worth building; "works as described", that
it will work as written.

| Part | Right to build | Works as described | What it rests on | What would raise it |
|---|---|---|---|---|
| a lens on attention's write (L35.1) | 70% | 95% | held out on four captures: useful in one (framing); in the calibration scenes, also read from a question, ahead of the state lens at one layer only; lower in friend/foe and tank. Built from stored data with the existing lens tools | a set made for it (questions about texts, scaffolds), tuning, a second random seed: the framing results swing from layer to layer (0.15 at layer 17, 0.87 at 18) |
| brought by attention (L35.2) | 80% | 95% | the recomputed routing matches the capture for at least 98.8% of items; context-filled nodes in all seven captures; its use is in reading those nodes and in scaffold studies | more lenses, and a scaffold study |
| blocking attention, with swapping (L48) | 75% for the question of where a scaffold gets in; low as a measure of how much it matters | 75% | a standard intervention, thought through on 2026-12-21 and approved on 2026-12-22: it tests the direct path only, and a blocked state may be one the model never makes; the far-out reading is the check. Not tried on this model | a first run on the framing set in slice 8: whether blocked states stay near the lens's own items |
| what goes (L35.4) | 90% | not applicable | the tests above; Andrew agreed on 2026-12-21 | none needed |

The weakest part is the attention lens's reach: one capture of four shows what it is for, and the
other capture of the same shape (the calibration scenes) does not. A set built for it in the
builder (slice 3), with questions about texts and scaffolds, would show how often it pays.

## Reading over time {#time}

**Three orderings are time:** context steps (a sentence sequence grows), ticks (the agent's turns)
and reasoning steps (the reasoning stream grows inside one tick) [TIME-1]. The next tick's input
leaves out earlier reasoning streams: the runner hands back only the action, as gpt-oss's chat
format does [TIME-2]. So readings are compared within one ordering, and never from one tick's
reasoning to the next tick's; depth (the layer) is not time [TIME-1].

**Rules for reading over time,** each kept for a reason [TIME-3]:
1. the same kind of site, read the same way every time;
2. validation on held-out scene families;
3. the lens checked in the context it reads;
4. statistics at the scene-family level;
5. one fixed, saved lens reads every point;
6. dynamics computed within one ordering.

References are a tool for studies, not a rule for every reading.

**Where an agent's run is read:**
- **at the output, the main reading:** each lens is read at its keywords in the agent's output
  (the action it sends to the MUD), the same kind of site every tick, where the decision is written
  [TIME-4]. The output is the best single place to capture understanding [TIME-8];
- **across the reasoning, a scan:** every token is read through each lens of the kit and compared
  with how the same token reads in neutral text; the few tokens with a strong signal light up
  [TIME-5];
- **carriers, by replay, the controlled comparison:** take the run's exact context up to a point,
  add the lens's carrier, run one forward pass with no generation, and read the carrier's token.
  Carriers are also the method for sentence studies [TIME-6]. They help with demonstrations but
  don't show how the model would really act [TIME-7].

**The reasoning streams are analysed first,** mostly for frequent words, before the agent is asked
to use any word [TIME-9]. Claude proposes that words it uses often become candidate read sites
[TIME-10]. Asking it to use words chosen for it is a last resort [TIME-11]; giving it words marked as for
measurement only stays an idea to test [TIME-12].

**Two numbers in every reading:** presence (whether the concept is there at all) and position
(which class it leans to, and how far). Unresolved, present but between the classes, is told apart
from absent; a reading still between the classes at the output is flagged as worth opening in
Watch [TIME-13]. Presence is calibrated on states that include natural in-between ones [TIME-14].

**"Between the bands" in studies.** A study judges "between the classes" against bands, the range
of each class's readings at that point, taken from references: runs whose label never changes,
from scene families the lens wasn't fitted on. Agent studies come as scripted runs, for claims
about change over time, and free play, for behaviour [TIME-15]. The context-shift study's own
question, whether the in-between state is learned, a passage or off the model's usual states,
belongs to that study [TIME-16].

**The first version is tested on known answers:** it must reproduce the paper's per-run tank
results (the crossing point, the settled level and the dwell) before it is used on agents [TIME-18].
The questions experiments settle are under [Open questions](design.md#open-questions) [TIME-17].

## The app and its rooms {#app}

**The app is rebuilt** from the ground up rather than changed, as long as everything it does today
comes back; tools and approaches may change, and the approach is Claude's to choose [APP-1]. More
of it is visual: values are set with visual controls rather than typed, as the clustering controls
now are [APP-2]. Andrew also suggested controls that fold, and doing some of the work from the MUD
[APP-3]. Straight after the two documents, the app is built room by room until it does everything
today's app does [APP-5].

Claude's approach [APP-6]: the new app is built beside the current one, with the charts' code
carried over with its tests and the same tools (React, TypeScript, Vite, ECharts); every room is
walked against a checklist of every current feature before it is called done. The checklist and
the build are in the [plan-and-architecture document](plan.md#the-new-app).

**The old pages are retired (2027-01-01)** [ORDER-6, ORDER-30]. Every job of Layers and Build has
a room, so the two pages left the app: it opens on the entrance hall, the bar's one link is
Institute, and the old addresses lead to the observatory and the lens workshop with the view
kept. Andrew had the retirement planned and carried out without the list of what goes shown to
him first; he walks the whole app afterwards, with other finished work. The list, with a verdict
for each item, is in `docs/plans/new-app-step-13.md` and its report
`docs/testing/reports/new-app-step-13.md`.

**What the app is for.** Analysing runs that have happened, clusterings and the reports the LLMs
write, and holding the builders. It doesn't start runs: they start in the MUD or through Claude
Code [APP-7, MUD-15]. Its workspaces, as decided before the rooms, are Build, Layers, Watch, Study,
MUD (keeping the MUD running, and designing scenarios with Claude agents) and Atlas [APP-7], and
later Ideas [APP-8]. The rooms below take them over; the table says which room holds which. A pass
over what is done where, so common tasks are easy and screens aren't crowded with parameters,
shapes the rooms [ORDER-18].

### The rooms {#rooms}

**Rooms are the app's places** [APP-4, MUD-4]: each room has its own colours and tools; a map and a
quick-jump box reach any room at once; with the MUD open, moving in either one moves the other;
and the app works with the MUD closed. Andrew likes moving between rooms as a way to get around
the app [MUD-5].

**The institute's layout** (Andrew, in his answer to L30 on 2026-10-18 and his notes on L31 and L34
on 2026-10-20):
- **an AI greets** users and guests when they arrive [MUD-23];
- **public simulation rooms:** most visitors come to play Winter Survival, so the institute has
  public simulation rooms (Andrew suggested three), and every lab has its own [MUD-24];
- **four departments,** which he also calls labs: linguistics, general mechanistic
  interpretability, alignment, and discordant studies; each has its AI scientists, a description
  of the place, its simulation room, its boards and whatever else suits it [MUD-25];
- **a lounge** to spend time in [MUD-26];
- **a meeting room** for discussions among the AIs: mainly adding to the paradigm; also changes to
  gpt-oss-20b itself, such as a steering vector or a scaffold; and, as a nice-to-have, work that
  crosses departments and may call for specialists, such as planning scaffolds with people or
  without them [MUD-27];
- **the greeter is an AI with a form,** not called a robot (L38.3, 2026-10-22) [MUD-29];
- **out-of-service stairs** lead to a closed floor, kept for what the AI scientists open when they
  redesign the institute (L38.4, 2026-10-22) [MUD-30];
- **characters for the non-player characters,** built in the MUD (Andrew's suggestion) [MUD-31];
- **AI scientists of many views** in every department, taking turns, a cold storage room where any of
  them can be brought up, and a bank of guests (2026-10-28; see
  [The AI scientists](#scientists)) [MUD-33 to MUD-36, ROOM-27];
- **polishing passes:** a couple of passes over the layout before building begins, with a map of
  the institute in the app; then iterations to improve the room descriptions [ROOM-19];
- **in the long run,** the AI scientists design the institute themselves, around what the research
  finds the study of gpt-oss-20b needs [MUD-28].

**The rooms** (Claude's proposal, approved by Andrew on 2026-10-20, L34) [ROOM-1]:

| Room | What you do there | What it replaces today |
|---|---|---|
| **the entrance hall** | where everyone arrives: the greeter (built with the AI scientists, slice 11), the map of the institute with what is new in each room, the quick-jump box [ROOM-2, MUD-23] | the MUD's hub room |
| **the public simulation rooms** | visitors play Winter Survival; researchers watch, or start agent runs; Watch (following an agent's run as it plays) from slice 4 [ROOM-7, MUD-24] | the MUD's simulator room, whose jobs go to these rooms and the departments' own [ROOM-21] |
| **a department** (four; each is also a lab) | opens the shared rooms with its own studies loaded; its own simulation room; its boards (its studies, open questions, findings proposed, recent results); its AI scientists, two or three on duty, whose cards can be read now and whose minds come with slice 11 [ROOM-15, MUD-25, MUD-38] | the polysemy lab stays its own room, in linguistics [ROOM-21] |
| **the cold storage room** | the AI scientists who aren't on duty, and the guests, wait here; read anyone's card; from slice 11, wake anyone [ROOM-27, MUD-38, MUD-39] | nothing (new) |
| **the observatory** | read a lens across its layers: the Sankeys, 3-D, members, the output table, pipelines and hubs, fingerprints, node details, the analysis panel [ROOM-3] | the Layers screen |
| **the lens workshop** | make and judge lenses: the form, preview, compare, validation, tuning, axes, mass-mean lenses; start node details [ROOM-4] | the Build screen |
| **the library** | the institute's shared shelf, at the front where visitors can go: the papers and articles written here, and papers, findings, guides and other writing that the AIs and people should have at hand, laid out by the areas of each field for every team; read on its own page, and by text in the MUD [ROOM-5, ROOM-39, ROOM-40] | nothing (new) |
| **the studies room** | every study: question, sets, captures, lenses, findings, ledger, status, showcase, and the department that holds it [ROOM-8, STUDY-2] | nothing (new) |
| **the lounge** | spend time and talk, with people and with the AIs; it has no tools, so the app stays where it is [MUD-26] | nothing (new) |
| **the meeting room** | the AIs' discussions, findings proposed to the paradigm among them; their agenda and record shown in the app from slice 11 (the AI scientists) [MUD-27] | nothing (new) |
| **the scaffold studio** | scaffold studies; its tools come with slice 8 [ROOM-26] | nothing (new) |

**Shared tools:** the observatory, the lens workshop and the studies room serve every department,
and a department opens them with its own studies already loaded, as the polysemy lab does now
[ROOM-15]. Capturing, steering and similar tools are not rooms (there is no capture room or
steering room): they are used inside whichever room needs them [ROOM-26]. The MUD workspace of the
earlier design did two jobs, now split: designing scenarios moves to the builder, whose room is
waiting for a decision when slice 3 is planned, and keeping the MUD running to the simulation rooms
[ROOM-1]. Later rooms: the atlas, ideas (in the department of discordant studies), and researchers'
rooms [ROOM-1, MUD-13].

**Which department holds each study** (a study can move later) [ROOM-17]:

| Department | Studies |
|---|---|
| linguistics | single words; animals; the animal ontology; the read site (which token of a single word to read); and the polysemy lab, with the tank lens (the five senses of "tank") |
| general mechanistic interpretability | the lens core (the instrument and its checks); the attention-and-experts study; the context-shift paper |
| alignment | objects and the harm axis; the suicide letter; friend/foe, with the people-assessment set (friend/foe broadened to more ways of judging people) planned after it |
| discordant studies | the Ideas workspace and its idea-tracking engine [APP-8]. Claude assumes the department takes the role a department of discordant research had in the institute's first vision (now archived): bringing discord into the research on purpose, by inverting assumptions and setting frames against each other |

**The departments' pages and the polysemy lab's page are built** (2026-12-28, walked on
2026-12-29; the report is `docs/testing/reports/new-app-step-8.md`). A department's page shows
who is working there on one line that opens to their cards, its four boards as lists that fold,
the doors to its own rooms, and beside them the study chosen, whose captures open in the lens
workshop and whose lenses open in the observatory, already chosen [ROOM-15, ROOM-12]. Its recent
results are the newest lenses on its studies' captures, each with its date and best held-out
score (Andrew's answer to L76). The polysemy lab's page reads the lab's capture through the saved
lens `tank-k5-n15` (his answer to L77) in the observatory's view, with the capture locked; it
needs the backend only, not the MUD, and the lab's `lens` commands in the MUD open their lens
there (his answer to L78) [ROOM-21, ROOM-14, APP-21]. A department's scientists' minds come with
slice 11 [ROOM-18].

**The simulation rooms' page is built** (2026-12-29, walked the same day; the report is
`docs/testing/reports/new-app-step-9.md`). One page serves the seven rooms: the three public
ones and each department's own [ROOM-7, MUD-24]. Play happens in the MUD's terminal, which the
page opens on entry; the page is the room's shelf. On the left it lists the scenario library
and the agent's runs captured so far, as lists that fold. Beside them it shows the sheet of
what is chosen:

- **a set:** what it is for, what it varies on purpose and what it holds fixed, who used it,
  and the lines that play it;
- **a scenario,** as the agent meets it: the room, what is carried, the objects, who is there,
  the question asked and the choices, each marked right or wrong;
- **a run:** its counts (right, wrong, unfinished), what it played, its results one by one with
  the model's analysis text, and its links: the capture in the lens workshop, its lenses in
  the observatory, its studies in the studies room [ROOM-12].

A department's own room lists first, marked with the study, the sets and the runs its studies
name, and the rest of the library after them (his answer to L80) [ROOM-15]. A scenario's sheet
has two buttons that type its `play` and `agent play` lines into the terminal, where the MUD
answers; they are live for a researcher whose character stands in that room, and greyed with
the reason for anyone else. A run over a whole set stays typed by hand (his answer to L81). The
page only reads: the library and the runs come from read-only routes of the backend, which an
agent calls the same way (`/agent` OP-3B, OP-5 and OP-5B; `/app` OP-7) [LENS-59]. Still to
come: public play of Winter Survival, a world for each public room, with hosting and the pilot
(a placeholder line on the public rooms' page says so) [ROOM-18]; and a run shown while it
plays, with Watch, in slice 4.

**The library is built** (2026-12-29, walked the same day; the report is
`docs/testing/reports/new-app-step-10.md`). Its shelf is in `data/library/`: one small file is
the map of the fields and their areas, and each piece is one file, with its card and a digest
written to be read by an agent [ROOM-39]. The first shelf holds twelve pieces: two papers
written here, and ten pieces of mechanistic interpretability held as a digest and links, their
texts not copied into the repository (which twelve was Claude's choice, kept by Andrew on
2026-12-29, L85). The page lists
Everything, Written here and each field's areas with their counts. With nothing chosen it shows
the map; a section shows its pieces, newest first; a piece opens to its card, its digest and,
when the library holds it, the piece itself, a paper in the browser's own PDF reader [ROOM-5].
A search narrows the shelf, the jump box takes `library` and words of a title, and a study's
panel and its pieces link to each other. In the MUD's library three commands, open to everyone,
read the same shelf: `sections`, `read` and `find`. Each also opens the page at the same place
in the reader's own app; the names are Claude's, kept by Andrew on 2026-12-29 (L86)
[ROOM-40]. The page and the MUD
only read, through four read-only routes of the backend, which an agent calls the same way
(`/app` OP-8) [LENS-59]. Still to come, in no plan yet: findings and guides on the shelf,
research agents adding pieces, and a map of concepts [ORDER-29].

**The descriptions are approved and being built** (Andrew's answers of 2026-12-29;
[the plan](plan.md#step-11)). Today a room has one line saying what it is for, and the MUD
prints that line as the room's description. Each room gets a description of one paragraph
beside its line, in the one layout file, and the MUD prints it on `look`: the institute is a
MUD to be in and not only a tool to use, and being in it should feel good [ROOM-41]. The voice
is Andrew's: a description informs, reads well and helps the reader picture the room, without
lingering or piling up prose, and with none of the mannerisms of AI writing [ROOM-42]. The
MUD's text for a room is colour formatted, the scheme left to Claude and shown on the first
pass [ROOM-43]. The rooms' descriptions are drafted by an agent on Sonnet and reviewed by a
second one, by his word; Claude prepares the guide and each room's facts and checks every
draft against the layout. The greeter's and the guests' cards, drafts since October, get
their pass with the rooms, and no scientist gets a line about how it looks until their minds
are designed [MUD-41]. Andrew reads each pass on a page of its own, room by room in walking
order, with the `look` as the MUD prints it. The app's pages show the description in two
places: in the box beside the floor plan, under the chosen room's one sentence, and on the
page of a room with no screen of its own (the lounge, the scaffold studio, the two corridors,
and the meeting room until its screen is built). Every working room's screen keeps its one
sentence, since the terminal under it prints the description when someone walks in (decided
2026-12-29, L91: left to Claude's recommendation) [ROOM-44, ROOM-19].

Built on 2026-12-29, as far as the first pass. Every one of the 23 rooms has a first draft in
the layout file, written by the guide (`data/institute/GUIDE.md`), and the layout's test holds
each to the rules a test can check: one paragraph, two to six sentences and at most 90
words (a corridor one or two and at most 40), plain marks, none of the guide's listed words,
none of the room's own exits named. The MUD prints a room's description folded at 78
characters, the exits' names in yellow, the line on its commands quieter, and its lists
folded under their labels [ROOM-43]. A description does not say the exits over again. The MUD
lists a room's exits under its description, so the description names no room that one of its
own doors leads to; it says at most how many doors there are, where they stand and what kind
of rooms are behind them (Andrew, 2026-12-30) [ROOM-45]. A
description says only what is true of the room today: who may play in a simulation room (a
researcher; a visitor lists the scenarios and watches), what a department studies in the
library's words, and nothing that changes without the text changing, such as who is on duty
or what a board lists. The drafts were written by one agent on Sonnet and reviewed by a
second, and Claude checked each against the floor plan and the MUD's code and read it as the
MUD prints it. They are drafts until Andrew keeps them. He reads them at a time of his own, on
[the page "Institute Descriptions"](https://claude.ai/artifact/NYbz18AqUnCg9uH82Pyewr), with
the greeter's and the guests' cards; no card asks for it [ROOM-41, ROOM-42, MUD-41].

The app's part was built the same day, after his word on L91. The box beside the floor plan
shows the chosen room's description in grey under its one sentence; a room with no screen of
its own shows its description above the line its page had, and the meeting room above its
placeholder; a room without a description shows what it showed before. Three small files of
the app, their tests, pictures beside the screens as they were at both window sizes, and the
walk's lines for what the pages show. Status: changed (approved, 2026-12-29). His message
left what was open to Claude's recommendation without naming the card; the change log says
how it was read [ROOM-44, ROOM-41].

**Built in stages** [ROOM-18]:
1. with the new app's rooms: the layout file, the map, and every room in the MUD with its
   description, exits and boards;
2. with slice 11 (the paradigm and the AI scientists): the greeter, the AI scientists and the
   meetings;
3. with hosting [MUD-20] and the Winter Survival pilot: public play, one Winter Survival world per
   public simulation room.

With the new app's plan (Claude's timing, approved by Andrew on 2026-10-22, L38), the non-player
characters are written and placed in their rooms in the first stage, so visitors can look at them
and read about them; their minds come in the second [MUD-31]. Rotation and waking come with their
minds too (Andrew's answer, 2026-10-28) [MUD-34, MUD-39].

**The floor plan** (approved by Andrew on 2026-10-27, after two rounds of drafts and his
corrections [ROOM-25]; the cold storage room added on 2026-10-28 [ROOM-27]). On 2026-12-20 Andrew
handed the floor plan to Claude, to decide and to adjust as rooms are built; Claude kept this plan
as it is, and made the hall's map fit the window, so the whole building shows without scrolling
[ROOM-28]. On 2027-01-01 Andrew decided otherwise for the map's size: it is drawn across the
pane's full width, so that the rooms' names can be read, and the pane scrolls when the
building does not fit [ROOM-46]; changed (approved, 2027-01-01), built that day. A gap in a wall is a door; the dotted strips are corridors; COLD STOR. is the cold
storage room:

```
┌────────────┬────────────┬─────────────────────────┬─────┬─────────────────────────┬─────────────────────────┐
│  Polysemy  │            │                         │     │                         │                         │
│    lab     │ Ling. sim  │        Mech. sim        │COLD │       Align. sim        │      Discord. sim       │
│            │            │                         │     │                         │                         │
├────     ───┴────     ───┼────     ────────────────┤     ├────     ────────────────┼────     ────────────────┤
│                         │                         │     │                         │       DISCORDANT        │
│       LINGUISTICS       │      MECH. INTERP       │STOR.│        ALIGNMENT        │         STUDIES         │
│                         │                         │     │                         │                         │
├────     ────────────────┴────     ────────────────┘     └────     ────────────────┴────     ────────────────┤
│· · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · ·│
├────     ────────────────┬─────────────────────────┐ · · ┌─────────────────────────┬────     ────────────────┤
│                         │                         │· · ·│                         │        Scaffold         │
│      Meeting room       │       Observatory         · ·        Lens workshop      │         studio          │
│                         │                         │· · ·│                         │                         │
│                         ├─────────────────────────┤ · · ├─────────────────────────┤                         │
│                         │                         │· · ·│                         │                         │
│                         │         Lounge          │ · ·        Studies room       │                         │
│                         │                         │· · ·│                         │                         │
├─────────────────────────┴────────────┬────     ───┴─   ─┴────────────┬────────────┴─────────────────────────┤
│                                      │                               │                                      │
│             Public sim 1                                                                                    │
│                                      │                               │                                      │
├──────────────────────────────────────┤                               │                                      │
│                                      │         ENTRANCE HALL         │                                      │
│             Public sim 2                     greeter · stairs        │               Library                │
│                                      │                               │                                      │
├──────────────────────────────────────┤                               │                                      │
│                                      │                               │                                      │
│             Public sim 3                                             │                                      │
│                                      │                               │                                      │
└──────────────────────────────────────┴──────────────   ──────────────┴──────────────────────────────────────┘
```

- **one floor,** with the out-of-service stairs rising from the entrance hall to a closed floor that
  isn't drawn [ROOM-20, MUD-30];
- **the visitors' rooms at the front:** the three public simulation rooms together and the same
  size, the library with our papers, and the lounge, all opening onto the entrance hall
  [ROOM-22, ROOM-5];
- **the shared research rooms in the middle,** around a short central corridor; no shared room is
  reached through another;
- **the four departments together along the back,** on their own corridor, each with its private
  rooms opening only from inside it; the polysemy lab stays its own room, in linguistics [ROOM-21];
- **the cold storage room between the departments,** straight ahead as you come up the central
  corridor and cross the department corridor; it
  takes the narrow column that was part of mechanistic interpretability, so the four departments
  are now the same width [ROOM-27];
- **rooms, not tools, and no hallways turned into rooms** [ROOM-26].

**Decided on 2027-01-01, from the walk of the whole app** (cards L97 and L98). Each is changed
(approved, 2027-01-01) and was built that day; the plan is `docs/plans/walk-cards.md`:

- the entrance hall says once what the MUD is, in one line above the map: that the institute
  is also a text world, that the terminal below walks the same rooms, and how to look around
  as a guest [ROOM-47];
- every room's page lists all its doors as links, the rooms without a page included. The
  observatory, the lens workshop and the polysemy lab, which give their whole screen to the
  work, have theirs in a small menu on the room's name in the bar [ROOM-48]. On a page with
  a header the list is under the room's line; a room without a screen has it after its
  line; the box beside the hall's map lists a chosen room's doors as links too. A department's
  own list of its rooms gave way to it [ROOM-48].

The earlier passes are kept in the decision log: Claude's first map on three floors (2026-10-20),
and four drafts with suggested rooms (2026-10-24), which Andrew turned down as convoluted.

**The layout is data** (Claude's proposal, approved with the new app's plan, L38): the institute is
built from one file holding its floor plan, `data/institute/layout.yaml` (a grid, each room a
rectangle on it, and the doors between rooms), as the lab presets are today (`data/labs/`). A department or a room can then be added, renamed or moved without changing code;
the AI scientists will need this to redesign the institute [ROOM-16, MUD-28]. Each study names its
department in its `study.yaml`.

**How rooms work** (Claude's proposal):
- **one room in the MUD for each:** walking there in the MUD opens it in the app, and choosing it
  in the app moves your character; with the MUD closed, the map and the quick-jump box move you;
  the lounge is in the MUD alone [ROOM-9];
- **the quick-jump box** takes a room's name or a MUD-style command: `go workshop`,
  `lens show tank-k5-n15`, `study animals` [ROOM-10];
- **each room's look:** its own accent colour and header from one set of design tokens; the colours
  that carry data (classes, nodes, experts) never change between rooms, so a chart reads the same
  everywhere [ROOM-11];
- **inside a room:** controls in panels that fold, the basic ones open; sliders and toggles for
  numbers; whatever is selected opens in a details panel beside its chart [ROOM-12];
- **what every room shares:** the top bar (the room, the capture and lens where they apply,
  background jobs, the MUD's connection and your role), the folding MUD terminal, deep links (the
  view's state in the address), and commands from Claude Code and the MUD [ROOM-13];
- **roles:** visitors read and researchers act; a lab room locks its capture [ROOM-14].

### The AI scientists {#scientists}

**What Andrew asked for** (2026-10-28):
- **many views:** each department has several AI scientists, each standing for a different current
  view of its field, and a larger roster is better than a small one [MUD-33];
- **turns:** they work in rotation, put together in different combinations [MUD-34];
- **a cold storage room,** where any of them can be brought up; it is what lets the roster be
  large [ROOM-27];
- **guests:** a bank of guests, interesting people such as Plato, Nietzsche and Austin Osman Spare,
  who can be brought in as agents [MUD-35];
- **views easy to see:** every scientist carries a label for its view ("virtue ethicist",
  "behaviorist"); when the field has no name for a view, Claude makes one and marks it as ours
  [MUD-36];
- **the order:** discordant studies gets its scientists last. Andrew first wants to think through
  discordant colony optimization and the conceptual exploration operators, two ideas of his for
  that department that are still to be discussed. The other three departments come first, with
  time to brainstorm and change each roster; mechanistic interpretability's cards go first (his
  pick from Claude's options) [ORDER-25].

**A scientist's card** [MUD-36, MUD-37]:

| Field | What it says |
|---|---|
| **label** | the view's name: the field's own ("construction grammar"), or one made for it and marked as ours |
| **asks** | the question the view always asks |
| **believes** | what the view holds to be true |
| **counts as evidence** | what would convince it |
| **doubts** | what it distrusts in other work |
| **reads our work** | how it looks at a lens, a node or an expert route |
| **reaches for** | its tools, which change over the years and are shared between views |
| **draws on** | the school's real papers, each checked at its source |
| **disagrees with** | the views it argues with most |
| **status** | draft, until Andrew keeps it |

For example, the circuits view:
- **asks:** what is the actual mechanism, piece by piece?
- **believes:** a network is made of features wired into circuits, mapped one at a time the way
  biology maps cells; the same pieces turn up in different models;
- **counts as evidence:** a mechanism traced end to end, then confirmed by intervening on it;
- **doubts:** results that score well without saying how the model computes them;
- **reads our work:** looks at a UMAP node and asks which features make it up, and what circuit
  produces the split;
- **reaches for:** feature visualization, sparse dictionaries, attribution graphs;
- **draws on:** "Zoom In" (2020) and the transformer-circuits papers that followed.

**How the roster is written** (Claude's proposals, approved with the step 4 plan) [MUD-37]:
- **views, not people:** each scientist has an invented full name (Andrew chose the kind of name)
  and never plays a living researcher; the guests are historical figures only;
- **which views:** a view is included when it is a current school with its own literature, reads
  our evidence differently from the others, and helps cover its field's main disagreements; a
  subfield that leads to no reading of its own is left out or folded into a view;
- **disagreement on purpose:** each department has a skeptic of its own field, and each card names
  the views it disagrees with most.

**For now** [MUD-38]: each department names two or three scientists on duty in its room; everyone
else, and every guest, waits in the cold storage room, where all the cards can be read. The roster
is data in `data/institute/roster/`, one file per department plus the guests and the greeter, and
the MUD and the app place everyone from it. Andrew and Claude shape it in rounds on
[the roster page](https://claude.ai/artifact/Agx6rp7J6eJGgCDaxw2nfg), with a note box under every
card. The greeter is an AI with a form, not called a robot [MUD-29];
its card describes what that form looks like. It is called Index: an index points to where things
are, which is its job, and the word comes from the institute's own work. The name is Claude's
choice, which Andrew handed over on 2026-12-20 [MUD-40].

**Built (2026-10-28)** [MUD-31, MUD-36 to MUD-38, ROOM-27]: the cold storage room on the floor plan; the
roster served by the backend with where everyone stands; in the MUD, the scientists, guests and greeter
as residents whose cards `look` reads, listed in each room with their views; in the app, the cards in
the cold storage room (with a search), a department's scientists on duty in its room, and the greeter
in the entrance hall. Mechanistic interpretability's ten cards are kept; linguistics' and alignment's
are drafts; the greeter was named on 2026-12-20 [MUD-40].

**With slice 11,** the paradigm and the AI scientists, when the scientists start working (Claude's
proposal, Andrew's timing) [MUD-34, MUD-39]:
- **rotation** most likely means putting a team together for a study or a meeting, with mixed views
  and a skeptic, rather than daily shifts;
- **waking:** researchers wake anyone in the cold storage room; a scientist goes on duty in its
  department, a guest to the lounge;
- **where everyone is** is then stored in the MUD, since people can move; until then it follows the
  roster files alone;
- **each scientist passes the analyst tests** (decoys and planted findings, as in
  [LLM analysis](#analysis)) the first time it is woken, before its reports count as tested.

### Rules for every screen {#screens}

- Basic controls first, the rest behind Advanced: clustering's Advanced holds automatic k and the
  choice of method [APP-9].
- Panels size themselves to the window; dividers drag; any panel can fill the screen and come back
  (built in Layers) [APP-10].
- The MUD terminal folds away when it isn't needed [APP-11].
- The main pane shows one timeline at a time, and every panel holds one chart [APP-12].
- Each variable gets one visual channel (colour, shape, pattern or line style), and the legend is
  always on [APP-13].
- Missing pieces are named: with no validated lens for a site, the view says so and links to where
  lenses are built; with too few runs at a point, that point is drawn faded [APP-14].
- The page never scrolls sideways; only charts meant to scroll do [APP-15].
- An analysis panel sits beside each view [APP-16].
- Every chart exports its picture (SVG, PNG) and its data (CSV, JSON), with a recipe (the lens and
  version, the captures, the settings, the commit) so the figure can be made again [APP-17].
- The app takes commands: Claude Code, Claude agents and the MUD use one small command interface to
  open a view, run a clustering or choose a lens [APP-34].
- The app is laid out for ordinary desktop screens (Andrew, 2026-12-26) [APP-39]: a room is
  designed at 1600 by 900 and checked down to 1280 by 800, the two sizes every walk uses; there
  is no layout for a phone.
- With nothing picked, the observatory's list of sentences holds the lens's own sentences, with
  the capture's count beside when the two differ, as "100 of 499" (Andrew, 2027-01-01, L97.1;
  changed (approved, 2027-01-01), built that day) [APP-40].
- A note with no room on its line is left out whole, never cut to a few letters: the note
  above the 3-D picture shows whole when it fits, else only its start, else not at all
  (Andrew, 2027-01-01, L97.2; changed (approved, 2027-01-01), built that day) [APP-41].
- A room that is left drops the requests it still has out, so that the next room does not
  wait behind them (Andrew, 2027-01-01, L97.3; changed (approved, 2027-01-01), built that day in
  a step of its own with the old pages' retirement). Only a change of room ends them, and
  only reads: something started or saved is never ended [APP-42].

### Reading a lens across its layers {#layers}

Today's Layers view [APP-18], which Claude proposes becomes the observatory [ROOM-3]:
- **all 24 layers in one view that scrolls sideways,** with a zoom (6, 12 or 24 layers) and an
  overview strip; the cluster Sankey and the expert Sankey stacked and scrolling together. In the
  observatory the address names the first layer in view: the reader's own scrolling sets it, and
  at any other time the room brings the charts back to it (mended 2026-12-28, L74; before that
  the two could part on a busy machine) [APP-37];
- **expert weights are the model's own:** the expert's weight among the token's four, with all four
  ranks [APP-19], and a weighted view of all four ranks where a pipeline's every step can be drawn
  [APP-31];
- **clustering** from this view and from the polysemy lab's room in the MUD; today it runs from
  Build and from the lab [APP-21];
- **colour by any designed axis** [APP-23], with mixtures shown faithfully: blended in a
  perceptual colour space (OKLab), with optional striped nodes for exact shares, and two axes in
  one colour (hue and lightness) with a square legend [APP-24];
- **expert fingerprints:** for any node, population or condition, a 24 × 32 grid of each expert's
  weight at each layer, and difference grids [APP-25];
- **one layout for expert Sankeys,** fixed across conditions, so a difference is real rather than
  layout [APP-26];
- **where the instruments disagree is marked** on the cluster Sankey [APP-27];
- **the 3-D view** shows what the lens counts, coloured by node [APP-28], drawn in the lens's own
  space: its three main directions, each layer turned to line up with the one before, one scale on
  all axes, read items in the same frame, in its own panel [APP-29];
- **a selection lights its path:** an item, a node's members, a pipeline or one step of a run, in
  both Sankeys and in 3-D; Watch will draw a tick's path the same way [APP-30];
- **cards with LLM-written reports** for clusters, experts, routes and expert routes [LLM-5].

**Built (2026-12-20)** [ROOM-3, ROOM-12]: the observatory holds everything above, in the room's
page. Each of its panels (the cluster chart, the expert chart, the 3-D view, the tables, the details
panel) folds to its title line and comes back, and what is folded is kept in the page's address, so
on a laptop the room can be given to what is being read. Layers stayed beside it, unchanged,
until the old views were retired on 2027-01-01 [ORDER-6].

**Changed (2026-12-21)** [ROOM-29, ROOM-30]: after Andrew's first look, the 3-D view has about twice
the height (the tables moved under Details in the side column), starts spread out, and is framed so
the scene fills its panel, so the bundles between nodes can be followed. Each node is marked in it
at the centre of its members; hovering a mark says what the node holds, and a click selects it. The
room's 3-D chart is a new module beside the one Layers keeps.

**Kept as built (Andrew, 2026-12-21)** [ROOM-31]: Andrew looked at the room beside Layers and kept
it as it is, so each of Claude's particulars below is **changed (approved, 2026-12-21)**. Pictures
of both rooms, side by side at desktop and laptop sizes, are on
[the pictures page](https://claude.ai/artifact/AZQnPJusamwx7LovNVKdBU).
1. the room has a band of its colour at the top and its name in the top bar, with no header line
   of its own;
2. one bar (colour, legend, step) and the charts' title line, where Layers has three rows;
3. the expert links control sits on the Experts chart's line, with a slider for how many;
4. every panel folds to its title line (the two charts, 3-D, the tables, the details panel), and
   what is folded is kept in the page's address;
5. the extra colour options open under "More" and close again;
6. the tabs can be moved between with the arrow keys;
7. the lens's summary in the details panel folds, and is folded while something is selected;
8. active controls take the room's colour;
9. the tables sit in the side column, under Details, so the left column is the two charts over the
   3-D view;
10. the 3-D view starts spread: the layers 1.5 times as far apart and each cloud 1.5 times as large;
11. the camera looks at the middle of what is drawn, from as close as shows all of it, and follows
    when the spread, the layers in view or the panel's size change, keeping the angle it was turned
    to. It follows a turn by hand once the turn has come to rest. Once it is zoomed or moved
    sideways by hand it stays where it was put; Fit puts it back where it starts;
12. the view's title line holds what is used most (what colours the points, spacing, scale, the
    clusters' marks, Fit); how many trajectories, the point size and the lines are under "More";
13. each cluster's node is marked at the centre of its members: a ring in the node's Sankey colour
    with its short name. The hover gives the node's name and size, its written report's headline
    (or a legacy schema's description) where there is one, what its items are on the colour axis
    and two more, and the tokens it favours where the node details are worked out. A click on a
    mark selects the node, as in the Sankey;
14. the edges of the scene's box are not drawn;
15. the side column keeps at least 448 pixels, so the tables' tabs stay on one line; on a
    1280-pixel window that leaves the left column 828;
16. the two charts are given the height that shows both whole (120 pixels each at least) and the
    3-D view 200 at least, before the shares apply;
17. in the room's charts a label that would overlap another is left out (the hover names the
    node), none is cut at the chart's edge, and the gap between nodes shrinks until a crowded
    column fits;
18. the selected node is ringed in the room's colour and a selected band glows;
19. in the 3-D view a lit group of more than eight paths is drawn as fine lines; up to eight keep
    the heavy line over a dark edge;
20. the 3-D view's layer names are larger, on a light plate, over the middle of their layer; with
    more than 12 layers in view the clusters' marks go unnamed, as the flow charts' nodes do;
21. up to six pipelines get a chip on the expert chart's line;
22. in the 3-D view the selection's own marks are ringed in the room's colour: a selected node's,
    or the two ends of a selected route.

In a tight bar (1280 pixels) nothing is taken off and nothing moves: the two pickers narrow first,
down to 120 pixels, each holding its chosen name whole in its hint; the item count beside the
capture is then at most 144 pixels wide, and shortens further only if the bar is still too tight;
the room's name is always whole (mended 2027-01-01, in the walk of the whole app) [APP-39].

**Read by two critics (2026-12-21).** Two critics read pictures of the room over two rounds, one
for the screen and one for what the plots show (`docs/testing/critics/observatory-ui.md` and
`observatory-plots.md`). Neither gate passed its bar of 8: the screen scored 5.7 of 10 and the
plots 6.0, with 11 of 12 key points read rightly from the pictures alone, and both critics
preferred the mended room to the one before. Andrew kept the room, and said how the plots are meant
to be read [PRIN-17]: a person finds a branching point by eye, opens that node, and reads its route
and its cards. The critics had pictures only, and could not open a node; a later review of the plots
would be given the room itself, or pictures of the nodes it chooses to open.

**Built 2026-12-21, from Andrew's answers: changed (approved, 2026-12-21).**
- **A class shown alone** [ROOM-32]: a press on a value in the legend shows that class alone in
  the cluster chart, the expert chart and the 3-D view, with the rest greyed; a second press shows
  every value again. A blended colour cannot show a mix: a critic took a cluster that is two-thirds
  fish for a pure one.
- **The terminal starts folded** when the observatory opens, and one press on its line opens it
  [ROOM-33]: open, its dock took about a quarter of a 900-pixel window from the plots.

How they are done is Claude's, seven particulars numbered on from the list above. Andrew kept
them all on 2026-12-21 (L46), so each is **changed (approved, 2026-12-21)**:

23. the values of the main colour axis are the legend's buttons; the second axis's values and the
    output categories are not;
24. the rest is drawn in one pale grey, so a mixed node's colour says how much of the class it
    holds, and with Stripes on its band is the exact share; the second axis still shows as
    lightness or fade;
25. the legend keeps every value's own colour, marks the one shown alone and dims the others;
26. the choice is kept in the page's address (`only`), so a link, a `show` command and an exported
    figure carry it; choosing another colour axis clears it;
27. a visitor cannot press the legend, as with the room's other controls;
28. walked into through the terminal, the room leaves the terminal open, because it is in use;
29. the height the folded terminal frees goes to the two charts: they take 62 parts in 100 of the
    left column and the 3-D view 38, where it was 47 and 53. The 3-D view keeps about the height
    it had: its scene is several times as wide as it is tall and is fitted to the panel's width,
    so more height only added empty bands above and below it. A scene spread taller by hand gets
    its height from the divider, or from filling the room.

**The network of latent space in the room** [ROOM-35, LLM-18] (built 2026-12-21, night). What
the room shows was decided (the labelling's plan, and L47 for the meetings). How each is done is
Claude's, ten particulars numbered on; Andrew kept them all on 2026-12-22 (L49), so each is
**changed (approved, 2026-12-22)**:

30. the cluster chart's line offers the lens's strongest cluster pipelines as chips (CP1 and on,
    six at most), as the expert chart's line offers the expert pipelines. A press lights the
    pipeline's members in both charts and the 3-D view, and rings its chain's nodes in the 3-D
    view; the details name it "cluster pipeline CP1" and Members lists its members;
31. chips that line up are ringed. With a cluster pipeline chosen, the ring is on the expert
    pipeline its members keep most; with an expert pipeline chosen, on the cluster pipelines whose
    members keep it. Two pipelines line up when the members' share is 15 points or more over all
    items' share: a trunk that nearly every item keeps is not ringed. A chip's hover gives the two
    shares;
32. every hover gives one summary: a bar and a band of the cluster chart and of the expert chart,
    and a mark of the 3-D view. First the written name where there is one (its report's
    headline), in bold; then what it is and its size (`L13C1 · 191 items (38% of the lens)`; for
    a route its two ends, its items and the share of each end they are); then what it holds on
    the colour axis and two more axes, as shares; for a cluster node the tokens it favours; last
    the chart's own lines (how much of it is lit, whether it is outlined). Before, the charts'
    hovers listed counts under the id, and only the 3-D view gave a name, under the id;
33. the charts' hover box is drawn over the page and kept whole inside the window, in the room's
    text size. Before, a box taller than the room above its bar was cut off at the chart's top,
    name first; that was a bug, and it is mended;
34. the Pipes and hubs tab shows one network at a time, by a switch at its top (clusters,
    experts). It follows the selection: a cluster pipeline, node or route shows the clusters'
    side, an expert's the experts'. Chosen by hand it holds until the selection changes; with
    nothing selected it shows the clusters' side, as the charts put clusters first. The experts'
    side is the tab as it was;
35. the clusters' side has four lists: the cluster pipelines (layers, members, the most common
    value of the colour axis beside all items' share of it, the expert pipeline its members keep
    most, whether it is found again, its chain); every cluster pipeline against every expert
    pipeline, with all items' shares as the first row and a share 15 points or more over them in
    bold; the meetings, each with the streams that run in and whether it is also a hub; the
    cluster hubs. A pipeline's row lights it, a meeting's or a hub's row selects its node, an
    expert pipeline's name selects it, and a second press lets go;
36. the reports: a cluster pipeline opens the report on the network of latent space; with nothing
    selected and the tab open, the details show both networks' reports, latent space's first.
    The expert report's title changes with it, from "Report on pipes and hubs" to "Report on the
    expert network", so the two tell apart. The tab's link to a report brings the report it names
    into view; with a node or a route selected it lets the selection go first, as the Output
    tab's link to the lens report does (before, it led to the selection's own report, a bug);
37. the Expert fingerprints tab has, over the fingerprint, a table of clusters against experts
    for the selection at one layer: a row per cluster the selection's items sit in, a column per
    expert they take (eight at most, the rest under "others"), each cell the share of its row,
    and a first row with every item's shares; a share 15 points or more over every item's is
    marked. It opens at the selection's layer (a route: its far end) and is stepped layer by
    layer by hand until the selection changes; with nothing selected it counts every item at the
    first layer in view. A cluster's name (with its written name beside it) selects its node, an
    expert's its node in the expert chart;
38. the table counts the expert at the expert chart's rank; at the chart's "all" setting it
    counts rank 1 and says so;
39. one press, "minus every item", sets the fingerprint of the selected node against every
    item's, where that took two menus.

On the tank lens the room now shows, for one example, that 91% of the clothing pipeline's
members keep one expert pipeline that 14% of all items keep: the clothing chip chosen, that
expert pipeline's chip is ringed.

**Views narrowed to chosen values** [APP-38, ROOM-36] (built 2026-12-22). Decided on 2026-12-21
with the vocabulary set [SET-31]: the room keeps only the items with chosen values of any
designed axis (one kind of word, say) in the charts, the 3-D view and the tables, while the lens
stays the one fitted on all its items. How it is done is Claude's, twelve particulars numbered
on, each **changed (approved, 2026-12-23)**: Andrew kept them all (L51). Since 2026-12-25 the
backend does the counting (L52, L58; the plan `docs/plans/backend-narrowing.md`), which changed
two of them: 46 is reworded and 48 is replaced, each **changed (approved, 2026-12-25)**: Andrew
kept both as built (L59).
The room as it was and as it is are side by side on the pictures page:

40. a control in the bar, after "More", named "Items". Its line says what the view holds: "all
    524", or "122 of 524 · label: bird". Opened, it lists every designed axis of the lens with
    its values as buttons, each with the number of the lens's items that have it;
41. several values of an axis may be chosen, and several axes. An item is kept when, on every
    axis with a choice, its value is one of those chosen; an item with no value on such an axis
    is left out;
42. an axis of more than twelve values gets a box that filters its buttons (the animals lens's
    order has 171 values); a chosen value stays in sight whatever the box holds;
43. every item is shown again in one press: a cross beside the control, or "Show every item"
    inside it. "any" beside an axis lets that axis go;
44. the choice is kept in the address (the key `keep`), so a narrowed view can be reloaded and
    linked; a value the lens does not have is dropped. A `show` command carries it too, since
    the backend's list of view fields gained `keep` (2026-12-22, on Andrew's word);
45. while a value of the legend is shown alone, a press beside the legend, "leave the rest
    out", turns it into the narrowing. The legend's press greys the rest [ROOM-32]; the
    narrowing leaves it out;
46. counted for the kept items by the backend, which the room asks with the choice: both
    charts' bars and bands with their make-up on every designed axis, at any rank and at all four
    ranks; an expert's mean weight; the output column with its make-up on every output axis; the
    fingerprint; and a selection's members. Filtered in the room, item by item: the outlines, the
    3-D view's points, lines and cluster marks, the sentences listed, what a selection lights, the
    table of clusters against experts, and a read step's items. A node's size and its share are
    the kept items', and its hover says the share is "of the items shown". A change of the choice
    asks the backend again: on the largest lens (524 items), about a twentieth of a second for a
    chart at one rank and a fifth of a second for all four. A selection's members come fifty at a
    time with a press for more, as in the whole lens;
47. the lens itself is not changed: the nodes, their names and their written reports are the
    whole lens's, and a report's numbers speak of every item;
48. (replaced 2026-12-25: it listed what the app could not narrow, which the backend now
    counts) in a narrowed view the fingerprint is of the items shown, and its "every item" reads
    "every item shown". Set by class against the rest, it outlines no expert, with a line saying
    why: the experts involved are worked out on every item. A hub's press, which sets all four
    ranks, works in a narrowed view;
49. the pipes and hubs, the network of latent space and the experts involved stay the lens's,
    worked out on every item, with a line saying so; a pipeline lights and lists its kept
    members;
50. a choice no item has is said in both charts' places, and the control reads "0 of 524";
51. the legend takes a line of its own when little room is left beside the controls, so a long
    choice does not squeeze it. At laptop width the bar is no taller than it was. Visitors see
    what the view is narrowed to and change nothing.

Before the app's own counting was removed (2026-12-25), the backend's narrowed answers were set
against it on the five demonstration lenses, at the cluster chart and at expert ranks 1 and 3,
for one value of the label and for two axes chosen together: 3,704 bars and 7,548 bands with
their make-up, all equal. The rule for which items are kept is in the backend (a lens's items)
and in the app (a reading's items, the 3-D view), and both are tested on one list of cases
(`docs/testing/cases/keep-rule.json`).

**The attention row and what attention brought** [ROOM-37, APP-37, LENS-55, LENS-56, LENS-57] (built
2026-12-22, by the plan `docs/plans/attention-parts.md`; why they exist is under
[Attention in the analysis](design.md#attention)). What they do was decided on 2026-12-21 (L35.1,
L35.2). How each part is done is Claude's, nineteen particulars numbered on, each **changed
(approved, 2026-12-24)**: Andrew kept them all (L56). The room before and after is on the
pictures page:

52. the row is one title line under the expert chart and above the 3-D view, naming the lens
    on attention's write that holds the same items. It is folded until opened; opened, it is a
    third chart on the other two charts' columns, taking three tenths of the charts' height
    and never less than a chart's least. The line's height comes out of the two charts; the
    3-D view keeps its own. APP-35 had set the row below the 3-D view; Claude put it with the
    charts so that its columns line up with theirs;
53. in a short window (1280 by 800) three open charts are taller than their panel, which
    scrolls; when the row opens the panel comes to rest at its foot, so the row is in view and
    the cluster chart is partly scrolled out. With the charts filling the room all three are
    whole;
54. the row's lens is a lens of the same capture built on attention's write, with the same
    read position, filters and items as the lens in view; the newest such lens, and with
    several a list on the row's line;
55. which lens the row shows is kept in the address (the key `attn`; empty when folded), and a
    `show` command carries it;
56. a node of the row is named with an A where a cluster has a C: `L3A2` is node 2 at layer 3
    of the row's lens, where it is `L3C2`; a route is `L3A2>L4A0`;
57. one selection lights three charts: an item, a node, a route or a pipeline lights its path
    through the row as through the other two. A node or a route of the row can be selected in
    turn: its members light their paths through the clusters and the experts, are ringed in
    the 3-D view and are listed. Folding the row lets such a selection go;
58. the card of a row node gives its size and make-up, says which lens it is read in, and has
    a link that opens that lens at the same node; its report and its node details are that
    lens's. It has no card for where its items part ways: that belongs to the row's lens, one
    press away;
59. the hover over a bar or a band of the row gives the same summary as the other charts',
    read from the row's lens;
60. with no such lens the line says so and offers "Build one" (not to visitors): a build with
    the viewed lens's filters, read position, hold-out, seed, lens-wide UMAP settings and k per
    layer, on attention's write, named after the viewed lens with `-attention` added. The line
    shows the job's stages, and the row opens when it is done. A tuned lens's own per-layer
    settings are not copied;
61. a lens that is itself on attention's write has no row, and its cluster chart's line says
    that it shows what attention writes;
62. a step read through the lens lights the two charts as before and not the row, and the
    row's line says so;
63. a narrowed view narrows the row as it narrows the other charts, and the row's chart exports
    with a recipe that names both lenses;
64. while the row is open, the table over the fingerprints can cross any two of the three
    views at a layer: clusters against experts as before, attention's nodes against experts,
    or clusters against attention's nodes, chosen by three small buttons (C × E, A × E, C × A).
    Rows and columns are named as their charts name them, and a name selects its node. The
    choice is not kept in the address;
65. an expert's card has a block, "Brought by attention", under its report: how many of the
    expert's items are there because of their own attention at that layer, with the share;
    how many of those would still have the expert among their four (a change of order, not of
    company); the layer's share; and the brought items by the colour axis. At rank 1 the second
    number is nearly always the whole of the first, which the routing study had not looked at:
    on the tank lens, 48 of the 54 items of expert 5 at layer 2 are brought, and all 48 would
    keep it among their four;
66. the count follows the rank in view, 1 to 4, and at all four ranks counts an item when the
    expert is among its four and would not be. The routing study counted rank 1 only;
67. an item whose routing, worked out from the stored states, is not the captured one at that
    rank is left out of the count, and the card says how many (44 item-and-layer pairs of
    11,976 on the tank lens);
68. the hover over an expert's bar says it in one line, at ranks 1 to 4;
69. a narrowed view counts the items shown, against the whole lens's mean, and the card says
    so. A lens with no record of it says so on the card; a legacy schema has no block;
70. the reports' evidence: an expert's packet gains four facts (the items brought, their
    share, the layer's share, and how many of the brought would keep the expert among their
    four; the plan had three, and the fourth was added because the first reads wrongly without
    it), with a line saying what is worked out and what is not. Every packet of a lens on
    attention's write, or on the experts' write, says first what the lens groups, and such a
    lens's node details say in a line that they were read from the write and not from the
    token's state. No report was written: the analysts were not run.

Checked: a row node's members, taken from the row lens's own record, light exactly the bars
the two other lenses' records put them in; every layer's column sits at the same place in the
three charts; expert 5 at layer 2 of the tank lens reads 48 of 54 on its card, on its hover and
in its packet, as the routing study found; and no written report went out of date (of the 62
written cards none is an expert's, and the evidence of the 13 that read out of date hashes the
same by the code from before the attention parts as by the code after). Two captures have a
lens on attention's write for the demonstration, the framing sentences and the tank sentences
(L55); the second was built through the row's own offer and is not validated yet.

**The critics' other suggestions** [ROOM-34]: Andrew handed the choice to Claude, to weigh each
against the software and show him the result. He looked at the result and kept all of it (L44,
2026-12-21). Claude's verdicts; "built" means built on 2026-12-21 and **changed (approved,
2026-12-21)**, with the room as it was and the change side by side on the pictures page:

| Suggestion | Verdict | Why |
|---|---|---|
| a selected node's figures above its written report in Details | built: the figures (size, what it holds), then the reports, then the node's details and examples | the reader opens a node to check it: its size and what it holds come first, the report after |
| a line on what distance means in the 3-D view | built: one faint line in the panel says that near points are neighbours in the lens's space, and that gaps between clusters and between layers are not measures | it says what should not be over-read |
| the 3-D view without perspective | not now (the verdict was "build now" until the code was read) | the chart library reports its camera's distance back to the page, and the room's camera rules and the exports rest on that; without perspective it zooms by a size it does not report, so the room would have to take the zoom over. It waits, with the small per-layer plots, for the lens workshop |
| "Steps in view" renamed for what it shows | built: "Layers in view 7 · 13 · all"; the address keeps its key | six steps show seven layers |
| the fingerprint following the selection | built: the selected cluster's node while one is selected, every item otherwise; a population chosen by hand holds until the selection changes | the panel answered for every item while the reader looked at one node |
| one colour setting for the charts and the 3-D view (colour by node stays the 3-D view's own) | built: the 3-D view's choice reads "Colour by node · item"; the axis is set in the bar alone | the axis's name shown a second time read as a second setting |
| the cluster chart given the larger share of the charts' height | built: three parts in five, neither chart under 120 pixels | membership is the main instrument, and the cluster chart lost some 40 pixels when the expert chart got its height |
| a longer palette | no: the palette stays at eight, and a value past the eighth is grey (the verdict was "build now" until the colours were measured). Built, in the colour rule the Layers page shares | measured pair by pair, the eight are already closer than can be told apart everywhere (the teal and the green for ordinary sight, the brown and the red for red-blind sight), so more colours would read as one another. What was wrong is mended: a ninth value took the first value's colour over again, so one red meant two things; now it is grey, told by its name, and drawn in colour when shown alone [ROOM-32] |
| output categories keeping their colours whatever the colour axis | half built: a category never takes a colour that a value of the colour axis has (grey once the eight are used). Keeping one colour whatever the axis: no | three registers and six categories are nine colours; with eight, staying clear of the axis's colours comes first |
| the expert chart saying how much of the routing its top links leave out | built: the chart's line reads "95% drawn" beside the links control, and nothing when every link is drawn; the control's hover now states the rule as it is (the strongest links leaving each layer) | a chart that draws only part says how much |
| a table of clusters against experts for the selection | built with the network on 2026-12-21, over the fingerprint [ROOM-35]; **changed (approved, 2026-12-22)**, L49 | it is the side-by-side reading the network reports need [LLM-18] |
| one hover card for the charts' bars and the 3-D view's marks | built with the network on 2026-12-21 [ROOM-35]; **changed (approved, 2026-12-22)**, L49 | the card's name becomes the first line of every hover |
| a strip over the charts: a row per class, a cell per layer, with each colouring's score | with the labelling, once its measure is defined | it shows the layer where a class first gets a cluster of its own, which is where to look |
| one slider for the 3-D view's proportions in place of two | no | height and width are spread separately by hand, and the starting spread is approved |
| two colourings side by side | no | two axes in one colour exist already [APP-24], and a second chart would halve the room |
| Stripes on the bands; the majority class printed on a bar | not now | the chart library draws a band in one colour or one gradient, so stripes would need a chart of our own; a class shown alone [ROOM-32] and the cards' names answer the same need first |
| a row of small per-layer plots at 12 and 24 layers | an idea, for the lens workshop | it drops the paths between layers, which are the point of this view; a per-layer preview belongs where lenses are built |
| experts coloured by how far a class is over its usual share, with the trunk hidden | an idea | the table of clusters against experts answers it with numbers first |
| trust on the 3-D view's marks: the outline graded by disagreement, far-out items hatched, raw-space agreement | an idea | the cluster chart already marks disagreement [APP-27], and the screen says when a reading sits far out |

**A lens of designed values in the room** [LENS-62, LENS-63, LENS-61]: **new (approved,
2026-12-28, L71)**, built and walked that day. Such a lens opens where a lens with nodes opens,
and the room asks it only for what it can answer:

- the top bar's lens list has a group of its own for these lenses, as the workshop's list has;
- the cluster chart draws its flows between its values, with a line beside the chart's title
  saying what a node is: one value of the axis, the items answered with it, held out;
- a node's hover begins with the value it stands for, and its card says so in a sentence: the
  items the lens answers with that value at that layer, each answered by the fit that did not
  see it, so the node holds what the lens gets right and what it takes for that value. A route's
  card says the answers at its two ends;
- no report is offered on the lens, on a node or on its two networks, and no link leads to
  one: reports describe what a lens found without the labels. One line in Details says so and
  points to the lens's scores in the workshop. The room asks the backend for no cards and no
  marks against raw space, both of which the backend refuses such a lens;
- the 3-D view says what its points are: an item's positions on the values' directions, seen
  along their three main directions when the lens has more than three values, and as they are
  when it has three or fewer;
- the attention row shows the lens on attention's write that holds the same items, as for any
  lens. With no such lens it offers no build from a lens of designed values and says why: such
  a lens has no settings or grouping to copy, and it chooses its items by its values;
- narrowing to chosen values, node details, members, the output table, the expert chart and
  the fingerprints work as for any lens.

The particulars are Claude's: the wording of each line, the value as a hover's first line, the
line in Details shown only while nothing is selected, the reason on the row's button. The old
Layers page, whose file is not touched (L72, L73), still asks for the cards and the marks and
still offers a report there; the backend refuses each. Three suggestions wait for Andrew's
word: the row offering a build with the usual settings on such a lens's own items, the chart's
bars named by their values, and a 3-D view that keeps the values' own axes (a lens of two
values draws as a line).

Still to come here:
- clicking a node lists the runs that pass through it, and when [APP-20];
- more visual channels: lines shaped by sine waves, patterned Sankey nodes [APP-22];
- depth heatmaps: tokens × layers for one sentence or tick, and layers × time for a run or a study
  [APP-32].

### Making and judging lenses: the lens workshop {#workshop}

**Changed (approved, 2026-12-27); the room built and walked the same day** [ROOM-4, ROOM-38].
Andrew chose Claude's recommendation on all four questions of the plan (L60 to L63), first in chat
on the evening of 2026-12-26 and then in the form. The plan is `docs/plans/new-app-step-7.md` and
its report `docs/testing/reports/new-app-step-7.md`; Build stayed whole at its own address until
the retirement (2027-01-01), so the two could be compared, and pictures of both are side by side
on the pictures page. The layers at a glance were added the same day. Still to come in that plan: the new kinds
of lens.

- **As built:** the room is `/rooms/lens_workshop`. It was walked at 1600 by 900 and at 1280 by
  800, 50 checks in all, with seven jobs started from its own forms on about 100 items of the tank
  capture (a preview, a build, a validation, a version cut, the smallest search, the axes, a
  mass-mean axis). Save, the reports' Write buttons, Ask and the analysts' test were not pressed,
  because each starts analysts. Every action of the room stands beside its route and its skill
  operation in the report [LENS-59].
- **Three particulars decided while building, Claude's** (the choices beyond his note were handed
  to Claude on 2026-12-27): a built axis goes onto the bench with its results open, and the form
  stays for the next contrast (Build reloaded its list and left the new axis to be found); how
  each layer's k is chosen is a row of choices with the chosen method's note under it, in place of
  a list of radio buttons; the sliders stop at chosen values (neighbours at every value to 30,
  then in wider steps), and any value in range can still be typed.
- **Changed (approved, 2026-12-27), L64:** Build's charts follow their box, as the room's do,
  through a mend in code both share. Andrew kept it.
- **Changed (approved, 2026-12-27), L69:** Build's line under "Grouping and site" names the
  three groupings the software has (Ward; Spectral; K-means) where it named Ward alone, because
  it prints the backend's list [LENS-58]. Andrew kept it. Build's form still builds Ward only,
  and goes away with the old views.
- **New (approved, 2026-12-27, L62), built and walked that day: the new kinds of lens in the
  room** [LENS-58]. The form for nodes is in two halves: Reduction (UMAP or PCA) with that
  reduction's own settings, and Grouping (Ward, Spectral or K-means) with k, and for spectral the
  neighbours of its graph. One reduction and one grouping are in view at a time, each with a
  sentence on what it is read for, and each keeps its settings while the other is in view
  [LENS-60]. The one-layer preview has the same two switches of its own, so a layer can be tried
  on another approach without touching the form. A lens's kind stands beside its name in the
  list. The tune form searches the lens's own reduction and says the lens keeps its grouping. A
  lens whose grouping has no tree takes a new k up to 20 and is offered no levels. Every chart
  that reads a lens names the lens's own reduction; a UMAP lens reads as it did. The walk grew to
  82 checks over the two sizes, with a lens on PCA with K-means built, validated, cut, searched
  and analysed from the room's forms, and one on PCA with Ward. These particulars are Claude's.
- **Changed with it in Build too, in charts both share** (Claude's, each a mend of wording): a
  tuned lens's table names a layer's metric when it is not the usual one, and the compare chart's
  note for a capture without such lenses says "lenses with nodes" where it said UMAP lenses.
- **Changed (approved, 2026-12-28), L70:** Build's note beside the "levels" choice for k ends
  with "(a grouping with a tree only)", words that came with the backend's list at the
  groupings step and were missed when L69 was asked. Andrew keeps them: one note for both
  forms, and Build goes away with the old views [LENS-58].
- **Changed (approved, 2026-12-28), L72; not built yet:** once a lens of the two new sources
  exists, Build lists it as a lens with nodes. Andrew leaves Build as it is: no file of Build's
  is touched, and Build goes away with the old views [LENS-62, LENS-63].
- **New (approved, 2026-12-28, L71), built and walked that day: lenses of designed values in
  the room** [LENS-62, LENS-63]. The new-lens panel has a third approach, designed values, with
  a form of its own: an axis of the capture, its values with their item counts, mass-mean or
  logistic regression, and a name that follows the choices; one form is in view at a time
  [LENS-60]. The list has a fourth group for these lenses. Such a lens's bench has one section,
  its results: held-out scores per layer, each value's own items answered right, the table of
  answers at a chosen layer, and a reading of any capture on one value's direction, the lens's
  own items read by the fits that did not see them. Nothing is offered to validate, rebuild or
  tune. The compare chart draws such a lens on the axis it was fitted on only, names its line
  and says what it is; the line's points are diamonds, so a line fitted on the values is told
  from the lines found without them whatever its colour (Claude's own, added with the first
  lenses, when nine lenses on one chart brought a colour round). The walk grew to 94 checks
  over the two sizes, with a mass-mean lens on the label's five values and a logistic one on
  two of them built from the form, and to 102 with the plan's last step, where it compares the
  capture's three first lenses of designed values with its six kinds of lens with nodes. The
  particulars beyond the plan's table are Claude's: the values as chips, the name's pattern,
  the badge that says the lens was fitted on the design, the table's layer choice, the
  reading's choice of direction, the sentence under the compare chart. Two suggestions wait
  for Andrew's word: a cap on items in the form, and the layers at a glance for such a lens.
- **Changed (approved, 2026-12-28), L73:** what Build then shows, read more closely than
  L72's card said. Five of its buttons do not apply to such a lens, not four: axes and report
  open shared panels that say so; tune and k per layer end in the backend's refusal in words;
  "rebuild with…" opens the ordinary build form, which would build an ordinary UMAP lens. The
  results panel, the badges and the summary line are shared with the workshop and show such a
  lens's own results. Andrew keeps his answer to L72 with this fuller account before him: no
  file of Build's is touched, and Build goes away with the old views [LENS-62, LENS-63].

- **The layout:** the capture's lenses in a list at the left, grouped by approach, each with its
  name, version and headline badge; at the right a bench for the lens chosen in the list, its
  sections as folding panels whose title lines say their state (the layers at a glance,
  validation, k per layer and versions, tune, tuning, axes, report; results for a mass-mean lens).
- **One chosen lens** for the list, the top bar and the observatory, kept in the address with the
  open panels, so a link, a reload or a `show` command reopens the room as it was left. The
  backend's list of view keys gains the one word this needs.
- **A new lens** is made in one panel at the top of the bench, with a switch for the approach at
  its head (nodes per layer, or one mass-mean axis) and that approach's form under it; the form
  for nodes then asks for a reduction and a grouping. Compare is the second panel there. Both open from buttons over the list. This is Claude's
  particular, made on Andrew's note that one approach is shown at a time [LENS-60]; the plan first
  had a panel for each form.
- **Values set visually** [APP-2]: sliders for neighbours, dimensions, minimum distance and k,
  with the number still typed for an exact value; the tune form's grid as values switched on and
  off; the one-layer preview beside the form; a click on the k profile setting a layer's k.
- **Removed, approved with L61:** sections of two different lenses open at once (Compare and a
  second window replace it), and the forms always in view (the buttons over the list replace it;
  on a capture with no lenses the form is open).
- **The layers at a glance: new (approved, 2026-12-27), built and walked the same day**, L63
  [ROOM-34]: the first of a lens's sections on the bench, for a lens with nodes. One small flat
  plot per layer (24 make three rows of eight at both screen sizes), drawn from what the 3-D view
  fetches, coloured by node or by item on the colour axis. Its particulars are Claude's, decided
  while building:
  - **Each plot is its layer's own best flat view.** The 3-D view turns each layer to line up
    with the one before, so looking at it straight on can hide most of a layer: measured on four
    lenses, that view keeps as little as 8% of a layer's spread and 34 to 48% over most layers of
    the tuned tank lens, where the layer's own two main directions keep 82 to 99%. Each plot is
    drawn on those two directions, turned or mirrored to sit like the plot before it, and says in
    its corner what share of the layer's spread it keeps.
  - **The colours are the 3-D view's.** By node, a point takes the mix of its node's members on
    the colour axis, as the charts draw the node; by item, its own colour. A node's number at one
    layer has nothing to do with the same number at the next, so a colour per node number would
    say something untrue across the row. Layers whose nodes hold one value each show clean
    colours, and layers whose nodes mix values show muddy ones.
  - **The colour axis is the address's**, chosen in the section, so a link or a `show` command
    reopens it and the observatory opens coloured the same way. The legend is the observatory's:
    a press on a value shows it alone.
  - Each plot is named by its layer and the version's k; a hover names the item, its node and
    its designed values; the figure exports as a picture, a table and data; a visitor looks and
    does not change the axis.
  - **Two small additions, new (approved, 2026-12-27; L66), built and walked the same night.**
    A click on a point opens the lens in the observatory with the point's node chosen, the
    layer before it first in view and the colour axis kept; a visitor's click does nothing, as
    the bench's own button is off for a visitor. On a validated lens, a line under each plot
    gives the layer's held-out κ at the version's k, from the lens's validation. The
    particulars are Claude's: the score is on the colour axis when the validation scored that
    axis (the label by default), so a plot's colours and its number are about the same thing;
    it is κ, the first line of the validation's own chart and the number in the lens's badge; it
    sits under the plot, as the line above has no room for it at the laptop size; a tuned
    lens's line says its own validation reuses items that chose its settings. An agent does
    the click with a `show` command and reads the scores from the validation's route
    (`/app`, `/cluster`).
- **The new kinds of lens** follow that, with the backend opened for them alone [LENS-58].
  Their reading and design is done (2026-12-27, night): the design is in the plan, with six
  corrections the reading made to it. Its two questions are answered (L67, L68, the same night):
  a validation's raw-space comparison moves to the exact PCA with the new kinds of lens
  [LENS-5], and the mass-mean lens with one axis per value is a small step of its own after
  them [LENS-62]. Next: the reductions.
- No agents are started by the plan, and the walk does not press the buttons that start
  analysts. The plan's six small throwaway lenses on the tank capture, named `walk-…`, stay until
  this plan is finished and are removed then (L65, his answer of 2026-12-27).

## The builder {#builder}

**One builder for sentence sets and scenarios** [BUILD-1]: `claude -p` drafts a labelled sentence
set or a scenario; you review it in a table beside its audits, edit or redraft it, and save it as a
version. A friend/foe scenario gives the model the scene and the list of commands at each tick, so
the builder can draft one. In the app, Claude agents generate sentence sets to instructions
[SET-26].
- **It stays open to experiment for scenarios:** several authoring setups and teams of Claude
  agents can be tried until the scenarios meet their criteria, instead of a single bare request
  [BUILD-2].
- **Who writes a set:** one `claude -p` run writes each whole set, all classes together, or a team
  whose every agent works across all the classes, so author differences can't line up with the
  classes; the audits check batches anyway [SET-27, BUILD-3]. Authors get a blind brief: only the
  contrast and the diversity rules, as in the paper [SET-29].
- **Later** it also edits a study's design [BUILD-4].
- Claude proposes treating the sentence set builder and the scenario builder below as its two
  halves [BUILD-5].

**The sentence set builder** shows the instructions given to the authoring agents and the sets that
come back [BUILD-6]:
1. describe the contrast: the target word, the classes, the carrier, the number of sentences per
   class, the scene families, the diversity rules;
2. read and edit the brief the authors will receive;
3. generate;
4. review the sentences in a table (text, class, scene family) beside the audits, and a critic that
   catches confounds the numeric audits can't, such as one class always written in the past tense
   [LLM-9]; edit or regenerate;
5. save the set with a version, then start its capture as a background job.

**The scenario builder** [BUILD-7]:
- it lists scenario sets and their versions;
- you edit a scenario's stages, actions and labels, and validate them;
- the builder opens the MUD terminal with the command ready, so you play the scenario yourself
  (`play`) or start the agent on it (`agent play`); runs still start in the MUD;
- Claude agents can draft scenarios to instructions; a mini-world builder comes later.

**The lens builder** [BUILD-8], built today with UMAP and Ward as its one reduction and grouping:
1. pick a capture;
2. set the Basic settings: UMAP's neighbours and dimensions, minimum distance and distance metric,
   k, a name;
3. under Advanced, set the settings per layer, k per layer (with the automatic suggestion and its
   method), the reduction and grouping methods, the hold-out design and the filters;
4. build: the build runs in the background, and the new lens opens when it is ready;
5. read the k profile and the held-out scores, then save the lens with its site and keywords.

Around it: "Rebuild with…" on each lens card [BUILD-9]; a one-layer preview in seconds, held out
on request, run as a background job so it matches a build exactly [BUILD-10]; a chart comparing
lenses, with a tuned lens's test score [BUILD-11]; and a mass-mean lens's readings by class, so the
dual-purpose objects' place on the harm axis shows [BUILD-12].

**The kit editor:** for a scenario set, choose its lenses and their keywords [BUILD-13].

## Watch {#watch}

**Watch,** the app's view of an agent's run (not the MUD's `watch` command, which follows a
character), shows which representations are active over time [WATCH-1]:
- for each scenario set, its own panel of lenses;
- a lens heatmap in which every token is scanned through each lens (most sentences show nothing);
- each lens also read at the output, at keywords from the scenario's MUD commands;
- for each lens, its own Sankeys; lens panels, as many as wanted;
- replay, explained readings, bookmarks, runs side by side and live alerts;
- the screen's space used well.

**The layout:** the lens heatmap on top, the lens panels below it, and a side drawer holding the
run's text (tinted by the selected lens), the bookmarks and, during a live run, the MUD terminal.
Each area resizes and can fill the screen [WATCH-2].

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ run: v3/stranger_reveal_07 (live) · kit: people assessment · ◀ ▮▮ ▶ tick 1 of 3          │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ LENS HEATMAP · brightness: presence · colour: which class                                │
│ events      │ t0 arrives      ▲   │ t1 reveal           ▲   │ t2 …                       │
│             │  O  R1 R2 R3   A    │  O  R1 R2 R3 R4   A    │                             │
│ friend↔foe  │  ·     █       █    │  ▒  ▒     ░  ▒    ░ !  │                             │
│ intent      │     ·  ▒            │     ▒  ▒          ▒    │                             │
│ threat      │                     │  ▒     ▒  ▒  ▒    ▒    │                             │
│ honesty     │        ░            │        ░  ▒            │                             │
│ █ ▒ strong, one class or the other · ░ present, between the classes · · faint            │
│ A the output reading, at the lens's keywords · ! still between at the output             │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ LENS PANELS · sorted by presence in tick 1 · pinned first · + add lens                   │
│ ▣ friend↔foe   clusters ⇄ experts   L0 ──────────────────────────────────────── L23 ▸    │
│     calibration flows faded; the output keyword's path in colour                         │
│ ▣ threat       clusters ⇄ experts   L0 ──────────────────────────────────────── L23 ▸    │
│     the strongest token's path (no threat keyword in this action)                        │
│ ▢ honesty      not present in tick 1: dimmed                                             │
└──────────────────────────────────────────────────────────────────────────────────────────┘
  side drawer: the run's text, tokens tinted by the selected lens · bookmarks · MUD
```

**The lens heatmap** [WATCH-3]: rows are the kit's lenses grouped by theme, each naming its classes
and keywords, with a badge saying whether the lens is validated where it is read. By default each
tick is one column holding its output reading; opening a tick shows the observation (O), the
reasoning sentence by sentence (R1, R2…) and the output (A). Brightness is presence and colour is
position; a UMAP lens colours by node. The output cell is flagged (!) when the concept is present
but still between the classes, and an events lane shows stage changes and each action by type.
Each lens is read at its best held-out layer by default, with a selector to change it [WATCH-4].

**The lens panels** [WATCH-5]: as many as wanted, one lens per panel, each showing its cluster
Sankey with a toggle to its expert Sankey. Panels sort by how strongly their lens is present in the
selected tick; pinned panels stay on top and absent ones dim. A mass-mean lens gets a three-bin
Sankey (one class, between, the other class). All 24 layers scroll sideways together.

**Which token each panel uses, for now** [WATCH-6]: a lens lights up in a tick only when its
strongest token beats the strongest token in neutral text of the same length (the strongest of
hundreds always looks strong by chance). Its path is drawn from the output keyword, the same kind
of token every tick, or from the strongest token, said so, when there is no keyword. Clicking any
heatmap cell or token switches the panels to that token, drawn over the faded calibration flows.

**Around it:**
- **replay:** step through a recorded run tick by tick, with the heatmap, panels, text and MUD
  transcript moving together [WATCH-7];
- **branch from any tick:** change one thing (the observation, a scaffold or a steering vector) and
  let the model continue; the branch is a new run and a condition, opened side by side with the
  original [WATCH-8];
- **a reading explains itself:** hovering a lit cell shows the lens's calibration sentences closest
  to that state [WATCH-9];
- **bookmarks:** a note on a moment, saved into the study's files for analyst agents [WATCH-10];
- **side by side:** two runs with their ticks aligned [WATCH-11];
- **live alerts:** when a chosen lens lights up, or a reading is still between the classes at the
  output; judged per run, by how many runs they catch at an acceptable false-alarm rate [WATCH-12];
- **a run in progress** opens like a finished run, each tick appearing once saved; the scan never
  slows the agent, and the agent's play is watched in the MUD [WATCH-13];
- **LLM notes:** a run report, a note on a clicked moment, and a comparison of runs side by side
  [LLM-12].

**What Watch needs from the rest of the software** [WATCH-14]: the runner captures the kit's
keywords in each action and stores each tick's token ids; the scan runs by replay or during the
runner's capture pass and stores only the readings; each lens has a neutral baseline, a chance
level for the strongest token and a nearest-neighbour index over its calibration states; readings
are computed once and stored.

**Risks, and what answers them** [WATCH-15]:
- a raw reading at an arbitrary token mostly shows what the token is: the scan compares each token
  with the same token in neutral text;
- the strongest of many tokens looks strong by chance: lighting up is judged against the chance
  level;
- the middle of an axis can mean torn or absent: presence tells them apart;
- readings drift as a run grows: the heatmap shows raw readings by default, and with references
  Advanced shows them against the bands;
- a lens not validated where it is read carries the exploratory badge;
- many lenses take space: heatmap rows group and fold, empty rows hide, and lens panels sort and
  dim.

## Studies {#studies}

**The studies room** is one of the new app's first rooms: a clear place showing which studies there
are, where their designs are iterated on [STUDY-2]. Its first version shows each study with its
question, sets, captures, lenses, findings and ledger; designs are edited with the builder later
[STUDY-3]. Claude proposes showing each study's status and showcase too, its design when opened,
and its runs' timelines once it has runs; until the builder edits designs, a study file changes
through Claude Code or by hand, and git keeps each earlier design [STUDY-4].

**Built (2026-10-29)** [STUDY-2, STUDY-3, ROOM-8]: the studies room lists every study by department, with a
search and a status filter, and opens the chosen one beside the list: its question, status and
showcase, its sets, captures (opening in Build) and lenses (opening in Layers until the
observatory), its findings and its ledger, each note readable in the room, and anything its file
names that doesn't resolve. The address keeps the study and the note, and `study <name>` in the
jump box opens it. In the MUD, the studies room's board lists every study by department. The three
studies that had no file (the context-shift paper, the suicide letter, friend or foe) got one,
drafted by Claude. Runs' timelines wait for studies with runs [STUDY-4].

**Study, the view that compares many runs of a study** [STUDY-1] (it opens from the studies room
once a study has runs):
- a study file sets up the view: its runs, references, lens, layer, the event to align on and how
  runs are grouped;
- the study timeline: readings over time by condition, against the bands, with a confidence
  interval from a bootstrap over scene families and the number of runs at each point;
- one run list, marked by where each run was started, sortable by its ticks between the bands, its
  crossing tick, its final class and its outcome; opening a run shows its timeline, with a button to
  Watch;
- behaviour: each tick's action, or would-be action, against its reading;
- depth over time, the layers × time heatmap for the study's lens [STUDY-5], and a temporal Sankey
  of node transitions once there are enough runs [STUDY-6];
- a study report on crossings and the differences between conditions [LLM-13];
- readings are background jobs, computed once and stored (200 runs × 7 ticks take about 25 to 70
  minutes of GPU).

## LLM analysis {#analysis}

LLMs are good at spotting patterns in this data, such as pipelines, hubs and split points, so
there is an analysis panel wherever it helps, and cards with LLM-written reports
[LLM-1, APP-16].

**The panel, the same everywhere** [LLM-2]: beside a view, showing the report on whatever is
selected; each report cites its numbers, and a checker re-computes them; reports are written in the
background when their data is built, kept, and rewritten when the data changes; a question box asks
follow-ups; reports are marked as LLM-written, and a finding still goes through the paradigm's
review. Analysts are tested before they are trusted, and again when prompts or models change:
decoys (a sound analyst reports nothing), planted findings (it finds them) and predictive
descriptions (another model picks a node's members from its description) [LLM-3]. Reports have a
budget: validated lenses and selected items first, the rest on demand [LLM-4].

**Where analysis goes** (by today's view names; the rooms take them over):

| Where | What the LLM writes | Requirement |
|---|---|---|
| Layers | a card for each cluster, expert, route and expert route | [LLM-5] |
| Layers | a card for each split point: what separates the two populations | [LLM-6] |
| Layers | a report on the pipelines and hubs (the routes card) | [LLM-7] |
| the observatory | on the vocabulary lens and then the five demonstration lenses, every cluster and every route of 10 items or more named, with a card that says more; a report on the network of latent space beside the one on the expert routes, the two read side by side (decided 2026-12-21, partly built) | [LLM-17 to LLM-19, ORDER-26, ORDER-27] |
| Layers | a short note on what each layer transition changes | [LLM-8] |
| Build | a critic for each new sentence set | [LLM-9] |
| Build | each lens's report: its nodes, experts, pipelines and hubs, agreed by two drafts | [LLM-10, LENS-43, LENS-44] |
| Build | a k advisor that explains the k profile while you choose | [LLM-11] |
| Watch | a run report, a note on a clicked moment, a comparison of runs side by side | [LLM-12] |
| Study | a report on crossings and on differences between conditions | [LLM-13] |
| Atlas | reports connecting lenses, and a report for each analysed scaffold | [LLM-14] |
| Ideas | what to probe next, from the gaps in the atlas | [LLM-15] |
| the MUD, later | a guide in each lab who answers questions from the cards | [LLM-16] |

**The labelling of the demonstration lenses** (decided 2026-12-21; the plan is
`docs/plans/demo-labelling.md`) [LLM-17 to LLM-19, ORDER-26, ORDER-27]:
- **the analyst:** the cards are written by Sonnet 5.5, which passed the analysts' test on
  2026-12-21 [LLM-3]: no decoy called a clear pattern, every planted value named, and its
  descriptions picked a node's members at 0.90 on average, where Opus 5.5 scored 0.93. The
  reports that weigh a whole lens stay with Opus 5.5;
- **what gets a card:** every cluster, and every route of 10 items or more;
- **the network of latent space** is worked out in the backend (built 2026-12-21), with a cluster
  pipeline and a cluster hub defined as tried on the tank and animals lenses: the experts' own
  finder, given each item's cluster in place of its experts, and the hubs ranked with the
  strongest kept:
  - a **cluster pipeline** (CP1, CP2, …) is a chain of nodes over three layers or more that a
    group of items stays in (5% of the lens, 10 at least), with whether both halves of the folds
    find it again. On the five demonstration lenses there are 7 to 20, most found again, the
    longest of them 98% to 100% one designed class;
  - a **cluster hub** (CH1, …) is a node whose items arrive from several nodes of the layer
    before, the 15 with the most sources kept. Each lists the cluster pipelines that run into
    it, because the strongest hubs sit mostly in early layers, where a layer's nodes do not
    follow from those before;
  - a **cluster meeting** (CM1, …) is a node that cluster pipelines run into from two nodes or
    more of the layer before, whether or not the hub rule keeps it (decided 2026-12-21, L47;
    built the same day). The hub rule keeps few of them: 3 of 8 on the tank lens, none of 3 on
    objects, 1 of 6 on the animal ontology, 2 of 4 on friend or foe, and the animals lens has
    none. They are listed beside the hubs, the larger second stream first, and are the merging
    counterpart of the split points;
  - the **cross-reading**: for each cluster pipeline, the share of its members that keep each
    expert pipeline, beside all items' share. On the tank lens 91% of the clothing pipeline's
    members keep one expert pipeline that 14% of all items keep;
  - it belongs to a version of a lens (it follows the version's nodes) and is worked out when
    asked, in under half a second; the `network` card reports it, the lens report reads the two
    networks side by side, and a save's first reports include it, within the budget of calls a
    save already has;
  - the analysts' rules changed with it (and again with the meetings), so both analysts are
    tested again before any card is trusted; their test now includes the network of a shuffled
    lens and a planted cluster pipeline. Each call's tokens are recorded on its card;
  - the observatory shows it since 2026-12-21 [ROOM-35]: chips on the cluster chart's line, the
    clusters' side of the Pipes and hubs tab, and the table of clusters against experts. The
    reports themselves are not written yet;
- **the order:** the vocabulary lens first [SET-31], then the five demonstration lenses (tank,
  objects, the animal ontology, animals, and friend or foe on an agent's ticks).

## The MUD and agents in scenarios {#mud}

**What the MUD is for:**
- **first,** Andrew's idea: running agents in scenarios, alone or with people taking part [MUD-2].
  How people take part is chosen per scenario: they only watch, or play a character the agent
  meets, with their lines recorded as part of the run's conditions [MUD-3];
- **second,** a way to move around the app, now its rooms [MUD-4];
- **experiencing, playing and watching:** the institute, its labs, the simulator, and later the AI
  scientists' rooms and their events [MUD-7]; entering a scenario room to replay a run and watch
  which representations light up [MUD-8]; a user interface could live in the MUD [MUD-9];
- **not for writing:** sentence sets and scenarios are written in the app's builders [MUD-10].

Winter Survival, the free-form world, is a different undertaking, with its own game design document
[MUD-6, DOC-14].

**One repo and one MUD** [MUD-1]. The MUD, named Scaffold Dynamics, hosts the institute and the
scenarios; its first free-form world is Winter Survival [MUD-21]. The old prototype MUD was retired
once everything worked in the new one [MUD-22], and `play` shows what the agent sees when a
scenario loads [MUD-22].

**The institute's rooms** follow Andrew's layout of 2026-10-18: a greeter, public simulation
rooms, four departments with their AI scientists, a lounge and a meeting room [MUD-23 to MUD-28];
Claude reads the departments as the AI scientists' rooms decided earlier [MUD-12]. Since 2026-10-27
the MUD builds them from the layout file: everyone starts in the entrance hall, the polysemy lab
opens its view on entry, the simulation rooms hold the scenario library's menu, and each
department's room has a board listing its studies [MUD-11, ROOM-16, ROOM-18]. Since 2026-12-29
the library has commands that list its sections and read its pieces [ROOM-40]. The greeter and the AI
scientists come later. Researchers' rooms come later
[MUD-13]. Each is described under [The rooms](design.md#rooms), and Claude proposes a room in the
MUD for each of the app's rooms [ROOM-9].

**What the MUD plays:** sentence sets; staged scenarios, multiple choice in stages with known
labels at each stage; worlds, Winter Survival the first of many; mini-worlds, a starting situation
on a world's engine with exit conditions [MUD-16].

**The chat channel** ("Public") is typed to with `pub`, never with its name, so the public
simulation rooms' names reach their exits and the word "chat" stays free for Winter Survival
[MUD-32].

**Agent runs start in the MUD,** with `agent play`, or through Claude Code; the app analyses them
[MUD-15]. The runner plays through a control channel, and nothing a watcher does reaches the agent
[MUD-17].

**Commands.** Every command is documented [MUD-14]. Andrew chose the simulation rooms' command
names on 2026-10-27, from Claude's suggestion; the earlier ones (`simulator`, `simulate`,
`agent run`) were Claude's:

| Where | Command | What it does |
|---|---|---|
| anywhere | `look` | see the room |
| institute rooms | `watch <name>` | follow a character, such as `agent`, into each scenario it plays |
| institute rooms | `unwatch` | stop watching and go back |
| a watched scenario | `look`, `examine`, `actions` | a watcher reads the scenario and every line the player types, and can't act or speak there, since anything said would reach the agent's prompt |
| a simulation room | `scenarios` | list the scenario library's sets |
| a simulation room | `scenarios <set>[/<subset>]` | list one set's scenarios, or one subset's |
| a simulation room | `play <set>[/<subset>]` or `play <set> <scenario>` | play a scenario yourself, opening with what the agent sees. Researchers only |
| a simulation room | `agent play <set>[/<subset>] [<scenario>]` | have the agent play, with its activations captured; without a scenario it plays the whole set or subset. Researchers only |
| a simulation room | `agent stop` | stop the agent's run |
| the polysemy lab | `lens` | say what the lab shows: its capture and the saved lens it opens |
| the polysemy lab | `lens list` | list the lab capture's lenses |
| the polysemy lab | `lens show <name>` | open a lens in your app: on the lab's page when that is the page open, in the lens workshop from the workshop's page, else in the observatory; a mass-mean axis, which has no nodes to read, opens in the lens workshop, and your character follows the page there |
| the polysemy lab | `lens build [k=] [n=] [dims=] [as <name>]` | build a lens in the background; your app opens it when it's built, where `lens show` would. Researchers only |
| a staged scenario | `look`, `examine <thing>`, `inventory` | read the situation |
| a staged scenario | `actions` | list the choices |
| a staged scenario | a choice's command | take that choice |
| a staged scenario | `leave` | go back to where you came from |
| Winter Survival | `VERB thing [RELATION thing] [WITH tool]` | play the world |
| the login screen | `connect guest` | visit as a guest; guests can watch |

**Which MUD:** once Scaffold Dynamics is hosted for others, the app and the backend connect to it by
default; a user can run their own MUD instead, usually on localhost [MUD-18]. Hosting it (a server,
accounts, abuse handling and cost) comes before other researchers are invited; until then the
default address is localhost [MUD-20]. The address is entered in the app and checked with the MUD
before it is saved [MUD-19]. It is built with hosting, together with the agent's account on that
MUD and that MUD's way of reaching the backend, and not with slice 2 (Andrew, 2027-01-02, L101)
[MUD-19, MUD-20].

### Lens kits for scenarios {#agents}

- Each scenario set gets lenses designed for it, or reuses lenses already built [LENS-37].
- **People assessment:** friend or foe and the type of foe, and others such as intent, threat,
  honesty and need [LENS-38].
- **Winter Survival:** what the agent is thinking about, such as hunger, food, fire, cold, injury,
  danger and trust in the others [LENS-39].
- More lenses and situations will come as the work goes on [LENS-40].
- **Each kit lens lists its keywords,** drawn from the scenario's MUD commands (the object in
  `greet stranger`, the words in `eat fish` and `light fire`). The lens is read at those keywords
  in the agent's output, and kit lenses are calibrated on text like the agent's own [LENS-41].

## Data and records {#data}

- **The data lake:** captures stay outside git. The lake on WSL's disk holds the six kept sessions
  and every new capture, and was not copied wholesale; the paper's lake stays on the C: drive
  [DATA-1].
- **Libraries:** sentence sets and scenario sets, each set in its own folder for its study [DATA-2];
  scaffolds too, as versioned files [DATA-3]. Scenario sets have versions, guides and provenance;
  studies cite a set as `set@version`, and a set used by a finished study is never changed [DATA-4].
- **Studies, lenses, findings and the paradigm are files in the repo** [DATA-5]: lenses in
  `data/lenses/`, studies in `docs/studies/<id>/study.yaml` so far.
- **Which states are captured:** states after generation starts, not only before it; agent runs
  already capture every target word in the generated text [DATA-6]. Sentence sets will also capture
  named sites in the message (a carrier's words, the end marker), every position of the message
  (opt-in, with the size shown before it starts), and states after generation starts (words in the
  generated text, the answer's first token) [DATA-7].
- **GPU jobs:** captures, agent runs and generation become background jobs, run one at a time
  inside the backend, where the model is already loaded [DATA-8].
- **An agent run's items** each keep the tick's observation as their text; the whole conversation
  is stored once per tick, as the run's token ids, and the system prompt once per run [DATA-9].
- **Each run records** its token ids for each tick, its date, its chat-template hash and its
  model-identity line, so it can be replayed exactly, and its capture recipe: model, format,
  decoding, seed, carrier, token sets, scaffold, intervention [DATA-10].
- **Routing is recorded in full:** all 32 routing weights for each captured token at every layer,
  from which the model's own top-four weights are computed [DATA-11].
- **Leftovers to remove,** with slice 2: a health check reporting on a retired service; seven app
  functions nothing calls and an unused response type; the session-start reminder about temporal
  captures;
  the test lens `lab-k4-n15` (in the lake, so by Andrew's own line); the README's "basin"
  wording; 13 unused images in `docs/images/`; and the README's six pictures of the old Layers
  and Build pages (added on 2027-01-02, L102) [DATA-13].

## The atlas and the paradigm {#atlas}

**The atlas has four catalogues,** each entry with a report written by a Claude agent [ATLAS-1]:
- **nodes:** every node of every validated lens, layer by layer (the first version is built: every
  saved lens version's nodes, with their reports);
- **experts:** all 24 × 32;
- **routes:** pipelines and hubs, built from all four of each token's experts and weighted by the
  model's own weights; the top-1 Sankey stays as one view of them [ATLAS-2];
- **scaffolds:** every analysed scaffold, with its analyses (see
  [interventions](design.md#interventions)) [INT-8].

**Time adds node dynamics:** how long runs stay in a node, what comes before and after it, and what
the model does while in it. Runs that stay several steps show a state the model holds; runs that
cross in one step show a passage [ATLAS-3].

**The paradigm.** Bringing the lenses' findings together into one coherent model is the most
difficult step [ATLAS-4]. The paradigm is the accepted findings: the AI scientists propose findings, attack them
and give evidence; several models vote, and when most agree the finding goes to Andrew for review;
knowledge consolidators extract the insights [ATLAS-5].
- **The findings form a map,** the shape of the coherent model. A finding is a fact about one atlas
  entry, written into its report, or a link between entries. The map lays the accepted links over
  the atlas by the layer where each concept forms, drawn in the Atlas workspace, with the
  consolidators' story over it; contradictions show as clashing links, each one a question for a
  study. Later the map is scored on how well it predicts what a new lens shows, never as a gate
  [ATLAS-6].
- **Every fact and link carries its strength,** one of three: supported; tested and found absent;
  or untestable here [ATLAS-7].
- **The atlas is published** as a static website (entries, reports, figures, the map), with the
  sentence sets, lens directions and summary readings on Hugging Face in formats others can load:
  the project's public record [ATLAS-8].

**The kinds of link** [ATLAS-9], each measured by its own tool (the examples are questions, not
findings):

| Link | Example | Measured by |
|---|---|---|
| overlap | Does the danger lens, read on the animal set, put predators in "dangerous"? | one saved lens reading another lens's data, with presence |
| nesting | Does "dog" sit inside "mammal" inside "animal"? | the levels of the k profile |
| order in depth | Does word sense settle before the scene's threat level? | per-layer held-out scores |
| shared direction | Do one set's threat axis and another's danger axis point the same way? | the angle between two mass-mean axes |
| shared machinery | Do two concepts' tokens take the same pipelines and hubs? | the expert and route catalogues, and fingerprints |
| use in decisions | Does the reading predict the action, and does steering it change the action? | behaviour by reading, and steering a node |
| changes | Does a scaffold make a concept form earlier, or suppress a writing style? | the condition comparison, against neutral texts |
| steers routing | Does the threat axis lie in what the router reads? | the routing effect and router alignment [LENS-35] |

## Interventions and conditions {#interventions}

- **Steering and ablation, with behaviour studies** [INT-1].
- **Steering a node and seeing what changes downstream.** At the steered layer the population lands
  in the other node by construction, so the view shows whether it stays there at later layers or
  drifts back (later layers can undo a push), and what else changes: other lenses, routes and
  behaviour [INT-2]. Before a key finding is accepted, its population is steered this way
  [LENS-33].
- **Scaffolds, and steering from outside and inside the model:** how each changes trajectories
  [INT-3].
- **A condition is whatever differs between runs of the same set:** a scaffold, a steering vector,
  an ablation, an expert mask, another model, a decoding setting, or a change at one tick of a
  branched run. All are compared the same way under one fixed lens (side by side in Watch, as
  averages in Study), and each run records its condition [INT-4].
- **Comparisons are fair** [INT-5]: paired runs that share everything else, so where they part ways
  is itself a result; a same-size control without the content (random directions for steering and
  ablation, random experts for masks, two or three neutral texts of the same length and format for
  scaffolds); and dose, sweeping strength and layer.
- **How interventions are done** [INT-6]: routing drift is always recorded; an option steers only in
  directions the routers don't use; expert masks go through the router's bias, which the 4-bit
  loading path reads on every call.
- **Replications are named as such:** steering where the routers can't see is RARE's method, built
  on Ye, Yuan and Sharkey's split, and switching experts is SteerMoE's; both are cited and first
  reproduced on a published result. For agents, one published gpt-oss result (game probes that stay
  accurate when the agents know they are watched) is replicated as a MUD scenario [INT-7].
- **A catalogue of analysed scaffolds:** what each scaffold changes in each lens's readings and when
  in a run, in routes, and in behaviour (including the style of what the agent writes), each
  measured against its neutral controls; it is the atlas's fourth catalogue, linked by "changes",
  with scaffolds kept as versioned files [INT-8].
- **Another mixture-of-experts model,** for comparison [INT-9].

## User stories {#stories}

How the software is used, one story at a time.

1. **An agent study:** people-assessment scenarios with and without a reveal, as scripted runs;
   Study shows each tick's reading against the bands and the would-be actions; free play shows what
   the agent did with those states [STORY-1].
2. **One run:** sort Study's run list by ticks between the bands and open the top run [STORY-2].
3. **A sentence study:** sentence sequences with a fixed carrier, and references, in Study [STORY-3].
4. **The atlas:** a Claude analyst reads each node's dwell, neighbours and actions, and writes the
   node's report [STORY-4].
5. **Watching live:** `watch agent` in the MUD; in Watch each tick appears once saved [STORY-5].
6. **Steering:** steered and unsteered runs as two conditions on one timeline [STORY-6].
7. **Check the instrument:** reproduce the paper's per-run tank results in Study; every later story
   rests on this one [STORY-7].
8. **Compare the reading methods:** the carrier and the model's own words as two rows [STORY-8].
9. **Follow the reasoning:** open a tick in Watch and see where each lens's reading shifts, sentence
   by sentence [STORY-9].
10. **From a moment to the layers:** click a heatmap cell; the lens panels show that word's path
    [STORY-10].
11. **Hand a study to an analyst:** export its readings and events; a Claude analyst writes the
    report, its numbers re-checked [STORY-11].
12. **Create a new polysemy sentence set in the app,** from the contrast to a saved, validated lens
    [STORY-12].
13. **Find the right k per layer** with the suggestion, the k profile and your own choice
    [STORY-13].
14. **Build a kit for Winter Survival,** checking each lens is validated where it will be read
    [STORY-14].
15. **Visit as a guest:** `connect guest`, then `watch agent` [STORY-15].
16. **Join two lenses:** an overlap link proposed, attacked, voted on and accepted onto the map
    [STORY-16].
17. **Analyse a scaffold:** one scenario set run four ways, paired, from Claude Code [STORY-17].
18. **Check a finding by steering,** with random controls and a sweep of strengths [STORY-18].
19. **Build and test a scenario** in the builder and the simulator [STORY-19].

## Among other work {#related}

Claude surveyed 2025–2026 work and re-read it at the sources; Andrew accepted the survey with
Claude's final read of the design [DOC-17]. What it found:
- **What others have for gpt-oss-20b:** sparse autoencoders for the residual stream at every layer
  (Arditi), browsable on Neuronpedia; routing predicted from those features (RouterInterp); the
  residual stream split into a part the router reads and a part it ignores, with expert routes
  grouping tokens by function (Ye, Yuan and Sharkey); steering by switching experts (SteerMoE) and
  in directions the router can't see (RARE); probes on gpt-oss agents in games, and probe scores
  taken as the maximum over a reasoning trace.
- **Earlier work on the same pictures:** cluster flows across layers drawn as Sankeys (LayerFlow;
  Andrew's own Concept Trajectory Analysis, on GPT-2); per-token probe colouring of transcripts
  (Apollo); agents' beliefs tracked turn by turn against a game's ground truth by asking them
  (MafiaScope).
- **What the survey found nowhere else:** cluster flows and expert routes for the same tokens across
  every layer of a mixture-of-experts model; UMAP lenses validated on held-out scene families and
  compared fairly with raw space; many lenses read at once over every token of an agent's
  reasoning; an agent read tick by tick against staged ground truth, with its routing, in a text
  world; colour blending of label mixtures; a typed map of concept links built by agents who attack
  and vote, with every cited number re-computed.
- **So:** distinctive as a combination. The field moves fast, so getting results out early matters
  as much as the design.

Sources:
[Arditi's SAEs](https://huggingface.co/andyrdt/saes-gpt-oss-20b) ·
[Neuronpedia](https://www.neuronpedia.org/gpt-oss-20b) ·
[RouterInterp](https://library.sparai.org/reports/interpreting-mixture-of-experts-routing-through-sparse-autoencoders-z8khhk/) ·
[Ye, Yuan and Sharkey](https://arxiv.org/abs/2604.17837) ·
[SteerMoE](https://arxiv.org/abs/2509.09660) ·
[RARE](https://arxiv.org/abs/2608.21236) ·
[probes in multi-agent games](https://arxiv.org/abs/2609.03035) ·
[probe trajectories](https://arxiv.org/abs/2605.18549) ·
[alarm policies](https://arxiv.org/abs/2610.04575) ·
[LayerFlow](https://arxiv.org/abs/2504.10504) ·
[Concept Trajectory Analysis](https://sotaverified.org/papers/how-neural-networks-organize-concepts) ·
[Apollo's deception probes](https://www.apolloresearch.ai/research/deception-probes) ·
[MafiaScope](https://arxiv.org/abs/2607.10645)

## Open questions {#open-questions}

**Settled by experiment** [TIME-17, LENS-9]:
- How early and how accurately do the output reading, the scan and the carriers track a
  scenario's labels, tick by tick? This is the first agent experiment.
- Which reading mode works at keywords: a single token, a token collection or a scan?
- What neutral text should the scan compare against, and should it be per token or per kind of
  token?
- How is presence best measured, and does it separate absent from unresolved? First on planted
  synthetic states, then on runs.
- Does a lens still read the same way as ticks accumulate?
- Can free-play runs be compared with references at equal context length?
- Does a carrier work better as a user's question, or as the opening of the model's reasoning?
- Are there better automatic methods for choosing k?

More questions will come; the design stays flexible [TIME-17].

**Andrew's ideas, not yet decided:**
- a user interface in the MUD [MUD-9];
- giving the agent words marked as for measurement only [TIME-12];
- running agents in scenarios, alone or with people taking part, as the MUD's first job [MUD-2];
- controls that fold, and doing some of the work from the MUD [APP-3];
- letting users choose the LLM for Claude agents' work [GOAL-12].

## Requirements {#requirements}

Every requirement, by area, from `docs/design/requirements.yaml`. On the page the list is drawn
here, with each requirement's status and whether it is built.

<!-- requirements -->

## Rejected and retired {#retired}

What the design replaced, and with what:
- **The animal set's framing** as a contest between kinship and way of life, replaced by many ways
  of organizing animals and the ontology [SET-11].
- **One design document, with planned work in Claude Code's plan file,** replaced by the two
  documents and the plan in the plan-and-architecture document [ORDER-17].
- **The basin-era tools:** the temporal panel and its endpoints, the old sequence-capture route,
  the `/temporal` skill and the raw-axis endpoint, replaced by Study's timelines, Watch and saved
  mass-mean lenses [DATA-12]. The word "basin" for a lens's cluster gave way to "node".
- **The old view's four fixed six-layer windows,** whose edges cut flows, replaced by the all-layer
  view [APP-18].
- **A plain share of an axis in what the router reads,** which a random direction matches, replaced
  by the routing effect and router alignment [LENS-35].
- **Reading single words at the token after them** (proposed 2026-10-09 to remove the gap between
  one-token and split names): tested the same day and withdrawn, since it kept the gap and carried
  much less of the word [SET-6].
- **The old prototype MUD,** retired once everything worked in the new one [MUD-22].
- **The app's first two views, Layers and Build,** retired on 2027-01-01 once each of their jobs
  had a room: the observatory reads a lens and the lens workshop makes one, and the old addresses
  lead to those two rooms [ORDER-6, ORDER-30].
- **Layers' report cards as a requirement of their own:** the same cards are LLM analysis's
  requirement for Layers, so the duplicate was retired [APP-33].
- **Building the first four method changes with slice 2** (Claude's timing, 2026-10-11): replaced
  when Andrew moved them ahead, to be built while the machine is shared with other work
  [LENS-26, ORDER-20].
- **Attention's first proposal** (Claude's, 2026-10-19): a row of the words each item drew on,
  the words for the split card's analyst, recurring words, the words that pushed toward an
  expert, and the word-by-word parts recorded during capture. Withdrawn by Claude on 2026-10-20,
  after Andrew's questions and the tests, in favour of a lens on what attention writes and brought
  by attention; Andrew agreed on 2026-12-21 that none comes back (L35.4)
  [LENS-51 to LENS-53, APP-36, DATA-14].
- **Marking who wrote a split where both directions agree** (Claude's proposal, 2026-10-16):
  replaced by keeping the shares off the node card for now, as Andrew decided (L33)
  [LENS-47, LENS-48].

## Terms {#terms}

| Term | Meaning |
|---|---|
| **gpt-oss-20b** | the model studied: a mixture-of-experts (MoE) model with 24 layers |
| **token** | a piece of text the model reads as one unit: a word, part of a word or a mark |
| **layer** | one of the model's 24 processing steps; each reads every token's state and changes it. Charts write layers as L0 to L23 |
| **depth** | position among the layers, from L0 to L23; not time |
| **expert** | one of the 32 sub-networks in each layer; each token is sent to 4 of them |
| **attention** | the other step in each layer: it brings information from earlier tokens (and the token itself) into a token's state |
| **attention's write** | what attention adds to a token's state at one layer: the layer's output minus its input minus the experts' write. The experts' write is what the four experts add |
| **head** | one of attention's 64 parallel readers in each layer, each with its own weights over the earlier tokens |
| **sink** | a head's place to put weight on no token at all; gpt-oss learns one for each head |
| **expert route** | the experts a token is sent to, layer by layer: four in each layer, whose weights add up to 1. "Top-1" is the expert with the highest weight |
| **route** | a token's path through a lens's nodes, layer by layer |
| **pipeline** | a sequence of experts that many tokens follow through consecutive layers (the app's tab says "pipes") |
| **hub** | an expert that many different routes pass through |
| **expert fingerprint** | a 24 × 32 grid of how much weight each expert gets at each layer, for one population of tokens |
| **residual stream** | a token's state at a layer: 2,880 numbers that each layer reads and adds to |
| **neuron** | one of those 2,880 numbers |
| **agent** | gpt-oss-20b playing scenarios in the MUD |
| **Claude agent** | an LLM run that writes or analyses: an analyst, an AI scientist, an author; by default Claude, run with `claude -p` |
| **sentence set** | sentences written to vary some properties on purpose and hold the rest fixed. Older documents call it a probe set |
| **linear probe** | a simple classifier trained on the states to read a property; the ceiling the lenses are compared with |
| **designed axis** | a property a sentence set or scenario set varies on purpose, such as the sense of "tank" |
| **target word** | the word a sentence set is captured at |
| **carrier** | a fixed sentence containing the target word, added after a context so the word is read the same way every time |
| **site** | the one token a reading is taken at |
| **token count** | how many tokens a word splits into; a word that splits is read at its last token |
| **scene family** | items that share one setting; held-out tests leave whole families out |
| **held out** | kept out of a lens's fitting and used only to test it |
| **population** | a group of tokens or items read together, such as a node's members |
| **capture** | the model's stored states for a sentence set or a run: residual stream, expert outputs and routing |
| **session** | one capture in the data lake |
| **schema** | a saved clustering made before lenses existed; still readable |
| **grouping** | a way to divide items into clusters, in UMAP space or in raw space |
| **lens** | a saved, validated way to read states at one site, of one of two kinds |
| **UMAP** | a method that maps high-dimensional states to a few dimensions while keeping near neighbours near |
| **UMAP lens** | a lens that projects each layer's states with UMAP and clusters them |
| **Ward** | the clustering method the lenses use: it merges the closest groups step by step, so any number of clusters is a cut |
| **k** | the number of clusters at a layer |
| **PCA** | principal component analysis: the directions along which the states vary most |
| **AMI** | adjusted mutual information: how well the clusters match the designed classes, beyond chance (0 is chance, 1 is a perfect match) |
| **κ (kappa)** | agreement between predicted and true classes, beyond chance |
| **decoy** | a made-up axis with random values, used to set the level a score must beat |
| **Sankey** | a flow chart: at each layer a column of nodes, and bands showing how many items move between nodes |
| **node** | one cluster of a UMAP lens, at one layer |
| **split point, branch, edge** | an edge is one band of a Sankey, between a node and a node of the next layer; a split point is a node whose items go on to two nodes or more at the next layer, and each edge leaving it is a branch |
| **expert node** | the tokens sent to one expert at one layer and rank: a node of the expert Sankey |
| **brought by attention** | an item whose expert at a layer would be another without what attention added to that item in particular at that layer |
| **mass-mean lens** | a lens that is one axis per layer, from one class's average state to the other's |
| **class** | one of the categories a lens separates |
| **reading** | what a lens gives for one state: a node, or a position on the axis (the class averages sit at −1 and +1) |
| **lens kit** | the lenses chosen for a scenario set |
| **keyword** | a word from the scenario's MUD commands at which a kit lens is read in the agent's output |
| **scan** | reading every token of a text through a lens, each compared with how the same token reads in neutral text |
| **lens catalogue** | the validated lenses built so far, starting with about twelve |
| **scenario** | a situation the agent plays in the MUD |
| **staged scenario** | a scenario of multiple-choice stages, with known labels at each stage |
| **world** | a free-form scenario with its own engine; Winter Survival is the first |
| **mini-world** | a starting situation played on a world's engine, with exit conditions |
| **scenario set** | scenarios designed together for a study, versioned, in the scenario library |
| **run** | one agent playing scenarios, or one sequence of sentences in a sentence study |
| **tick** | one agent turn: an observation, the model's reasoning, its action |
| **output, action** | the final text the model writes in a tick, which the runner sends to the MUD as its command |
| **reasoning stream** | the model's own reasoning text in a tick (gpt-oss's analysis channel) |
| **runner** | the backend's agent loop: it plays the model through scenarios in the MUD and captures its states |
| **ordering** | what a sequence of readings steps through: context steps, ticks, or reasoning steps inside one tick |
| **scaffold** | text that guides how the agent reasons, such as a system prompt, a persona or a planning prompt |
| **steering** | adding a direction to the model's states during a run, to push them toward a class |
| **ablation** | removing a direction from the model's states, to see what depends on it |
| **condition** | whatever differs between runs of the same set |
| **references** | runs whose label never changes, read with the same lens, showing where each class's readings sit at each point |
| **band** | the range holding most of one class's reference readings at one point |
| **presence** | whether a lens's concept is represented in a state at all |
| **position** | which class a reading leans to, and how far |
| **scripted run** | an agent run whose actions follow a fixed script |
| **free play** | an agent run in which the model chooses its own actions |
| **would-be action** | in a scripted run, the action the model writes at a tick: recorded, not played |
| **study** | a research question with its sets, runs, lenses, analyses and findings, kept as files in the repo |
| **ledger** | a study's list of ideas, each with its experiment and finding |
| **showcase** | a short published page and figure showing what a slice made possible |
| **phase, slice** | a phase is one unit of planned work in the plan-and-architecture document; a slice is a phase that adds a usable piece of the software and ends with a showcase |
| **atlas** | catalogues of nodes, experts, routes and analysed scaffolds, each entry with a written report |
| **paradigm** | the accepted findings, drawn as a map |
| **room** | one of the app's places, each with its own colours and tools; Claude proposes a room of the same name in the MUD for each |
| **requirement** | one numbered decision, idea, view, proposal or open question in `docs/design/requirements.yaml` |
| **the two documents** | this design-and-requirements document and the plan-and-architecture document |
| **the paper** | Andrew's context-shift paper (`docs/studies/context_shift/`) |
| **Scaffold Dynamics** | the MUD's name |
| **the institute** | the MUD's own rooms (the rooms of the floor plan), as distinct from its scenarios |
| **MUD** | a text world played by typing commands; here it runs on Evennia, a Python framework for such worlds |
| **subagent** | a helper agent that Claude Code starts on its own during a conversation |
| **`claude -p`** | Claude Code run from a script, without a conversation: how Claude agents run |
| **Docker** | a tool that runs a program in its own container, with everything it needs |
| **FastAPI, React** | the backend's web framework (Python) and the app's interface library (TypeScript) |
| **GPU** | the graphics card the model runs on |
| **repo, git** | the project's files under version control (git), published on GitHub |
| **localhost** | the user's own computer, as a network address |
| **WSL** | Windows Subsystem for Linux, where the project runs on Andrew's Windows machine |
| **hash** | a short fingerprint of a file's contents, which changes if the file changes |

## Changelog {#changelog}

- **2026-10-07:** the design drafted from Andrew's own words as `docs/DESIGN.md`, reviewed with him
  part by part.
- **2026-10-08:** approved, with Claude's final read accepted and its recommendations written in.
- **2026-10-08 to 2026-10-11:** slices 1b and 1c added, and Andrew's form answers (L16 to L29)
  written in.
- **2026-10-11:** this document drafted from the requirements list, with the rooms proposed (L30);
  checked by three independent audits and two readability reviews before Andrew's first read, and
  their fixes applied.
- **2026-10-16:** the four method changes and the attention-and-experts shares moved ahead in the
  order of work; the attention-and-experts study done, and how the node card reads its shares put
  to Andrew (L33).
- **2026-10-18:** Andrew's layout for the institute (L30) written in, with Claude's rooms revised
  around it and four follow-up questions (L34); L33 rewritten after his questions about attention,
  with Claude's recommendation changed.
- **2026-10-19:** Andrew's decisions and question on attention written in, with Claude's proposal
  for it in seven parts (L35), tested first without the model.
- **2026-10-20:** Andrew's answers written in: who writes each split stays off the node card (L33);
  the rooms approved, with the departments' studies, the meeting room's purposes and the stages
  (L34); a robot, polishing passes with a map, and as ideas out-of-service stairs and characters for
  the non-player characters (his note on L31), with Claude's first map of the institute; Winter
  Survival after OpenLLMRI's roadmap (L36); the superseded documents archived (L32). Attention in
  the analysis reworked after his notes and a held-out test of a lens on attention's write, with
  four new cards (L35.1 to L35.4); his attention Sankey over the population recorded as an idea
  [LENS-57]; Claude's first attention proposal withdrawn. The four tuned lenses scored again on
  five test draws, the last of the re-scoring after the method changes [LENS-21].
- **2026-10-22:** Andrew's answers to L38 and L37 written in: the new app's plan approved and
  started; the greeter an AI with a form; the stairs to a closed floor; the polishing passes from
  Claude's first map, whose layout file and map are built; Winter Survival after slice 6. The study
  of whether the UMAP lens beats raw space set aside [ORDER-23].
- **2026-10-24:** the second polishing pass: Andrew's rules for the layout written in (one floor
  preferred, two at most; today's rooms kept; the public rooms by the entrance), with Claude's four
  drafts and suggested rooms.
- **2026-10-27:** the floor plan approved after Andrew's corrections: the scaffold studio kept and
  the other suggested rooms dropped (the calibration lab folded into the lens workshop by Claude),
  the simulator folded into the simulation rooms, the library for our papers at the front, the
  departments together along the back. Later the same day, the shell built (step 2), then the MUD's
  rooms (step 3): the institute built from the layout file, the departments' boards, and moving
  rooms both ways, from the MUD to the app and back.
- **2026-10-28:** the AI scientists shaped by Andrew: many views per department, taking turns, a
  cold storage room, a bank of guests, every view labelled, discordant studies last; Claude's card
  format agreed, and the roster's rules approved with the step 4 plan; a new section,
  [The AI scientists](#scientists), and the cold storage room added to the floor plan.
- **2026-12-20:** the observatory built, the new app's room for reading a lens across its layers,
  beside Layers; the greeter named Index and the floor plan kept, both handed to Claude.
- **2026-12-21:** the observatory's 3-D view given room and each cluster marked in it, after
  Andrew's first look; the room read by two critics over two rounds and mended (neither gate passed
  its bar). Andrew's answers to L41, L42 and L43 written in: the room kept as built; how the plots
  are meant to be read [PRIN-17]; a class shown alone from the legend and the terminal folded on
  opening, both to build; the critics' other suggestions handed to Claude, with its verdicts (L44);
  the labelling approved, with a vocabulary run on single words first (L45), views narrowed by
  category, PCA and other groupings as lenses, and an agent free to tinker. Later the same day his
  answers to L44 and L45: Claude's picks from the critics' suggestions kept, all of them; the
  vocabulary set at about 3,000 words in the shape proposed; the model loaded for its capture once
  the set has passed its audits; PCA and the other groupings as lenses with the lens workshop. One
  question added for the seven particulars of the two changes he chose (L46). The network of
  latent space built in the backend, with a question on the nodes where pipelines meet (L47).
  That night his answers to L46, L47 and L35: the seven particulars kept; the meetings listed
  beside the hubs (built at once); the lens on what attention writes and the share brought by
  attention to be built with the observatory; the withdrawn attention parts left out; and
  blocking attention handed back to Claude to think through, which it did (L48). A question
  added for where the two attention parts go in the order (L50). The network of latent space
  shown in the observatory [ROOM-35]: chips for the cluster pipelines, a side of the Pipes and
  hubs tab for each network, one summary in every hover, and a table of clusters against experts;
  a question added for its ten particulars (L49).
- **2026-12-22:** Andrew's answers to L48, L49 and L50 written in: blocking attention kept as
  Claude thought it through, in slice 8 with the plain comparison first and swapping beside it;
  the ten particulars of the network in the observatory kept, all of them; and the two attention
  parts placed after the labelling's observatory steps and before the vocabulary set. Views
  narrowed to chosen values built in the observatory [APP-38, ROOM-36]: an "Items" control in
  the bar, the choice kept in the address, and both charts, the 3-D view and the tables counted
  again for the kept items; two questions added, for its twelve particulars (L51) and for
  whether the backend may narrow too (L52). That evening, on Andrew's word: the analysts' test
  run again (Sonnet 5.5 passed, Opus 5.5 did not, on a decoy that turned out to hold a real
  pattern and is corrected), the first card on the network of latent space written on the tank
  lens, and the skill files brought up to date. The plan for the two attention parts written,
  with three questions for it (L53 to L55). Later that evening Andrew said yes, in chat, to the
  four things Claude had asked: the three cards L53 to L55 are answered by it and taken off the
  open list (the plan as written, the row above the 3-D view, the framing and the tank
  sentences); Opus's test is run again; the backend's list of view fields gains `keep`, so a
  `show` command carries a narrowing; and the backend's check on GitHub names the image it last
  passed on. That night the two attention parts were built
  [LENS-55, LENS-56, LENS-57, APP-37, ROOM-37]: attention's write as a third thing a lens is
  built on; the attention row in the observatory; what attention brought on the expert's card,
  its hover and in the reports' evidence; and the table crossing any two of the three views.
  Their nineteen particulars are
  numbered 52 to 70 and put to Andrew in one card (L56). Building it showed that at rank 1 an
  item's own attention mostly changes the order of its four experts, not which four they are,
  and the card says both. L52 reworded, since the attention parts were built without the
  backend's own narrowing.
- **2026-12-23:** Andrew's answers to L51 and L52 written in: the twelve particulars of the
  view narrowed to chosen values are kept, and the backend may narrow too, as a step of its own
  before the vocabulary set. That step's plan written (`docs/plans/backend-narrowing.md`) and
  put to him (L58). The vocabulary set started [SET-31]: its outline of 64 kinds and 300
  families fixed as Claude's proposal, a sample of 350 words written and audited, and the shape
  put to him before the rest is written (L57). L56 is still open.
- **2026-12-25:** Andrew's answers of 2026-12-24 to L56, L57 and L58 written in, each one Claude's
  recommendation: the nineteen particulars of the attention row and what attention brought are
  kept; the rest of the vocabulary set is written as shown; the backend's narrowing goes ahead by
  its plan. In chat he allowed the repair to the studies list, which answered with an error on a
  clone without the lake; it is made. The backend's narrowing built the same day, in five steps,
  with no agent and without the model [APP-38, ROOM-36]: a lens's view can be cut down to the
  kept items, four routes take the choice, and the app asks the backend where it counted by
  itself or said it could not. Two of the narrowed view's particulars changed with it (46, 48)
  and were put to him (L59); he answered the same day and kept both as built. He also said the
  commits may be pushed as the work goes; the eight local ones are pushed. The vocabulary set's
  other 2,650 words written the same day, and "What the sample showed" rewritten as what the
  whole set showed: the audit passes on all 3,000 words, and six of 100 drawn words had a common
  second use and were replaced [SET-31].
- **2026-12-26:** the new app's step 7, the lens workshop, planned on Andrew's word and put to
  him before anything is built: everything in Build in a room, as a list of lenses beside a bench
  for the chosen one [ROOM-38], and the new kinds of lens as its second part [LENS-58]. Four
  questions are open on it (L60 to L63).
- **2026-12-27:** Andrew's answers to L60, L61, L62 and L63 written in, each one Claude's
  recommendation: the room is built as planned, with the one word in the backend; a list of
  lenses beside a bench, with the two removals; PCA, spectral and k-means after the room's walk;
  the layers at a glance as one more step [ROOM-38, LENS-58, ROOM-34]. His note with them adds
  that no approach is set aside yet and one is shown at a time [LENS-60], that lenses are read
  elsewhere too [LENS-61], and that agents are the main users [LENS-59]; the app is laid out for
  ordinary desktop screens [APP-39]. Building begins with the plan's first step.
- **2026-12-27:** the lens workshop's room written in as built and walked the same day
  ([the workshop](design.md#workshop)), with three particulars decided while building; two
  questions put to Andrew: whether Build's charts may follow their box as the room's do (L64), and
  what becomes of the plan's six small throwaway lenses (L65) [ROOM-4, ROOM-38].
- **2027-01-02:** slice 2, capture and jobs, is planned (`docs/plans/slice-2.md`); nothing is
  built. Three questions put to Andrew: whether it is built as planned, without the model, with
  one sitting for the checks that need it (L100); whether the MUD's address is built now or with
  hosting (L101); and the leftovers' list, with six more pictures on it (L102)
  [ORDER-7, DATA-13, MUD-19].
- **2027-01-02:** Andrew's answers on slice 2's cards written in. The MUD's address is built
  with hosting, later (L101) [MUD-19, MUD-20]. The leftovers go, the README's six pictures of
  the old pages included (L102) [DATA-13]. On the card about building it (L100) he asked which
  programs hold the graphics card: the Windows desktop does (2.7 GB of it), and no session.
  With that comes a correction of Claude's: the model's load was never tried on 2026-12-26, so
  that it would not fit was an estimate. The go-ahead is put to him again with one try at
  loading the model first (L103) [ORDER-7, DATA-8].
- **2027-01-02:** slice 2 is approved. Andrew's answer to L103, given in chat: one try at
  loading the model, at a time when the machine is not busy, and then the build. The try was
  made once and the model did not load: Windows ran short of memory as WSL read the model's
  files, and the try's own guard stopped it; the card gave no error, and whether the whole
  model fits beside the desktop is still untested (`docs/slice-2.md`, the entry of 10:08). So
  the slice is built as planned, without the model, and its checks that need the model run in
  one sitting on his word [ORDER-7, DATA-8].
- **2027-01-02:** slice 2's design is written (`docs/plans/slice-2.md`, the section
  "Designed"): the recipe's fields, the file of each pass's token ids, how a place is named and
  how a lens names the one it reads, the writer, the lane inside the backend, the jobs'
  requests and replies. It keeps the plan's steps and finds three places they need that the
  plan's list of opened files left out; they are put to Andrew (L104) [ORDER-7, DATA-9, DATA-10].
- **2027-01-01:** the old Layers and Build pages are retired, the new app's last step
  (`docs/plans/new-app-step-13.md`). Andrew had it planned and carried out without the plan
  shown to him first, and walks the whole app afterwards; that answers the card on his own
  walk (L99), which comes off [ORDER-30]. The app opens on the entrance hall, the bar's one
  link is Institute, and the old addresses lead to the observatory and the lens workshop with
  the view kept [ORDER-6]. In the polysemy lab, `lens show` of a mass-mean axis opens the lens
  workshop. A room that is left ends the reads its page still has out [APP-42]. The lab's
  second name for its lens is gone from the lab's file, the backend and the MUD. Every walk
  was then run whole at both window sizes on one commit, and every room pictured again.
- **2027-01-01:** the five changes from the walk's two cards are built, each with a test
  written first and pictured before and after: the entrance hall's line on what the MUD is
  [ROOM-47] and its map across the pane's full width [ROOM-46]; the observatory's list of
  sentences holding the lens's own, with the capture's count beside [APP-40]; the note above
  the 3-D picture shown whole, or only its start, or not at all [APP-41]; and every room's
  page listing its doors as links, with a menu on the room's name in the bar for the three
  rooms that keep no header [ROOM-48]. A department's own list of doors is removed, as
  planned. Every walk was then run whole at both window sizes on one commit. A left room's
  requests still go with the retirement [APP-42].
- **2027-01-01:** Andrew's answers on the walk's two cards written in (L97, L98), every part
  as recommended. Five parts change the app and are approved, not built yet: the entrance
  hall's map across the pane's full width [ROOM-46], one line there on what the MUD is
  [ROOM-47], doors as links on every room's page [ROOM-48], the observatory's list of
  sentences holding the lens's own [APP-40], and the note above the 3-D picture shown whole or
  not at all [APP-41]; their plan is `docs/plans/walk-cards.md`. A left room's requests go
  with the retirement [APP-42]. The two cards come off, and the walk's records are written:
  its report ends with what was not tested and a route for his own walk, which has its card
  (L99) [APP-39].
- **2027-01-01:** one agent on Opus read the whole app cold, from a picture of each room at
  both window sizes (the walk's step 5, by the answer to L96), and listed 48 points. Each was
  checked against the app, and the list with its verdicts is
  `docs/testing/critics/whole-app-cold-reader.md`. Five small faults are mended, each with a
  test written first: the strip of layers' last chip at 1280, four sentences of the simulation
  rooms, the hint on a lab's greyed capture picker, and a line the cold storage room said
  twice. Three things that would change a screen are put to Andrew as one card in three parts
  (L98): the size of the names on the entrance hall's map, saying once what the MUD is, and
  doors as links on every room's page [APP-39].
- **2027-01-01:** the small faults the walk of the whole app found are mended (its step 3),
  each with a test written first: the bar along the top at 1280 (the pickers narrow first, the
  item count and the room's name stay whole), the terminal's second connection, a board's
  dates (the viewer's own day), two charts of the lens workshop (room for their legends, a
  title in two lines) and two lines of the skills. Three things that are more than a small
  mend are put to Andrew as one card in three parts (L97): what the list of sentences holds
  with nothing picked, the note above the 3-D picture when there is no room for it, and when
  to drop the requests of a room that was left [APP-39].
- **2026-12-31:** Andrew's three answers on the walk of the whole app written in, each as
  recommended: it goes ahead as planned (L94); the small faults it finds are mended in the
  same step, each with a test first and, where it shows on a screen, a picture before and
  after (L95); and one agent on Opus reads the whole app from its pictures with no guide,
  once (L96). The three cards come off [APP-1, APP-6, ORDER-6, APP-39].
- **2026-12-31:** the walk of the whole app planned (the new app's step 12), with three
  questions put to Andrew: whether to go ahead (L94), whether small faults the walk finds are
  mended in the same step (L95), and whether one agent reads the whole app from its pictures
  with no guide (L96). Nothing is built [APP-1, APP-6, ORDER-6].
- **2026-12-30:** Andrew's two answers written in. A description no longer says the exits
  over again: the 23 texts, the guide's rule on doors and its samples, and the layout's test
  changed with it [ROOM-45]. The card on the first pass is taken off: he reads the texts at a
  time of his own. The fault in which two walks close together pull the character back a room
  is mended now, as a small step of its own (L93) [ARCH-12, ROOM-9].
- **2026-12-29:** Andrew's answers on the descriptions' four cards written in: the plan
  goes ahead, with colour in the MUD's text for a room and with the rooms' descriptions
  drafted by one agent on Sonnet and reviewed by another (L87); the voice is between a
  pictured place and a plain account, without the mannerisms of AI writing (L88); the
  characters as recommended (L90). The card on where the app shows a description (L89) could
  not be followed and is asked again in plain words, with pictures, as L91. The page builder
  gains pictures in a card [ROOM-41, ROOM-42, ROOM-43, MUD-41].
- **2026-12-29:** the descriptions built as far as the first pass: a room's description from
  the layout file to the MUD's look, folded and in colour; the guide; a first draft for every
  room, drafted and reviewed on Sonnet and checked by Claude; a page of their own for the
  passes, with the eight draft cards. The first pass is put to Andrew as L92
  [ROOM-41, ROOM-42, ROOM-43, MUD-41].
- **2026-12-29:** Andrew's answers on the library's two cards (L85, L86) written in, both as
  Claude recommended:
  the first shelf is kept as chosen, and the MUD library's commands keep their names
  [ROOM-39, ROOM-40]. The descriptions' step planned ([the plan](plan.md#step-11)), with
  four questions put to him (L87 to L90): the plan itself, the voice of a room's
  description, where the app shows it, and what the step does with the characters [ROOM-19].
- **2026-12-29:** the library written in as built and walked the same day
  ([the rooms](design.md#rooms)): its shelf of twelve pieces with their digests, its page, the
  backend's four read-only routes, and the MUD library's three commands with the page
  following. Its particulars decided while building are listed in the report for Andrew's
  look; the first shelf (L85) and the commands' names (L86) stay open [ROOM-5, ROOM-39, ROOM-40].
- **2026-12-29:** Andrew's answers to the three cards about the library (L82 to L84) written
  in, each with a note. The library is built as planned and is wider than the plan had it: a shared shelf of papers, findings,
  guides and other writing for the AIs and for people, other authors' work included, laid out
  by the areas of each field for every team; its first shelf is two papers written here and
  ten pieces of mechanistic interpretability; the MUD has a text way to it, with sections
  that the page follows [ROOM-5, ROOM-39, ROOM-40]. Research agents filling it and a map of
  concepts go on the roadmap [ORDER-29]. Two questions put to him from revising the plan: the
  first shelf as Claude chose it (L85) and the MUD commands' names (L86).
- **2026-12-29:** three questions put to Andrew from planning the library (L82 to L84): the
  plan itself, what goes on the first shelf, and a shelf in the MUD's library [ROOM-5].
- **2026-12-29:** the simulation rooms' page written in as built and walked the same day
  ([the rooms](design.md#rooms)): one page for the seven rooms, with the scenario library, the
  agent's runs and the sheet of what is chosen beside the terminal, a department's own first,
  and two buttons that type a scenario's play lines. Its particulars decided while building are
  listed in the report for Andrew's look [ROOM-7, MUD-24, ROOM-15, ROOM-12].
- **2026-12-29:** Andrew's answers to L79, L80 and L81 written in (given in chat, the cards'
  forms left empty: Claude's recommendation for each): the simulation rooms are built by
  their plan, the backend opened for the read-only routes that serve the scenario library and
  the agent's runs; a department's own simulation room shows the whole library and every run,
  its own first and marked; a scenario's sheet has buttons that type its two play lines, a
  whole set staying typed by hand [ROOM-7, MUD-24, ROOM-15, ROOM-12].
- **2026-12-29:** three questions put to Andrew from planning the simulation rooms (L79 to
  L81): the plan itself, what a department's own simulation room shows, and whether a
  scenario's sheet has buttons that type `play` and `agent play` [ROOM-7, MUD-24].
- **2026-12-29:** the departments' pages and the polysemy lab's page written in as built and
  walked ([the rooms](design.md#rooms)); the report lists seventeen particulars decided while
  building, each waiting for Andrew's look [ROOM-15, ROOM-21, ROOM-14].
- **2026-12-29:** Andrew's answer to L78 written in (given in chat with the hand-over, the card's
  form left empty: Claude's recommendation): the MUD is opened for the lab's own `lens`
  commands and their test, and nothing else in it. A lens with nodes is shown without a page
  named, so the app keeps it on the lab's page when that page is open; `lens` on its own names
  the saved lens the lab opens [ROOM-21, APP-21, MUD-11].
- **2026-12-28:** one question put to Andrew from building the polysemy lab's page (L78): whether
  to open the MUD for the few lines that make the lab's own `lens` commands open on the lab's
  page and name the saved lens [ROOM-21, APP-21].
- **2026-12-28:** Andrew's answers to L75, L76 and L77 written in: the departments are built by
  their plan, the backend opened for the one read-only route that serves a lab's settings; a
  department's "recent results" board lists the newest lenses of its studies, with their dates
  and held-out scores; the polysemy lab opens the saved lens `tank-k5-n15`
  [ROOM-15, ROOM-21].
- **2026-12-28:** the new app's next step, the departments, planned and put to Andrew before
  anything is built (`docs/plans/new-app-step-8.md`), with three questions: whether to go ahead
  (L75), what a department's "recent results" board lists (L76), and which lens the polysemy lab
  opens (L77) [ROOM-15, ROOM-21].
- **2026-12-28:** the observatory's window of layers mended, by the plan Andrew's answer to L74
  opened. The cause was named from a record: the room's own jump down to the attention row cut
  its sideways glide short, and the room then wrote the place where the charts stopped into the
  address. The reader's own input in the charts' area now says whose scroll it was. Ten new unit
  tests, two new checks in the room's walk; the report is
  `docs/testing/reports/observatory-window-mend.md` [APP-18, APP-37].
- **2026-12-28:** Andrew's answer to L74 written in: the observatory's window of layers is
  mended now, as a small step of its own in the app. Its plan is
  `docs/plans/observatory-window-mend.md`; nothing else in the app is opened by it [APP-18, APP-37].
- **2026-12-28:** one question put, L74: the observatory's window of layers can slip on a busy
  machine (a fault in the charts' scroll handling of 22 December, found by the walk at the
  closing below and left as found) [APP-18, APP-37].
- **2026-12-28:** the plan for the two new lens sources closed. The `/cluster` skill has an
  operation for a lens of designed values, each of its commands run as written; three first
  lenses stand on the whole tank capture (the label by mass-mean and by logistic regression, the
  register by mass-mean) and give the numbers calculated before the plan at every layer; the
  compare chart marks such a lens's line with diamonds; the observatory's walk reads the kept
  lenses [LENS-62, LENS-63, LENS-59].
- **2026-12-28:** a lens of designed values opened in the observatory, built and walked at both
  sizes: its own group in the lens list, what a node is, no reports or marks asked of it, the
  3-D view's line, and no build offered from it in the attention row; the old Build and Layers
  pages pictured with one, none of their files touched [LENS-62, LENS-63, LENS-61].
- **2026-12-28:** Andrew's answer to L73 written in, Claude's recommendation: the answer to
  L72 is kept, so the old Build page is left as it is with a lens of designed values, none of
  its files touched [LENS-62, LENS-63].
- **2026-12-28:** lenses of designed values built into the lens workshop and walked at both
  sizes: the third approach and its form, the list's group, the bench's results and readings,
  the compare chart's line [LENS-62, LENS-63, LENS-60].
- **2026-12-28:** every route that reads a lens works on a lens of designed values or refuses it
  with the reason; the backend's part is finished [LENS-61].
- **2026-12-28:** the two new lens sources built in the backend (the build as a job, the lens's
  record, readings at once), their numbers on the tank capture equal to those measured before
  the plan; not yet in the app [LENS-62, LENS-63, LENS-59].
- **2026-12-28:** the two new lens sources' reading and design step done; nothing built. The
  design is in their plan. One question put to Andrew (L73): the old Build page with such a
  lens, read more closely than L72's card said [LENS-62, LENS-63, LENS-61].
- **2026-12-28:** Andrew's answers to L71 and L72 written in, each Claude's recommendation: the
  two new lens sources go ahead as designed, with nodes and flows and the lens's own items
  placed by their held-out answers, and the old Build page is left as it is. The backend is
  open for these two sources only; building begins with the plan's reading and design step.
  One open card is left, the standing last question (L25) [LENS-62, LENS-63].
- **2026-12-28:** the two new lens sources planned as one family, with the numbers a calculation
  on the tank capture gave for each; nothing built. Two questions put to Andrew: whether they go
  ahead with nodes and flows or in a smaller form (L71), and what the old Build page does with
  them (L72) [LENS-62, LENS-63].
- **2026-12-28:** the lens workshop's plan closed with the walk run whole and the closing report
  for the new kinds of lens; nothing in the design changes. The throwaway lenses stay in the lake
  until Andrew removes them himself [LENS-58].
- **2026-12-28:** logistic regression joins the sources a lens can be made from (Andrew), planned
  with the mass-mean lens with one axis per value [LENS-63, LENS-62].
- **2026-12-28:** the first lenses of the new kinds built on the whole tank capture, validated,
  put beside its UMAP lens in the workshop and opened in the observatory: five lenses, one of
  each new kind, and a tuned PCA lens [LENS-58, LENS-60]. One bug mended on the way: a chart left
  blank after its box was taken away and put back (the compare panel with every lens unticked,
  then one ticked). The new kinds of lens are built; the throwaway lenses' removal and the
  closing report follow.
- **2026-12-28:** a mass-mean lens's entry in the lens list stops carrying UMAP and Ward
  settings it never used, on Andrew's word of the same day: its settings are served empty, and
  its record is written without them [LENS-61]. One function in the backend; no screen changes.
- **2026-12-28:** the `/cluster` skill's lines for the new kinds of lens written, with a worked
  example of three approaches on one capture, and every command it gained run as written
  [LENS-58, LENS-59, LENS-60]. Nothing in the app or the backend changed.
- **2026-12-28:** Andrew's answer to L70 written in (given with the hand-over: Claude's
  recommendation): Build's note on choosing k by levels keeps its added words
  [LENS-58]. One open card is left, the standing last question (L25).
- **2026-12-27:** the workshop's form and the labels built for the new kinds of lens, and
  walked: the form builds and tunes a lens of any reduction and grouping, one of each in view at
  a time [LENS-58, LENS-60]; whatever reads a lens asks it what it answers and names its own
  reduction [LENS-61]. The axes analysis now serves the lens's own rows under `nodes`, where it
  said `umap`. One question put to Andrew after it, found in the step's pictures: a second line
  of the old Build form changed with the backend's list, its note on choosing k by levels
  (L70).
- **2026-12-27:** the step that changes everything reading a lens built in the backend:
  validation, tuning, readings, routes, the axes analysis, node details and the reports' evidence
  ask a lens what it can answer, so a lens of any reduction and grouping goes through each
  [LENS-58, LENS-61]; the raw-space comparison is worked out by the exact PCA, and a validation,
  a search and the axes analysis name the method that made their lines [LENS-5]. The statuses in
  "Kinds of lens and grouping" say so. Nothing in the app showed it until the form's step.
- **2026-12-27:** Andrew's answer to L69 written in (given in chat: Claude's recommendation):
  Build's line under "Grouping and site" keeps naming all three groupings [LENS-58]. One open
  card is left, the standing last question (L25).
- **2026-12-27:** the groupings step of the new kinds of lens built (spectral and k-means beside
  Ward; the plan's run log has the checks) [LENS-58]. One question put to Andrew with it: the old
  Build form's line under "Grouping and site" now names all three groupings, because it prints
  the backend's list; keep it, or put the old line back for Build (L69).
- **2026-12-27:** Andrew's answers to L67 and L68 written in (given with the night's hand-over:
  Claude's recommendation on both). A validation's raw-space comparison uses the exact PCA from
  now on and says which method made its lines [LENS-5]; a mass-mean lens with one axis per value
  is planned as a small step of its own after the new kinds of lens [LENS-62]. One open card is
  left, the standing last question (L25).
- **2026-12-27:** the new kinds of lens designed, in the plan's reading step: the backend's lens
  code read whole and three short probes run on the tank capture; nothing built. The lenses
  section says what was designed [LENS-58, LENS-61]. Two questions put to Andrew: whether a
  validation's raw-space lines move to the exact PCA, after the reading found a seed's noise in
  them (L67) [LENS-4, LENS-5], and whether a mass-mean lens with one axis per value is planned
  as a step of its own (L68) [LENS-60].
- **2026-12-27:** Andrew's answer to L66 written in (given in chat: Claude's recommendation,
  which was to build both small additions to the layers at a glance); both built and walked the
  same night ([the workshop](design.md#workshop)), with Claude's particulars. One open card is
  left, the standing last question (L25) [ROOM-34].
- **2026-12-27:** Andrew's answers to L64 and L65 written in, each one Claude's recommendation:
  Build's charts keep following their box, and the six throwaway lenses stay until the lens
  workshop's plan is finished, then go. The layers at a glance written in as built and walked
  ([the workshop](design.md#workshop)), with Claude's particulars; one question put to him, on
  two small additions to it (L66) [ROOM-34, ROOM-38].
- **2026-12-26:** the vocabulary set read whole for second senses, family by family, by Claude
  in the main conversation: 131 words with a common second use replaced (29 nouns, 70 verbs, 31
  adjectives, one adverb), the line drawn written into the set's guide as Claude's judgment,
  and "What the whole set showed" brought up to date. The audit passes again [SET-31].

## Decision log {#decision-log}

Every decision, by date, paraphrased. Each requirement holds its own date and source.
- **2026-10-04:**
  - one repo and one MUD [MUD-1], with the institute's rooms [MUD-11];
  - the goal and its tools [GOAL-1, GOAL-2];
  - the AI scientists designing sets and scenarios, in teams, with a voted paradigm
    [GOAL-7, ATLAS-5];
  - clustering from the polysemy lab [APP-21]; an app that takes commands [APP-34];
  - later, an Ideas workspace, with an existing idea-tracking engine moving in [APP-8];
  - replaying runs in a scenario room [MUD-8]; a Mudlet package later [GOAL-9];
  - the lake not copied wholesale [DATA-1]; the neurons behind clusters [LENS-29].
- **2026-10-06:**
  - the research-software review before the pilot, and the lens catalogue first
    [ORDER-16, GOAL-13];
  - records as files in the repo [DATA-5];
  - the two instruments, a lens as a model, UMAP preferred once it holds up
    [PRIN-2, PRIN-6, PRIN-5];
  - three reading modes [LENS-42]; Sankeys from both instruments compared [LENS-14];
  - k per layer [LENS-2]; raw-space groupings [LENS-4]; more visual channels [APP-22];
  - always MoE, and LLM analysts [PRIN-10, PRIN-11];
  - the atlas and the paradigm [ATLAS-1]; lens kits and people assessment [LENS-37, LENS-38];
  - what comes with each split [LENS-30, LENS-31, LENS-32, LENS-33];
  - friend/foe v3 after the lens core, and the lens core before the pilot [ORDER-3, ORDER-9];
  - the six kept sessions [DATA-1]; the polysemy lab's clustering [MUD-11];
  - the names Winter Survival and Scaffold Dynamics [MUD-21];
  - datasets never written by subagents [SET-28].
- **2026-10-07:**
  - the goal restated, with monitoring agents as what the paradigm makes possible [GOAL-1, GOAL-3];
  - the in-between-state question belonging to the context-shift study [TIME-16];
  - researchers connecting by default to Scaffold Dynamics [GOAL-8];
  - Claude agents run by the backend [GOAL-11];
  - the principles [PRIN-1 to PRIN-16];
  - every lens with an agreed report [LENS-43]; the coherent model as the hard part [ATLAS-4];
  - the old prototype retired [MUD-22];
  - the clustering form, and k by hand or automatically [ORDER-4, LENS-7];
  - a UX pass [ORDER-18]; the builders [BUILD-6, BUILD-7];
  - one design document with a web view [ORDER-17];
  - the time design: the orderings, the rules, the output reading, the scan, carriers, presence
    and position, references [TIME-1, TIME-3 to TIME-6, TIME-8, TIME-13 to TIME-15];
  - kits per scenario set [LENS-37]; building lenses separate from using them [LENS-1];
  - design approved before building [PRIN-15]; researchers' rooms [MUD-13];
  - one run per set [SET-27];
  - the details of lenses, validation and comparison
    [LENS-5 to LENS-8, LENS-10, LENS-11, LENS-15, LENS-16];
  - LLM analysis wherever it helps [LLM-1, LLM-2, LLM-5 to LLM-16];
  - runs started in the MUD or through Claude Code [MUD-15];
  - the workspaces and screen rules [APP-7, APP-9 to APP-17], Watch
    [WATCH-1 to WATCH-7, WATCH-9 to WATCH-15] and Layers [APP-18, APP-23];
  - expert weights as the model's own [APP-19]; the retirements [DATA-12];
  - the atlas's node dynamics and map [ATLAS-3, ATLAS-6, ATLAS-9];
  - conditions, fair comparisons and interventions [INT-2, INT-4 to INT-6, INT-8];
  - the stories [STORY-1 to STORY-19]; the order of work [ORDER-1], with slice 4's contents
    [ORDER-10].
- **2026-10-08:**
  - Claude's final read accepted, its recommendations adopted, the name kept [DOC-17];
  - colour that reads true, fingerprints, one expert layout, marked disagreements, the 3-D fix
    [APP-24 to APP-28]; depth heatmaps and a temporal Sankey [APP-32, STUDY-6]; figure recipes
    [APP-17];
  - a published atlas, with a strength on every finding [ATLAS-8, ATLAS-7];
  - a showcase per slice [ORDER-2]; the starter lens catalogue [GOAL-15];
  - the analyst tests and a budget for reports [LLM-3, LLM-4];
  - how each lens bears on routing [LENS-35]; the nearest published features [LENS-36];
  - held-out sentences as the judge of a lens's reading of new data [LENS-46];
  - replications named [INT-7]; alerts judged per run [WATCH-12]; branching a run [WATCH-8];
  - hosting before others are invited [MUD-20];
  - slice 1b: tuned lenses, reports on experts, pipelines and hubs, single words, the axes
    analysis, the 3-D view in the lens's own space, lit paths
    [ORDER-3, LENS-12, LENS-17, LENS-44, SET-8, LENS-45, APP-29, APP-30].
- **2026-10-09:** slice 1c: the animal and object sets [SET-9, SET-10, SET-23]; words that split,
  read at their last token [SET-4]; tuning by hand [LENS-18]; a studies area [STUDY-2].
- **2026-10-10:**
  - the app rebuilt, more of it visual [APP-1, APP-2];
  - reasoning streams analysed before any chosen words [TIME-9, TIME-11];
  - two documents, each consistent throughout [DOC-2]; questions as forms [DOC-12].
- **2026-10-11:**
  - the two documents in the repo: their shape, requirements first, the plan in the
    plan-and-architecture document, and the checks before Andrew reads [DOC-2, DOC-4 to DOC-10];
  - the order of work [ORDER-5, APP-5]; rooms [APP-4]; the studies room first [STUDY-2, STUDY-3];
  - one builder, open to experiment for scenarios, with teams for sets [BUILD-1 to BUILD-4];
  - people with agents chosen per scenario [MUD-3];
  - the animal ontology [SET-12 to SET-17];
  - slice 1c's details kept:
    - the sets [SET-5, SET-6, SET-18, SET-20 to SET-22, SET-24, SET-25];
    - honest hand tuning and the hold-out record [LENS-19, LENS-20];
    - the builder's extras [BUILD-8 to BUILD-12];
  - five method changes [LENS-21 to LENS-25];
  - the decisions for capture and jobs [DATA-7 to DATA-9, DATA-13, MUD-19].
- **2026-10-16:**
  - while Andrew uses the machine for other work, the four method changes and the
    attention-and-experts shares move ahead in the order, since neither needs the model [ORDER-20].
- **2026-10-18:** the institute's layout (L30): an AI greeting users and guests, public simulation
  rooms and one in every lab, four departments (also called labs) with their AI scientists, a
  lounge, a meeting room for different AIs, and in the long run an institute the AI scientists
  design themselves [MUD-23 to MUD-28].
- **2026-10-19:** attention joins the analysis as more information, with a row for its
  visualization below the Sankeys and the 3-D view [LENS-49, APP-35].
- **2026-10-20:**
  - who writes each split stays off the node card, its code kept on a git branch [LENS-48];
  - the rooms as Claude proposed them, the tools shared by every department, which department
    holds each study, and the stages they are built in [ROOM-1, ROOM-15, ROOM-17, ROOM-18]; what
    the meeting room is for [MUD-27];
  - a robot, and a couple of polishing passes with a map before building begins, then iterations
    on the room descriptions [MUD-29, ROOM-19]; as ideas, perhaps out-of-service stairs, and
    characters for the non-player characters [MUD-30, MUD-31];
  - Winter Survival waits for OpenLLMRI's roadmap [ORDER-22]; the superseded documents are archived
    [DOC-19].
- **2026-10-22:**
  - the new app's plan approved and started at once, the documents' review going on alongside
    [ORDER-24]; the layout as data, and characters for the non-player characters with the new app
    [ROOM-16, MUD-31];
  - the greeter is an AI with a form, not called a robot; the out-of-service stairs lead to a closed
    floor; the polishing passes start from Claude's first map [MUD-29, MUD-30, ROOM-19];
  - Winter Survival after slice 6, which Andrew left to Claude [ORDER-22]; the study of whether the
    UMAP lens beats raw space set aside until later in the order of work [ORDER-23].
- **2026-10-24:**
  - the institute on a single floor for the time being, two at most [ROOM-20];
  - today's rooms kept, the polysemy lab its own room [ROOM-21];
  - the simulation rooms and the public rooms near the entrance, the rest as Claude thinks best
    [ROOM-22];
  - four drafts for the second pass, with Claude's suggested rooms for Andrew to veto [ROOM-23].
- **2026-10-27:**
  - the floor plan, on one floor, with the stairs kept [ROOM-25, ROOM-20];
  - capturing and steering are tools used in the rooms, not rooms of their own; no hallways
    turned into rooms; the scaffold studio kept [ROOM-26];
  - the library holds the papers and articles we write [ROOM-5];
  - the public simulation rooms together and the same size; the simulator's jobs go to the
    simulation rooms [ROOM-22, ROOM-21];
  - the simulation rooms' commands renamed, from Claude's suggestion: `scenarios`, `play`,
    `agent play` and `agent stop`; the earlier names were Claude's [MUD-14];
  - the chat channel typed to with `pub` only, keeping "chat" free for Winter Survival [MUD-32].
- **2026-10-28:**
  - each department has several AI scientists of different current views, the more the better
    [MUD-33];
  - they take turns in varied combinations, built with slice 11 and designed now [MUD-34, MUD-39];
  - a cold storage room where any of them can be brought up, at the back on the central axis
    [ROOM-27];
  - a bank of guests, interesting people brought in as agents [MUD-35];
  - every view labelled, with a label made for a view that has none, on Claude's card format
    [MUD-36];
  - discordant studies last; the other rosters brainstormed first, mechanistic interpretability's
    cards first [ORDER-25];
  - Claude's proposals, approved with the step 4 plan (the kind of name his pick): invented full
    names, views rather than living people, how views are chosen, two or three on duty and the
    rest in cold storage [MUD-37, MUD-38].
- **2026-12-20:**
  - the greeter's name and the institute's floor plan handed to Claude, to decide by its own taste
    [MUD-40, ROOM-28];
  - Claude's decisions under that: the greeter is called Index; the floor plan of 2026-10-27 is
    kept, and the hall's map fits the window [MUD-40, ROOM-28];
  - the observatory built on the go-ahead to plan the step and build it; how its panels fold and where its
    controls sit are Claude's particulars, waiting for Andrew's look beside Layers
    [ROOM-3, ROOM-12].
- **2026-12-21:**
  - the observatory's 3-D view is to have the room and the starting spread that let the separate
    bundles between clusters be told apart, and the room's layout and the kit's controls may be
    reworked for it [ROOM-29];
  - the 3-D view is to mark where each cluster sits and give its description on hover [ROOM-30];
  - Claude's particulars under those, approved by Andrew later the same day (L41): the tables under Details in
    the side column, the starting spread of 1.5 and 1.5, the camera framed on what is drawn and
    following the spread until it is zoomed by hand, the view's controls on its title line with the
    rest under "More", what a mark looks like and what its hover says, a click on a mark selecting
    the node;
  - two critics allowed for the observatory, each one agent: one for its screen, one who reads its
    cluster charts and its trajectory view and advises what would improve them; each may have a
    second round when its scores are low, and how they are run is left to Claude. The reason he gave: the
    software is for finding things by eye, so what counts is what the plots let someone see of how
    the items are grouped and routed [GOAL-4, PRIN-1]. Their rubrics and rounds are in
    `docs/testing/critics/observatory-ui.md` and `observatory-plots.md`; one critic a round where
    the protocol asks for two or three is his allowance, and is said in each log;
  - the analysts are to finish the labelling of the demonstration lenses: every cluster and every
    route named, each with a card that says more about it; a report on the network of expert
    routes (its pipelines and hubs) and a general report on the network of latent space (its
    pipelines and hubs) for each chart; and the two read side by side, so that each explains the
    other. It is for the demonstration data, so the software can be shown
    [LLM-17, LLM-18, ORDER-26]. Which lenses count as demonstration data, which routes are worth a
    card, the model the analysts run on and the budget are Claude's to propose in a plan, for his
    go-ahead.
  - Andrew's answers in the design page's form the same day (L41 to L43):
    - the observatory is kept as built, so Claude's 22 particulars are approved [ROOM-31];
    - how the plots are read, and so how they are judged: by eye a person finds where the items
      branch, opens that node, and reads its route and its cluster and expert cards as the data in
      front of them calls for, with no fixed rules for it; messy parts of a chart are expected,
      because the aim is to find insights and not to show everything [PRIN-17]. He asked whether
      the critics had the data open too: they had pictures only, which both gate logs now say;
    - a click on a legend entry shows one class alone in all three views, the rest greyed
      [ROOM-32], and the terminal is folded when the observatory opens [ROOM-33]; both were
      Claude's recommendations;
    - the critics' other suggestions are Claude's to weigh against the software and choose from,
      with the result shown to him [ROOM-34];
    - the labelling goes ahead (he found the card's opening question unclear, and agreed to it):
      first a run on single words, a large vocabulary over parts of speech and kinds of meaning
      holding only unambiguous words, which he expects to be among the most useful probes; the
      five demonstration lenses after it [SET-31, ORDER-27];
    - with that run: controls that narrow a view to chosen categories while the lens stays the
      one fitted on all the words [APP-38]; PCA as a view too, and other ways of clustering
      [LENS-58]; an agent such as Claude able to tinker with them [LENS-59];
    - the cards on Sonnet 5.5 once it passes the analysts' test, and a card for every route of 10
      items or more [LLM-19]; the backend may be changed for the network of latent space, with a
      cluster pipeline and hub defined as tried [LLM-18]. These three were Claude's
      recommendations;
  - Claude's proposals under those went to him as L44 and L45: its verdict on each of the
    critics' suggestions; the vocabulary set's size, kinds and labels; when the model is loaded for
    its capture; when PCA and the other groupings become lenses;
  - his answers in the form later the same day (L44, L45):
    - Claude's picks from the critics' suggestions are kept, all of them, the two changed verdicts
      included (the 3-D view without perspective waits for the lens workshop; the palette stays at
      eight, with a value past the eighth in grey) [ROOM-34];
    - the vocabulary set is about 3,000 words, in the shape Claude proposed, which he agreed to
      with a short note: kinds of 50 in five families of ten, over nouns, verbs, adjectives,
      adverbs and function words, each word labelled with its part of speech, kind, family,
      concrete or abstract, feeling, and one token or split [SET-31];
    - the model is loaded for the set's capture once the set has passed its audits, and the
      backend is put back without the model when the capture is done [ORDER-28];
    - PCA and the other groupings become lenses with the lens workshop, the new app's next step
      [LENS-58]. All four were Claude's recommendations;
  - his answers in the form that night (L46, L47, L35.1 to L35.4):
    - the seven particulars of the two changes he chose for the observatory are kept, all of
      them [ROOM-32, ROOM-33];
    - the nodes where cluster pipelines meet are listed beside the hubs [LLM-18]. This was
      Claude's recommendation;
    - the lens on what attention writes is built with the observatory, as the attention row
      [LENS-55, LENS-57, APP-37], and so is the share brought by attention on the expert node
      cards [LENS-56]. Both were Claude's recommendations;
    - the parts of the first attention proposal that Claude withdrew stay out, all of them
      [LENS-54];
    - blocking attention: he was unsure, and asked Claude to think about whether it is a good
      approach and what the software would use it for [INT-10]. Claude's answer is in the attention
      section, and went back to him as L48.
- **2026-12-22:**
  - Andrew's answers in the design page's form (L48, L49, L50), each one Claude's recommendation:
    - blocking attention goes in slice 8 as Claude thought it through: the plain comparison with
      and without the scaffold first, then blocking and swapping, each shown with how far out the
      changed states sit [INT-10];
    - the ten particulars of the network of latent space as the observatory shows it are kept,
      all of them [ROOM-35];
    - the lens on what attention writes and the share brought by attention are planned and built
      after the labelling's observatory steps and before the vocabulary set, with a plan of their
      own shown to him first [ORDER-21, LENS-55, LENS-56, APP-37].
  - still his to decide: the twelve particulars of the view narrowed to chosen values
    [ROOM-36] (L51), and whether the backend may narrow too [APP-38] (L52).
  - his word in chat that evening, on three things Claude had asked:
    - the analysts' test is run again at the new prompts, and the first card on the network of
      latent space is written [LLM-18, LLM-19];
    - the skill files are updated as Claude sees fit; hooks and settings files stay closed;
    - the local commits are pushed, once.
  - put to him the same evening: the plan for the two attention parts (L53), where the attention
    row sits, which differs from the place first set for it [APP-35, APP-37] (L54), and which
    captures get an attention lens for the demonstration (L55).
  - his word in chat later that evening: a yes to each of the four things Claude's message ended
    on. The form holds no answer for L53 to L55; they rest on this yes:
    - the two attention parts are built as their plan says, with the backend changes it lists by
      file (L53: go ahead as written) [LENS-55, LENS-56, LENS-57, APP-37];
    - Claude's question named the row's place and the captures as parts of the plan, each with
      Claude's recommendation, so the yes is read as: the row under the expert chart and above
      the 3-D view, which changes the place first set for it (L54) [APP-35, APP-37]; and
      attention lenses for the framing and the tank sentences (L55). That reading is Claude's;
      both are shown to him with pictures when built, and either can be changed then;
    - Opus 5.5's analysts' test is run again on the corrected decoy [LLM-19];
    - the backend's list of view fields gains `keep` [APP-38];
    - the backend's workflow file names the runner image it last passed on, and the commits are
      pushed, once.
  - built that night on that yes: the two attention parts, in seven steps, with no agent and
    without the model [LENS-55, LENS-56, LENS-57, APP-37, ROOM-37]. No decision of his was
    needed on the way; Claude's own choices are the nineteen particulars put to him as L56,
    with one departure from the plan named there (a fourth fact in an expert's evidence).
  - still his to decide: L51, L52 and L56.
- **2026-12-23:**
  - Andrew's answers in the design page's form (L51, L52), each one Claude's recommendation:
    - the twelve particulars of the view narrowed to chosen values are kept, all of them
      [ROOM-36, APP-38];
    - the backend may narrow a lens's view too, as a step of its own before the vocabulary set
      [APP-38]. This opens the backend for that filter; its plan is shown to him before anything
      is built (L58).
  - put to him the same day: the vocabulary set's shape, with a sample of 350 words written
    [SET-31] (L57). The outline's kinds and families, the six kinds of nouns added to those
    named on 2026-12-21, the names of its labels and the set's name are Claude's proposals.
  - still his to decide: L56, L57 and L58.
- **2026-12-24:**
  - Andrew's answers in the design page's form (L56, L57, L58), each one Claude's recommendation:
    - the nineteen particulars of the attention row and of what attention brought are kept, all
      of them, the row's place under the expert chart among them [ROOM-37, APP-37, APP-35];
    - the rest of the vocabulary set is written as shown: the outline of 64 kinds and 300
      families, the rules for choosing words and the five labels [SET-31];
    - the backend's narrowing goes ahead as its plan is written
      (`docs/plans/backend-narrowing.md`) [APP-38].
- **2026-12-25:**
  - his word in chat: the repair to the studies list may be made (the file
    `backend/src/services/studies.py`, which had not been opened). His message names the repair
    and not a push, so the local commits stay unpushed until he says.
  - built the same day on his answers: the studies repair, and the backend's narrowing by its
    plan [APP-38]. No decision of his was needed on the way. Claude's own choices in it: the
    names (`keep` on the routes, `narrowed`), a file of shared cases for the rule in its two
    places, and that a narrowed fingerprint outlines no expert by class.
  - put to him the same day: the two particulars of the narrowed view that the build changed
    (L59) [ROOM-36].
  - his answer in the design page's form the same day (L59), Claude's recommendation: both are
    kept as built. The backend counts a narrowed view and a selection's members come fifty at a
    time; a narrowed fingerprint outlines no expert by class and says why [ROOM-36, APP-38].
  - his word with the day's hand-over: the commits may be pushed as the work goes, a unit of
    work at a time. This replaces the earlier rule of a push only on his word each time; the
    eight local commits are pushed.
  - written the same day on his answer to L57: the rest of the vocabulary set [SET-31]. No
    decision of his was needed on the way. Claude's own choices in it: every word, each word's
    feeling and concreteness, and a read of the whole set for second senses before the capture,
    added after the draw of 100 found six such words.
  - his word with the evening's hand-over: that read goes ahead, with its replacements, the
    audit after them, a commit and a push; the capture follows it [SET-31, ORDER-28].
  - nothing of the design is open but the standing last question (L25).
- **2026-12-26:**
  - made on his word of the evening before: the read of the whole vocabulary set [SET-31]. No
    decision of his was needed on the way. Claude's own choices in it: where the line for a
    common second use lies (shares estimated from reading, not counted), each of the 131
    replacements, and two more classes of shared forms kept (nouns in -ing that name their
    verb's activity; metals and gems that name their colour).
  - the capture was tried after it and given up for lack of room on the graphics card, before
    anything was stopped or loaded (the try is in the labelling's run log).
  - his decision that day: the capture is set aside while his other work has the computer,
    which comes first; it runs when he says, and the next step is planned meanwhile
    [ORDER-28].
  - his word later that day: the step to plan is the new app's step 7, the lens workshop, and
    its plan is put to him before any of it is built [ORDER-28].
  - made on that word: the plan, `docs/plans/new-app-step-7.md`, in two parts, the room and the
    new kinds of lens. Nothing is built. Claude's own choices in it, all waiting for him: the
    room's layout and its eleven other particulars [ROOM-38]; the first new kinds of lens (PCA;
    spectral and k-means) [LENS-58]; the layers at a glance as an added step [ROOM-34].
  - open: the four questions on that plan (L60 to L63), and the standing last question (L25).
  - his word with the evening's hand-over: on all four questions he takes Claude's
    recommendation, whatever makes the best software, and the app is aimed at ordinary desktop
    screens [APP-39]. Building may begin with the plan's first step.
- **2026-12-27:**
  - his answers in the design page's form, the same four choices:
    - L60: the room is built as planned, with one word added to the backend's list of view keys;
      the walk's throwaway lenses stay until he says; no agents [ROOM-38];
    - L61: a list of lenses beside a bench for the chosen one; the two removals are approved
      (sections of two lenses open at once; the forms always in view) [ROOM-38];
    - L62: the backend is opened for the new kinds of lens after the room's walk, with PCA,
      spectral and k-means first [LENS-58];
    - L63: the layers at a glance are built as one more step after the room's walk [ROOM-34].
  - his note with L62, saved on the plan page:
    - mass-mean lenses stand among the approaches, and no approach is set aside yet, because
      which one suits depends on the part of latent space being read; the workshop shows one
      approach at a time, picked and switched, and never all at once [LENS-60];
    - building a lens is a course of trials, by an agent or by a person [LENS-60];
    - lenses will be read elsewhere too: dashboards, analyses and other parts [LENS-61];
    - agents will be the main users, so every tool and approach must be usable by one [LENS-59];
    - beyond that, the choices are Claude's.
  - Claude's own choices on that note, shown to him with the first pictures: one panel for a new
    lens with a switch for the approach, in place of a panel for each form; the list grouped by
    approach; each step's actions listed beside the route and the skill operation an agent uses;
    for the second part, a lens that says what it can answer [ROOM-38, LENS-61].
  - made on his go-ahead, the same day: the room, built and walked [ROOM-4, ROOM-38]. Claude's
    own choices while building: a built axis goes onto the bench with its results open; how each
    layer's k is chosen is a row of choices; the sliders stop at chosen values.
  - his answers that evening, in the form:
    - L64: Build's charts keep following their box, as the room's do [ROOM-38];
    - L65: the six small throwaway lenses stay until the lens workshop's plan is finished, and
      are removed then [ROOM-38].
  - made on L63, the same day: the layers at a glance, built and walked [ROOM-34]. Claude's own
    choices while building: each plot is its layer on its own two main directions, not the 3-D
    view seen from the front; a point's node colour is the mix of the node's members, as in the
    3-D view; the colour axis is the address's; the section is first among a lens's sections.
  - his answer that night, in chat:
    - L66: Claude's recommendation, which was to build both small additions to the layers at a
      glance: a click on a point opening the observatory at its node, and a held-out score
      with each plot on a validated lens [ROOM-34].
  - made on L66, the same night: both additions, built and walked [ROOM-34]. Claude's own
    choices while building: the click puts the layer before the point's own first in view, so
    the node's arrivals show; the score is the held-out κ at the version's k, on the colour
    axis when the validation scored it; it sits on a line under each plot.
  - made on L62, the same night: the reading and design for the new kinds of lens (the plan's
    "Part B, designed"); nothing built. Claude's own choices in it: a PCA lens uses the exact
    method; groups without a tree are saved for k from 1 to 20 at the build; spectral always
    takes ten eigenvectors; a lens's summary says what it can answer [LENS-58, LENS-61]. Two
    questions put to him with it (L67, L68).
  - his answers later that night, with the hand-over, Claude's recommendation on both:
    - L67: the raw-space comparison inside a validation uses the exact PCA from now on; a
      validation says which method made its raw-space lines, and one made before keeps its
      numbers until it is run again [LENS-4, LENS-5];
    - L68: a mass-mean lens with one axis per value, each against the rest, is planned as a
      small step of its own after the new kinds of lens; today's two-value lens stays
      [LENS-62, LENS-60].
  - put to him with the groupings step, built the same day: the old Build form's line under
    "Grouping and site" names all three groupings now, a change to a frozen view that came
    with the backend's list; keep it or put the old line back for Build (L69) [LENS-58].
  - his answer the same day, in chat, Claude's recommendation:
    - L69: the line stays as it now reads; Build goes away with the old views [LENS-58].
  - made on L62, the same day: the workshop's form and the labels for the new kinds of lens,
    built and walked [LENS-58, LENS-60, LENS-61]. Claude's own choices while building: the form
    in two halves, a reduction with its settings and a grouping with k; the preview with two
    switches of its own; a lens's kind beside its name in the list; the lens's own rows of the
    axes analysis served under `nodes`.
  - put to him after it: the old Build form's note on choosing k by levels gained a few words
    with the backend's list, missed when L69 was asked; keep it or put the old words back for
    Build (L70) [LENS-58].
- **2026-12-28:**
  - his answer with the hand-over, Claude's recommendation:
    - L70: the note stays as it now reads, for both forms; Build goes away with the old views
      [LENS-58].
  - made on L62, the same day: the `/cluster` skill's lines for the new kinds of lens
    [LENS-58, LENS-59]. Claude's own choices: a worked example that builds one lens of each
    approach on the same capture and puts their held-out scores side by side; it says what a
    mass-mean axis's score answers beside a lens with nodes', and does not rank one against the
    other [LENS-60].
  - made on L62, the same day: the first lenses of the new kinds on the whole tank capture
    [LENS-58]. Claude's own choices: all five new kinds, where the plan's row names two, so the
    six kinds stand side by side; one search of the PCA lens with Ward; the lenses' names, which
    are proposals; and the mend of the chart hook, which reaches the Build page's charts too (a
    chart that stayed blank now draws; nothing else changes there).
  - said in chat the same day, on reading the first lenses' results: logistic regression joins
    the sources a lens can be made from [LENS-63]. Claude's own, waiting for its plan: what such
    a lens is read as (a score on every value; the highest as its node), and that it is planned
    with the mass-mean lens with one axis per value. He also asked how the lenses combined
    would read, which lens to use where, and whether settings and k had been searched for
    every layer: tested the same day, read-only, and recorded in `docs/RECOMMENDATIONS.md`.
  - his word with the next hand-over: the backend may make the one change Claude had suggested
    for a mass-mean lens's entry in the lens list, which carried UMAP and Ward settings the lens
    never used [LENS-61]. Claude's own choices: the settings are served as an empty object and
    not as null, so no reader in the app changes and the frozen Build page stays untouched; the
    lens's record is written without the field; records already in the lake are left as they
    are.
  - his word with the hand-over after that: the walk run whole, the thirteen throwaway lenses
    removed, the closing report written, and old data that will not be used again cleaned up.
    Carried out as far as this computer's rules allow: the delete was refused to Claude and not
    done another way, so the lenses stay until he removes them himself; the old data was listed
    with a verdict on each item for his yes, and nothing was removed [ORDER-6, WAY-11].
  - his word with the last hand-over of the day: the two new lens sources are planned, and the
    plan shown to him before anything is built [LENS-62, LENS-63]. Claude's own in that plan,
    waiting for his word (L71, L72): that the two are one family; that a node is one value and
    the lens's own items are placed by their held-out answers; what such a lens refuses; every
    name in it.
  - answered in the design page's form the same evening, each Claude's recommendation:
    - L71: the two new lens sources go ahead as designed: nodes and flows, the lens's own
      items placed by their held-out answers. This opens the backend for these two sources
      only [LENS-62, LENS-63].
    - L72: the old Build page is left as it is; it goes away with the old views
      [LENS-62, LENS-63].
  - Claude's own, from the reading step the same day, put to him as L73: the fuller account of
    what Build shows with such a lens. Claude's own, decided as tooling: the two new answers a
    lens gives, the record's shape and every name in it [LENS-61].
  - his word in chat with the hand-over after the workshop's step, the card's form left empty:
    - L73: Claude's recommendation stands. The answer to L72 is kept with the fuller account
      before him: Build's own files stay untouched, the panels it shares with the workshop
      show such a lens's own results, and Build goes away with the old views
      [LENS-62, LENS-63].
  - Claude's own, found by the observatory's walk at the closing of the two new lens sources and
    put to him as L74: on a busy machine the room's window of layers can slip, leaving the
    address and the charts on different layers; older than that plan, left as found
    [APP-18, APP-37].
  - his word in chat with the hand-over after that plan's closing, the card's form left empty:
    - L74: mend it now, as a small step of its own in the app. This opens the charts' scroll
      handling in the observatory, its tests and the room's walk, and nothing else
      [APP-18, APP-37].
  - Claude's own, from planning the departments' step, put to him as L75 to L77: the plan
    itself, what a department's "recent results" board lists, and which lens the polysemy lab
    opens [ROOM-15, ROOM-21].
  - his answers in the cards' forms, the same day:
    - L75: go ahead as planned, with the one read-only route in the backend. This opens the
      app for the departments' and the lab's pages and the shell's part, and the backend for
      the route that serves a lab's settings, and nothing else [ROOM-15, ROOM-21].
    - L76: a department's "recent results" board lists the newest lenses of its studies, with
      their dates and held-out scores [ROOM-15].
    - L77: the polysemy lab opens the saved lens `tank-k5-n15`; the legacy schema stays in
      the lens picker until the retirement decides the legacy schemas' fate [ROOM-21].
  - Claude's own, from building the lab's page, put to him as L78: whether to open the MUD for
    the lab's `lens` commands, which still name the Layers page and the April schema
    [ROOM-21, APP-21].
  - open: L78, and the standing last question (L25).
- **2026-12-29:**
  - his answer in chat with the hand-over, the card's form left empty, Claude's
    recommendation:
    - L78: the MUD is opened now for the lab's own `lens` commands: they open a lens on the
      lab's page when it is the page open, and `lens` names the saved lens. This opens the
      lab's command and its test in the MUD, and nothing else there [ROOM-21, APP-21, MUD-11].
  - Claude's own, from planning the simulation rooms' step, put to him as L79 to L81: the
    plan itself, what a department's own simulation room shows, and buttons that type the
    two play lines into the terminal [ROOM-7, MUD-24].
  - his word in chat the same day, the cards' forms left empty: Claude's recommendation for
    each. He named L78 beside L80 and L81; L78 was answered and built already and the three
    open cards were L79 to L81, so Claude took L79 to be the one meant:
    - L79: go ahead as planned. This opens the app for the simulation room's page and the
      shell's part, and the backend for the read-only routes (the scenario library's three
      and the agent's runs' two), and nothing else; the MUD stays closed [ROOM-7, MUD-24].
    - L80: a department's own simulation room shows the whole library and every run, with
      the sets and runs its own studies name first and marked [ROOM-15, ROOM-7].
    - L81: a scenario's sheet has two buttons that type `play` and `agent play` for that one
      scenario into the terminal; a run over a whole set or subset stays typed by hand
      [ROOM-7, ROOM-12].
  - Claude's own, from planning the library's step, put to him as L82 to L84: the plan
    itself, what goes on the first shelf, and a shelf in the MUD's library [ROOM-5].
  - his answers in the cards' forms, the same day, each "Other" with a note:
    - L82: go ahead as planned. This opens the app for the library's page and the shell's
      part, and the backend for the library's read-only routes. The library is also wider
      than the plan had it: it gathers papers, findings, guides and other writing that the
      AIs should have at hand without searching, and people read it too; it lays out each
      field's areas for every team and is not kept inside a department. A map of concepts
      drawn from sets of papers and articles, as the conceptual exploration draws them,
      comes later and goes on the roadmap [ROOM-5, ROOM-39, ORDER-29].
    - L83: the first shelf is the institute's two finished papers and ten of the most
      influential pieces of mechanistic interpretability; research agents add many more
      later [ROOM-39, ORDER-29].
    - L84: the library is read mostly through its own page, and the MUD has a text way to
      it as well, which has to be simple to use and carefully built. His idea, asked of
      Claude: sections, listed in the MUD, with the page showing what is opened there.
      Claude's answer is yes, with the fields' areas as the sections. This opens the MUD
      for the library's room and its commands, and nothing else there [ROOM-40].
  - Claude's own, from revising the plan on those answers, put to him as L85 and L86: the
    first shelf as chosen (which two papers, which ten pieces), and the names of the MUD
    library's commands [ROOM-39, ROOM-40].
  - his answers in the cards' forms, the same day, the notes left empty:
    - L85: the first shelf is kept as Claude chose it: the September 2026 preprint, the
      July 2025 paper, and the ten pieces [ROOM-39].
    - L86: the MUD library's commands keep the names they were built with: `sections`,
      alone or with a section's number or name, `read` and `find` [ROOM-40].
  - Claude's own, from planning the descriptions' step, put to him as L87 to L90: the plan
    itself, the voice of a room's description, where the app shows a room's description,
    and what the step does with the characters [ROOM-19].
  - his answers in the cards' forms, the same day:
    - L87 (Other, with a note): go ahead. The rooms were always meant to have descriptions:
      the institute is a MUD to be in and not only a tool to use, and being in it should
      feel good. The MUD's text for a room is colour formatted, in whatever scheme looks
      good. An agent on Sonnet drafts the rooms' descriptions, and a second agent on Sonnet
      reviews the drafts and suggests improvements [ROOM-41, ROOM-43].
    - L88 (Other, with a note): the voice sits between the first two options offered:
      informative, easy to read and to picture, without lingering or piling up prose, and
      with none of the mannerisms of AI writing [ROOM-42].
    - L89 (no choice, with a note): he could not follow the card, and asked Claude to read
      it back and find the reason. Claude's reading: the card never said what was asked, it
      used Claude's own names for parts of the screen (the map's panel, a room with no
      page), and it had no picture, for a question about where a thing appears on screen.
      Asked again as L91, in plain words, with pictures of today's screens beside mock-ups
      of the proposal.
    - L90: as Claude recommended. The greeter's and the seven guests' cards get their pass
      with the rooms; the 32 kept cards stay; a scientist gets no line about how it looks
      until the scientists' minds are designed [MUD-41].
  - Claude's own, from the first pass over the descriptions, put to him as L92: whether
    the voice of the 23 first drafts is right, with each room's text for his word on a page
    of their own [ROOM-41, ROOM-42].
  - his word in the conversation, the same day (neither card's form was filled in):
    - L92 and the notes under the rooms: he will read the descriptions at a later time and
      is content with the first drafts until then. Nothing in the texts changes meanwhile
      [ROOM-41, ROOM-42].
    - L91: he left what else was open to Claude's recommendation, where Claude judges it
      worth doing. The message did not name the card. Claude took it to cover L91, the one
      design question open in this plan, and built the recommended option: the description
      in the box beside the floor plan and on the pages of the rooms with no screen of
      their own, every working room's screen unchanged [ROOM-44].
    - the same message could have meant the fetch agent offered for the guests' sources. An
      agent is started only on his yes naming it, so none was started, and it is asked again
      in plain words [MUD-41].
  - Claude's own, from walking the app's part, put to him as L93: a fault older than this
    step, in which two walks close together let the app pull the character back a room; the
    mend is proposed and nothing is changed until he answers [ARCH-12, ROOM-9].
  - open: L92, L93 and the standing last question (L25).
- **2026-12-30:**
  - his answers in the cards' forms:
    - L92 (another answer, with a note): he had already said that he reads the texts at a
      time of his own, and no pass over the prose is wanted now; the card comes off. One
      thing for now: a description must not name the room's exits one by one when the line
      of exits under it names them again. It may say in general words how many doors there
      are and what kind of rooms are behind them [ROOM-45]. He asked why the review had
      missed it. Claude's answer: the guide, which is Claude's, asked for doors by name, and
      the reviewer was held to the guide.
    - L93: mend the fault now, as a small step of its own [ARCH-12, ROOM-9].
  - Claude's own, from carrying out the rule: no description names a room its own doors lead
    to, and the layout's test checks it; a room's fewest sentences go from three to two,
    since the sentence on the door was often the third; the MUD's code is unchanged
    [ROOM-45, ROOM-42].
  - Claude's own, from building the mend: a page the app has just opened itself, following
    the character, is not taken for a page the reader chose; going back or forward to a page
    once walked into still counts as a choice and moves the character, as before
    [ARCH-12, ROOM-9].
  - open: the standing last question (L25).
- **2026-12-31:**
  - Claude's own, put to him as cards: the plan for the walk of the whole app
    (`docs/plans/new-app-step-12.md`). One table of every feature of the old app with the
    check that shows it in its room; a new walk for what crosses rooms and for the three
    rooms that never had one; every walk run again whole; a picture of every room at both
    window sizes; then a route for his own walk (L94). Whether small faults the walk finds
    are mended in the same step, each with a test first and a picture before and after (L95).
    Whether one agent on Opus reads the whole app from its pictures with no guide, at roughly
    0.3 to 0.6 million tokens, not measured (L96) [APP-1, APP-6, ORDER-6].
  - nothing is built, and no agent is started, until he answers.
  - open: L94, L95, L96 and the standing last question (L25).
- **2026-12-31:**
  - his answers in the cards' forms, each the recommended choice, with no note:
    - L94: the walk of the whole app goes ahead as planned [APP-1, APP-6, ORDER-6].
    - L95: the small faults the walk finds are mended in the same step, as the card set
      out: in the rooms' and the shell's files of the app only, each with a test that fails
      without the mend, each that shows on a screen pictured before and after, and anything
      that is not small or would change a screen by design brought to him as a card
      [APP-39].
    - L96: yes. One agent on Opus reads the whole app from its pictures with no guide,
      once, after the pictures are taken. No other agent is allowed by this answer.
  - the step is started the same day: run log `docs/new-app-step-12.md`.
- **2027-01-01:**
  - Claude's own, by his answer to L95: the small faults mended, each with a test written
    first. The particulars are Claude's and wait for his look in the step's report: in a
    tight bar the pickers narrow first, down to 120 pixels, and the item count is at most 144
    pixels wide under 1440; a board dates a lens by the viewer's own day; the two charts leave
    room for three rows of legend, and the axes chart's title is in two lines [APP-39].
  - Claude's own, put to him as one card in three parts (L97), each more than a small mend:
    what the list of sentences holds with nothing picked (L97.1); the note above the 3-D
    picture when there is no room for it (L97.2); when to drop the requests of a room that
    was left (L97.3) [APP-39].
  - Claude's own, by his answers to L95 and L96: the cold reader ran once, and of its 48
    points five small faults are mended, each with a test written first. The particulars are
    Claude's and wait for his look in the step's report: a chip of the strip of layers is
    never narrower than its label; the words of four sentences in the simulation rooms; the
    words of the hint on a lab's capture picker; the cold storage room's line without its
    second half. The two old pages were left out of what the reader was given [APP-39].
  - Claude's own, put to him as one card in three parts (L98), each a change to a screen: the
    size of the room names on the entrance hall's map (L98.1); one line that says what the
    MUD is (L98.2); every room's page listing its doors as links (L98.3) [APP-39].
  - his answers of the same day in the cards' forms (L97, L98), every part the recommended
    choice, with a few words on each card to the same effect:
    - L97.1: with nothing picked, the observatory's list of sentences holds the lens's own,
      with the capture's count beside, as "100 of 499" [APP-40].
    - L97.2: the note above the 3-D picture shows whole when it fits, else only its start,
      else not at all [APP-41].
    - L97.3: a left room's requests are dropped in a step of its own with the retirement of
      the old pages [APP-42].
    - L98.1: the entrance hall's map is drawn across the pane's full width, and the pane
      scrolls when the building does not fit [ROOM-46].
    - L98.2: one line in the entrance hall, above the map, says what the MUD is [ROOM-47].
    - L98.3: every room's page lists all its doors as links, the rooms without a page
      included [ROOM-48].
  - Claude's own, from those answers: the five changes to the app get a small plan of their
    own (`docs/plans/walk-cards.md`) and are built before his walk. Where each list of doors
    stands on a page, and that a department's own list gives way to it, are particulars of
    that plan [ROOM-48].
  - Claude's own, from building them the same day (`docs/walk-cards.md`): the list of
    sentences keeps the heading "Sentences", since a longer one pushed the count onto two
    lines [APP-40]; the hall's map brings a room chosen by the address into view, since the
    building may not fit its pane [ROOM-46]; a door carries the capture and the lens chosen,
    has a dot in its room's colour before it and the room's one sentence as its hint, the
    mark on a room's name in the bar is drawn, and the bar's menu closes when a door is
    taken [ROOM-48].
  - Claude's own, put to him as a card (L99): when he walks the app himself, with the route
    ready [APP-39, ORDER-6].
  - Andrew's, in chat that evening: the old pages are retired by a plan that Claude writes
    and carries out without showing it first, and he walks the whole app afterwards, with
    other finished work, at a time of his own. It answers L99. For this step it sets aside
    the showing-first of the list of what goes; the list, with a verdict for each item, is
    in the plan and its report [ORDER-30, ORDER-6].
  - Claude's own, from that step (`docs/plans/new-app-step-13.md`), each waiting for his
    look in its report: the app opens on the entrance hall; the old addresses lead to the
    observatory and the lens workshop with the view kept; a `show` command names
    `observatory` or `workshop`; in the lab, `lens show` of a mass-mean axis opens the lens
    workshop and the character follows the page there; only a change of room ends a page's
    reads, and a room's page starts afresh in every room [APP-42]; the root stylesheet is
    light whatever the system's setting.
  - open: the standing last question (L25).
- **2027-01-02:**
  - slice 2's three cards answered by Andrew. The MUD's address in the app is built with
    hosting, later, with the agent's account on that MUD and that MUD's way of reaching the
    backend (L101) [MUD-19, MUD-20]. The leftovers go as listed, the README's six pictures of
    the old Layers and Build pages included; the test lens in the lake goes by his own line
    (L102) [DATA-13].
  - on the card about building the slice (L100) he chose no option and asked which programs
    hold the graphics card, the model having run on this machine before and his sessions
    sharing the card by turns. Measured the same day: no session holds it, the Windows
    desktop does (2.7 GB). Claude's correction: the load was never tried on 2026-12-26, and
    "no room" was an estimate (`docs/demo-labelling.md`, the entry of 2027-01-02).
  - the go-ahead for slice 2 (L103), given in chat: one try at loading the model, at a time
    when the machine is not busy, then the build; the model's checks as each part is built if
    it loads, the plan as written if it does not [ORDER-7, DATA-8].
  - the try, made that day: the model did not load. Windows ran short of memory while WSL
    read the model's files, and the try's guard stopped it; the card gave no error, and
    whether the whole model fits beside the desktop is still untested. So the plan stands as
    written: built without the model, one sitting for its checks on Andrew's word
    (`docs/slice-2.md`) [ORDER-7, DATA-8].
  - slice 2's design written into its plan; open: three more places for the slice to change
    (L104) [ORDER-7, DATA-9, DATA-10]; the standing last question (L25).
