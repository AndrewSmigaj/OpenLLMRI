# Critic gate: the observatory's screen

A critic gate (dev-protocol `critic.md`) on the observatory as a place to work: its layout, controls,
legibility and how a selection shows. Andrew is the gate; the critic gets the room ready for his look
at L41. The companion gate on what the plots let a researcher find is `observatory-plots.md`.

## Setup (written 2026-12-21, before round one; not changed after)

**The piece.** The observatory at `/rooms/observatory`, as built at commit `e8e56be`, with one fault mended before the round (the camera now follows a turn
by hand: the first set of pictures showed a turned scene running off the panel). The critic sees
the storyboard: 30 pictures from `docs/testing/walks/observatory-storyboard.js`, each one state a user
reaches by hand, with a line saying what the user did
(`screens/new-app/observatory/critic/round-1/`, with `captions.txt`). For the side-by-side, the
five pictures of 20 December (`screens/new-app/observatory/before-3d/`) beside the same five states
today.

**The audience.** A researcher in mechanistic interpretability who knows what a residual stream, a
cluster, UMAP and a mixture-of-experts router are, has never seen this app, works in a window 1280 to
1600 wide, and wants to explore a lens and then show it to colleagues.

**Key points.** None: the screen does not teach. (The plots gate has them.)

**The rubric** (each 1 to 10; a 10 is rare):

| # | Criterion | A 10 | A 5 |
|---|---|---|---|
| 1 | Room for the plots | at the window's usual size the plots that carry the findings are large enough to read without filling a panel, and nothing less important takes their space | readable only after folding or filling other panels |
| 2 | Finding one's way | a newcomer can say what every panel is for and finds how to change the layers in view, the colour and the selection without help | about half the controls can be guessed |
| 3 | Legibility | every label, legend and hover is readable; nothing is clipped or overlaps | the main labels read, secondary ones are clipped or crowded |
| 4 | Selection and linkage | picking a cluster, a route, a sentence or a pipeline shows plainly what is selected in every panel, with its report | plain in one panel, unclear in the others |
| 5 | Polish and consistency | spacing, alignment, hierarchy and controls read as one designed system | it works but is uneven |
| 6 | The smaller window (1280 x 800) | nothing is lost | usable, with crowding |

**The threshold.** A mean of 8 or more and no criterion under 7 (the protocol's default).

**Side by side.** Two versions of the room, the one of 20 December and today's, in the same five
states, named only A and B; the critic
is not told which is newer and says which is better on each criterion and overall, or "can't tell".
(For the record, never given to the critic: in round one the folder's A is today's room and B is the
room of 20 December.)

**The fault checklist.** Opens with what round one names; each fault becomes a yes/no question about a
named picture, answered again in round two.

**The loop.**
- Baseline: round one's scores (a milestone round).
- The smallest gain that counts at round two: a criterion up by a point or more, or a fault closed,
  with no criterion lower.
- Limits: two rounds at most (Andrew's allowance of 2026-12-21: one critic, and a second round when
  the scores are low); about 0.4 million tokens a round.
- Ceiling: the room shares the window with the app's frame (the top bar, and the MUD terminal's dock,
  which is open when the app starts). What the critic faults in the frame is a structural finding for
  Andrew, not something the room tunes around.
- Preview for Andrew: the pictures page, and the app at `/rooms/observatory`.

**Where this departs from `critic.md`.** One critic a round, not two or three, by Andrew's allowance: so
there is no spread between critics (a lone score moves about half a point by chance), and the
side-by-side runs in one order only (a judge's bias toward a position is not cancelled). The protocol
calls a gate ready for the owner after two passing rounds; here Andrew's own look at L41 decides
whatever the rounds say.

**The critic.** One fresh agent on Opus (a design review; a different model from the one that built the
room, so its eye is not the builder's). It reads only the pictures and their captions: no code, no
documents, no earlier scores, nothing of what was intended.

## Round one (2026-12-21)

**What the critic saw.** The 30 storyboard pictures with their captions, and five pairs marked A and B
(today's room and the room of 20 December, not told which). One fresh agent on Opus, about 148,000 tokens.

**Side by side.** A (today's room) was judged better on all six criteria and overall. B's one advantage:
a selected node's figures were in view without scrolling.

**Scores.** Room for the plots 5, finding one's way 6, legibility 4, selection and linkage 5, polish and
consistency 6, the 1280 window 5. Mean 5.2: under the threshold, so a second round is due.

**Its three main points.** (1) The expert chart was squeezed to a strip (about 15 pixels as the room
opens, 40 at 1280 wide) and its labels overlapped or were cut. (2) A selection did not read: a node and
a route looked alike, a clicked sentence showed nothing, a pipeline barely showed. (3) The 3-D view
filling the room left half its height empty, was a thin band at 24 layers, and its two sliders seemed to
do nothing.

**The checklist, with my answers.** Kind is my triage (fault: mended now; polish; structural: Andrew's).

| Picture | Question (round one's answer was the fault) | Kind | Answer |
|---|---|---|---|
| 01, 30 | Is the expert chart squeezed to a strip (15 pixels as the room opens, 40 at 1280)? | fault | Taken. The charts' panel is now given at least the height that shows both charts whole, and the 3-D view at least 200 pixels; a stack too short for both falls back to plain shares. |
| 02, 03 | Are expert labels cut at the chart's top and bottom edges? | fault | Taken. The room's charts keep 10 pixels clear above and below. |
| 04, 05, 06, 25, 29 | Do expert and cluster labels overlap into stacks? | fault | Taken. Labels that would overlap are left out (the hover still names the node). The chart library sized labels from a glyph this browser lacks, so the labels now state their line height. |
| 25, 26 | Is the animals lens's expert chart a pile of names, or two thirds empty? | fault | Taken. With up to 32 experts in a column the gaps between nodes took more than the chart's height, leaving nothing to draw the nodes with; the gap now shrinks until the column fits. |
| 04 | Is pipeline P4 missing from the chips? | fault | Taken. Up to six pipelines get a chip (three before). |
| 10 | Are the 3-D view's layer names faint, small and cut? | fault | Taken. 12 pixels, bold, on a light plate, with room kept for them above the scene. |
| 13 | Seen from above, do the layer names float away from their layers? | polish | Taken. A name now stands over the middle of its layer's depth. |
| 19 | Is the selected node marked apart from the rest of its lit path? | fault | Taken. The selected node is ringed in the accent colour; a selected band glows. |
| 19 | Does the expert chart change when a cluster is selected? | fault | It did (the members' experts light), in a chart squeezed out of view. Mended with the first row. |
| 20 | Does a selected route look the same as a selected node? | fault | Taken: the mark above tells them apart. The picture's route held the same 79 sentences as its node; round two shows one that holds 67 of 191. |
| 21 | Can one tell what pipeline P1 lights? | fault | The storyboard's choice: P1 is the trunk 361 of the 499 sentences take. Round two lights P2. A lit group is now drawn as fine lines, not a slab. |
| 23 | After a click on a sentence, is anything different? | fault | The storyboard's fault: its click landed on the list's heading. Round two clicks a sentence. |
| 19 | Are the node's own figures pushed below the lens summary and the report? | structural | Taken in part: the lens summary folds while something is selected. Whether the figures go above the report is a question for Andrew. |
| 15 | After both sliders are raised, does the plot look the same? | fault | The storyboard's choice: the camera keeps the scene in view, so raising both alike changes nothing; one alone changes the proportions. Round two raises Scale alone. Whether two sliders that cancel are right is a question for Andrew. |
| 10, 27 | In the filled 3-D view, are the top and bottom of the room empty? | polish | Not taken: the scene's proportions are the user's (Scale). A starting proportion fitted to the panel is a question for Andrew. |
| 17, 28 | At 24 layers, is the 3-D view a thin band with piled-up names? | structural | The names: taken (above 12 layers the marks go unnamed and the hover names them, as in the flow charts). The band: one row of 24 layers is wide and low whatever the camera does; another layout is Andrew's call. |
| 01 | Does the terminal dock take a quarter of the window as the room opens? | structural | The app frame's. A question for Andrew: the dock folded when the observatory opens. |
| 01 | Is colour set in two places? | structural | For Andrew. |
| 07 | Does "Steps in view 6" show seven columns? | polish | For Andrew (six steps between seven layers; the name is his). |
| 08 | At 24 layers, are all node labels dropped? | structural | As in the original (labels show up to 12 steps). For Andrew. |
| 09 | Does the output legend recolour when the colour axis changes? | polish | Not taken: by the rule in `color/scheme.ts` an output category never shares a colour with a value of the colour axis in the same chart. Fixed output colours are an option for Andrew. |
| 09 | Are register-coloured flows too blended to match the legend? | polish | Blending is the design; the Stripes switch shows the exact shares. Round two shows it on. |
| 10 | Do the rings carry only C0 to C4? | polish | Not taken: the layer is named above and the hover gives the full name. |
| 22 | Does the fingerprint lack expert numbers, stop at layer 11, and ignore the selection? | structural | As in the original. For Andrew. |
| 24 | Does the More menu cover the plot? | polish | One of L41's particulars, waiting for Andrew. |
| 20, 21 | Do the Members heading wrap, and the pipelines table's chain column run past the edge? | polish | Not taken: both components are shared with the frozen Layers page; the table scrolls sideways in its tab. |
| 01 | Is the report cut at the panel's bottom with no cue? Is "Red → Blue" unexplained? Is the fill control a small grey icon? | polish | Not taken this round: kit-level changes, listed for Andrew. |
| 30 | At 1280, are the capture name, the count and "Output" cut short? | polish | Not taken this round (the top bar is the frame's). |
| 19 | Does the report show missing-glyph boxes? | – | Not the app: this browser lacks the fonts. |
| 25 | Is "(each item's own word)" placeholder text? | – | Real text: this capture's target differs per item. |
| 29 | Is the Details panel mostly empty on the ticks lens? | – | True: that lens has no cards yet (`docs/plans/demo-labelling.md`). |

**Found while checking its pictures.** A second fit of the camera arriving while it still glided to the
first (the dock folded just after the room opened, or a slider dragged) was taken for a move by hand,
and the scene could be left running off the panel. The camera now counts as held by hand only when the
user pressed or scrolled on the chart since it was last placed.

**Verdict.** Under the threshold. Faults mended, the storyboard corrected (three captured states, two
pictures added: Stripes on, a cluster bar's hover); round two follows.

## Round two (2026-12-21)

**What the critic saw.** 32 pictures of the mended room from the corrected storyboard
(`screens/new-app/observatory/critic/round-2/`), and seven pairs marked A and B (A round one's
pictures, B round two's: the other way round from round one's pairs, and not told which). One fresh
agent on Opus, about 167,000 tokens. It answered round one's checklist as 42 questions, without
round one's answers.

**Side by side.** B (the mended room) better on all six criteria and overall: both charts readable
where the expert chart had been a strip, no clipped or stacked labels, layer names that read in the 3-D
view, the selected node marked, the fourth pipeline's chip. Its cost, as the critic put it: a little of
the 3-D view's height.

**Scores.** Room for the plots 5 (was 5), finding one's way 6 (6), legibility 6 (4), selection and
linkage 6 (5), polish and consistency 5 (6), the 1280 window 6 (5). Mean 5.7 (was 5.2): under the
threshold. One criterion is a point lower (polish), so by the loop's own rule this is not a clean gain,
though the side by side is unanimous; a lone critic's score moves about half a point by chance.

**The checklist.** Of round one's 42 questions, 22 are closed: the expert chart's strip (as the room
opens and at 1280), every question on clipped, overlapping or piled labels in both lenses, the missing
chip, the 3-D view's layer names (faint; floating when seen from above), the slider that showed
nothing, the selected node's mark, the expert chart's answer to a selection, the unseen pipeline, the
unseen sentence click, the animals lens's empty expert chart, the piled names at 24 layers. 20 stay
open, each already answered in round one as Andrew's or as not taken: the dock's quarter of the
window, the report cut without a cue, "Red → Blue", colour set in two places, the small fill control,
"Steps in view", no labels at 24 layers, the output legend's colours, blended register colours, the
empty top and bottom of the filled 3-D view, rings without their layer, the node's figures under the
report, the Members heading and the chain column, the fingerprint (two), the More menu, the animals
3-D view's crowded names, the 1280 truncations. One more stays open in part: a selected route still
cannot be told from a selected node in the 3-D view.

**New in round two, with my answers.**

| Picture | Question | Kind | Answer |
|---|---|---|---|
| 21 | Do the charts show layers 10 to 16 while the strip and the 3-D view show 6 to 12? | fault | True, and a real fault of the room, older than today's changes: the charts' scroll handler compared against the layer of an earlier draw, so when the page was busy during the glide to a layer, a half-way position could be kept as the layer in view. Mended: the handler reads the scroll position and the layer as they are when it runs. |
| 19, 20 | Is the selected ring, or the selected route's two ends, unmarked in the 3-D view? | fault | Taken: the selection's rings are drawn in the room's colour. |
| 21 | Does the lens's summary open again for a pipeline when it folded for a node and a route? | polish | Taken: it folds for any selection. |
| 32 | Does a line of the bar's hover run past its box? | fault | Taken: the room's hovers wrap. |
| 23 | Does the cluster chart show the whole band where one sentence passes? | polish | Not taken: a lit band keeps its width so nothing moves (as in the original); the one item's path is drawn alone in the 3-D view and listed in Details. |
| 19 | Is the expert chart's answer to a selection only a faint dimming? | polish | Not taken this round: the members' experts keep their colour and the rest fade, by the same rule as the cluster chart; a cluster's members spread over many experts. |
| 12 | Turned to the side, do layer names sit far above their layers' rings? | polish | Not taken: the names share one line along the scene's top. |
| 25 | With 8 to 10 clusters a layer, is the cluster chart too thin at 125 pixels? | structural | For Andrew with L42: the charts' shares follow a drag of the divider; a taller start for a lens with many clusters is possible. |
| 09 | Is one red used for a register value and an output category at once? | fault | True, checked in `color/scheme.ts`: output categories take the palette's next colours after the axis's values, three register values and six output categories need nine, and the palette holds eight, so the ninth (vehicle) wraps round to the first (casual). A longer palette is a choice of colours: for Andrew, with the output colours. |
| 17, 28 | Is the 24-layer 3-D plot a band 110 pixels tall? | structural | As round one: for Andrew. |
| 02, 20, 22, 24, 30, 32 | The report cut through a line; truncated words in a card's bars; "Tokens" and "Flow" alike beside an unexplained "Cov"; the heatmap's scale; the More menu repeating the caption; the legend on three lines at 1280; two hover styles | polish | Not taken this round; the cards and the fingerprint are as in the original. Listed for Andrew. |

**Verdict.** Two rounds were the limit Andrew set, and the gate has not passed: 5.7 against a bar of 8.
What separates the room from the bar is mostly not faults now but design: where colour is set, what a
selection shows in every panel, the 3-D view's use of its room, and the app frame's dock. Those are in
L42 for Andrew, who is the gate.

## After the rounds: the owner's answer (2026-12-21)

Andrew kept the room as built (L41), which settles the gate: he is the gate, and the scores above
stand as the critics' reading, under the bar.

He also said how the plots are meant to be read, and asked whether the critics had the data open as
a person would [PRIN-17]. They did not. In both rounds the critic saw the storyboard's pictures
only. Some pictures showed a node or a route selected with its Details panel, but the critic could
not open a node of its own choosing, and only 27 of the lenses' 790 nodes had a written card, no
route any. A person reading the room finds a branching point by eye, opens that node and reads its
route and its cluster and expert cards; messy parts of a chart are expected, since the aim is to
find insights and not to show everything.

What this changes for any later round (none is allowed for now): the critic is given the room
itself, or pictures of the nodes it asks to open, with their cards; and the labelling
(`docs/plans/demo-labelling.md`) comes first, so that there are cards to read.

