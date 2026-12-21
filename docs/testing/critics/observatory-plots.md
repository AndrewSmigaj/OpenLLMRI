# Critic gate: reading the observatory's plots

A critic gate (dev-protocol `critic.md`) on the cluster chart, the expert chart and the 3-D
trajectories as instruments for discovery by eye: can a researcher see how the datapoints are grouped
and how they are routed, and what would let them see more. Andrew is the gate. The companion gate on
the screen itself is `observatory-ui.md`.

## Setup (written 2026-12-21, before round one; not changed after)

**The piece.** The three plots of the observatory, as built at commit `e8e56be`, with one fault mended before the round (the camera now follows a turn
by hand: the first set of pictures showed a turned scene running off the panel), on three lenses of the
demonstration data: `tank-k5-n15` (one word in five senses, 499 sentences), `animals-k8-n15-tuned` (524
animal words in eight classes) and `friend-foe-t1` (an agent's runs, one tick read through a lens built
on another). The critic sees the storyboard: 30 pictures from
`docs/testing/walks/observatory-storyboard.js`, each one state a user reaches by hand, with a line
saying what the user did (`screens/new-app/observatory/critic/round-1/`, with `captions.txt`).

**The audience.** A researcher in mechanistic interpretability who knows what a residual stream, a
cluster, UMAP and a mixture-of-experts router are, has never seen this app or these datasets, and wants
to find out from the plots what the model does with these inputs.

**The key points** (checked by explain-back: the critic writes what they learn from the pictures before
seeing the rubric, and never sees this list). Each comes from the lens's own numbers:

| # | What the plots should let a reader see | Where it comes from |
|---|---|---|
| T1 | tank: by the middle layers most senses have a cluster of their own (aquarium, vehicle and scuba from about L4, clothing from L5) | L4C0 96% aquarium, L4C3 87% vehicle, L4C4 97% scuba, L5C4 94% clothing |
| T2 | tank: the first layers are mixed; no sense has a clean cluster yet | L0: no node above 51% of one sense |
| T3 | tank: septic never gets a clean cluster of its own | best 69% at L3C1; later septic-led nodes are broad mixes |
| T4 | tank: late layers blur in part: aquarium's cluster is diluted while vehicle and clothing stay clean | L18C0 45% aquarium; L18C3 99% vehicle, L18C4 99% clothing |
| T5 | tank: register does not organise the clusters | register AMI at most 0.116 against the label's 0.498 |
| T6 | tank: at rank 1 most sentences share one expert per layer whatever their sense (a trunk) | P1 holds 361 of 499 items at about every sense's usual share |
| T7 | tank: one expert pipeline is mostly clothing sentences | P2: 68 members, 94% clothing |
| T8 | tank, 3-D: sentences of one sense travel as a bundle between cluster marks, and the vehicle and clothing bundles can be told from the rest | the nodes above, drawn as trajectories |
| A1 | animals: birds, and most mammals, hold nearly pure clusters through the middle layers | L10C6 100% bird, L12C1 98% mammal, L16C7 100% bird |
| A2 | animals: the other classes (fish, insects, reptiles, the small ones) sit in mixed clusters | L12C7 62% fish, L12C6 64% insect |
| A3 | animals: the experts do not line up with the classes | rank-1 expert's label AMI never above 0.061 |
| F1 | ticks: the tick being read sits far from what the lens was built on, and the screen says so | the reading's median percentile reaches 86 |

**The rubric** (each 1 to 10; a 10 is rare):

| # | Criterion | A 10 | A 5 |
|---|---|---|---|
| 1 | Grouping by eye | the cluster chart shows at a glance which clusters hold which class, and where a class first gets a cluster of its own | visible with effort, for the biggest classes only |
| 2 | Routing by eye | a group of datapoints can be followed from layer to layer: where it splits, merges, or runs on as a highway | the widest bands can be followed; the rest is a tangle |
| 3 | The 3-D trajectories | separate bundles can be told apart and followed across layers, and the view shows something the flat charts do not | bundles blur into one mass; it adds little |
| 4 | Experts | how routing through experts relates to the classes and the clusters (or does not) can be read off the expert chart and its pipelines | the main expert per layer can be read; the relation to classes cannot |
| 5 | Reading aids | marks, hovers, legends and selection answer "what is this?" at the place one is looking | they exist but need hunting, or say too little |
| 6 | Orientation and trust | it is plain what position, width, colour and each axis encode, which layers are in view, and what should not be over-read | the encodings can be guessed, with doubts |

**The threshold.** Every key point caught, a mean of 8 or more, and no criterion under 7 (the protocol's
default). A key point is caught when the explain-back states it or its plain equivalent.

**The advice.** Beside its scores the critic ranks the changes that would most help a researcher find
structure by eye, each with what it would let them see. Each is triaged (`iteration.md` section 2): a
fault, polish, or a structural finding for Andrew.

**The fault checklist.** Opens with what round one names; answered again in round two.

**The loop.**
- Baseline: round one's scores and its tally of key points (a milestone round).
- The smallest gain that counts at round two: one more key point caught, a criterion up by a point or
  more, or a fault closed, with nothing lower.
- Limits: two rounds at most (Andrew's allowance of 2026-12-21); about 0.4 million tokens a round.
- Ceiling: stills cannot show turning the 3-D view, which is how depth is read; the storyboard gives
  several angles instead. How the motion feels is Andrew's to judge in the app.
- Preview for Andrew: the pictures page, and the app at `/rooms/observatory`.

**Where this departs from `critic.md`.** One critic a round, not two or three, by Andrew's allowance: no
spread between critics, and a lone score moves about half a point by chance. No side-by-side in round
one (there is no earlier version of the plots with the cluster marks to compare); round two, if run,
compares round one's pictures with the new ones.

**The critic.** One fresh agent on Fable (the densest pictures and the hardest reading). It reads only
the pictures and their captions: no code, no documents, no reports' text beyond what a picture shows,
nothing of what was intended.

## Round one (2026-12-21)

**What the critic saw.** The 30 storyboard pictures with their captions. One fresh agent on Fable, about
163,000 tokens. It wrote its reading before it saw the rubric.

**The explain-back against the key points.** 11 caught, 1 in part.

| # | Caught? | What the critic read |
|---|---|---|
| T1 | yes | vehicle and aquarium clean from L3, scuba at L4, clothing from L5 (the counts: L3C0 is 90% aquarium, L3C4 68% vehicle) |
| T2 | yes | L0 to L2 all blends, no sense with a cluster |
| T3 | yes | septic never gets a clean cluster |
| T4 | yes | from L17 aquarium and septic blur; vehicle and clothing stay clean |
| T5 | yes, and more | the three sense clusters are register-mixed, and the two leftover clusters lean opposite ways by register. Checked against the counts, it is right: L10C1 is 47% casual and 7% technical, L10C3 18% and 46%, against 26% and 27% of all sentences; the same at L12 and L14. My key point came from the AMI (0.116 at most), which had hidden this, and the lens's report does not have it either. |
| T6 | yes | one rank-1 expert per layer takes most sentences whatever the sense |
| T7 | yes | a clothing-coloured side chain (L5E20, L12E2, L17E5) by eye; the pipeline's 94% from the table |
| T8 | yes | a stable stacked order of vehicle, clothing, a mixed band, aquarium |
| A1 | yes | bird a clean highway; one pure mammal highway beside mixed mammal clusters |
| A2 | in part | arachnid, amphibian and reptile have no cluster: yes. But it read fish as a clean highway; those clusters are 62% to 83% fish. A blended colour made a two-thirds cluster look pure. |
| A3 | yes | rank-1 routing looks class-blind |
| F1 | yes | the screen's own warning (median at the 86th percentile) |

**Scores.** Grouping by eye 6, routing by eye 7, the 3-D trajectories 6, experts 5, reading aids 6,
orientation and trust 5. Mean 5.8: under the threshold, so a second round is due.

**Its three main points.** (1) Blended colour is the main limit: pure groups read well, a mixed one is a
single hue that cannot be read and can mislead. (2) The 3-D view is where the plots show more than the
flat charts (clumps inside a shared cluster, a group far out, an excursion), yet nothing lets a reader
judge what is real, and it fails at 24 layers and under a selection. (3) How routing relates to classes
and clusters is carried by the report's text, not by the expert chart, which was cropped and, for the
animals lens, broken.

**Its faults, with my answers.** The faults it shares with the screen's gate (the squeezed and piled
expert chart, overlapping names, the 3-D layer names, the slab a selected group became, the chip for
P4, the unseen sentence click, the sliders, the 24-layer band, the output legend's colours) are
answered in `observatory-ui.md`. Its own:

| Picture | Question (round one's answer was the fault) | Kind | Answer |
|---|---|---|---|
| 06, 26 | Can a mixed cluster's make-up be read from its colour? Can arachnid, amphibian or reptile be found? | structural | The Stripes switch shows each bar's exact shares; the storyboard never showed it on, and round two does. Stripes on from the start, and a legend entry that isolates one class, are suggestions for Andrew. |
| 05 | Does the chart give any count or say what width stands for? | polish | A bar's hover gives its count and shares; round two shows one. Counts printed on the bars: for Andrew. |
| 06 | Are nearly all bars outlined, with no amount? | polish | The hover gives the amount. An outline graded by the share that disagrees: for Andrew. |
| 06 | Does a cluster keep one name across layers? | – | Not taken: a node's number is its layer's own; the bands show which node continues which. |
| 04, 08 | Can the bands into the Output column be followed; is the column off the edge at layers 17 to 23? | polish | To check in round two's pictures. |
| 19, 21 | Does a selected group become a slab that hides its lines? | fault | Taken: more than eight lit paths are drawn fine and without the dark halo; up to eight keep the heavy line. |
| 19 | Are whole bars lit where only a hairline of the selection passes? | polish | Not taken: a lit node keeps its size so nothing moves; the bands carry the shares. |
| 12, 14 | Can one tell a real narrowing from perspective; is there a scale, or a caution about distances? | structural | For Andrew: a view without perspective, and a line on what distance means in the lens's own space. |
| 27 | Can one class's bundle be followed in the animals lens? | structural | With eight classes the blend defeats it; isolating one class (above) is the remedy proposed. |
| 22 | Are the fingerprint's expert numbers and later layers in view? | structural | As in the original; for Andrew. |
| 29 | Is the far-out warning carried on the marks? Is the percentile explained, the three counts related, the two legends' words reconciled? | structural | For Andrew (the warning stands on the step control's line today). |
| 29 | Does the plot run under the 3-D view's title line? | fault | Taken: the camera fault described in `observatory-ui.md`. |

**Its advice, triaged.** Taken now: room and repair for the expert chart; the 3-D highlight. For Andrew,
as suggestions, in the order I would take them: (1) a click on a legend entry isolates one class in all
three views; (2) Stripes on from the start, with the count and the top class printed on a bar; (3) a
cluster-by-expert table for the selection (the cross-reading `LLM-18` asks for); (4) a class-by-layer
strip over the charts with the AMI of each colouring; (5) the 3-D view made checkable (no perspective,
a caution on distances, raw-space agreement on the rings); (6) experts coloured by how far a class is
over its usual share, with the trunk hidden; (7) trust on the marks (graded outlines, far-out items
hatched); (8) small per-layer plots at 12 and 24 layers.

**A finding for the studies.** The register lean of the two leftover clusters (T5 above) was found by
eye in the plot and confirmed in the counts; no report on the lens says it.

**Verdict.** Under the threshold. Round two follows on the mended room and the corrected storyboard.

## Round two (2026-12-21)

**What the critic saw.** 32 pictures of the mended room from the corrected storyboard (two new: Stripes
on, a cluster bar's hover), read in the same two steps; then round one's checklist as 34 questions,
without round one's answers; then seven pairs marked A and B (A round one's pictures, B round two's,
not told which). One fresh agent on Fable, about 203,000 tokens.

**The explain-back against the key points.** 11 caught, 1 in part, as in round one, by a critic who had
seen neither the data nor round one.

| # | Caught? | What the critic read |
|---|---|---|
| T1 | yes | vehicle first (L2 to L4), aquarium at L3, a small scuba cluster at L4, clothing from L5 |
| T2 | yes | L0 to L3: five clusters, none sense-pure |
| T3 | yes | septic never gets a pure cluster; about half of a cluster shared with scuba at L8 to L13 |
| T4 | yes | from L17 aquarium sits inside a larger cluster with septic items; clothing and vehicle stay clean |
| T5 | yes, and more | the three pure clusters are register-neutral; a fifth mid-layer cluster (L9C1 to L12C1) holds all five senses and is the casual one: register is a second organiser where sense does not decide. The counts agree (round one) |
| T6 | yes | one trunk expert at most layers, carrying all five senses in near-equal shares |
| T7 | yes | clothing's side experts read as pure blue with Stripes on (L5E20, L9E18, L12E2); the pipeline's 94% from the table |
| T8 | yes | three parallel bundles; clothing far tighter than vehicle, which the flat charts do not show |
| A1 | yes | bird has a cluster of its own at every layer; mammal fills two or three |
| A2 | in part | arachnid, amphibian and reptile dissolved in mixed clusters: yes. Fish again taken as a cluster of its own (62% to 83% fish): no picture showed the animals lens with Stripes on |
| A3 | yes | every expert bar is a class blend: routing looks class-blind |
| F1 | yes | the header's warning; and that no mark on the charts shows which items are far out |

New in its reading, from the two added pictures and the corrected ones: with Stripes on it read the
make-up of the mixed clusters (L14C2 mostly scuba, L14C1 mostly septic) and the sense-blind trunk; from
the route's card, that the split at L13 to L14 is mainly by sense with a register lean; from the lit
pipeline, that the clothing cluster and the clothing pipeline are largely the same sentences.

**Scores.** Grouping by eye 6 (was 6), routing by eye 7 (7), the 3-D trajectories 5 (6), experts 6 (5),
reading aids 7 (6), orientation and trust 5 (5). Mean 6.0 (was 5.8): under the threshold. One criterion
is a point lower (the 3-D view: no scale, axes or depth cue, most of the room unused, a strip at 24
layers), so by the loop's own rule this is not a clean gain.

**Side by side.** B (the mended room) better on five criteria and overall: both charts whole in every
state, a selected group still drawn as lines, layer names that read, a chip for every pipeline. A
better, by a little, on grouping by eye: in the room the cluster chart had about 150 pixels where it
now has about 110, and with labels kept apart a few small cluster bars go unnamed.

**The checklist.** Of 34 questions, 17 are closed: the make-up of a mixed cluster (with Stripes on), a
count (in the hover), the bands into the Output column and the column off the edge, every question on
the expert chart (overlapping names, the pile, the strip as the app opens, with the dock folded and at
1280), the 3-D view's layer names, the slider, the piled ring names, the selected group's slab (lines
show; the core is still dense), the lit pipeline, the clicked sentence, the chip for each pipeline, the
plot under the title line. One is half closed: the animals lens's expert chart filled a third of its
panel and now fills over half (after the round the gaps between its nodes were made finer still, which
fills more). 16 stay open, each Andrew's or not taken as in round one: the three small animal classes,
the near-universal outline, no names at 24 layers, the output colours, layer names far from their
layers when the view is turned, the unused room around the 3-D plot, the 24-layer strip, rings without
their layer, no scale or caution in the 3-D view (two), one class's bundle in the animals lens, the
fingerprint (two), names cut in a card's bars, the chain column, the far-out warning on the marks.

**New in round two, with my answers.**

| Picture | Question | Kind | Answer |
|---|---|---|---|
| 21 | Do the flat charts show the same layers as the strip and the 3-D view? | fault | No, in that picture: the real fault described in `observatory-ui.md`, mended. |
| 09 | Is one red used for a register value and an output category? | fault | True: nine colours are needed and the palette holds eight, so the last output category takes the first value's red (`observatory-ui.md`). For Andrew, with the output colours. |
| 31 | With Stripes on, do the bands show their make-up as the bars do? | structural | For Andrew, with L42.1. |
| 06 | Does one cluster stream keep its name from layer to layer? | structural | Not taken: a node's number is its layer's own. Printing the majority label on a bar is in L42. |
| 04 | Is the Output column in the same order in both charts? | polish | Not taken this round: each chart orders its own nodes. Listed. |
| 05 | Does the expert chart say how much the top links leave out? | polish | Listed for Andrew. |
| 27 | Does one far-off cluster set the scale so the rest is squeezed? | polish | True of the data (the cluster the report ties to token count); the scale is one for the scene. Listed with the 3-D view's checks. |
| 18, 24, 32 | Does a hover or the settings card cover its neighbours; do the two hovers differ? | polish | Listed for Andrew. |
| 23 | Is one sentence drawn as a thread in the expert chart, not as whole bands? | polish | Not taken: a lit band keeps its width (as in the original). |
| 29 | Are the three counts explained; can the far-out items be told on the charts? | structural | For Andrew, with the trust marks in L42. |

**Its advice.** The same three heads as round one, sharper: make-up shown from the start (Stripes on,
on the bands too, one class lit from the legend, the majority label and its share printed on a bar); a
direct view of clusters against experts; the 3-D view made an instrument (scale, depth, a flat view,
names on the layers, the room used). All are in L42 for Andrew.

**Verdict.** Two rounds were the limit, and the gate has not passed: 6.0 against a bar of 8, with 11 of
12 key points caught in both rounds. As instruments for reading the model the plots work on the tank
lens and, for birds and mammals, on the animals lens; they let two newcomers find a register effect no
report has. What holds the score down is design, not faults: blended colour, no chart that crosses
clusters with experts, and a 3-D view with nothing to check it against. Andrew is the gate.

## After the rounds: the owner's answer (2026-12-21)

Andrew kept the room as built (L41), which settles the gate: he is the gate, and the scores above
stand as the critics' reading, under the bar.

He also said how the plots are meant to be read, and asked whether the critics had the data open as
a person would [PRIN-17]. They did not. In both rounds the critic saw the storyboard's pictures
only. Some pictures showed a node or a route selected with its Details panel, but the critic could
not open a node of its own choosing, and only 27 of the lenses' 790 nodes had a written card, no
route any. A person reading the room finds a branching point by eye, opens that node and reads its
route and its cluster and expert cards; messy parts of a chart are expected, since the aim is to
find insights and not to show everything. For this gate it bears on criteria 1 and 2 above all: a tangle in part of a chart is not
a fault where the branching points can be found and followed up.

What this changes for any later round (none is allowed for now): the critic is given the room
itself, or pictures of the nodes it asks to open, with their cards; and the labelling
(`docs/plans/demo-labelling.md`) comes first, so that there are cards to read.

