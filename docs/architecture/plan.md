# OpenLLMRI: plan and architecture

Related: docs/design/requirements.yaml (the numbered requirements), docs/design/design.md (the
design and requirements), docs/pages/build.py (the pages), docs/pages/check.py (the page checks)

**Status:** drafted on 2026-10-11, for Andrew's review section by section. This document holds the
order of work and each phase's plan, which Andrew approves here [DOC-9], and how the software is
built. What the software is for, and its requirements, are in
[the design-and-requirements document](design.md#how-to-use).
- **Requirement ids** in brackets are chips on the page; pointing at one shows it in full.
- **Questions** are numbered in the order they were asked (L1, L2 and so on); in charts, L0 to L23
  are layers instead.
- **Technical words** are explained under [Terms](plan.md#terms), near the end.

## Where we are {#where-we-are}

**Done (2026-10-20): the work that needs no model** [ORDER-20]. The four lens method
changes are built (the decoys in part: they keep only the design's correlations that run through
the label), and every number they changed is corrected, including the four tuned lenses' held-out
tests, now run on five draws each. Averaged over the draws, tuning per layer gains little: a
median over the layers of 0.02 and 0.05 AMI on the tank and calibration sets, and nothing on the
single words and the animals. The steps are under
[Work that needs no model](plan.md#phase-model-free).

**Now (2026-12-21): Andrew's answers on the observatory and the labelling.** He kept the
observatory as built [ROOM-31] and said how its plots are meant to be read: a person finds a
branching point by eye, opens that node and reads its route and cards [PRIN-17]. The two changes
he chose are built (a class shown alone from the legend, the terminal folded on opening)
[ROOM-32, ROOM-33], with seven particulars of Claude's that wait for his decision (L46); the
critics' other suggestions were Claude's to choose from and show him [ROOM-34]: its verdicts are in
the design document, the first of them are built, and he kept them all later that day (L44). The
labelling goes ahead, in this order
[ORDER-27]: a vocabulary run on single words first (a large set over parts of speech and kinds of
meaning, unambiguous words only) [SET-31], then the five demonstration lenses; cards on Sonnet 5.5
once it passes the analysts' test, for every cluster and every route of 10 items or more [LLM-19];
the network of latent space built in the backend [LLM-18]. With the vocabulary run he asked for
views narrowed by category [APP-38], PCA and other ways of clustering as lenses [LENS-58], and an
agent free to tinker [LENS-59]. The plan is `docs/plans/demo-labelling.md`. His answers to L45
later that day settled the rest: the vocabulary set is about 3,000 words in the shape proposed
[SET-31]; the model is loaded for its capture once the set has passed its audits, and the backend
put back without it after [ORDER-28]; PCA and the other groupings become lenses with the lens
workshop [LENS-58]. The network of latent space is built in the backend the same evening (step A3
of the labelling's plan): cluster pipelines and hubs for any version of a lens, each pipeline read
against the expert pipelines, the network card, and each analyst call's tokens recorded
[LLM-18]. That night he answered the open questions: the seven particulars kept (L46); the nodes
where cluster pipelines meet listed beside the hubs (L47), built at once; the lens on what
attention writes and the share brought by attention to be built with the observatory (L35.1,
L35.2); the withdrawn attention parts left out (L35.4); and blocking attention handed back to
Claude to think through (L35.3), which it did. The observatory then got its view of the network
(step A4 of the labelling's plan) [ROOM-35]: chips for the cluster pipelines, a side of the Pipes
and hubs tab for each network, one summary in every hover, and a table of clusters against
experts over the fingerprint. On 2026-12-22 he answered the three questions left: the ten
particulars of the network's view kept (L49); blocking attention kept as thought through, in
slice 8 (L48) [INT-10]; and the two attention parts placed after the labelling's observatory
steps and before the vocabulary set (L50) [ORDER-21]. The same day the views narrowed by
category were built in the observatory (step A5) [APP-38, ROOM-36]: an "Items" control in the
bar, the choice kept in the address, and the charts, the 3-D view and the tables counted again
for the kept items, in the app. That evening he gave his word for three things Claude had
asked: the analysts' test run again with the first network card written, the skill files
updated as Claude sees fit, and the local commits pushed. The 19 commits were pushed. The test
at the new prompts passed on Sonnet 5.5 and did not pass on Opus 5.5 [LLM-19]: Opus called the
decoy network a clear pattern, and what it read there was real, because shuffling the designed
values left each cluster pipeline and each expert pipeline holding the items it held, so the two
networks still lined up. The decoy is corrected (the expert pipelines' members are dealt out
again), and on his yes of the same evening Opus's test was run again and passed (18 calls), so
both analysts hold a pass at the present prompts. The first card on the network of
latent space is written on the tank lens, by Sonnet 5.5, the analyst that passed [LLM-18]. The
three skill files have their lines. The plan for the two attention parts is written
(`docs/plans/attention-parts.md`). Later that evening he said yes to the four things Claude had
asked: the attention parts built as their plan says (L53 to L55), Opus's test run again, the
word `keep` added to the backend's list of view fields (the backend's suite passes whole again),
and the backend's check on GitHub given the image it last passed on, with one push. That night
the two attention parts were built, in seven steps, with no agent and without the model: a lens
can be built on what attention writes; the observatory shows such a lens as a third chart, the
attention row, lit by the same selection; an expert's card, its hover and its evidence say how
many of its items their own attention brought there; and the table over the fingerprints
crosses any two of the three views [LENS-55, LENS-56, LENS-57, APP-37, ROOM-37]. What waits
for him is listed under "What needs Andrew" below. On 2026-12-23 he answered two questions: the
narrowed view's particulars are kept (L51), and the backend may narrow too, as a step of its own
before the vocabulary set (L52). That step's plan is written (`docs/plans/backend-narrowing.md`)
and waits for his word (L58). The vocabulary set is started: its outline of 64 kinds and 300
families is fixed as Claude's proposal, and a sample of 350 of its 3,000 words is written and
audited (`data/sentence_sets/lexical/vocabulary_v1.json`, its guide beside it); the rest waits
for his look at the shape (L57). On 2026-12-24 he answered the three open cards, each as Claude
recommended: the attention row's particulars are kept (L56), the rest of the set is written as
shown (L57), and the backend's narrowing goes ahead (L58). On 2026-12-25, on his word in chat,
the studies list was mended (it failed whole on a clone without the lake), and the backend's
narrowing was built by its plan: the backend counts a narrowed view's charts, fingerprint and
members, and the room says nowhere any more that a thing cannot be narrowed. The same day he
kept the two particulars that the build changed (L59), and allowed pushing as the work goes; the
eight local commits were pushed. The rest of the vocabulary set was written that day: all 3,000
words, passing the audit. A read of 100 words drawn at random found six with a common second
use, which were replaced. On 2026-12-26 the whole set was read for second senses (Claude's
addition, from that result): 131 words replaced, where the line was drawn written into the
set's guide as Claude's judgment, and the audit passing again. Its capture was tried the same
day and given up before anything was stopped or loaded: other programs held 3 GB or more of the
graphics card, and the model takes 14.3 GB of its 16. Andrew then set the capture aside: his
other work on the computer comes first, so the capture runs when he says, and what comes next
is planned meanwhile [ORDER-28]. The lens workshop (step 7) takes the new kinds of lens into
its plan. That plan is written (2026-12-26; `docs/plans/new-app-step-7.md`, summed up under
[Step 7, the lens workshop: the plan](plan.md#step-7)). Andrew approved it on 2026-12-27, taking
Claude's recommendation on all four questions (L60 to L63), and the room was built and walked the
same day (the run log is `docs/new-app-step-7.md`, the report
`docs/testing/reports/new-app-step-7.md`). The layers at a glance were built and walked that
evening. The plan's second part, the new kinds of lens, was read and designed that night (nothing
built), and its two questions were answered the same night with Claude's recommendation on both
(L67, L68). Its first building step, the reductions, was built that night too: UMAP sits behind
one interface and gives the same lenses as before, PCA is the second reduction, and a lens says
what it can answer; nothing in the app shows it yet (the form comes later in that plan). The groupings
followed (2026-12-27): Ward sits behind its own interface and gives the same lenses as before,
spectral and k-means are the two other groupings, a lens without a tree keeps its groups for every k
from 1 to 20 so that a new k still needs no refit, and a lens says what its grouping answers. Then
everything that reads a lens (2026-12-27): validation, tuning, readings, routes, the axes analysis,
node details and the reports' evidence ask a lens what it can answer, so a lens of any reduction and
grouping goes through all of them; tuning searches the lens's own reduction and keeps its grouping;
and the raw-space comparison is worked out by the exact PCA, each record naming the method that made
its lines. The workshop's form and the labels followed (2026-12-27): the form builds and tunes a
lens of any reduction and grouping, one of each in view at a time, whatever reads a lens names its
own reduction and grouping, and the room was walked whole at both sizes with lenses on PCA built from
its forms. The `/cluster` skill's lines followed (2026-12-28): the skill names the new kinds in every
operation that takes them and holds a worked example of three approaches built on one capture,
validated and compared, each command run as written. The first lenses of the new kinds followed the
same day, on the whole tank capture: one of each kind and a tuned PCA lens, validated and put beside
its UMAP lens; held out, the six kinds reach the same best score within 0.02 and differ in where they
reach it and how well they hold across layers. On Andrew's word of that day a mass-mean lens's entry
in the lens list no longer carries settings it never used. The plan closed the same day: the walk
run whole (82 checks, all passing), the app's and the backend's whole suites, and the closing report
for the new kinds of lens (`docs/testing/reports/new-app-step-7-new-kinds.md`). One thing is left of
it: the thirteen throwaway lenses are still in the lake, because the delete Andrew allowed was refused
to Claude by this computer's permission rules; they go when he runs the one line himself. Next: the
mass-mean lens with one axis per value and a lens made by logistic regression, which Andrew added
to the sources that day [LENS-62, LENS-63]. Their short plan was written the same day
([below](plan.md#designed-values)), after a calculation on the tank capture of what each would
read. He approved it the same day as designed (L71), with the old Build page left as it is (L72);
building began with its reading and design step, done the same day (the design is in the plan,
and one question came of it, L73, answered that day: the answer to L72 is kept), then the build and the record, and everything else that
reads a lens, both done that day too: the backend builds such a lens by either method, and
every route that reads a lens works on it or refuses it with the reason. The backend's part is
finished, and the lens workshop's too, built and walked that day: the third approach and its
form, the list's group, the bench's results and readings, the compare chart's line. The
observatory's part followed the same day: such a lens opens there as a lens with nodes does,
worded for what it is and asked for nothing the backend refuses, and the old Build and Layers
pages are pictured with one, none of their files touched. The plan's last step closed it the
same day: the `/cluster` skill's operation, each command run as written; three first lenses on
the whole tank capture, which read the label at 0.79 (logistic regression) and 0.68 (mass-mean)
and the register at 0.57, where the six kinds of lens with nodes read 0.45 to 0.52 and 0.08 to
0.17; and the report (`docs/testing/reports/designed-value-lenses.md`). The backend is closed
again until the next plan opens it. Left of it: the throwaway lenses, which Andrew removes with
his own line.

**Done (2026-12-28): the observatory's window of layers, a mend.** The walk at that closing
found that on a busy machine the observatory could be left with the address and the charts on
different layers (L74). Andrew's answer the same day: mend it now, as a small step of its own in
the app. The plan is `docs/plans/observatory-window-mend.md`, its run log
`docs/observatory-window-mend.md` and its report
`docs/testing/reports/observatory-window-mend.md`. A record on a slowed page named the cause:
the room's own jump down to the attention row cut its sideways glide short, and the room then
wrote the place where the charts stopped into the address (5 of 10 slowed rounds). The reader's
own input in the charts' area now says whose scroll it was. After the mend: 30 of 30 slowed
rounds right; ten new unit tests, five of which fail on the code before it (637 in all); two
new checks in the room's walk, which fail with the old panel put back; the walk whole at both
sizes, 56 of 56 checks each [APP-18, APP-37].

**The departments are built and walked,** approved by Andrew's answers to L75, L76 and L77 the
same day and built by [their plan](plan.md#step-8); the run log is `docs/new-app-step-8.md`
and the report `docs/testing/reports/new-app-step-8.md` [ROOM-15, ROOM-21]. Built on
2026-12-28: the backend's read-only route for a lab's preset,
the boards' rules, the department's page for all four departments (who is working there, the
four boards, the study chosen beside them), and the polysemy lab's page (the lab's capture read
in the observatory's view through the saved lens, the capture locked, with the MUD closed too).
L78 was answered on 2026-12-29 (Claude's recommendation): the MUD was opened for the lab's own
`lens` commands, which now open a lens on the lab's page and name the saved lens. The walk
followed the same day (`docs/testing/walks/departments.js`): 37 of 37 lines at each of two
window sizes with the MUD up and a guest walking into the lab, the lab's lines again with the
MUD closed, and each board compared with the backend's own replies. Seventeen particulars
decided while building are listed in the report for Andrew's look.

**The simulation rooms are built and walked** (2026-12-29), by [their plan](plan.md#step-9),
which Andrew approved the day it was put (L79, L80 and L81, each with Claude's recommendation);
the run log is `docs/new-app-step-9.md` and the report
`docs/testing/reports/new-app-step-9.md` [ROOM-7, MUD-24]. Built: the backend's five read-only
routes for the scenario library and the agent's runs; one page for the three public rooms and
each department's own, with the library, the runs captured so far and the sheet of what is
chosen (a set, a scenario as the agent meets it, a run with its results) beside the terminal,
which the room opens on entry; a department's own sets and runs first and marked; and two
buttons that type a scenario's play lines for a researcher standing in the room. The walk
(`docs/testing/walks/simulation.js`) passes 24 of 24 lines at each of two window sizes with
the MUD up and a guest walking in, each list and sheet compared with the backend's own replies;
the departments', the observatory's and the lens workshop's walks were run whole afterwards.
They pass, but for one line in each of the observatory's two passes at the laptop size, lost
to a change of the machine's network while the page loaded; each passes run alone.
Eighteen particulars decided while building are listed in the report for Andrew's look. The
app, the backend and the MUD are closed again until the next plan opens them.

**The library is built and walked** (2026-12-29), by [its plan](plan.md#step-10), which Andrew
approved the day it was put by his answers to its three cards, each with a note that widens it;
the plan was revised on them before anything was built. The run log is
`docs/new-app-step-10.md` and the report `docs/testing/reports/new-app-step-10.md`. It is a
shared shelf of papers, findings, guides and other writing for the AIs and for people, other
authors' work included, laid out by the areas of each field for every team [ROOM-5, ROOM-39].
Built: the shelf's files (a map of three fields and seven areas, and one file a piece with a
digest written for an agent); the first shelf of twelve pieces, two papers written here and
ten pieces of mechanistic interpretability held as a digest and links; four read-only routes
in the backend; the library's page, with its search, the jump box's `library` and a line on a
study's panel; and three commands in the MUD's library (`sections`, `read`, `find`), each of
which opens the page at the same place [ROOM-40]. The walk (`docs/testing/walks/library.js`)
passes 18 of 18 lines at each of two window sizes with the MUD up and a guest typing the
commands, and 12 of 12 with the MUD closed, the page and the terminal compared with the
backend's own replies. The departments', the simulation rooms', the observatory's and the lens
workshop's walks were run whole afterwards. They pass, but for one line of the observatory's
pass at the larger size, lost to a busy machine; it passes run alone. Thirty particulars
decided while building are listed in the report for Andrew's look. Its two small questions
were answered the same day, both as Claude recommended: the first shelf is kept as chosen and
the MUD's commands keep their names (L85, L86). On the roadmap from his answers, in no plan
yet: research agents filling the library, and a map of concepts [ORDER-29]. The app, the
backend and the MUD are closed again until the next plan opens them.

**The descriptions are approved and being built** (Andrew's answers of 2026-12-29), the new
app's step 11: [the plan](plan.md#step-11) gives each room a description of one paragraph
beside its one line, printed by the MUD on `look` in colour, and puts the rooms' texts and the
greeter's and guests' cards before Andrew in passes, on a page of their own. By his answers
the voice is between a pictured place and a plain account, and the rooms are drafted by one
agent on Sonnet and reviewed by another. Built as far as the first pass on 2026-12-29: every
room has a first draft, the MUD prints it folded and in colour, and the texts are on the page
"Institute Descriptions" for Andrew to read at a time of his own; the drafts stand until
then, and no card asks for it. The app's part is built too (L91, left to Claude's
recommendation): a room's description shows in the box beside the floor plan and on the pages
of the rooms with no screen of their own. By his word of 2026-12-30 a description no longer
says the exits over again: none names a room its own doors lead to, and the layout's test
holds them to it [ROOM-45]. The run log is `docs/new-app-step-11.md`
[ROOM-19, ROOM-41 to ROOM-43, MUD-41].

**A fault in the app following the character is mended** (2026-12-30, his answer to L93):
two walks typed close together could end with the character pulled back into the first
room. The rule that moves the character to a chosen page now leaves alone a page the app
has just opened itself; going back or forward to such a page still moves the character.
Plan `docs/plans/following-mend.md`, run log `docs/following-mend.md`, report
`docs/testing/reports/following-mend.md` [ARCH-12, ROOM-9].

**The walk of the whole app is approved and started** (2026-12-31), the new app's step 12:
[the plan](plan.md#step-12) makes one table of every feature of the old app with the check
that shows it working in its room, writes a walk for what crosses rooms and for the three
rooms that never had one, runs every walk again whole, and pictures every room at both
window sizes; then comes a route for Andrew's own walk. He answered its three cards the day
it was planned, each as recommended: go ahead (L94), mend the small faults in the step
(L95), and one agent on Opus reads the app from its pictures, once (L96). The run log is
`docs/new-app-step-12.md` [APP-1, APP-6, ORDER-6].

**Its work is done but for Andrew's own walk** (2027-01-01): the table, the missing lines,
the whole run, the mends, a picture of each room, the cold reader and the records. Six small faults were mended in the third step, each with a test written first: the bar along the
top at 1280, the terminal's second connection, a board's dates, two charts of the lens
workshop and two lines of the skills. After them six of the seven walks pass whole at both
window sizes; the observatory's passes whole at 1600 and, at 1280, line by line over two
passes on a loaded machine. Three things that are more than a small mend went to Andrew on one card (L97). Each of the 23 rooms is pictured at both window sizes, the old Layers and
Build pages beside the rooms that replace them, as the first section of the page "New app
pictures". The cold reader, one agent on Opus, read those pictures once with no guide and
listed 48 points; each has a verdict in `docs/testing/critics/whole-app-cold-reader.md`. Five
were small faults and are mended, each with a test written first: the strip of layers' last
chip at 1280 (seen in the pictures before the reader ran), four sentences of the simulation
rooms, the hint on the lab's greyed capture picker, and a line the cold storage room said
twice. Three would change a screen and went to Andrew on a second card (L98): the size of
the names on the entrance hall's map, one line that says what the MUD is, and doors as links
on every room's page. All seven walks were run again on the mended code at both window sizes.

**He answered both cards on 2027-01-01, every part as recommended.** Five parts are changes
to the app, approved and built on 2027-01-01: the entrance hall's map drawn across the pane's full
width [ROOM-46], one line there that says what the MUD is [ROOM-47], every room's page
listing its doors as links [ROOM-48], the observatory's list of sentences holding the lens's
own [APP-40], and the note above the 3-D picture shown whole or not at all [APP-41]. They
had [a small plan of their own](plan.md#walk-cards) and were built before his walk. The
sixth, a left room's requests, goes with the retirement [APP-42]. The step's records are
written: its report ends with what was not tested and a route for his walk, which is also
the first section of the page "New app pictures", and the register of known problems was
gone through row by row. His walk had its card (L99), which he answered later that day
[APP-39].

**Slice 2, capture and jobs, is planned (2027-01-02); nothing is built.**
[Its plan](plan.md#slice-2) is the first of the slices after the new app [ORDER-7]. As written,
everything in it is built and tested without the model, and the checks that need the model are
gathered into one sitting, run on Andrew's word. He answered two of its cards the same day: the
MUD's address is built with hosting, later [MUD-19], and the leftovers go, six more pictures
included [DATA-13]. On the third he asked which programs hold the graphics card. The Windows
desktop does, and no session; and the model's load was never tried on 2026-12-26, so that it
would not fit was Claude's estimate. He then approved the slice (L103): one try at loading the
model, then the build. The try was made and the model did not load: Windows ran short of memory
as the model's files were read, and the try's guard stopped it. So the slice is built as
planned, without the model. Its design is written (the plan's section "Designed"), with one
card for Andrew (L104). Its writer is built (a capture's files are written in parts and gathered
when it ends), and a capture now records its recipe and the token ids of every pass; the part of
that step that needs the card's answer waits, and the lane inside the backend is next
(`docs/slice-2.md`).

**The old pages are retired (2027-01-01),** the new app's step 13 and its last, by
[its plan](plan.md#step-13). Andrew had the step planned and carried out without the plan or
its list of what goes shown to him first; he walks the whole app afterwards, with other
finished work [ORDER-30]. The Layers and Build pages and the eleven components only they used
are gone; the app opens on the entrance hall; the old addresses lead to the observatory and
the lens workshop with the view kept; and a room that is left ends the reads its page still has
out [APP-42]. Every walk was then run whole at both window sizes on one commit, and every room
pictured again. With this the new app does everything the old one did [APP-1, APP-5, ORDER-6].

**Earlier the same day: the observatory's 3-D view, after Andrew's first look.** He found the view too
small to follow the bundles between clusters, and asked for the room to be rearranged around it and
for the clusters to be marked in it, with their descriptions on hover. That was built as a try
(approved later that day, L41); it is the last entry under step 6 in [The new app](plan.md#the-new-app).
The same day he allowed two critics for the room (its screen; reading its plots:
`docs/testing/critics/`), and decided that the analysts finish the demonstration lenses: every
cluster and route named with a fuller card, and a network report for each chart, the two read side
by side [LLM-17, LLM-18, ORDER-26]. That was planned in `docs/plans/demo-labelling.md` (answered the same day, above).
The critics ran their two rounds: the screen scored 5.2 then 5.7 of 10 and the plots 5.8 then 6.0,
both under the bar of 8, with the mended room preferred to the one before each time; a critic new
to the data read the tank and animals lenses rightly on 11 of 12 points from the plots alone. The
faults they found are mended; what they raised that changes the design went to Andrew, whose
answers are above.

**Before that (2026-12-20): the new app's step 6, the observatory.** Steps 1 to 5 are built: the floor plan
and its map, the shell, the MUD's rooms, the AI scientists with their cold storage room, and the
studies room. Step 6 moves everything in today's Layers view into the observatory's room. Andrew
asked for it to be planned and built without waiting for him, and handed Claude two decisions: what
the greeter is called, and the floor plan from here on. The plan is `docs/plans/new-app-step-6.md`; the
steps are under [The new app](plan.md#the-new-app).

**Before that (2026-10-28 and 2026-10-29): steps 4 and 5.** Andrew reshaped step 4: each
department has scientists of many views, taking turns, with a cold storage room where any of them can be
brought up, and a bank of guests. The roster was drafted by Claude and settled with him for three
departments; discordant studies comes last. Step 5 is the studies room: every study, its notes read
in the room. The design is under [The AI scientists](design.md#scientists)
[MUD-33 to MUD-39, ROOM-27, ORDER-25].

**Before that (2026-10-27): steps 1 to 3 of the new app.** Andrew approved the new
app's plan (L38) on 2026-10-22, and work started at once. His review of the two documents goes on
alongside [ORDER-24]. Step 1 is done. After two rounds of drafts and his corrections, Andrew
approved the institute's floor plan on 2026-10-27 [ROOM-25]. It is one floor: the visitors' rooms
at the front, the shared research rooms in the middle, the four departments together along the
back. The plan is stored as the layout file, `data/institute/layout.yaml` [ROOM-16]. Step 2, the
shell, was built the same day. It has a page for every room, the entrance hall with the map, the
jump box (for going to a room by typing its name), each room's accent colour, and a set of
ready-made controls (buttons, toggles, tabs and so on). Every room except the entrance hall is a
placeholder until its own step. Step 3, the MUD's rooms, was built the same day: the MUD builds the
institute from the layout file, each department's room has a board listing its studies, and rooms
move both ways (walking in the MUD changes the app's room page, and choosing a room in the app moves
the character). The steps are under [The new app](plan.md#the-new-app).

**Set aside for later: does the UMAP lens beat raw space?** Andrew prefers UMAP once it holds up
as a classifier against raw-space groupings [PRIN-5]. On the label alone, validation shows it
hasn't won so far. On 2026-10-22 a study began to ask whether it beats raw space on every
designed attribute, and on every pair of attributes that cross: Claude expects UMAP to do best on
such pairs, since its one win so far was on one. Andrew set it aside until
later in the order of work, with its runs part done [ORDER-23]. Its plan and how to resume are in
`docs/studies/umap_vs_raw/`.

**Who writes each split.** Andrew decided that the shares of each split written by attention and
by the experts stay off the node card for now, and the question returns with slices 2 and 8
(L33); the code built for them is kept on a separate git branch [LENS-48].

**Attention in the analysis.** Andrew asked what attention adds, and whether the first proposal
(L35) was useful; his own idea was an attention Sankey over the population [LENS-57]. Claude's
answer, with tests, reworks L35 around that idea: a lens on what attention adds to the token at
each layer, as the third view beside the latent nodes and the expert routes. Tested on four
captures, it paid in one: the framing set, whose read word sits in a question after the sentence.
In the calibration scenes, read the same way, it was clearly ahead of the state lens at one layer
only, and in the other two it showed less. So the gain is modest and specific, mainly for scaffold
studies; the reworked cards were L35.1 to L35.4 [LENS-49, LENS-50, APP-35]. Andrew answered
them on 2026-12-21: the lens on attention's write and the share brought by attention are built
with the observatory [LENS-55, LENS-56]; the withdrawn parts stay out [LENS-54]; blocking
attention he handed back to Claude, whose considered answer he agreed to on 2026-12-22 (L48)
[INT-10]. The two parts are planned and built after the labelling's observatory steps and before
the vocabulary set (L50) [ORDER-21].

**The roadmap from here, in Andrew's order** [ORDER-1, ORDER-22]:

| # | What | State |
|---|---|---|
| 1 | Finish the work that needs no model | done 2026-10-20: attention's test, and the four re-scores written up |
| 2 | The two documents | done; Andrew's review through the boxes goes on alongside the new app (L38.1) |
| 3 | The new app, room by room, starting with the institute's layout and its map | steps 1 to 5 done by 2026-10-29: the floor plan and its map, the shell, the MUD's rooms, the AI scientists, the studies room; step 6, the observatory, built 2026-12-20 and kept as built 2026-12-21, with two approved changes and Claude's picks from the critics' suggestions to build; beside it the labelling of the demonstration lenses, starting with a vocabulary run; step 7, the lens workshop: the room and the layers at a glance built and walked 2026-12-27, the new kinds of lens built the same day in the backend and in the room's form, their skill's lines written and their first lenses built on the whole tank capture on 2026-12-28; the plan closed with its report that day (the throwaway lenses' removal waits for Andrew's own hand); the two new lens sources (a mass-mean lens with one axis per value, L68, and a lens made by logistic regression) planned on 2026-12-28 and approved the same day (L71, L72) and built; steps 8 to 13 (the departments, the simulation rooms, the library, the descriptions, the whole app's walk and the old pages' retirement) done by 2027-01-01. What is left of it is Andrew's own walk |
| 4 | Slice 2, capture and jobs | planned 2027-01-02, nothing built ([its plan](plan.md#slice-2)): built without the model, with one sitting on the GPU for the checks that need it |
| 5 | Slice 3, the builder for sentence sets and scenarios | |
| 6 | Slice 4, agents in scenarios | |
| 7 | Slice 5, time on sentence runs | |
| 8 | Slice 6, the atlas's second version | |
| 9 | Slice 7, the Winter Survival pilot | after slice 6 (L37: Andrew left the choice to Claude, who kept the order; all of it gets done) [ORDER-22] |
| 10 | Slices 8 to 11: interventions, layer transitions, a second model, the paradigm and the AI scientists | |

A slice is one stage of the roadmap that adds a usable piece of the software. Each step is planned
in detail here when it is reached [DOC-9]; the phases below hold the plans.

**What needs the GPU** (when the machine is free): new captures, agent runs, and slice 2's
capture work.

**What needs Andrew:**
- **his own walk through the whole app,** at a time of his own, with other finished work [ORDER-30]:
  the route, room by room, is the first section of
  [the pictures page](https://claude.ai/artifact/AZQnPJusamwx7LovNVKdBU), above every room's
  pictures; the observatory he has looked at and kept (2026-12-21);
- **the guests' cards and the greeter's,** which are still drafts on the roster page; and the
  conversation about discordant studies, when he is ready;
- the two documents' review, section by section, through the boxes under each section.

## Decisions needed {#decisions-needed}

Open on [the design page](design.md#decisions-needed): one card on
[slice 2's plan](plan.md#slice-2), and the standing last question (L25). L104 asks whether
three places in the backend that the slice's steps need, and that the plan's list left out, may
be changed too: the files that describe a capture's records, one function that picks a word's
last occurrence, and the file that sends the app its events.

Answered on 2027-01-02, in chat: the go-ahead for [slice 2's plan](plan.md#slice-2) (L103),
one try at loading the model and then the build.

Answered on 2027-01-01, in chat: the card for Andrew's own walk of the app (L99). He walks it
at a time of his own, with other finished work, and had the old pages retired meanwhile without
the plan shown to him first [ORDER-30].

Answered on 2027-01-01, in the cards' forms, every part as recommended: the two cards the
walk raised (L97, L98). Five parts are [changes to the app](plan.md#walk-cards), approved and
built the same day; a left room's requests went with the retirement, built that day too
[APP-42].

Answered on 2026-12-31, in the cards' forms, each as recommended:
[the walk of the whole app](plan.md#step-12) goes ahead as planned (L94); the small faults
it finds are mended in the same step, each with a test first and a picture before and after
where it shows (L95) [APP-39]; and one agent on Opus reads the whole app from its pictures
with no guide, once, at roughly 0.3 to 0.6 million tokens, not measured (L96).

Answered on 2026-12-30, in the cards' forms: the card on the first pass over the rooms'
descriptions comes off, since he reads the texts at a time of his own, on
[the page "Institute Descriptions"](https://claude.ai/artifact/NYbz18AqUnCg9uH82Pyewr); one
rule for now, that a description does not say the exits over again (L92) [ROOM-45]; and the
fault in which two walks close together pull the character back is mended now, as a small
step of its own (L93) [ARCH-12].

Answered on 2026-12-29, in the cards' forms: the plan goes ahead, with colour in the MUD's
text for a room and with the rooms drafted by one agent on Sonnet and reviewed by another
(L87); the voice is between a pictured place and a plain account, with none of the mannerisms
of AI writing (L88); the characters as recommended (L90).

The two questions left from the library were answered on 2026-12-29, in the cards' forms,
both as Claude recommended:

- **L85:** the first shelf is kept as chosen: the September 2026 preprint, the July 2025
  paper on concept trajectory analysis, and ten pieces of mechanistic interpretability.
- **L86:** the MUD library's commands keep their names.

The three questions about the library's plan were answered on 2026-12-29, in the cards' forms,
each with a note:

- **L82:** go ahead as planned, the backend opened for the library's read-only routes. The
  library also gathers findings, guides and other writing the AIs should have at hand, and lays
  out each field's areas for every team. A map of concepts comes later [ORDER-29].
- **L83:** the first shelf is the institute's two finished papers and ten of the most
  influential pieces of mechanistic interpretability; research agents add many more later.
- **L84:** the library is read mostly through its own page, and the MUD has a text way to it
  as well, with sections that the page follows.

The three questions about [the simulation rooms' plan](plan.md#step-9) were answered on
2026-12-29, in chat, each with Claude's recommendation:

- **L79:** go ahead with the plan as written, the backend opened for its read-only routes (the
  scenario library's and the agent's runs') and the MUD left closed.
- **L80:** a department's own simulation room shows the whole library and every run, with the
  department's own first and marked.
- **L81:** a scenario's sheet has buttons that type `play` and `agent play` for that one
  scenario; a run over a whole set stays typed by hand.

The three questions about [the departments' plan](plan.md#step-8) were answered on 2026-12-28:

- **L75:** go ahead as planned, the backend opened for the one read-only route that serves a
  lab's settings.
- **L76:** a department's "recent results" board lists the newest lenses of its studies, with
  their dates and held-out scores.
- **L77:** the polysemy lab opens the saved lens `tank-k5-n15`.

L74 (the observatory's window of layers can slip on a busy machine) was answered the same day:
it was mended, as a small step of its own in the app, by the plan
`docs/plans/observatory-window-mend.md`.

L73 (the old Build page and the new lenses, read more closely) was answered on 2026-12-28: the
answer to L72 is kept, and none of Build's files is touched.

L71 and L72 were answered on 2026-12-28, each Claude's recommendation, both about
[the plan for the two new lens sources](plan.md#designed-values): they go ahead as designed
(nodes and flows, the lens's own items placed by their held-out answers), and the old Build
page is left as it is, where such lenses will show with four buttons that do not apply.

L69 and L70 were answered on 2026-12-27 and 2026-12-28, each Claude's recommendation: the two
lines the old Build form prints from the backend's list keep the words they gained with the new
groupings (the line under "Grouping and site", and the note on choosing k by levels).

L67 and L68 were answered on 2026-12-27, with the night's hand-over, each Claude's
recommendation:
- **L67:** the raw-space comparison inside a validation uses the exact PCA from now on. A
  validation says which method made its raw-space lines, and one made before keeps its numbers
  until it is run again [LENS-4, LENS-5]. It is built with the new kinds of lens.
- **L68:** a mass-mean lens with one axis per value, each against the rest, is planned as a small
  step of its own after the new kinds of lens, with its own short plan [LENS-62].

L66 was answered on 2026-12-27, in chat, with Claude's recommendation: both small additions to
the layers at a glance are built (a click on a point opens the observatory at its node, and a
held-out score sits under each plot of a validated lens).

L64 and L65 were answered on 2026-12-27, each Claude's recommendation: Build's charts keep
following their box as the workshop's do, and the six small throwaway lenses on the tank capture
stay until the workshop's plan is finished, then are removed.

L60 to L63, about [the lens workshop's plan](plan.md#step-7), were answered on 2026-12-27, each
with Claude's recommendation. L51 and L52 were answered on 2026-12-23, L56, L57 and L58 on 2026-12-24 and L59 on 2026-12-25; they
are in [the design's decision log](design.md#decision-log).

## How we work {#how-we-work}

**The working agreement,** from Andrew's standing rulings:
1. **A plan Andrew has approved and told Claude to start is permission for what it lists, and
   nothing else** [WAY-1]. Source code changes only when Andrew has said code may change;
   sentence sets, research notes, scratchpads and memory are exempt [WAY-2].
2. **Design first, then build** [WAY-3]: a fixed order of work, the same procedure for every
   phase, progress Andrew can see, and a parked list (the [register](plan.md#register)) with an
   owner for every item; no deadlines and no time boxes [WAY-4].
3. **Documents show the current design only:** superseded content is removed, git keeps the
   history, and a decision reaches every document that describes the thing; replaced requirements
   are the exception and stay in the list, marked retired [WAY-5]. Andrew's own words never go
   into the repo [DOC-8].
4. **Nothing of Claude's enters the design as decided without Andrew's yes.** A decision applies
   exactly its own scope, and his examples show the kind of thing he means, not the exact thing to
   build [WAY-6]. The design is a work in progress that his new ideas update [WAY-25].
5. **Claude is a design partner:** real pushback and ideas, never a rationalized choice; a problem is
   said once, plainly, with alternatives, and then his decision stands [WAY-7]. No question he has
   already answered goes to him [WAY-8].
6. **Discussion before change:** a finding comes to Andrew with a concrete proposal, and the change
   follows his ruling [WAY-9]. Clearly right fixes to tooling are Claude's to make and mention;
   design changes, deletions and data decisions are his [WAY-10]. A deletion comes with a verdict
   for each item [WAY-11].
7. **Within approved work, Claude keeps going** through every step, committing at milestones, and
   stops only for a decision Andrew must make or a real blocker [WAY-12]. When he approves without
   reading, Claude thinks every step through by reading the code and data themselves, not by
   pattern [WAY-13]. No approach is chosen for being faster [WAY-14].
8. **Questions go into a page's form,** never the terminal [DOC-12]. Before Andrew reads a document,
   it gets an independent audit of its marks against his words, a readability review and the page
   checks [DOC-10].
9. **Research:** exploratory analysis is first-class [WAY-15]; every result that can be charted gets
   a figure as the work goes [WAY-16].
10. **Writing:** paper prose and these documents are plain technical English, read by a readability
    reviewer first [WAY-17]; infrastructure is explained plainly [WAY-18]; documents can be wrong,
    and Claude raises what it finds rather than following or quietly overriding them [WAY-26].
11. **Operations:**
    - the skills' procedures, copied exactly [WAY-27];
    - a full restart after any code change [WAY-21];
    - Claude agents run through the user's Claude Code login, with any API key kept out of their
      environment [WAY-23];
    - lake data is never deleted without Andrew's OK [WAY-19];
    - commits bundle a unit of work, and pushes happen at shippable points [WAY-20];
    - when Andrew interrupts, Claude stops [WAY-24].

**Claude's own practice, proposed for Andrew's yes:**
- live tests log in with the agent account or throwaway accounts, never as admin [WAY-22];
- a method proposal is tested with today's tools, where they can, before it goes to Andrew for a
  ruling [WAY-28];
- every published number is recomputed from the data at every layer it names [WAY-29].

**Every phase runs the same way:**
1. Andrew approves the phase's plan here.
2. Re-read the plan and the files it names; check the claims it depends on in the code and data
   themselves.
3. Tests first, wherever behaviour changes.
4. Make the change; run the phase's checks and the baseline test suites, and read the output.
5. Commit; push at the points the phase's plan names.
6. Update "Where we are" and the phase's progress.
7. Anything found outside the plan goes on the register, not into the work.

## What Claude understood {#understood}

Claude's reading of Andrew's recent answers, to check against what he meant. On the page, his own
words for each are shown beside it, from the page's private store.

- **The step back (2026-10-10).** The app is rebuilt from the ground up, its approach left to
  Claude, as long as everything it does today comes back, with more of it visual. The MUD's first
  job is running agents in scenarios, alone or with people taking part, and its second is a way to
  move around the app. The reasoning streams are analysed before the agent is asked to use any
  word. And there are to be two documents, each consistent throughout, modelled on Andrew's own
  pages. Claude read the rebuild as new screens over carried-over chart code, so nothing that works
  is thrown away [APP-1, APP-6, MUD-2, TIME-9, DOC-2].
  <!-- words: 2026-10-10 -->
- **The animal set (L16.1, L16.6).** One framing chosen in advance was too narrow. Instead, animals
  are organized in many ways, each animal is labelled in all of them, and the model's states show
  which ways it follows. Claude is also to give the reasons the first study compared descent with
  way of life. Andrew's point that an animal seen for a moment is identified from a few cues Claude
  read as grouping by quick cues (shape, size, covering, where it is met), which became the
  ontology's ways of looks and setting [SET-12, SET-13, SET-14, SET-15].
  <!-- words: L16.1 -->
  <!-- words: L16.6 -->
- **The builder (L22).** One builder for sets and scenarios. For scenarios, it leaves room to try
  several authoring setups and teams of agents until the scenarios meet their criteria. Claude kept
  that to scenarios and asked about sets separately; L29 then allowed teams for sets too
  [BUILD-1, BUILD-2, BUILD-3].
  <!-- words: L22 -->
- **The order of work (L21) and the rooms (L20).** The documents first, then the new app room by
  room until it does everything today's app does, then capture and jobs. Rooms are the app's
  places, moving with the MUD when it is open. Claude read the room-by-room build as one phase with
  a checklist; the studies room among the first rooms is Andrew's L17.1 answer
  [ORDER-5, APP-4, APP-5, STUDY-2].
- **The documents (L24, L26).** Both in the repo, as pages with comments and forms, written from
  numbered requirements, with the plan moved here. Claude read the model of Andrew's own pages as
  their shape, not their content, and kept this repo's rule that his words never enter it
  [DOC-2, DOC-4, DOC-6, DOC-8, DOC-9].

## Phases {#phases}

The order of work is Andrew's [ORDER-1]. A phase is one unit of planned work; a slice is a phase
that adds a usable piece of the software. Each slice ends with a showcase, one striking figure and
a short findings note [ORDER-2]; the two steps before slice 2 end with the documents approved and
the current app retired instead [ORDER-5, ORDER-6]. Claude proposes that studies run beside the
slices whenever today's tools can carry them [ORDER-14].

| # | Phase | State |
|---|---|---|
| 0–9 | One MUD in one repo | done 2026-10-07 |
| 10 | The design | approved 2026-10-08 |
| 10a | Approval housekeeping and the retirements | done 2026-10-08 |
| 10b | Slice 1, the lens core | done 2026-10-08 |
| 10c | Slice 1b, the tuned lens core | done 2026-10-09 |
| 10d | Slice 1c, animals, objects and tuning by hand | done 2026-10-09 |
| 10f | The two documents | drafted; Andrew's review waiting |
| — | The animal ontology study | done 2026-10-11, beside 10f |
| 10g | Work that needs no model: the four method changes, and attention and the experts | done 2026-10-20 (moved ahead by Andrew, 2026-10-16) |
| — | The new app, room by room | started 2026-10-22 (L38); its plan below |
| 10e | Slice 2, capture and jobs | after the new app (numbered before 10f, then moved later by L21) |
| — | Slices 3 to 11 | in order, each planned here when reached |

### Done {#done}

- **One MUD in one repo (Phases 0 to 9, 2026-10-04 to 10-07)** [MUD-1, MUD-22, ARCH-1, ARCH-7, ARCH-8]:
  - everything moved to `~/OpenLLMRI` on WSL's disk, with an exact copy of the working
    environment; the captures were curated (six kept sessions) rather than copied wholesale;
  - Winter Survival's MUD was imported with its history and became Scaffold Dynamics, the one MUD,
    with Winter Survival's behaviour only in its own rooms;
  - backend tests and continuous integration were added;
  - the staged scenario engine, the scenario library, the institute (hub, polysemy lab,
    simulator), watching and guests came;
  - capture was proven end to end; the old prototype MUD was retired; Andrew walked it, and the
    branch was merged.
- **The design (Phase 10, 2026-10-07 to 10-08):** the old `docs/DESIGN.md`, built from Andrew's
  words, reviewed part by part and approved, with Claude's final read accepted [DOC-17]; then the
  approval housekeeping and the retirement of the old temporal tools (10a) [DATA-12].
- **Slice 1, the lens core (10b, 2026-10-08)** [ORDER-3]:
  - background jobs; lenses with k per layer, versions and saving;
  - the all-layer Layers view; the lens form; colour that shows mixtures faithfully; expert layout
    and fingerprints;
  - validation with the k profile and the self-check; raw space and mass-mean lenses; node
    details;
  - LLM analysis with checked numbers; the command channel and lens building from the lab; atlas
    nodes and study files;
  - showcase: `docs/studies/lens_core/showcase/`.
- **Slice 1b, the tuned lens core (10c, 2026-10-09)** [ORDER-3, LENS-17, APP-29, APP-30, LENS-45]:
  - tuned lenses; reading other captures through a lens, with lit paths;
  - the 3-D view in the lens's own space; pipelines, hubs and experts in every report;
  - the axes analysis; the single-word lens;
  - showcase: `docs/studies/single_words/showcase/`.
- **Slice 1c, animals, objects and tuning by hand (10d, 2026-10-09)**
  [ORDER-3, SET-4, LENS-18, LENS-20]:
  - split words read at their last token;
  - every UMAP setting in the form, settings per layer, "Rebuild with…", the layer preview,
    comparing lenses; a lens that remembers its hold-out design;
  - the animal and object sets and lenses, with the harm axis;
  - showcase: `docs/studies/animals/showcase/`;
  - afterwards, the read site was tested without code and kept at the last token [SET-6].

### Just done: work that needs no model (10g) {#phase-model-free}

**Goal:** the four lens method changes built, and the attention-and-experts shares measured, while
Andrew uses the machine for other work [ORDER-20, LENS-21 to LENS-24, LENS-30].

**Why:** his other work held about 18 of the machine's 23 GB on 2026-10-16, so the model can't
load, and neither item needs it. The method changes make every lens score more trustworthy before
the new app shows them. The shares close one of the gaps Claude named on 2026-10-06, answering
Andrew's question whether watching where populations split is enough to see where the model makes
its decisions [ORDER-20, LENS-30].

The steps, their order and their details are Claude's, in the plan Andrew let go ahead on
2026-10-16; the move itself is his [ORDER-20]. Claude's details include the study coming first, the
stricter line's level (half the best κ a probe reaches), reading the shares against random splits
of the same items, and step 7's condition.

| Step | What | State |
|---|---|---|
| 0 | This record: the move in the requirements and both documents | done |
| 1 | The backend without the model, and one setting for how many workers a job uses [ARCH-13] | done |
| 2 | Folds (the parts of a capture held out in turn) that hold out whole domains, with each class about as common in every fold as overall [LENS-24] | done |
| 3 | Decoys drawn within each label value, and a stricter line at half the best κ (Cohen's kappa, agreement beyond chance) a linear probe reaches [LENS-23, LENS-22] | done |
| 4 | The tuning's test portion drawn several times (draws), and the tuned lenses re-scored [LENS-21] | done |
| 5 | The affected lenses' validation, axes analysis and tuning run again, and every changed number corrected where it is cited | done: the last four re-scores ran on 2026-10-20 through the machine's shared queue, and are written up in the findings notes |
| 6 | A study: the attention-and-experts shares, layer by layer, read against random splits of the same items (shuffled into groups of the same sizes) [LENS-30] | done |
| 7 | If the study's checks hold: the shares in node details (shown on the node card), the split report card and the atlas [LENS-30] | not on the node card for now (Andrew, L33); the code is kept on the git branch `node-card-writers` [LENS-48] |

**Tests:**
- every change is tested on planted data;
- what mustn't change is pinned: the first draw of the test portion, and the folds of designs whose
  families don't cross labels;
- a search gives the same result with one worker or two;
- the backend's endpoints work with no model;
- a browser check of every changed view, run without the model.

**Andrew reviews:**
- the re-scored numbers in the findings notes;
- the study's findings;
- three details of Claude's, with the documents:
  - starting the backend without the model [ARCH-13];
  - the stricter line at half the best κ a probe reaches at any layer [LENS-22];
  - when an attribute differs from word to word, each word gets its own random decoy value, not one
    per family [LENS-23].

**Done when** the method changes are built and checked, every affected number is corrected, and the
study's note is written. The shares go into the node card only if the study's checks pass. The
checks of the rounding and the read tokens passed; the second direction showed that the shares
depend on the direction measured along, so step 7 stays off the node card for now (L33).

**How sure:**

| Claim | Evidence | Certainty |
|---|---|---|
| The backend runs lens work without the model | the lens endpoints and jobs never touch the model, and the capture list needs only the lake's folder (read 2026-10-16); started that way, it held 779 MB and served the app (2026-10-16) | 95% |
| The first draw of the repeated test portion is today's | recomputed for all five tuned lenses: identical (2026-10-16) | 95% |
| The shares add up | each layer's output is its input plus attention's output plus the experts' output, nothing scaled (read); in all seven captures of the study the parts sum to one within 0.0001, and the stored values' rounding could shift a split by at most 5.4% (2026-10-16) | 95% |
| A share's place against random splits says who wrote a lens's designed split | attention's share up to each target: along a second direction, 71 of the 156 marked targets are marked too, on the same side, 67 of them in the tank sentences (2026-10-16) | 60% |
| A share's place against random splits says who wrote a node split | attention's share at the parting layer: along the second direction, 26 of the 197 marked branches are marked too; counting the node card's five shares, 74 of the 487 branches with a mark (2026-10-16); hence L33 | 40% |

### Waiting for Andrew: the two documents (10f) {#phase-documents}

**Goal:** the design-and-requirements document and this document, as pages with comments and forms,
written from the numbered requirements, replacing the old DESIGN.md and `one-mud.md`
[DOC-2, DOC-4, DOC-5, DOC-6].

**Why:** the design had grown into one long document whose decisions were hard to trace and whose
plan lived in Claude Code's own file, out of Andrew's sight; he asked for two documents modelled on
his own pages, first in the order of work [DOC-2, DOC-3, DOC-9].

| Step | What | State |
|---|---|---|
| 0 | The requirements list, with a check that every marked passage of the old DESIGN.md maps to an id | done |
| 1 | The design-and-requirements document | done |
| 2 | This document | done |
| 3 | The pages: one build script (index rail, requirement chips, question cards, a box to write in under every section, everything written collected at the end) and the page checks | done |
| 4 | The checks before Andrew reads: three independent audits of the requirements and the documents against his words and the code, two readability reviews, the page checks, and a browser walk of both pages at desktop and phone width | done |
| 5 | Andrew's review, section by section, through the boxes | waiting for Andrew |
| 6 | After the review: the old DESIGN.md and `one-mud.md` become pointers, and CLAUDE.md points to the new documents; the superseded documents archived | the archive done 2026-10-20, in `docs/archive/` (L32) [DOC-19]; the pointers after the review |

The details (files, scripts, the steps' order) are Claude's, reviewed with the documents [DOC-11].
**Done when** Andrew has reviewed both documents and his boxes are answered; from then on, the
documents are the source of truth.

### Beside it: the animal ontology study {#phase-ontology}

**Goal:** which ways of organizing animals the model's states follow, layer by layer
[SET-15, SET-16]. **Why:** Andrew changed the animal set's framing to many ways [SET-12].

| Step | What | State |
|---|---|---|
| S0 | The set `animals_ontology_v1`: the same 524 entries as `animals_kinship_v1`, plus eight new axes, written by hand by Claude in one pass, with its guide (every rule and the borderline cases) [SET-17, SET-28] | done |
| S1 | Its audit, with the taxonomy checked against each animal's common names [LENS-27] | done: no problems; 22 common names differ, all checked and right |
| S2 | The capture, with the date pinned to 2026-09-16, so every state equals the first capture's | done: `session_5cd7091d`, identical at all 24 layers |
| S3 | A lens with whole orders held out; validation, the axes analysis, routes, node details, reports | done: `onto-k8-n15`, saved with its reports |
| S4 | The three measures (neighbours beyond chance, held out, each way's own share), within each token count, in raw space and the lens's space, with figures [WAY-16] | done |
| S5 | A findings note, the study's ledger, a figure | done: `docs/research/animal_ontology_findings.md` |

### Now: the new app, room by room {#the-new-app}

*Revised on 2026-10-20 for Andrew's note on L31 and his answers to L34; approved by Andrew on
2026-10-22 (L38) and started the same day, his review of the two documents going on alongside
[ORDER-24].*

**Goal:** the app rebuilt as the institute's rooms, doing everything today's app does, with the
institute's layout polished on a map before anything is built; then the current app retires
[APP-1, APP-4, APP-5, ROOM-1, ROOM-19, STUDY-2].

**Why:** Andrew wants more of the app visual and its screens uncrowded, and the rooms make the app
a place to move around, with the MUD when it is open [APP-2, APP-4, MUD-4, ORDER-18]. He wants the
layout right before building: a couple of polishing passes over it, with a map of the institute in
the app, then iterations on the room descriptions [ROOM-19].

**How (Claude's proposal):**
- **one layout file** holds the floor plan (a grid, each room a rectangle on it, the doors between
  rooms) and where each non-player character stands; the MUD builds the institute from it and the
  app draws the map from it, so a change to the layout changes one file [ROOM-16];
- the rooms are new pages inside today's frontend, beside today's views until they are removed;
  the chart code moves over with its unit tests [ARCH-10];
- design tokens (one shared set of colours and sizes) give each room its accent
  [ARCH-10, ROOM-11];
- a small set of accessible controls (sliders, toggles, folding panels) built on unstyled standard
  parts [ARCH-11];
- the MUD gains a room for each app room, and the app can move the player's character
  [ARCH-12, ROOM-9];
- the rooms are the ones Andrew approved (L34): the entrance hall, three public simulation rooms,
  four departments with their own simulation rooms and boards, the observatory, the lens workshop,
  the library, the studies room, the lounge and the meeting room [ROOM-1, MUD-23 to MUD-28].

| Step | What | Ends with |
|---|---|---|
| 1 | The layout and the map | the layout file, from Claude's [first map](design.md#rooms) and the answers to L38.2 to L38.4; the map drawn from it in the app's first page; a couple of polishing passes with Andrew over the map [ROOM-16, ROOM-19]. **Done 2026-10-27** (below) |
| 2 | The shell | a page per room; design tokens; the control set; carried over from today's app: the top bar, the folding terminal, what is on screen kept in the page's address (so a link reopens it) and the live updates from the backend; the quick-jump box; the entrance hall with its map. **Done 2026-10-27** (below) |
| 3 | The MUD's rooms | the institute rebuilt from the layout file: every room with a first description, its exits and its boards, the lounge and the meeting room included, and the stairs from the entrance hall (L38.4); the polysemy lab kept as its own room, in linguistics [ROOM-21]; a new message from the app that moves the player's character, so that walking in the MUD changes the app's room and choosing a room in the app moves the character; the MUD's integration tests [ROOM-9, ROOM-18]. **Done 2026-10-27** (below) |
| 4 | The characters | a character written for each non-player character (the greeter, an AI with a form, L38.3; each department's AI scientists), each placed in its room as a character visitors can look at and read about; their minds come with slice 11 [MUD-31, ROOM-18]. Reshaped by Andrew on 2026-10-28: a roster of scientists of many views, brainstormed with him department by department, and a cold storage room (below) [MUD-33 to MUD-38, ROOM-27, ORDER-25] |
| 5 | The studies room | every study from `GET /api/studies`, with its question, sets, captures, lenses, findings, ledger, status, showcase and department [STUDY-3, STUDY-4, ROOM-17]. **Done 2026-10-29:** list plus details, notes read in the room (`GET /api/studies/<id>/notes`, only the notes a study names), the showcase figure, `study <name>` in the jump box, a board of every study in the MUD's studies room, and study files for the three studies that had none (Andrew's answers to four questions) |
| 6 | The observatory | everything in Layers, laid out with folding panels and the details panel; attention's write as a lens source with its Sankey as the attention row, and brought by attention on the expert node cards (approved 2026-12-21, L35.1 and L35.2) [ROOM-3, LENS-55, LENS-56, APP-37]. **Built 2026-12-20** (below) and kept as built 2026-12-21; the network of latent space shown in it since 2026-12-21 [ROOM-35]; the attention row and the share brought by attention built on 2026-12-22 by a plan of their own (L50) [ORDER-21, ROOM-37] |
| 7 | The lens workshop | everything in Build [ROOM-4]; the new kinds of lens with it [LENS-58, LENS-59]. **Approved 2026-12-27; the room and the layers at a glance built and walked the same day** ([below](plan.md#step-7)); the new kinds of lens designed that night and built by 2026-12-28, with their first lenses on the whole tank capture; the plan closed that day with the walk run whole and its report (`docs/testing/reports/new-app-step-7-new-kinds.md`), the throwaway lenses' removal waiting for Andrew's own hand; next, as a small step of its own, a mass-mean lens with one axis per value [LENS-62] and a lens made by logistic regression [LENS-63]: [planned on 2026-12-28](plan.md#designed-values), approved the same day (L71, L72), built and closed that day with three first lenses on the tank capture and its report (`docs/testing/reports/designed-value-lenses.md`) |
| 8 | The departments | the four department rooms, each opening the shared rooms with its own studies loaded and showing its boards; the polysemy lab stays its own room inside linguistics, with its view [ROOM-15, ROOM-17, ROOM-21]. **Built 2026-12-28 (L75 to L77) and walked 2026-12-29, the MUD's lab commands mended first (L78): the department's page for all four and the polysemy lab's page** ([the plan](plan.md#step-8), run log `docs/new-app-step-8.md`, report `docs/testing/reports/new-app-step-8.md`) |
| 9 | The simulation rooms | the three public ones and one per department: scenario sets and their scenarios (a small list endpoint), the agent runs captured, the terminal open [ROOM-7, MUD-24]. **Approved, built and walked 2026-12-29** ([the plan](plan.md#step-9)): one page for the seven rooms, the backend's read-only routes for the library and the runs, a department's own first, two buttons that type a scenario's play lines; the report is `docs/testing/reports/new-app-step-9.md` |
| 10 | The library | the institute's shared shelf, laid out by the areas of each field [ROOM-5, ROOM-39, ROOM-40]. **Approved, built and walked 2026-12-29** ([the plan](plan.md#step-10), revised on Andrew's answers): a map of fields and areas, one file for each piece with its digest, the first shelf of twelve pieces, the page, the backend's four read-only routes, and the MUD library's three commands with the page following; the first shelf and the commands' names kept by Andrew the same day (L85, L86) |
| 11 | The descriptions | passes with Andrew over every room's description and every character's, in the MUD and in the app [ROOM-19]. **Approved 2026-12-29; the first drafts wait for Andrew's own time** ([the plan](plan.md#step-11), run log `docs/new-app-step-11.md`): a description of one paragraph beside each room's one line, in the layout file, printed by the MUD folded and in colour; all 23 rooms drafted by one agent on Sonnet, reviewed by another and checked by Claude; the greeter's and the guests' cards with them; each pass read on the page "Institute Descriptions". The app's part is built (L91, left to Claude's recommendation): the description in the box beside the floor plan and on the pages of the rooms with no screen of their own. Since 2026-12-30 no description names its exits [ROOM-45]. Open: his passes, at a time of his own |
| 12 | The walk | every room against the checklist in [The new app's checklist](plan.md#new-app-checklist), with screenshots at desktop and laptop sizes; then Andrew's walk. **Approved 2026-12-31** ([the plan](plan.md#step-12)) by Andrew's answers on its three cards (L94 to L96); in progress, run log `docs/new-app-step-12.md` |
| 13 | The retirement | today's views and their components removed, with the deletion list and a verdict per item, for Andrew's yes [ORDER-6, WAY-11]. **Done 2027-01-01** ([the plan](plan.md#step-13)), planned and carried out without the list shown first, at Andrew's word [ORDER-30]: the two pages and the eleven components only they used gone, the app opening on the entrance hall, the old addresses leading to their rooms, and a left room's reads ended [APP-42] |

**The remaining steps, reviewed (2026-12-20).** The order of steps 6 to 13 stays as approved
(L38). Four adjustments, all Claude's:
- **Layers and Build are frozen:** each stays as it is, beside its room, until the retirement
  (step 13). A room is built from new modules and the chart code it shares with the old screen, and
  fixes go to the room only, so the original stays whole to compare against and step 13 deletes
  whole files;
- **each room's step ends with its own walk:** every line of the checklist for that room, as a
  script kept in `docs/testing/walks/`, with pictures of the original and the room at desktop and
  laptop sizes. Step 12 then walks the whole app once more, not for the first time;
- **one known place for pictures:** `screens/new-app/<room>/` on this machine (not tracked:
  pictures would bloat a public repository), and a private page Andrew can open, updated at each
  step;
- **the panel mechanics are shared:** a panel's title line, a stack of panels that fold to it and
  resize, and the folded side strip (`components/rooms/panels.tsx`); the lens workshop (step 7) and
  the simulation rooms (step 9) use the same ones.

**Step 1, done (2026-10-27):**
- **the floor plan,** `data/institute/layout.yaml`, approved by Andrew [ROOM-25]: a grid of columns
  and rows with sizes of their own in metres (so corridors are narrow), each room a rectangle on
  it, the doors between rooms that share a wall, and the entrance. It took two rounds: Claude's
  first map on three floors, then four drafts with suggested rooms, which Andrew turned down as
  convoluted; the plan he approved came from his corrections [ROOM-26];
- **the check that it is whole,** in `backend/src/services/institute.py`, with 15 tests:
  - the rooms fill the grid with no overlap, so the building is one rectangle;
  - every door sits in a wall its two rooms share, and the entrance room is on the front edge;
  - every room can be reached from the entrance;
  - each department has its own room and a simulation room, and its other rooms open only from
    inside the department.

  `GET /api/institute/layout` serves the file with anything that keeps it from being whole;
- **the map,** the app's Institute tab (the entrance hall since step 2): the floor plan drawn with its walls and doors, each
  department's rooms in its tint, the visitors' rooms warm and the corridors dotted; choosing a
  room shows what it is for, the rooms its doors open onto, its notes and who is in it; it exports
  as SVG and JSON; 8 unit tests.

**Step 2, the shell, in detail** (Claude's plan inside the approved step, 2026-10-27, built the
same day; Andrew reviews the shell together with the studies room, after step 5):
- **a page per room:** every room in the layout file that opens a page in the app gets one address,
  `/rooms/<room id>`, and the file says what kind of room it is. A room added to the file therefore
  gets its page without new code. In step 3 the MUD's rooms use the same ids. Today's Layers and
  Build stay where they are, and the app still opens on Layers until they are retired (step 13,
done on 2027-01-01: it opens on the entrance hall now)
  [ARCH-10]. The Institute tab opens the entrance hall, and `/institute` leads there;
- **every room page** has its header: the name, the department, what the room is for and the room's
  accent colour. A room that a later step builds says so plainly: it is marked a placeholder, with
  the step that builds it. Until then, the observatory, the lens workshop and the polysemy lab link
  to today's Layers or Build. Rooms that exist only in the MUD (the lounge, the scaffold studio, the
  corridors) have no page; the map and the jump box say so [ROOM-9];
- **the entrance hall:** the map from step 1 as it is, with a way in from the room details (a button,
  or a double click on the room); the room chosen on the map is kept in the address. The greeter
  comes with step 4; each room's news waits until the rooms have some;
- **the top bar,** carried over: the room you are in, with its accent; the jump box; the capture and
  lens pickers only on Layers and Build for now, since no room reads a lens before step 6; the jobs,
  your role and the MUD's connection as today [ROOM-13];
- **the jump box** [APP-4, ROOM-10]: you type a room's name (or part of it), its department, or
  `go <room>`. Ctrl+K reaches it from anywhere. Suggestions appear as you type; you pick one with
  the arrow keys and Enter. If a name is unknown or fits several rooms, the box says so. Typing
  `lens show` or `study` gets the answer that these come with the observatory and the studies room.
  One function with no side effects turns the typed text into a room or an answer, with unit tests;
- **the terminal, the address and the live updates** work as before. One frame holds every page, so
  the MUD stays connected while you move between rooms. Walking into the MUD's polysemy lab sends
  the app the lab's preset (its capture, lens and colours). If that happens while you are on a room
  page, the app now opens Layers with it; before, the preset only changed the address of whichever
  page was open, and a room page doesn't read it;
- **design tokens** [ARCH-10, ROOM-11]: `src/theme/tokens.css` holds the app's colours, borders and
  corners as CSS variables (named style values), which Tailwind reads. `src/theme/accents.ts` holds
  each room's accent colour; a department's rooms share the department's colour, the one the map
  already tints them with. A room page sets its accent as CSS variables, so everything inside it
  takes the room's colour. The colours that stand for data (classes, nodes, experts) stay in
  `src/color/`, the same in every room;
- **the control set** [ARCH-11]: a button, a toggle, a slider, tabs, a folding panel and a popover on
  Radix UI (`radix-ui`), styled with the tokens, in `components/controls/`. The shell uses the
  button; the rest go into the rooms from step 5;
- **tests:** unit tests for reading the jump box, the room addresses and the accents; component tests
  (Testing Library on jsdom, new development packages) for a room page, the hall's map, the jump box
  driven by the keyboard, and each control; a browser walk of every room page with screenshots and
  no console errors; lint, the type check and the build.

What changes, and nothing else: `/institute` leads to the entrance hall, where the map now is; the
Institute tab points there and stays lit in every room; for rooms not built yet, the map linked
straight to Layers or Build, and now it opens the room's own page, which carries the link; the
lab's preset received on a room page opens Layers. Nothing is removed.

**Built (2026-10-27):** as planned, with these choices made on the way:
- the jump box sits right after the tabs, 144 pixels wide, so it doesn't move from room to room and
  the top bar still fits at 1,280 pixels with the capture and lens pickers; its suggestions show
  the room names only;
- the capture and lens pickers moved into their own component (`LensPickers`), shown on Layers and
  Build;
- the map's rooms can be chosen from the keyboard (Tab, then Enter), and the plan reads as a group
  of buttons to screen readers;
- tests: 34 new, 87 in all: reading the jump box 9, the rooms and accents 7, the lab preset 2, the
  controls 6, and the room pages, the hall and the jump box in a simulated browser 10. Lint, the
  type check and the build pass. A browser walk opened every room at 1,600 pixels wide, and Layers,
  Build and the rooms at 1,280, with no console errors; the screenshots are in
  `.playwright-mcp/newapp/` (not tracked).

| Claim | Evidence | Certainty |
|---|---|---|
| The MUD stays connected while moving between rooms | the terminal dock sits in the frame outside the page outlet (`MUDApp.tsx`, read); moving swaps only the outlet | 95% |
| The layout can drive the addresses | every room has a unique id and its `opens` kind in the file, which the backend's tests keep whole | 95% |
| Layers and Build don't change | their addresses, the opening page and the view state are untouched; the preset change applies only off those two pages | 92% |
| Radix UI fits | `radix-ui` 1.8.1 accepts React 19 (its peer range, read); unstyled, so the tokens style it | 90%, 95% after the first build |
| Component tests run under CI's Node 20 | jsdom 30 needs Node 22, so jsdom 26.1 (Node 18 and later); Testing Library's React 16.3 accepts React 19 (read) | 90%, 95% after the first run |
| The design stays clean | one route for every room, driven by the file; accents in one module; the jump box a pure, tested function; the placeholders listed in one table that each later step empties | 90% |

**Step 3, the MUD's rooms, in detail** (Claude's plan inside the approved step, 2026-10-27, after
Andrew's go-ahead the same day):
- **the institute built from the file:** `world/institute/build.py` reads `data/institute/layout.yaml`
  (mounted read-only into the MUD's container, as the scenarios and the lab presets are) and makes
  the MUD match it:
  - one room for each room in the file, found by its id, with the file's name and a first
    description (the room's summary and notes; step 11 writes the real descriptions);
  - one exit each way for each door;
  - the room's kind decides its commands: the simulation rooms get the simulator's menu and
    `agent`, the lab its `lens`.

  The build runs at every server start and with `make institute`, and running it again changes
  only what differs from the file. A renamed room is renamed, and a door taken out of the file loses
  its exits. A room taken out of the file is left as it is, with whatever is in it, and the log says
  so: nothing is deleted;
- **exits** are named after the room they lead to (`library`, `central corridor`). Each exit also has
  aliases. One is the room's id (`public sim 1`, `mech interp`). The others are the words of the
  room's name that no other exit of the room shares (`corridor`, `lab`). So a short word works where
  it is clear;
- **the entrance hall** is the server's start room, as the hub was, so new characters and guests
  arrive there;
- **the stairs** [MUD-30]: in the layout, the entrance hall's sentence about the stairs moves from its
  notes into a `stairs` field; the map still shows it. In the MUD the hall has a `stairs` exit (also
  `up`) that says the floor above is closed. An Evennia exit must have a destination, so until a
  floor above exists the stairs point back at the hall and are locked;
- **the simulator room retires** (ROOM-21): what it did is in every simulation room, the three
  public ones and each department's. A database built before this step is carried over: the hub
  becomes the entrance hall and the simulator becomes the first public simulation room, each keeping
  what is in it. The old exits of both go;
- **the polysemy lab** stays its own room, in linguistics. The layout names its preset
  (`preset: polysemy_tank`). Its name and description come from the layout like every room's, so
  the preset's own `name` and `description` go;
- **the boards** [ROOM-18]: each department room has a board, and `look board` lists the department's
  studies, each with its title, status and question. The board reads `docs/studies/*/study.yaml`
  (mounted read-only) at every look, so a new study shows at once. Each study gains a `department`
  field. The department for each study follows ROOM-17, except `umap_vs_raw` (general mechanistic
  interpretability), which Claude chose because that study started after ROOM-17. A study with no
  department is on no board;
- **moving both ways** [ARCH-12, ROOM-9]:
  - **from the MUD to the app:** `room_entered` gains the room's id and name, and `login` when it is
    sent at login. While the app shows a room page, it follows the character: walking into a room
    with a page opens that page, and walking into a corridor or the lounge leaves the page as it is;
  - **from the app to the MUD:** a new control-channel message,
    `["institute", [], {"cmd": "go", "room": "<id>"}]`, moves the player's own character to the room
    and is answered with `{ok, error, room}`. It refuses while the character is in a scenario or a
    world, so nothing pulls a player out of one. Choosing a room page in the app (the map, the jump
    box, the Institute tab) sends it;
  - **at login** the app doesn't jump: if it shows a room page, the character is moved to that room,
    so a link to a room keeps working;
  - **on Layers and Build** nothing follows, except the lab's preset, as today;
  - one function with no side effects decides what the app does with each message, with unit tests;
- **the room's kind in `room_entered`** (`room_type`) is its kind from the file: `entrance`,
  `simulation`, `department` and so on, `corridor`, or `room` for a room in the MUD only. The lab
  keeps `micro_world`, which locks the capture picker. The terminal's header line shows the room's
  name instead of its kind.

What changes or goes, each on purpose:

| Item | Still needed? | Replaced by |
|---|---|---|
| the hub (`HubRoom`) | no (ROOM-21) | the entrance hall, the same room in the database |
| the simulator room | no (ROOM-21) | the simulation rooms; an existing simulator becomes public simulation room 1 |
| the exits between the hub, the lab and the simulator | no | the file's doors |
| the lab preset's `name` and `description` | no: nothing else reads them | the layout's name and summary |
| the placeholder descriptions in `build.py` | no | the layout's summaries, until step 11 |
| the hall's note about the stairs | yes | the hall's `stairs` field, shown on the map as before |

**Tests:**
- the MUD's integration tests:
  - built from the real file: every room, every door both ways, each kind's commands, the stairs
    and the boards;
  - built from a small file: built again after a rename and a door taken out;
  - the old institute carried over;
  - `go` moves the character, refuses in a scenario and names an unknown room;
  - `room_entered` carries the id, the name and `login`;
  - no exit name hides a command of its room;
- backend tests: the new layout fields; a preset names a file in `data/labs`; every study's
  department is in the layout;
- unit tests in the app for the function that follows the character, and for the map's stairs line;
- live, with a guest: walking in the MUD moves the app, and choosing a room in the app moves the
  character, with no console errors.

| Claim | Evidence | Certainty |
|---|---|---|
| The MUD can be built from the file | today's build already finds rooms by tag and makes exits (`build.py`, read); the file is checked whole by the backend's tests | 92% |
| An old database carries over | the old rooms' tags are known (`hub`, `polysemy_lab`, `simulator`; read); Evennia falls back and logs when a room's class is gone, and swapping the class fixes it (`set_class_from_typeclass`, read in the pinned image); a test builds the old institute first; the live database is saved before the first start | 90% |
| The stairs work as a locked exit | Evennia lists exits only with a destination (`objects.py:516`), and shows `err_traverse` when one is locked (`objects.py:3486`), both read in the pinned image | 92% |
| The app can move the character | the MUD loads any function in `inputfuncs.py` as a message handler, as the scenario channel does (read); the app's connection already has `sendOOB`, unused so far (`useEvennia.ts`, read) | 92% |
| The app and the MUD never move the character back and forth in a loop | the app sends `go` only for a room page that differs from the character's last reported room, and `go` does nothing when the character is already there; unit tests | 90% |
| The design stays clean | one file drives the rooms, exits, kinds and boards; one pure function decides the app's side. The one known smell: the stairs point back at the hall until a floor above exists | 90% |

**Built (2026-10-27):** as planned, with these choices made on the way:
- each room lists its exits in the file's order of doors, the stairs last, using Evennia's own
  exit order, because otherwise the hall listed its exits in no fixed order;
- the simulation rooms keep the simulator's line under their description, as the simulator room
  had it ("type `scenarios` to see them", since the rename below);
- **the simulation rooms' commands renamed** (Andrew, the same day, from Claude's suggestion): the
  old names were Claude's, and `simulator` named a room rather than saying it lists anything.
  `scenarios` lists the sets, or one set's scenarios; `play` plays one yourself; `agent play` and
  `agent stop` start and stop the agent's run. The room's class and command set are now called
  `SimulationRoom` and `SimulationCharacterCmdSet`;
- **a bug found in the live walk, fixed:** Evennia's chat channel, "Public", which every player
  joins, made its name a typing shortcut, so typing `public simulation room 1` posted to the chat
  instead of walking there. The tests had missed it because their players weren't in the chat.
  Andrew chose to keep the chat with `pub` as its only shortcut, keeping "chat" free for Winter
  Survival [MUD-32]; a test now types as a player in the chat does. The rule holds for every
  channel, so the admins' MudInfo channel, which has no short name, is now reached with
  `channel mudinfo = …`;
- the database on this machine was saved before the first start, then carried over as planned:
  Evennia logged once that the hub's old room class was gone, then the hub became the entrance hall
  and the simulator public simulation room 1; a second start changed nothing;
- tests: the MUD's institute tests went from 12 to 24, and the watching and lab tests were moved to
  the new rooms; the backend gained 2 tests (the preset check and the studies' departments), and the
  app gained 5 (following the character, and the map's stairs line). In all: the MUD's 125
  integration tests and its gates, the backend's 304 tests, and the app's 92, with lint, the type
  checks and the build;
- a guest's walk in the browser, with no console errors (screenshots in `.playwright-mcp/newapp/`,
  not tracked):
  - logging in on the library's page moved the character to the library;
  - walking into the entrance hall and the observatory moved the page; the central corridor left it
    as it was;
  - `up` gave the stairs' sentence;
  - the jump box moved the character to Linguistics, whose board listed its four studies;
  - on Layers the page stayed put, apart from the polysemy lab's preset.

**Step 4, the AI scientists, in detail** (approved by Andrew on 2026-10-28, with his answers to four
questions; the design is in [The AI scientists](design.md#scientists)):

| # | Part | Ends with |
|---|---|---|
| 0 | The record | his decisions and the plan's proposals in the requirements and both documents [MUD-33 to MUD-39, ROOM-27, ORDER-25] |
| 1 | First drafts | the views for linguistics, mechanistic interpretability and alignment (8 to 10 each, one line each: the label and the question it asks); full cards for mechanistic interpretability; the greeter; the guest bank (Andrew's three, plus a few suggestions with reasons); every reference checked at its source; an independent audit of each card; a readability review. **Done 2026-10-28:** ten views in mechanistic interpretability with full cards, eleven each in linguistics and alignment (the audit added conceptual role semantics and chain-of-thought monitorability), seven guests (four suggested by Claude) and the greeter |
| 2 | The roster page | a private page built from `data/institute/roster/` by `docs/pages/build.py`: a summary table per department, then a section per card, each with a note box. **Done 2026-10-28:** [the roster page](https://claude.ai/artifact/Agx6rp7J6eJGgCDaxw2nfg), round 1 |
| 3 | Brainstorm rounds | round 1 settles the lists, the card format, the voice and the names; then the other two departments' cards; as many rounds as Andrew wants, each card marked kept when he settles it. **Round 1 done 2026-10-28:** Andrew accepted the mechanistic interpretability cards (kept); **round 2:** linguistics' and alignment's cards, eleven each, and options for the greeter's name |
| 4 | Placing them | the cold storage room in the layout file; the roster served by the backend with its checks; the scientists in the MUD (on duty in their department, the rest in cold storage, `look` showing the card); the cards in the app (the cold storage room's page with a search, the department pages, the greeter in the hall). Starts once round 1 has settled the format. **Done 2026-10-28** (Andrew: go on, changes can come later): `GET /api/institute/roster` serves the cards and where everyone stands (`services/roster.py`, 21 tests); the MUD places residents by the same rule (`world/institute/residents.py`, 6 integration tests); the app's cold storage room, department and hall show the cards (`ResidentCard`, 98 tests in all) |
| 5 | The walk | a live check as a guest and in the app, with screenshots; then Andrew's walk |
| 6 | Discordant studies | when Andrew is ready: first a conversation on discordant colony optimization and the conceptual exploration operators, then its own roster file |

- **The roster is data,** like the layout file: one file per department, the guests and the
  greeter, read by the backend (which checks it), the MUD and the app. Who is where follows the
  files alone, so the MUD and the app can't disagree. The layout's placeholder `characters` entries
  go; the roster replaces them [MUD-38].
- **Rotation and waking are designed now and built with slice 11** (Andrew's answer): until the
  scientists can work, rotating one or waking one would only move a figure that can't do anything,
  and what rotation is for depends on that work [MUD-34, MUD-39].
- **How sure:** the cards' accuracy is 85% until every reference is checked at its source and the
  audit is done (95% after); the rest rests on patterns already built (the layout file, the study
  boards, the page builder's boxes), at 90 to 95%.

**Step 6 in detail: the observatory** (planned and built on 2026-12-20, on Andrew's go-ahead to
plan the step and build it; the plan is `docs/plans/new-app-step-6.md`, its report
`docs/testing/reports/new-app-step-6.md`):
- **the room** is the observatory's page, `/rooms/observatory`: the capture and lens pickers in the
  top bar, then one bar (colour, its legend, the step), the two Sankeys stacked and scrolling
  together, the 3-D view, the four tables and the details panel. It reads the same address keys as
  Layers, so a link to one opens in the other [ROOM-3];
- **every panel folds to its title line** (Clusters, Experts, 3-D, the tables, the details panel),
  by its toggle or by dragging its divider to the edge; what is folded is kept in the address
  (`fold`, and `d3` for the 3-D view as before). Folded panels take their title line and the open
  ones share the rest; one panel of the left stack always stays open. Any panel still fills the
  room and comes back [ROOM-12, APP-3];
- **built from new modules,** with Layers untouched: the reading view
  (`components/observatory/ReadingView.tsx`, which the polysemy lab's page reuses in step 8), its
  five panels, and four hooks that hold what Layers works out in one component (the data, what a
  selection lights, the lists and the card, the 3-D view's look). The charts, the cards and the
  tables inside the panels are the same components Layers uses;
- **the shell:** the pickers show on the observatory's page; a `show` command opens its view where
  the viewer is (the observatory from a room page; Layers from Layers, Build or a lab's page),
  `workspace: observatory` always opens the room, and a command may carry `fold`; the jump box
  takes `lens show <name>`; the studies room's lens links open the observatory. The polysemy lab
  keeps opening Layers until its own page (step 8). The backend's list of view keys is now checked
  against the app's view state by a test;
- **the control kit** gained a segmented control (one choice among a few), and its controls now
  show a change at once and hand it to their owner in a transition
  (`components/controls/useOptimisticValue.ts`): the router redraws a page in a transition after
  the address changes, so a control that waited for its owner could read a second quick press
  against the old value [ARCH-11];
- **the walk** is a script, `docs/testing/walks/observatory.js`, run by the Playwright tool against
  the real backend at 1600 × 900 and 1280 × 800 on three lenses (a saved lens with its validation
  and node details, a lens on an agent's ticks with a reading of another tick, a legacy schema):
  every checklist line for the observatory, the folds, the top bar's fit, `show` commands, the jump
  box, the hall's map, and that the room is refused no request that Layers isn't;
- **what differs from Layers** is listed with pictures in the step's plan and on the pictures page:
  the room's accent band in place of a header, one bar in place of three rows, the links control on
  the Experts chart with a slider, the folding, the extra colours in a popover, the kit's tabs, the
  lens's summary in a folding section, and the room's accent on active controls. These particulars
  are Claude's, approved by Andrew on 2026-12-21 (L41);
- **after Andrew's first look (2026-12-21)** [ROOM-29, ROOM-30]: the 3-D view was too small to
  follow the bundles between clusters. The left column is now the charts over the 3-D view, and the
  tables sit under Details in the side column, so the plot is about twice as tall; the view starts
  spread (spacing and scale 1.5) and its camera looks at the middle of what is drawn from as
  close as shows all of it, again after the spread, the layers in view or the panel's size change,
  unless it was zoomed by hand;
  each node is marked at the centre of its members, with what it holds on hover and a click
  selecting it. An export's recipe now states the camera as it is when the export is made (in
  Layers it states the camera of the last redraw). The room has its own
  3-D chart for this (`components/charts/TrajectorySpace.tsx`, with the scene's arithmetic and a
  node's summary as pure, tested functions in `utils/trajectoryScene.ts` and
  `utils/nodeSummary.ts`); Layers keeps `SteppedTrajectoryPlot` until the retirement, so for now
  two charts draw the same trajectories. Andrew approved the particulars the same day (L41)
  [ROOM-31];
- **after the critics' two rounds and Andrew's answers (2026-12-21):** the room is kept as built.
  Built the same day: a class shown alone from the legend [ROOM-32] (a press on a value keeps its
  colour and greys the rest in both charts and the 3-D view, kept in the address as `only`), and
  the terminal folded when the room opens [ROOM-33] (the height it frees goes to the two charts).
  The backend learned the one new address key, so a `show` command can carry it. Then Claude's
  picks from the critics' suggestions [ROOM-34], built the same day and kept by him that evening
  (L44): a selected node's figures above its report; a line in the 3-D view on what nearness
  means; "Layers in view 7 · 13 · all"; the fingerprint following the selected cluster's node; the
  3-D view's colour choice reading "node · item"; the cluster chart three parts in five of the
  charts' height; the expert chart saying what share of the routing its strongest links draw; and
  a colour never meaning two things (past the palette's eighth colour a value is grey; the rule
  is the one Layers shares). Two verdicts changed on reading the code and measuring: the 3-D
  view without perspective waits for the lens workshop (the chart library does not report that
  kind of zoom), and the palette stays at eight (its colours are already at the edge of what can
  be told apart). Three more come with the labelling (`docs/plans/demo-labelling.md`): a table of
  clusters against experts, one hover card, and a strip of classes by layers;
- **views narrowed to chosen values (2026-12-22)** [APP-38, ROOM-36]: an "Items" control in the
  bar lists every designed axis with its values and their item counts (a filter box past twelve
  values); the choice is kept in the address (`keep`); both charts, the output column and its
  table, the outlines, the 3-D view, the lists, a selection's members and the table of clusters
  against experts are counted again for the kept items, and a value shown alone can be turned
  into the narrowing in one press. The lens, its reports and its networks stay the whole
  lens's. In the code: one pure module (`utils/narrowing.ts`) that counts a lens's flows again
  from each item's path, into the shape the backend gives, used at one place
  (`hooks/useReadingData.ts`), so everything after it reads a narrowed lens as it reads a whole
  one; the control (`components/observatory/NarrowControl.tsx`); and one optional argument on a
  hook Layers shares (`hooks/useLensMarks.ts`), so Layers is as it was. What needs each item's
  gate weights stays whole and says so: the expert chart at all four ranks, the fingerprint, an
  expert's mean weight. Checked against the backend's own counts on the five demonstration
  lenses. Andrew kept its twelve particulars (L51, 2026-12-23) and answered that the backend may
  narrow too, as a step of its own before the vocabulary set (L52). That was built on
  2026-12-25 (the bullet on the backend's narrowing, below): the module no longer counts the
  flows, and the lines about what stays whole for want of gate weights are gone;
- **the network of latent space in the room (2026-12-21, night)** [ROOM-35, LLM-18]: the cluster
  chart's line offers the cluster pipelines as chips (a press lights the members and rings the
  chain in the 3-D view; chips that line up with a pipeline of the other network are ringed); the
  Pipes and hubs tab has a side for each network, the clusters' side with the pipelines, every
  cluster pipeline against every expert pipeline, the meetings and the hubs; a cluster pipeline
  opens the report on the network of latent space, and with nothing selected the details show
  both networks' reports; every hover of the room gives one summary (the written name first),
  its box kept whole inside the window; and over the fingerprint a table of clusters against
  experts for the selection, layer by layer. In the code: the network's types and pure helpers
  (`types/network.ts`, `utils/network.ts`), a hook for the route and one for the hover's summary
  (`hooks/useLensNetwork.ts`, `hooks/useReadingSummaries.ts`), two panels
  (`components/observatory/NetworkPanel.tsx`, `CrossTable.tsx`), and three optional settings on
  the charts Layers shares (the hover's lines, the hover box's place, the fingerprint's one
  press), so Layers is as it was. Andrew kept its ten particulars on 2026-12-22 (L49);
- **the two attention parts, built 2026-12-22**
  [LENS-55, LENS-56, LENS-57, APP-37, ROOM-37]: the plan is `docs/plans/attention-parts.md`,
  approved by Andrew in chat the evening it was written (L53 to L55); its run log is
  `docs/attention-parts.md` and its report `docs/testing/reports/attention-parts.md`. In short:
  attention's write is a third thing a lens can be built on, worked out from the two columns
  every capture stores, so every lens tool works on it unchanged; the observatory has a third
  chart under the clusters and the experts, the paired attention lens's Sankey, folded to one
  line until opened and lit by the same selection; an expert node's card says how many of its
  items their own attention brought there, and how many of those would keep the expert among
  their four, beside the layer's share, from the routing worked out again on the CPU; the table
  over the fingerprints crosses any two of the three views while the row is open; and the
  reports' evidence carries both. Each part was checked against the October study's own result
  files. The model was not loaded. Seven steps, no agents. Andrew kept its nineteen particulars
  on 2026-12-24 (L56);
- **the backend narrows a lens's view (2026-12-25)** [APP-38, ROOM-36]. Andrew answered that the
  backend may narrow too, as a step of its own before the vocabulary set (L52), and passed its
  plan (L58; `docs/plans/backend-narrowing.md`, run log `docs/backend-narrowing.md`, report
  `docs/testing/reports/backend-narrowing.md`). In short:
  - **what it is:** one function that cuts a lens's view down to the kept items
    (`narrowed` in `backend/src/services/lenses/view.py`), and one parameter, the choice
    (`keep`), on four routes: the cluster flows, the expert flows, the fingerprint and the
    members. The app asks the backend where it counted by itself or said it could not, and its
    own counting of the flows is removed;
  - **what came right for the kept items:** the expert chart at all four ranks, the
    fingerprint, an expert's mean weight, the output column's make-up on every output axis, an
    expert's members at any of the four ranks, and a hub's press;
  - **what stays as it was:** node names, colours and the experts' order (the whole lens's); the
    3-D view, a reading and the outlines (filtered in the app); the pipes and hubs and the
    network; the Layers and Build pages; and what attention brought, which is still counted for
    the items shown against the whole lens's mean (against the kept items' own mean it would be
    a job, not a filter);
  - **measured first:** a lens opens from its files in under a hundredth of a second, so views
    kept in memory were not needed. On the largest lens a narrowed chart at one rank answers in
    about a twentieth of a second and all four ranks in a fifth;
  - **checked:** eleven backend tests on a made-up lens counted by hand; the backend's narrowed
    flows against the app's own counting on the five demonstration lenses before that counting
    was removed (3,704 bars and 7,548 bands, all equal); the rule for which items are kept, which
    now lives in the backend and in the app, on one shared list of fifteen cases; the walk at
    both window sizes;
  - **his decision (2026-12-25, L59):** the two particulars of the narrowed view that changed
    (46 reworded, 48 replaced) are kept as built, among them that a narrowed fingerprint
    outlines no expert by class;
- **not built:** depth heatmaps and the runs through a node (still to come in the design).

**Tests:** the carried-over unit tests keep passing; a test that the layout file is whole (every
room reachable, every exit with its way back, every study's department a room that exists); new
unit tests for the map, for how the quick-jump box reads a command, and for the room pages; a
browser walk per room with screenshots and no console errors; the MUD's integration tests for the
rooms built from the file and for keeping rooms in step; backend tests for any new endpoint.

**Andrew reviews:** this plan (approved on 2026-10-22, L38); the layout on the map in step 1, as many passes as it takes;
the shell and the studies room after step 5; the observatory and the workshop after step 7; the
descriptions in step 11; the full walk in step 12; then the deletion list.

**Done when** every checklist item works in a room, the layout and the descriptions have had
Andrew's passes, his walk passes, and the deletion list is approved and carried out.

**How sure:**

| Claim | Evidence | Certainty |
|---|---|---|
| The charts carry over unchanged | their logic is in modules with no side effects, with unit tests (`sankeyOption.ts`, `lighting.ts`, `color/`, `trajectory3d.ts`, `exportFigure.ts`) | 90% |
| One layout file can drive both the MUD and the map | the lab presets already work this way (`data/labs/`, read by the MUD and the app); the institute's rooms are built in code today (`mud/game/world/institute/`), which step 3 moves to the file | 85%, 90% after step 1's file is read by both |
| Moving rooms works both ways | the MUD's existing message when a character enters a room already moves the app; the reverse needs one new message, which the channel between the backend and the MUD allows | 85% |
| Nothing is lost | the checklist is built from every component, then walked | 90% |

**Risks:**
- a full rebuild is large: it goes room by room, each usable, with review points along the way;
- the polishing passes and description passes take Andrew's time; they come first and last, so
  nothing is built twice;
- visual quality could disappoint: design tokens, screenshots and Andrew's walks answer it.

### Step 7, the lens workshop: the plan {#step-7}

**Status: planned on 2026-12-26; approved on 2026-12-27 (L60 to L63, each Claude's
recommendation); the room and the layers at a glance built and walked on 2026-12-27; the new
kinds of lens still to come.** His note with the answers adds: mass-mean lenses stand
among the approaches and none is set aside yet, so the workshop shows one approach at a time,
picked and switched [LENS-60]; lenses are read elsewhere too [LENS-61]; agents are the main users,
so each step lists the room's actions beside the route and skill operation an agent uses
[LENS-59]. The app is laid out for ordinary desktop screens [APP-39]. The
whole plan, with its steps, checks and files, is `docs/plans/new-app-step-7.md`. Pictures of Build
today, and a drawing of the proposed room, are on the pictures page.

The plan has two parts. **The room** is everything in Build, in the workshop: the app only, but
for one word in the backend. **The new kinds of lens** [LENS-58, LENS-59] need the backend, which
is closed, so they start only when Andrew opens it, and the room does not wait for them. No agent
is started by either part.

**What Build is today.** One page that scrolls: the build form (one row, with "Advanced" and a
one-layer preview opening under it), the mass-mean form, Compare, the analysts' test status, then a
card for every lens (ten on the tank capture). A row of buttons on each card opens sections inside
it: validation, axes, report, tuning, tune, k per layer, "rebuild with…", "Open in Layers". Every
number is typed into a box. Which sections are open is forgotten on reload.

**The room: the original and the proposal.** As in the original: every control, chart, table,
export, warning and job of Build, and what each form sends. The parts that show results are the
same components Build uses, so they look and behave as now. Changed (folding panels, visual controls
and a details area are the approved shape of a room [ROOM-12, APP-2]; the particulars are Claude's,
approved on 2026-12-27 [ROOM-38]):

| # | Original | Proposal | Why |
|---|---|---|---|
| 1 | a screen of its own, `/build` | the workshop's room page, with its accent band; the terminal folded when the room opens, as in the observatory | rooms are the app's places [ROOM-1, ROOM-33] |
| 2 | one long page: the forms, then a card for every lens | two columns: **the list** of the capture's lenses (name, version, headline badge), grouped by approach, and **the bench** with the chosen lens and its sections. The list folds to a strip | the layout chosen for the studies room; a lens's validation no longer sits a screen below its card [ROOM-12, ORDER-18] |
| 3 | the page's lens list and the top bar's lens picker are separate | one chosen lens for the list, the top bar and the observatory; the top bar lists mass-mean lenses on this page | one state, in the address |
| 4 | buttons on each card open sections inside it | each section a folding panel on the bench, its title line saying its state while folded ("not validated", "κ 0.62 at L13", "not run") | the kit's folding panel [ARCH-11] |
| 5 | the two forms always on top; Compare under them | "New lens" and "Compare lenses" as folding panels at the top of the bench, opened from two buttons over the list. The new-lens panel has a switch for the approach at its head (nodes per layer by UMAP, or one mass-mean axis) and shows that approach's form alone; it is open on a capture with no lenses. Changed on 2026-12-27 from a panel for each form | the bench shows what is being worked on; one approach is shown at a time [LENS-60] |
| 6 | open sections forgotten on reload | open panels kept in the address (a new key, `open`): a link, a reload or a `show` command reopens them | deep links [ROOM-13]; needs one word in the backend's list of view keys |
| 7 | neighbours, dimensions, minimum distance and k typed into boxes | sliders with the value beside them, still typeable; the metric, the source and "k per layer by" as the kit's choices. Names, seeds and the cap on items stay typed | values set visually [APP-2] |
| 8 | the tune form's grid typed as lists with commas | values to switch on and off, with a box to add one | the same |
| 9 | the preview opens under the form's first row | beside the form on a wide window, under it on a narrow one | settings and what they do in view together |
| 10 | k per layer in a table of 24 boxes | the table stays; on a validated lens the k profile is drawn above it and a click on a cell sets that layer's k | new: a chart to click in place of typing [APP-2, APP-6] |
| 11 | "Open in Layers"; a finished build opens Layers | the observatory in both places | the room that replaced Layers |
| 12 | blue buttons, grey boxes | the kit's controls in the room's accent | one look per room |

Two faults of the original are mended: the k profile's legend drawn over its layer labels, and the
folds' line saying "scene families" whatever field names the families.

**Removed, approved on 2026-12-27 (L61).** Build stays whole at `/build` until the retirement (step 13).

| What goes | On purpose or missed | Needed? | What replaces it |
|---|---|---|---|
| sections of two different lenses open at once | on purpose: the bench holds one lens | seldom | Compare, for scores per layer on one chart; a second window for the rest |
| the forms always in view | on purpose | no | the two buttons over the list; the new-lens panel opens by itself on a capture with no lenses |

The other layout, not taken: Build's shape kept (one column of cards, the forms on top, each
card's sections folding inside it).

**The room's steps,** each with its check, a commit and a push:

1. records and references: the rest of the original's pictures at both sizes, and how long a
   small lens's jobs take here;
2. the room's state and the shell: the new key, the top bar's pickers, the jump box's
   `lens build`, the studies room's links;
3. the forms' rules as pure, tested modules (Build's forms have no tests today);
4. the kit's two additions: a slider whose number can be typed, and values that switch on and off;
5. the list and the bench, holding Build's own results components;
6. the forms in the room: build, preview, mass-mean, tune, and the versions with the k profile to
   click;
7. the walk: every line of [the checklist](plan.md#new-app-checklist) for the workshop, at both
   sizes, with pictures beside Build; jobs started from the room on one small throwaway lens;
8. records and the report.

**Built (2026-12-27).** All eight steps are done; the report is
`docs/testing/reports/new-app-step-7.md`. The room is `/rooms/lens_workshop`: the capture's
lenses by approach on the left, the bench for the chosen lens on the right, one new-lens panel
with a switch for the approach, and the open panels in the address. Its forms are the room's own,
each drawn from a tested module of rules; its results are Build's own components. Build and its
five forms are untouched. Checked by 437 unit tests and by a walk
(`docs/testing/walks/workshop.js`): 50 checks, 25 at each window size, all passing, covering every
line of the checklist for the workshop and the shell's lines, with seven real jobs started from
the room's forms on about 100 items of the tank capture (a preview in 11 to 12 s, a build in 42 s,
a validation in 60 s, a version cut, the smallest search in 104 s, the axes in 24 s, a mass-mean
axis in seconds). Not pressed, because each starts analysts: Save, the reports' Write buttons,
Ask and the analysts' test. Every action of the room stands beside its route and its skill
operation in the report, and the `/cluster` skill now says what a rebuild and a preview send
[LENS-59]. Waiting for Andrew: his look at the room beside Build on the pictures page. Answered
by him that evening: Build's charts keep following their box as the room's do (a mend in a hook
both share, L64), and the six small `walk-…` lenses on the tank capture stay until this plan is
finished, then are removed (L65).

**Two ideas parked for this room** [ROOM-34] are one thing here: **the layers at a glance**, a row
of small flat plots of the chosen lens, one per layer (the 3-D view without perspective, and the
small per-layer plots). **New (approved, 2026-12-27)**, L63: one more step after the walk.
**Built and walked on 2026-12-27**: the first of a lens's sections on the bench, drawn from what
the 3-D view fetches. Each plot is its layer on its own two main directions, because the 3-D view
seen from the front keeps too little of a layer (as little as 8% of its spread on one lens, where
the layer's own flat view keeps 82 to 99%); a point takes its node's colour or its own on the
colour axis, as in the 3-D view; 16 checks at two window sizes. **Two small additions, new
(approved, 2026-12-27)**, L66, built and walked the same night: a click on a point opens the lens
in the observatory at the point's node, and on a validated lens a line under each plot gives the
layer's held-out κ at the version's k, on the colour axis when the validation scored it; the
walk's part for the plots is now 9 checks at each size.

**The new kinds of lens: what comes first** (Claude's proposal, chosen by Andrew on 2026-12-27,
L62; the backend is opened for this part alone, after the room's walk):

| | First | Why | Later, and why |
|---|---|---|---|
| Reductions | **PCA** beside UMAP: standardized, then a chosen number of components (50 to start) | linear, exact and the same on every run; a capture is read through it by one multiplication; and a PCA lens with Ward at 50 components must give the line the validation already draws for raw space, which checks the new code against the old | a sparse dictionary or an autoencoder's features: other instruments, each with its own validation |
| Groupings | **spectral** and **k-means** beside Ward | spectral is the second raw-space line, already written and scored; k-means is the plainest method, and the last step of spectral | density methods and mixtures: they choose their own number of groups or leave items out, which breaks "k per layer" |

Any reduction goes with any grouping: six kinds of lens, of which UMAP with Ward is today's. A
grouping without a tree keeps its groups for every k from the build, so a new k is still a new
version with no refit. Its steps: read and design first (the two interfaces written down, and the
plan redone if the reading changes it); reductions; groupings; everything that reads a lens
(validation, tuning, reading another capture, the axes); the workshop's form and the labels; the
`/cluster` skill, which is how an agent sets the new options [LENS-59]; the first lenses on the
tank capture, compared with its UMAP lens. On his note: mass-mean lenses stay beside these in the
new-lens panel's switch, and the reading step writes down what each kind of lens can answer, so
that whatever reads a lens asks that and stops testing its kind [LENS-60, LENS-61].

**The reading and design step is done (2026-12-27, night); nothing is built.** The backend's lens
code was read whole and three short probes were run on the tank capture. The design is in the
plan's own file (`docs/plans/new-app-step-7.md`, "Part B, designed"). In short:
- **A reduction** is fitted on one layer's states and places other items in its space. UMAP moves
  behind that unchanged. PCA standardizes each neuron and keeps 50 components to start.
- **A grouping** gives the groups at every k. Ward keeps its tree. K-means and spectral save their
  groups for k from 1 to 20 at the build, so a new k is still a new version with no refit; "levels"
  as a suggestion for k needs a tree.
- **A lens's record** names its reduction and grouping; lenses that exist read as UMAP and Ward,
  and nothing stored is rewritten. Its summary says what it can answer [LENS-61].
- **Tuning a PCA lens** searches its number of components and k, by the search as it is.
- **What the probes showed:** the new code path gives the validation's stored raw-space scores to
  four decimals at three layers; the six kinds pass the build's self-check where probed; and a
  first look, at one k and three layers only, has the approaches trading places by layer (held-out
  κ at L4, L13 and L20: PCA with k-means 0.60, 0.60, 0.52; the UMAP lens 0.45, 0.62, 0.41).
- **Six corrections to the plan.** The main one: the comparison's PCA is an approximate one whose
  seed moves Ward's groups, so a PCA lens uses the exact method, and the check of new code
  against old changes shape: the new code with the comparison's method switched in must give the
  stored line exactly, and the exact lens's own line is reported beside it. Also: agreement across seeds is left empty for a lens with no seed in it;
  spectral always takes ten eigenvectors; Build, which is frozen, lists the new kinds and opens
  their results while its own forms go on building and tuning UMAP lenses only; and more of the
  app's shared parts change than the form and the labels, wherever they test a lens's kind or name
  UMAP.
- **The two questions the reading raised, answered (2026-12-27, L67 and L68).** The comparison
  inside a validation moves to the exact method too, with the step that changes everything that
  reads a lens: a validation records which method made its raw-space lines, a validation made
  before keeps its numbers until it is run again, and the old method stays callable for the one
  check that new code gives a stored line exactly [LENS-5]. A mass-mean lens with one axis per
  value, each against the rest, follows the new kinds of lens as a small step of its own, with
  its own short plan [LENS-62].
- **How sure now:** PCA behind the interface 92%; new code reproducing the old line 97% where
  probed; groupings without a tree 90%; tuning for a PCA lens 85%; UMAP lenses unchanged 88%. The
  lowest is new: whether a PCA lens with Ward is steady enough to read, 60%, to be looked at on the
  first real lenses.

**How sure:**

| Claim | Rests on | How sure |
|---|---|---|
| Nothing in Build is lost | Build read against the checklist; results shown by the same components; Build running beside the room for the walk | 90%; the walk raises it |
| The forms send what Build's send | the rules moved into pure modules, each tested from the original's code | 88% |
| A list beside a bench reads better | the studies room's layout; ten cards on one capture; chosen by him (L61) | 80%: his look at the built room |
| Sliders suit these numbers | short ranges, but neighbours run from 2 to 200 with the useful values low | 70% for neighbours: tried in the kit's step before the form is built on it |
| The walk's jobs stay small | not measured; measured in the first step | 75% until then |
| PCA fits behind the same interface as UMAP | fitting happens in one function with four callers, read | 85% |
| Groupings without a tree keep "a new k needs no refit" | the versions code assumes a tree today | 75%; designed in the reading step |
| Tuning works for a PCA lens | the search is shaped around UMAP's settings; outline read, not the whole | 65%: the lowest; read whole before anything is built, and it can follow the rest |

**What needed his word, and what he said (2026-12-27):** the room goes ahead, with the one word in
the backend (L60); the list beside the bench, with the two removals (L61); the backend opened for
the new kinds of lens after the room's walk, with PCA, spectral and k-means first (L62); the
layers at a glance as one more step after the walk (L63). The walk's three throwaway lenses on
the tank capture (named `walk-…`) are lake data and stay until he says what to do with them.

### The two new lens sources: the plan {#designed-values}

Planned on 2026-12-28 and **approved by Andrew the same day** as designed (L71), with the old
Build page left as it is (L72). The full plan is `docs/plans/designed-value-lenses.md`; its
run log is `docs/designed-value-lenses.md`. The backend is open for these two sources only.
**The reading and design step is done (2026-12-28):** every
reader of a lens was read, and the design is written into the plan (the files a build writes,
the validation's shape, each reader's outcome, the limits). What it changed is listed below.
**The build and the record are done (2026-12-28):** one module, a job and a route build such a
lens by either method and read any capture through it at once; on the tank capture it gives
the numbers in the table below at 24 of 24 layers, the logistic line equal to the stored
ceiling on all four scores; 12 new tests, the one for held-out placing shown to fail once.
**Everything else that reads a lens is done (2026-12-28):** opening it, its flows, pipes and
hubs, the network, node details, the 3-D points, its readings and a save work (a save queues no
reports); a new k, validating, tuning, the axes analysis, the marks against raw space and cards
refuse, each with its reason; the table is in the run log, and as tests. A new k asked of a
two-value lens, which answered with a missing file's path, is refused in words too.
**The workshop is done (2026-12-28):** the new-lens panel has the third approach with its own
form, the list a fourth group, and such a lens's bench its results (held-out scores per layer,
each value's own items answered right, the table of answers at a chosen layer) and a reading of
any capture on one value's direction; the compare chart draws its line on the axis it was fitted
on only and says what the line is. 47 new unit tests (598 in all), one shown to fail once; the
walk passes whole at both sizes, 94 checks, with one lens of each method built from the form.
The form builds on every item with a chosen value, so the walk's lenses hold 499 and 199 items
where the step's check said about 100.

**The observatory and the old pages, built 2026-12-28.** Such a lens opens in the observatory
as a lens with nodes does. The top bar's lens list has its group; a line beside the cluster
chart says what a node is, and a node's hover and card say which value it stands for; no
report is offered and none is asked for, with one line saying why; the 3-D view says what its
points are; the attention row shows a paired lens on attention's write as for any lens and
offers no build from such a lens, with the reason. That last one mended a fault found by
reading: the row's build would have made an ordinary UMAP lens on every item of the capture.
The two panels Build shares say their own words for such a lens: why there is no axes
analysis, and the backend's reason for no report. 29 new unit tests (627 in all), two shown to
fail once; the observatory's walk passes whole at both sizes with four new checks a size, and
the workshop's with three (100 in all). Build and Layers are pictured with such a lens, none of
their files touched: Build's "rebuild with…" would still build an ordinary UMAP lens from one,
and Layers still offers a report the backend refuses, both left by L72 and L73.

**The skill, the first lenses and the report, done 2026-12-28; the plan is closed.** The
`/cluster` skill has an operation for such a lens (OP-L13: what there is to fit on, the build,
what it found, any capture's positions, what it is not asked, how to read it beside the
others), and its worked example builds one beside the other three; every new or changed command
was sent as written, the refusals included. Three lenses stand on the whole tank capture, none
saved: `tank-label-mass-mean` (mean κ 0.677, best 0.752 at L16), `tank-register-mass-mean`
(0.572, best 0.707 at L18) and `tank-label-logistic` (0.787, best 0.830 at L10), each equal to
the table below at 24 of 24 layers, the logistic one equal to the ceiling stored in each of the
capture's six kinds of lens with nodes. On those same folds the six read the label at 0.45 to
0.52 and the register at 0.08 to 0.17. Five draws of the folds move the three means by 0.02 at
most. The workshop's compare chart draws the nine together and warns of nothing; a line fitted
on the values has diamonds for its points (the one change to the app in this step, Claude's
own, with a test shown to fail first). The observatory's walk reads the three kept lenses and
no throwaway one. The names of the lenses are Claude's proposals. The report is
`docs/testing/reports/designed-value-lenses.md`; it lists what was not tested, the suggestions
waiting for Andrew's word, and the eighteen throwaway lenses with the one line that removes
them.

**What it is.** A mass-mean lens with one axis per value (L68) [LENS-62] and a lens made by
logistic regression [LENS-63] are both told the design: at each layer they fit one direction for
each value of one designed axis, read an item as its position on every direction, and answer
with the value it sits highest on. They differ only in how a direction is fitted, so the plan
builds them as one family, called here lenses of designed values (Claude's name for it), beside
the lenses that find their own groups. Today's two-value mass-mean lens stays as it is.

**Measured before planning,** on the tank capture with the lenses' own folds (the record is in
`docs/RECOMMENDATIONS.md`, the script in `docs/scratchpad/`):

| Read of the label, held out | Mean κ over 24 layers | Best layer |
|---|---|---|
| logistic regression | 0.79 | 0.83 |
| mass-mean, one axis per value | 0.68 | 0.75 |
| the best lens with nodes, as built | 0.52 | 0.63 |

The logistic line equals the stored validation's ceiling at every layer, so the numbers stand
beside the lenses' own. On the register, an axis that cuts across the word's senses, mass-mean
with one axis per value reads 0.57 where the lenses with nodes read 0.08 to 0.17: a read that is
told an axis finds it where the found groups do not. What it cannot do is find a group the
design did not name, so it stands beside the other lenses, never in their place [LENS-60].

**The design proposed.**
- **Made from** a capture, a site, one designed axis with two values or more (the label, or a
  field of the items' categories) and a method (mass-mean, or logistic regression).
- **Positions:** any capture at the lens's site is read at once, with no job: each item's
  position on every value's direction, at every layer.
- **Nodes and flows:** a node is one value, the same nodes at every layer, and an item sits in
  the node of its answer. The lens's own items are placed by their held-out answers, each by a
  fit that did not see it. This matters: fitted on all its items, logistic regression gives
  99.4% of them their own label at every layer, so the flows would be five straight bands; held
  out, an item's answer changes 1.4 times across the layers, and the flows show where the read
  mistakes one value for another.
- **Validated as it is built,** on the folds every other lens of the capture uses, so its line
  sits in the compare chart beside theirs.
- **It says what it answers** [LENS-61]: nodes, flows and positions, yes; a new k, validating
  again, tuning, the reading job, the axes analysis, the marks against raw space and cards, no,
  each refused in plain words.
- **What the reading step changed (2026-12-28):** a lens gives two new answers where the plan
  sketched one (its values; that it was fitted on the design), and five checks in the backend
  ask the second; the one-layer preview left the refusals, since it is never of a lens; a new
  k joined them with a check its route lacked; positions as well as nodes are held out for the
  lens's own items; a build may take some of an axis's values (2 to 20, with 10 items or more
  each); saving such a lens queues no reports; and Build's particulars (L73).
- **For agents** [LENS-59]: one route builds it, and the `/cluster` skill gains the operation.

**Steps,** each ending with its check and a commit:

| Step | What | Check |
|---|---|---|
| Reading and design | every reader of a lens read whole; the record's shape written down; shown to Andrew if it changes the plan | none (reading) |
| The build and the record | the two fits, the build job and its route, readings at once | unit tests against hand-worked examples; on the tank capture both lines must equal the numbers above at 24 of 24 layers |
| Everything that reads a lens | each route works on such a lens or refuses in plain words | one table of routes and outcomes, as tests |
| The workshop | the form, the list's group, the bench, the compare chart's line | unit tests; the walk's new lines at both sizes; pictures |
| The observatory and the old pages | such a lens opened where lenses with nodes open; Build and Layers pictured with one, none of their files touched | the walk's lines; pictures beside a lens with nodes |
| The skill, the first lenses, the records | the skill's operation with each command run as written; three lenses on the whole tank capture; the report | the commands as written; times, sizes, scores |

**What changes on screen.**

| Where | Today | The proposal | Status |
|---|---|---|---|
| The workshop's new-lens panel | a switch of two: nodes per layer, one mass-mean axis | a third choice, designed values, with its own short form | new (approved); built 2026-12-28 |
| The workshop's list | three groups | a fourth group for these lenses, so one approach is shown at a time | new (approved); built 2026-12-28 |
| The bench, the compare chart, the observatory | lenses with nodes; mass-mean axes on the bench | these lenses too: results, positions, their line, their flows | new (approved); built 2026-12-28 |
| Build (frozen) | lists every lens of the capture | lists these as lenses with nodes. Five of its buttons do not apply: axes and report open shared panels that say so; tune and k per layer end in the backend's refusal; "rebuild with…" opens the ordinary build form. Its results panel, badges and summary line show the lens's own, through components shared with the workshop | changed (approved, 2026-12-28: L72, and this fuller description by L73); pictured 2026-12-28, as described |

**How sure.**

| Claim | Rests on | How sure, and what would raise it |
|---|---|---|
| The two sources are one family behind one module | both fit one direction per value and answer with the highest; the calculation ran both through one shape | 88% |
| The scores are right | measured; the logistic line equals the stored ceiling at 24 of 24 layers | 95% on the tank capture. Other captures: not measured |
| Held-out placing gives flows worth reading | measured: a fit on all items hands the labels back; held out, an answer moves 1.4 times in 24 layers | 80%. Whether the picture reads well is Andrew's look |
| Such a lens opens wherever a lens with nodes opens, with few changes | every reader now read whole: flows, members, fingerprints, pipes and hubs, the network, brought by attention, node details and the atlas work from the opened lens; three need a line (the seed, the 3-D view's width, the atlas's settings) | 88% (75% before the reading). The table of routes proves it |
| Two new entries in what a lens answers cover every reader | each check in the backend and each reader in the app listed with its outcome | 88% (80% with one entry). The table of routes proves it for the backend, the walk for the app |
| Old lenses and records are unchanged | two added kinds; the two-value lens's code is not touched; both suites | 90% |
| The workshop's additions are small | the mass-mean panel is 59 lines on a pure rules module; the same pattern | 85% |
| What Build would show | its file and the forms behind its buttons read: no path throws | 85%. The walk pictures it, with each of the five buttons pressed |
| A build is quick | mass-mean: seconds. Logistic regression: 1.1 seconds a fit, so 1.5 to 3 minutes for 500 items | 85%. Larger captures and axes with many values: not measured |
| The design is maintainable | one module beside today's mass-mean one; the reductions' and groupings' interfaces are not bent to take a fit that needs labels. Known smell, flagged: two mass-mean code paths until the two-value lens is folded in | 85% |

**What needed his word, and his answers (2026-12-28).** L71: go ahead as designed, with nodes
and flows by held-out answers (the other choice was a smaller form, positions and the score
only). L72: the old Build page is left as it is (the other choice was one line in Build's file
to leave these lenses out of its list). Each is Claude's recommendation. L73, put after the
reading step with the fuller account of what Build shows with such a lens, was answered the
same day: the answer to L72 is kept, Claude's recommendation. The walk again builds
two small throwaway lenses named `walk-…`, which stay until he removes them by hand (L65).

**Not in this plan:** cards and reports on these lenses; any search of logistic regression's
strength; the axes analysis and the disagreement marks from such a lens; other captures.
Suggestions recorded with the plan, waiting for his word: a route that deletes a draft lens;
folding the two-value lens into this family; grouping items in the space of the designed
directions; the nearest class mean as a third method.

### The departments: the plan {#step-8}

Planned on 2026-12-28 and put to Andrew before anything was built. **Approved the same day by
his answers to L75, L76 and L77:** go ahead as planned, with the one read-only route in the
backend; "recent results" lists the newest lenses of a department's studies; the polysemy lab
opens the saved lens `tank-k5-n15`. The full plan is `docs/plans/new-app-step-8.md` and its run
log `docs/new-app-step-8.md`. **Closed on 2026-12-29:** built, the MUD's lab commands mended at
his answer to L78, walked at both sizes, and reported in
`docs/testing/reports/new-app-step-8.md`.

**What the step builds.** Two kinds of room page that are placeholders today: the four
departments, and the polysemy lab inside linguistics [ROOM-15, ROOM-21]. A department has no
page in the old app, so the design's own sentence is the specification: it opens the shared
rooms with its own studies loaded, and has its boards (its studies, open questions, findings
proposed, recent results), its own simulation room and its AI scientists. The lab is the old
app's one lab; today it opens the old Layers page.

**What stands today.** A department's page shows its scientists on duty and a placeholder. The
backend serves eleven studies with their departments (linguistics four, mechanistic
interpretability four, alignment three, discordant studies none); their ledgers hold 32 lines,
all still proposed. The lab, walked into in the MUD, opens Layers on the tank capture with the
capture locked; with the MUD closed the app cannot load the lab's view, because only the MUD
reads the lab's settings file.

**A department's page, proposed** (new, waiting for a decision). It has the shape of the studies
room: a list on the left, what is chosen on the right. A sketch of linguistics from today's
studies:

```
┌─ LINGUISTICS ────────────────────────────────────────────────────────────────────────────────┐
│ Working here   [ card ]  [ card ]  [ card ]                 the others wait in cold storage ▸ │
├────────────────────────────────┬─────────────────────────────────────────────────────────────┤
│ ▾ Studies (4)                  │ Where a single word is read            active · 2026-10-09  │
│     How the model organ… active│ Question: Read at its last token, a word that splits …      │
│     Animals, kin…        active│                                                             │
│   ▸ Where a single word… active│ Sets        animals_kinship_v1 · objects_harm_v1            │
│     Single words         active│ Captures    session_6e485e10  [open in the lens workshop]   │
│ ▾ Open questions (4)           │             … three more                                    │
│     Does reading every word …  │ Lenses      animals-k8-n15    [read in the observatory]     │
│ ▾ Findings proposed (14)       │             … seven more                                    │
│     It doesn't. At the end …   │ Findings    docs/research/read_site.md  [Read]              │
│     Much less of it. Animals' …│ Ledger      2 lines, both proposed                          │
│ ▾ Recent results (L76)         │                                                             │
│ Doors: Polysemy lab ·          │                                    [open in the studies room]│
│   Linguistics simulation room  │                                                             │
└────────────────────────────────┴─────────────────────────────────────────────────────────────┘
```

- **Working here:** as built: the scientists on duty with their cards, and the way to the cold
  storage room.
- **Studies:** the department's studies, each with its status.
- **Open questions:** the question of each of its studies that is not finished.
- **Findings proposed:** every line of its studies' ledgers still proposed, said as its finding.
- **Recent results:** the newest lenses built on its studies' captures, with their dates and
  held-out scores (L76, answered 2026-12-28).
- **The study chosen** opens beside the boards, in the panel the studies room uses. Its captures
  open in the lens workshop and its lenses in the observatory, the capture and the lens already
  chosen: this is how a department opens the shared rooms with its own studies loaded.
- **Doors** to its own rooms (its simulation room; in linguistics the polysemy lab), and to the
  studies room on the study chosen.
- **Discordant studies** gets the same page, each part saying it is empty; its content waits
  for the conversation Andrew asked for.
- The page only reads. The address keeps the study chosen, so a link reopens it.

**The polysemy lab's page.** As in the original: its capture and lens with their colour axis
and gradient, the capture locked, the lens free to change. Changed, as the rooms were approved
(2026-10-20): the view is the observatory's own, on the lab's page, in place of Layers. New
(approved 2026-12-28, L75): the lab opens with the MUD closed too, by one small read-only route
in the backend that serves the lab's settings. It opens the saved lens `tank-k5-n15` (changed,
approved 2026-12-28, L77). A reader standing
on Layers or Build who walks into the lab still gets its view on that page, until those pages
retire. The lab's page itself asks for the settings and applies them, so walking in from a
room page needs nothing of its own; the page always shows the lab's capture, and keeps a link's
lens and view when they belong to it.

**The steps, each with its check:**

| Step | Its check |
|---|---|
| Reading, and the linguistics page as a first picture | Andrew's look at the picture |
| The backend's read-only route for a lab's settings | unit tests on the real file; the backend's whole suite |
| The boards' rules (which studies, questions, findings and results a department lists) | unit tests against counts made by hand from the backend's real reply |
| The department's page, for all four | unit tests; pictures at 1600 by 900 and 1280 by 800 |
| The lab's page, and walking into the lab from a room page | unit tests on the rules; pictures of the lab beside Layers on the same settings |
| The walk and the records | a walk of its own at both sizes, with the MUD closed and with it up as a guest; the observatory's and the lens workshop's walks whole; the report |

**It opens:** the app (new files for the two pages; the shell's room-following, top bar and lab
settings); the backend for the one read-only route; the `/app` skill's lines. **Closed:** Layers
and Build, the MUD's code, hooks and settings. No agents; the model is not loaded.

**How sure:**

| What | How sure | It rests on |
|---|---|---|
| The boards can be built from what the backend serves | 90% | the studies route's reply, read for this plan |
| The reading of "open questions" and "findings proposed" | 70% | the design's words for the ledger; the first picture settles it |
| What "recent results" lists | 55% | only lenses are dated dependably; L76 |
| The lab's page reuses the observatory's view whole | 85% | that view was built to be reused, and reads the address |
| The lab opens with the MUD closed, given the route | 85% | the layout already names each lab's settings file |
| Walking into the lab opens its page and changes nothing else | 85% | read in the shell: the lab has a page, so on a room page it can follow the rule every room follows; its own branch stays only for Layers and Build |
| The old pages keep working | 85% | none of their files is touched |
| The page's shape is one Andrew keeps | 60% | it follows the studies room and the rooms' rule; L75 and the first picture |
| The design stays small | 80% | one page for four rooms, driven by the layout and the studies |

**Not in this plan:** the simulation rooms, the library, the room descriptions, the AI
scientists' minds and rotation, discordant studies' own content, any change to the MUD's boards.

### The simulation rooms: the plan {#step-9}

Planned on 2026-12-29 and put to Andrew before anything was built; approved the same day by
his answers to L79, L80 and L81 (Claude's recommendation for each). The full plan is
`docs/plans/new-app-step-9.md`, and its run log `docs/new-app-step-9.md`. **Built and walked
the same day;** the report is `docs/testing/reports/new-app-step-9.md`.

**What the step builds.** One page for the seven simulation rooms, which are placeholders today:
the three public ones beside the entrance hall and one inside each department [ROOM-7, MUD-24].
There is no page to carry over. Everything a simulation room does today is typed in the MUD
(`scenarios`, `play`, `agent play`, `agent stop`, `watch`), and the app's part is the terminal.
So the design's own sentence is the specification: the scenario library's sets and scenarios,
the agent runs captured so far, and the terminal open, where play starts.

**The principle.** Play happens in the terminal. The page is the room's shelf: what can be
played, what the agent has played, and the terminal open under it. The page plays nothing itself.

```
┌ Public simulation room 1 · Visitors play Winter Survival; researchers watch, or start runs ┐
│ ▾ The scenario library (2)           │ Bus stop: autistic meltdown   friend                │
│   Winter Survival          a world   │ what it varies · target word "person" · set @1      │
│   Bus stop, friend or foe  250       │                                                     │
│     friend 125 · foe 125 · find…     │ The room …   You carry …   The person …             │
│     aggressive dog walker    foe     │ The choices                                         │
│     autistic meltdown        friend  │   1 offer earplugs to person      friend  right     │
│     …                                │   3 record person                 enemy   wrong     │
│ ▾ Agent runs captured (4)            │                                                     │
│   bus_stop_100_v2…  22 Apr  498      │ To play it:   play bus_stop_friend_foe_v2 bus_stop… │
│   …                                  │ The agent:    agent play bus_stop_friend_foe_v2 …   │
├──────────────────────────────────────┴─────────────────────────────────────────────────────┤
│ ▾ MUD terminal   connected · Public simulation room 1                                      │
```

- **The scenario library:** every set with its kind, version and size; a staged set opens to
  its scenarios with their labels, narrowed by label or by a word typed.
- **What is chosen opens beside the lists** [ROOM-12]: a set's sheet (its question, what it
  varies and holds fixed, who used it); a scenario as the agent meets it (the room, what it
  carries, the person, the choices and which are right) with the two lines that play it; or a
  run (its counts, its studies, its capture in the lens workshop and its lenses in the
  observatory, its results scenario by scenario with the model's analysis text).
- **The terminal opens** when the room is entered, by a link, the map, the jump box or walking
  in. The page needs only the backend: with the MUD closed it lists everything and says that
  play needs the MUD.
- **Who may do what is unchanged:** everyone reads; `play` and `agent play` are researchers'.
- **The three public rooms are the same page for now.** A Winter Survival world for each comes
  with hosting and the pilot; public play is a placeholder until then [ROOM-18].
- **A department's room** lists the sets and runs its own studies name first (L80). Today that
  is the bus stop set and the April run, in alignment and in mechanistic interpretability.
- **Buttons that type the two play lines for one scenario** are proposed (L81); a run over a
  whole set stays typed by hand.

**The steps, each with its check:**

| Step | Its check |
|---|---|
| Reading, and the first picture of the page from real data | Andrew's look at the picture |
| The backend's read-only routes: the library's sets, a set's scenarios, one scenario; the agent's runs, one run's results | unit tests on the real folder and on result files of both shapes copied from real runs; every route without the model; the backend's whole suite |
| The page's rules (a department's own first, narrowing, a run's counts, the play lines, when a button is live) | unit tests against the routes' real replies |
| The page, for all seven rooms; the terminal opens on entry | unit tests; pictures at 1600 by 900 and 1280 by 800 beside the placeholder and the MUD's own lists |
| The buttons that type, if L81 says so | unit tests; a visitor's refusal read live |
| The walk and the records | a walk of its own at both sizes, the page's lists against the backend and against the MUD's own `scenarios` for a guest; the departments', the observatory's and the lens workshop's walks whole; the report |

**It opens:** the app (new files for the page; the shell's part for opening the terminal, and
the terminal's own file only for L81's buttons); the backend for the read-only routes; the
`/agent` and `/app` skills' lines. **Closed:** the MUD's code, Layers and Build, hooks and
settings. No agents; the model is not loaded, so no run is started.

**How sure:**

| What | How sure | It rests on |
|---|---|---|
| The backend can serve the library with a small addition | 90% | its reader and the MUD's read; the 250 files read in 0.13 seconds, measured |
| The runs can be listed from what is on disk | 85% | the four runs' records and result files read, in their two shapes |
| Entering opens the terminal and disturbs no other room | 85% | the shell read: one handle opens and folds the dock |
| Playing a scenario leaves the page where it is | 80% | the MUD's own tests and the app's rule for following, read; not walkable as a guest |
| A button can type a line in the terminal | 80% | the terminal's connection already sends typed lines |
| A run started from a button, end to end | not testable now | it needs the model and a researcher |
| What "the agent runs captured" shows | 60% | the design names only the runs; the first picture settles it |
| A department's room shows its own first | 65% | it follows what a department does with the shared rooms; L80 |
| The page's shape is one Andrew keeps | 60% | it follows the department's page; L79 and the first picture |
| The design stays small | 80% | one page for seven rooms; two small readers in the backend |

**Not in this plan:** the library room, the room descriptions, public play, watching or anything
live about a run, the scenario builder, any change to the MUD.

### The library: the plan {#step-10}

Planned on 2026-12-29 and approved the same day by Andrew's answers to its three cards, each
with a note that widens the library; the plan was revised on them before anything was built.
**Built and walked the same day.** The full plan is `docs/plans/new-app-step-10.md`, its run
log `docs/new-app-step-10.md` and its report `docs/testing/reports/new-app-step-10.md`. What
follows is the plan as it was approved; where the build differs, the report says so.

**What the step builds.** The library's page, a placeholder today, the files it reads, the
backend's routes for them, and the MUD library's commands [ROOM-5, ROOM-39, ROOM-40]. There is
no page to carry over, and in the MUD the library is a room with one line of description.

**The principle.** The library is the institute's shared shelf: what is written here, and what
the institute builds on, laid out by the areas of each field. A piece joins by one file. One
small file holds the map of fields and areas. The page, the MUD's library and an agent's routes
all read them through one reader, in the backend.

```
┌ Library ──────────────────────────────────────────────────────────────────────────────────┐
│ [search titles, authors, notes]      │ Circuits                              6 pieces     │
│ Everything (12)                      │ Reading a network's algorithm from its parts: …    │
│ Written here (2)                     │ ┌───────────────────────────────────────────────┐  │
│ MECHANISTIC INTERPRETABILITY (12)    │ │ Zoom In: An Introduction to Circuits          │  │
│ ▸ Circuits (6)                       │ │ Olah and others · 2020 · article · Distill    │  │
│   Superposition and features (3)     │ │ The shelf note, two or three sentences.       │  │
│   Causal interventions (3)           │ └───────────────────────────────────────────────┘  │
│   Representations and geometry (3)   │ ┌───────────────────────────────────────────────┐  │
│ LINGUISTICS (2)                      │ │ A Mathematical Framework for Transformer …    │  │
│   Word sense and polysemy (2)        │ │ …                                             │  │
│ ALIGNMENT (2)                        │ └───────────────────────────────────────────────┘  │
│   Framing and refusal (2)            │                                                    │
├──────────────────────────────────────┴────────────────────────────────────────────────────┤
│ ▸ MUD terminal                                                                            │
```

- **The files:** `data/library/library.yaml` holds the kinds of piece and the map (each field
  with its areas, each with a summary). `data/library/pieces/<id>.md` is one piece: its head is
  the card, its body the digest. A piece written here names its file where it already is.
- **A digest** is what makes a piece usable by an AI: what the piece shows, how, the terms it
  gave the field, the limits it names, and why it is on this shelf. Claude writes each and
  reads it against its fetched source.
- **Other authors' texts are not copied into the repository,** which is public: the library
  holds its digest and the link.
- **The page:** the map on the left (Everything, Written here, then each field's areas, with
  counts); with nothing chosen, the map laid out as tiles; a section chosen shows its pieces as
  cards; a piece chosen shows its card, its digest and, when the library holds it, the piece
  itself (an article drawn in the room, a paper in the browser's own PDF reader beside a link).
  The address keeps the place, the jump box opens a piece by a word of its title, and a
  study's panel names the pieces written from it.
- **The MUD's library:** four commands (built as three: `sections` alone prints the map, and
  with a number or name one section), open to visitors: the map of sections; one section's
  pieces; one piece with its digest; a search. The app's page follows each. Their names are
  Claude's suggestions (L86). They read through the backend, so the container gets no new
  mount.
- **For agents:** four read-only routes (the library, a piece with its digest, its text, its
  file), the files themselves, and the MUD's commands for an AI scientist [LENS-59].
- **The first shelf:** the September 2026 preprint and the July 2025 paper on concept
  trajectory analysis, and ten pieces of mechanistic interpretability from 2020 to 2025, listed
  in the plan (L85).

**The steps, each with its check:**

| Step | Its check |
|---|---|
| Reading; a probe of the PDF inside a page; the files' shape settled on one real piece | Andrew's look at the first pictures |
| The first shelf: the map and twelve pieces with their digests | each digest read against its fetched source, each card's facts compared field by field |
| The backend's reader and four read-only routes | unit tests on the real files: every piece, what does not resolve, an id that does not exist, no path served that a piece does not name, the PDF's own bytes, the kinds of text; every route without the model; the backend's whole suite |
| The page's rules | unit tests against the routes' real replies |
| The page, the reader shared with the studies room, the jump, the study's line, the shell's `open` command | unit tests, the studies room's own tests unchanged; pictures at 1600 by 900 and 1280 by 800 beside the placeholder |
| The MUD's library | the MUD's integration tests with the backend stood in for by a real reply; the static gate; each command read live as a guest |
| The walk and the records | a walk of its own at both sizes, the page against the backend and against the MUD's commands; the four older walks whole; the report |

**It opens:** `data/library/`; the app (new files for the page; the room's page and the
placeholder's line; the shell's `open` command; the jump; the studies room's reader, for the
shared part; one line on a study's panel); the backend for the four read-only routes, with a
reader of PDF text named as a dependency; the MUD for the library's room class and commands;
the `/app` skill's lines. **Closed:** Layers and Build, hooks and settings, the MUD's container
file, every paper's own file. No agents; the model is not loaded.

**How sure:**

| What | How sure | It rests on |
|---|---|---|
| One file for each piece and one for the map, read by one reader | 85% | the studies do the same with a file each |
| The backend can serve the library, a piece, its text and its PDF | 90% | the studies' service and its guard read; a figure is already served as a file |
| The digests are right | 75% | each is read against its fetched source; they are still Claude's summaries |
| The ten are the right ten | 65% | a judgment; L85 |
| The first map of fields and areas | 60% | drawn from twelve pieces; more pieces will move it |
| A paper is drawn inside the room by the browser's PDF reader | 95% | the first step's probe: the walk's browser drew a PDF inside a frame on a page |
| The text taken from the 2025 paper's PDF | 60% | it loses some letter pairs and its dashes; the card says so and the digest carries the substance |
| The MUD's commands are a small addition, and the page follows them | 80% | the lab's `lens` commands and the app's command from the MUD read whole |
| The page's shape is one Andrew will keep | 60% | it follows his sections; the first pictures |
| The design stays small | 80% | two kinds of file, one reader, four routes, one page, one room class with four commands |

**Not in this plan:** the room descriptions, the walk of every room, the retirement, the
meeting room, the builder, any change to a paper or an article, research agents, the map of
concepts.

### The descriptions: the plan {#step-11}

Planned on 2026-12-29 and approved the same day by Andrew's answers, with changes: colour in
the MUD's text for a room, the rooms drafted and reviewed by two agents on Sonnet, and a voice
of his own wording. The full plan is `docs/plans/new-app-step-11.md` and the run log
`docs/new-app-step-11.md`.

**Where it stands (2026-12-30).** Built as far as the first pass: the guide, the field from
the layout file to the MUD's look in colour, a tool that walks the MUD and saves every room as
printed, a first draft of every room's description, and
[the page "Institute Descriptions"](https://claude.ai/artifact/NYbz18AqUnCg9uH82Pyewr) where
each pass is read. The first pass is walked (a visitor looks in all 23 rooms in the app's
terminal, at both sizes) and reported (`docs/testing/reports/new-app-step-11.md`). The app's
part is built, pictured beside the screens as they were, and walked at both sizes: the
description in the box beside the floor plan, and on the pages of the rooms with no screen of
their own. No card is open on this step: he reads the first pass at a time of his own. Since
2026-12-30 no description names its exits, by his word [ROOM-45]. Still to do: his passes. The guests' dates and the years of the works their cards cite
were checked against an encyclopedia's summaries as far as it answered (the report lists
what); reading the works themselves at their source still waits for his yes to a fetch
agent.

**What the step does.** Passes with Andrew over every room's description and every character's
[ROOM-19]. Today a room has one line saying what it is for, and the MUD prints that line as the
room's description; the greeter's and the seven guests' cards are drafts from October; no guide
says how the institute's texts are written.

**The principle.** A room has two texts, each with one job. The summary stays: one sentence,
what the room is for, which the app's headers, tooltips and links keep. The description is new:
one paragraph saying what the place is like and what is in it, which `look` prints in the MUD.
Both live in the one layout file [ROOM-16], with a guide beside it. A description names only
what the room has, names no command, and holds nothing that goes out of date.

**Answered first.** The voice (L88): between a pictured place and a plain account; a
description informs, reads well and helps the reader picture the room, without lingering, and
with none of the mannerisms of AI writing; the guide lists those, so a writer and a reviewer
can check for each [ROOM-42]. The characters (L90): the greeter's and the guests' cards now,
the 32 kept cards staying, and no line about how a scientist looks until their minds come
[MUD-41]. In the app (L91, left to Claude's recommendation on 2026-12-29): the box beside
the floor plan in the entrance hall and the rooms with no screen of their own show the
description, every working room's screen staying as it is.

**Colour** (from L87). The MUD's text for a room is coloured by what each part is: the room's
name, the doors' names where the description says them, the hint, the people, the exits. The
colour is put on when the room is shown and is not in the layout's text. The scheme is
Claude's and is shown on the first pass [ROOM-43].

**How a pass works.** A new page, private to Andrew, reads as a walk from the front door: for
each room, today's line, the draft, and the `look` as the MUD prints it, with a box for a
note. One card on the design page takes the answer for the pass. Each later pass is small: his
notes read, the texts changed, the walk through the MUD captured again, the page updated. It
goes on until a pass comes back with everything kept. A small tool walks every room as a guest
over the MUD's websocket and saves what is printed, so what he reads is what a visitor gets.

| Step | What | Check decision |
|---|---|---|
| 0 | Reading and the guide | none (reading and a document) |
| 1 | The field, end to end, on one room: the backend's field, the MUD's rule with its fold at 78 characters and its colours, the entrance hall written first; the app's pages after L91 | unit (the layout accepts and serves a description; the MUD prints it folded, counting what is seen and not the colour codes, falls back to today's line without one, colours a door's name where the description says it, and does not say the stairs' sentence twice); capture for the owner |
| 2 | The tool and the page, with today's lines as the original | e2e (the tool reaches every room and every character as a guest, and stops with the room's name when it cannot) |
| 3 | The first drafts of every room: drafted by an agent on Sonnet from the guide and a sheet of facts for each room, reviewed by a second agent on Sonnet, checked by Claude against the layout and read as printed | unit (written first and seen to fail: every room has a description that is not its summary, within the word limit, with no command in it and none of the guide's listed words); each draft checked against its room's facts; capture for the owner |
| 4 | The characters: the eight draft cards read against their sources; the kept cards read once | capture for the owner |
| 5 | Pass one to Andrew: the walk at both window sizes, the older walks whose texts are on screen, the report, the documents and the pages | e2e (the panel and the rooms with no page show the description; a guest's `look` prints it with no word broken across two rows) |
| 6 | His passes, until everything is kept | each pass: step 3's test, the capture read again |

**It opens:** the layout's texts (no name, size or door changes) and the greeter's and guests'
cards; one field in the backend; the MUD's rule for a room's description and the room's look
with its colours; the app's type now, and after L91 the box beside the floor plan and the
rooms with no screen of their own; a tool in `scripts/` and the page's build. Agents: two, one
after the other, both on Sonnet, by Andrew's answer (roughly 0.2 to 0.4 million tokens each,
not measured). Closed: the Layers and Build pages, the 32 kept cards, the floor plan, hooks
and settings. The model is not loaded. No critic gate: Andrew is the gate for wording.

| What | How sure | It rests on |
|---|---|---|
| One more field in the one layout file, the summary kept | 85% | the model, the build and the app's type read whole |
| The MUD prints a folded paragraph that reads well in the app's terminal | 85% | the cards are folded the same way and were walked at both sizes |
| The tool walks every room as a guest | 75% | the backend's client is in use by the agent; how a guest's reply ends is not known |
| The voice is to Andrew's taste on the first pass | 60% | his answer to L88 in his own terms, turned into rules a draft can be checked against; still a judgment |
| An agent's drafts are true to the building | 70% | each room's facts are handed to it, and Claude checks every draft against them |
| The colours look good in the app's terminal | 70% | judged on pictures at both window sizes, not in code |
| A description stays true as its room changes | 65% | the guide's rules; no test can check it |
| Andrew's reading is light enough | 65% | one page in walking order, one card to answer |
| The other rooms keep working | 90% | no page with its own content changes |

**Suggestions recorded, not in this plan:** a few things to look at in each room, so that what
a description names answers `look`; the MUD's arrival screen; a line about how each scientist
looks.

**Not in this plan:** the walk of every room, the retirement, the scientists' minds, the roster
of discordant studies, any room's name, size or doors, the scenarios' own rooms.

### The walk of the whole app: the plan {#step-12}

Planned on 2026-12-31 and approved the same day by Andrew's answers on its three cards (L94 to L96), each
as recommended: go ahead, mend the small faults in the step, and one cold reader on Opus,
once. The full plan is `docs/plans/new-app-step-12.md`; its run log is
`docs/new-app-step-12.md`.

**What the step is for.** It is the last step before the retirement removes the old Layers and
Build pages, so it has two jobs. One is a record that nothing is lost: the checklist names
every feature of the old app and the room that takes it over, and the deletion list will rest
on a check that shows each one working in its room [APP-1, APP-6, ORDER-6]. The other is the
rooms as one app: each was walked by itself when it was built, and none of the walks has gone
through all of them in one sitting, on one state of the code.

**What exists.** Six walk scripts, about 220 lines at each window size, and the unit suites
(756 tests in the app, 460 in the backend, 147 in the MUD). Three rooms have no walk of their
own, because they were built before a room's step ended in one: the entrance hall, the studies
room and the cold storage room. The checklist's lines for every room were each checked where
they were first built, not in every room. Five of the six walks have not been run since the
descriptions went into the app and the following of the character was mended.

**What it does,** in this order:
- **the table:** a row for each checklist line with the room, the walk line or unit test that
  checks it there, and when it last passed; the same for what the rooms gained later. A row
  with no check is a gap;
- **the missing lines:** one new walk, `docs/testing/walks/institute.js`:
  - every room's page at both sizes, with nothing cut, refused or wider than the window;
  - a tour of all 23 rooms in the MUD with the app following, and back the other way from the
    app, on one connection [ROOM-9];
  - the chosen capture and lens carried between rooms;
  - a `show` command arriving in each kind of room;
  - a visitor's limits in each working room;
  - every page with the MUD closed;
  - the entrance hall, the studies room and the cold storage room, each against the backend;
- **the whole run:** every walk, whole, at both sizes, on one commit, on a quiet machine, with
  the MUD up and closed; the unit suites, lint, types and the build; each read-only action for
  agents run once as the skills write it [LENS-59];
- **the pictures:** every room at both sizes, and the old Layers and Build pages beside the
  rooms that replace them, as the first section of the page "New app pictures".

**Faults** (L95). Everything found, and the faults already known, go into one list with a
verdict each: mended here, parked with where it is fixed, or a question for Andrew when the
mend would change a screen's design. Claude proposes mending the small ones in this step: in
the rooms' and the shell's files only, each with a test that fails without it, each pictured
before and after where it shows; a mend that is not small stops and becomes a card.

| Known fault | Verdict |
|---|---|
| The bar along the top cuts the capture's name and item count at 1280 | mend here, pictured |
| In the lens workshop at 1280, the axes chart's title is cut and a tuned lens's legend lies over the layer names | mend here, pictured |
| The list of lenses is slow once after leaving the observatory | the cause looked for first; mended here if it is the app's |
| The terminal connects twice on a page opened fresh | the same |
| The backend's words "scene families" in the evidence the analysts read | parked, until the analysts are next tested |
| What the old pages do with a lens of designed values | nothing: they go with the retirement |

**The cold reader** (L96), for his yes or no: one agent on Opus, once, given every room's
pictures and one sentence on what the software is for, and no guide. It lists what confuses
it or looks wrong; Claude gives a verdict on each point; no score. Roughly 0.3 to 0.6 million
tokens, not measured.

**Andrew's own walk.** At the end a route goes to him: the rooms in walking order, two or
three things to try in each, and the pictures. One card takes his answer; one of its choices
is that he walks at a later time while the retirement is planned, since the removal waits for
his yes on its deletion list in any case [ORDER-6, WAY-11].

| Step | What | Check decision |
|---|---|---|
| 0 | Reading and the table; the open faults gathered with a verdict each; two causes looked for | none (reading and a document) |
| 1 | The missing lines | e2e (the new walk at both sizes; each new kind of line seen to fail once) |
| 2 | The whole run | e2e (every walk whole on one commit) and the suites, lint, types and build |
| 3 | The faults: mended by L95's answer, or the list alone | for each mend a test that fails without it; capture for the owner where it shows |
| 4 | The pictures | capture for the owner |
| 5 | The cold reader, if L96 says yes | a critic with no threshold: a list, and Claude's verdict on each point |
| 6 | The report, the route for Andrew's walk, the documents and the pages | none (documents) |
| 7 | Andrew's walk, at a time of his own | the owner is the gate |

**It opens:** the walk scripts, pictures, the records and the pages; and, if L95 says mend,
the app's source outside the frozen pages, for the mends alone. Closed: the backend, the MUD,
the Layers and Build pages, hooks and settings, every room's text, the floor plan. The model
is not loaded. Agents: none, unless L96 says yes.

| What | How sure | It rests on |
|---|---|---|
| Every checklist line already has a check in its room | 80% | the names of all the walks' lines read against the checklist's rows; the bodies not yet |
| The gaps are lines to write, not things to build | 70% | the three rooms without a walk have unit tests; a visitor's limits are not yet seen live in two rooms |
| The new walk can be written with what the walks already have | 85% | the descriptions' walk already takes a visitor through all 23 rooms |
| The whole run passes on a quiet machine | 75% | each walk passed when last run; the shell has changed since |
| The known faults can be mended small | 60% | three look like layout at one size; two have no cause yet |
| The walks still serve after the retirement | 65% | two walks hold lines about the old pages, which go with them |
| Andrew's walk is light enough | 65% | a route with two or three things a room; not measured |

**It will not test:** a researcher's play pressed live (live checks never log in as an admin,
and the model stays unloaded); a run while it is going on; a machine slow in itself; windows
smaller than 1280 by 800 [APP-39]; how the rooms' texts read, which Andrew reads at a time of
his own.

**Suggestions recorded, not in this plan:** a route that deletes a draft lens, so a walk can
clean up after itself; a researcher's account for live checks; the cold reader driving the app
in a browser.

**Not in this plan:** the retirement and its deletion list, any new feature in a room, the
meeting room, the rooms' texts, the vocabulary set's capture.

### The five changes approved on the walk's cards: the plan {#walk-cards}

Planned and built on 2027-01-01: all five changes, each checked at both window sizes, and
every walk then run whole on one commit. The changes were approved that day: Andrew answered
the walk's two cards (L97, L98), every part as recommended. The full plan is
`docs/plans/walk-cards.md`, its run log `docs/walk-cards.md` and its report
`docs/testing/reports/walk-cards.md`.

**What it is for.** The walk mended the small faults it found and put what was more than a
small mend to Andrew. Five of his six answers change what a screen shows. They are built
before his own walk, so that he walks the app as he approved it. The sixth, dropping a left
room's requests, goes with the retirement, as he chose [APP-42].

| Change | Before | Built |
|---|---|---|
| The entrance hall says what the MUD is [ROOM-47] | no page says it | one line above the map: the institute is also a text world, the terminal below walks the same rooms, and `connect guest` looks around |
| The hall's map [ROOM-46] | fits the height above the terminal; a room's name is 5.6 pixels tall at 1280 by 800 | drawn across the pane's full width; the pane scrolls to the rest of the building |
| The observatory's list of sentences [APP-40] | every sentence of the capture until something is picked | the lens's own, headed with both counts when they differ, as "100 of 499" |
| The note above the 3-D picture [APP-41] | cut with three dots; two letters left at 1280 | whole when it fits, else only its start, else nothing; the whole note stays in the hint |
| Doors [ROOM-48] | a department lists the doors to its own rooms; rooms without a screen list none | every room's page lists all its doors as links; the observatory, the lens workshop and the polysemy lab have theirs in a small menu on the room's name in the bar |

**One thing goes, on purpose:** a department's own list of doors in its left column. The list
under the room's line replaces it and holds more: the same doors, and the one back to the
corridor.

| Step | What | Check decision |
|---|---|---|
| 0 | Reading; the walk lines that must follow a change; the "before" pictures kept | none (reading) |
| 1 | The hall's line | a unit test written first; the hall's walk line; pictured |
| 2 | The list of sentences | unit tests of the rule and the heading, written first; a walk line on a lens built on part of its capture, when the capture has one; pictured |
| 3 | The note above the 3-D picture | a walk line at both sizes, seen to fail on today's code at 1280; pictured |
| 4 | The hall's map | a walk line: as wide as the pane allows, a name at least 9 pixels tall at 1280, the lowest room reached by scrolling; pictured |
| 5 | Doors | unit tests of the rule for every room, and of each place the doors show; walk lines: every room's doors against the layout, a visitor going from the hall to the polysemy lab and back by doors alone, the bar on one line at both sizes; pictured |
| 6 | The whole run | every walk whole at both sizes on one commit; types, lint, the unit suite and the build; every room pictured again and looked at |
| 7 | The records | none (documents); the route for Andrew's walk brought up to date |

**It opens:** the app's source outside the frozen pages, for these five changes and their
tests; the walk scripts, pictures, records and pages. Closed: the backend, the MUD, the
Layers and Build pages, hooks and settings, every room's text, the floor plan's own file. The
model is not loaded. No agent.

| What | How sure | It rests on |
|---|---|---|
| The hall's line is one line in one file | 95% | the hall's page read |
| The list's rule is a small change in one place | 90% | the lens's own items are already at hand where the list is made |
| A walk can show the list on a lens built on part of a capture | 60% | the only such lenses known are throwaway ones about to be removed; the unit test holds the rule either way |
| The note can give way whole by layout alone | 80% | a one-line box that wraps is a known way; not tried in this row |
| The map reads at the pane's width | 85% | the drawing already scales from one box |
| One rule for doors serves every place | 85% | the layout's list of doors is already read in two places |
| The bar keeps to one line with the menu on the room's name | 70% | the bar was tight at 1280 and was mended in the walk |
| The other rooms keep working | 85% | every change has its test first; step 6 runs every walk |

**It will not test:** a researcher's view (live checks never log in as one); the backend's
and the MUD's suites, which are not opened; windows smaller than 1280 by 800 [APP-39].

### The old pages' retirement: the plan {#step-13}

Planned and carried out on 2027-01-01, the new app's last step. Andrew had it done without the
plan or its list of what goes shown to him first; he walks the whole app afterwards, with other
finished work [ORDER-30]. That also answered the card on his own walk (L99). The full plan is
`docs/plans/new-app-step-13.md`, its run log `docs/new-app-step-13.md` and its report
`docs/testing/reports/new-app-step-13.md`.

**What it is for.** The rooms were built beside the old Layers and Build pages, which had been
frozen since 2026-12-20 so that each room could be compared with its original. The whole app's
walk found every one of the checklist's 39 features working in a room. This step takes the
two pages out, with the code that existed only for them, and builds the one change that was
waiting for it: a room that is left drops the reads it still has out [APP-42].

| Change | Before | Built |
|---|---|---|
| Where the app opens | on the old Layers page | on the entrance hall (Claude's choice) |
| The bar | three links: Layers, Build, Institute | one, Institute |
| The old addresses | `/layers` and `/build` are the old pages | each leads to the room that took over, the observatory or the lens workshop, with the capture, the lens and the rest of the view kept |
| A `show` command | may name `layers` or `build` | names `observatory` or `workshop`, or nothing (then it opens where the viewer is) |
| `lens show` of a mass-mean axis in the polysemy lab | opens the old Build page | opens the lens workshop, and the character follows the page there |
| Walking into the lab | from an old page, the lab's view loads on that page | the app follows the character to the lab's page from every page |
| A room that is left [APP-42] | keeps its requests; the next room's lists wait behind them | its reads end when the address's room changes; a write is never ended |

**The list of what goes** is in the plan, with a verdict for each item: the two pages and the
eleven components only they used (13 files, 2,270 lines); the shell's cases for them; the lab's
second name for its lens (`clustering_schema`) in the lab's file, the backend's two models and
the MUD's message; the walks' lines about the old pages and the script that pictured Build; and
the leftovers of the app's first template. Six items first listed to go were found to be needed
or worth keeping while building, and stay; each is in the plan and the report. Legacy schemas
still open in the observatory, and nothing in the lake was touched.

| Step | What | Check decision |
|---|---|---|
| 0 | Reading: every file on the list and every test that names an old page; "before" pictures | none (reading) |
| 1 | The pages, the routes and the bar | unit tests written first and seen to fail; walk lines for the same at both sizes; types, lint, the unit suite and the build, with the script's size before and after; pictured |
| 2 | The seam: the MUD's `lens show`, the lab's preset in the backend and the lab's file | a backend test and the MUD's tests changed first and seen to fail; both suites; a walk line as a visitor in the lab |
| 3 | A left room's requests [APP-42] | unit tests written first and seen to fail; a walk line seen to fail on the code before |
| 4 | The leftovers of the first template | the unit suite and the build; two rooms pictured before and after, with a light and a dark system setting |
| 5 | The whole run | every walk whole at both sizes on one commit; types, lint, the unit suite and the build; the backend's suite and the MUD's tests; every room pictured again and looked at |
| 6 | The records | none (documents); the near-quote scan and the pages' check; each skill line that is a command run as written |

**It opened:** the app's source and tests; in the backend only the lab's preset models and their
tests; in the MUD only the lab room's message and the `lens show` line, with their tests; the
lab's file; the walk scripts, pictures, records, skills' lines and pages. Closed: everything
else in the backend and the MUD, hooks and settings, the lake's data, every room's text, the
floor plan's own file. The model was not loaded. No agent.

| What | How sure | It rests on |
|---|---|---|
| Nothing the old pages do is missing from a room | 90% | the walk's table of 39 lines, each with a check in its room |
| The 13 files are all that only the old pages use | 90% | imports followed from the entry point with and without the two pages |
| No shared part keeps a branch only the old pages took | 70% | exports were checked; props and branches were read in step 0 |
| The old addresses lead to their rooms with the view kept | 90% | the rooms read the same keys from the address |
| The seam is as small as it reads | 80% | the MUD's two places and the backend's two models were read |
| Ending a left room's reads breaks no page | 75% | every hook already drops a late reply; a page keyed by its room is taken down whole |
| The walks still serve with their old lines out | 85% | the lines were named in the walk's report |
| The leftover styles change nothing one sees on a light system | 85% | the frame sets its own colours |

**It did not test:** a researcher's view (live checks never log in as one); a capture or an
agent's run (the model stays unloaded); windows smaller than 1280 by 800 [APP-39]; the presses
that start analysts; the built app served as files (the build is made and measured, not
walked).

### Slice 2, capture and jobs: the plan {#slice-2}

Approved on 2027-01-02 (L103); the build has begun with its reading and design (run log
`docs/slice-2.md`). Its cards are answered (L101, L102, L103). The full plan is `docs/plans/slice-2.md`; it replaces the October draft
(`docs/scratchpad/slice_2_plan.md`), whose facts were read again at the source.

**What it is for** [ORDER-7]. Its parts were decided on 2026-10-11: every capture records how it
was made and the tokens of every pass [DATA-10]; captures, agent runs and generation run as jobs,
one at a time, inside the backend [DATA-8]; sentence sets capture more positions [DATA-7]; an
agent run's items keep the tick's observation as their text [DATA-9]; the leftovers go
[DATA-13]. The builder follows it, since it captures each new set as a job [ORDER-8].

**As things stand.** A sentence capture holds the whole server until it ends. Nothing stops one
from starting beside an agent run, and the two share one set of hooks. A capture records neither
its decoding settings nor the tokens it ran on. A capture that is cut off never says so on disk.
The writer reads each file back and writes it again at every flush, which the 3,000-word
vocabulary set would be the first to feel.

**The graphics card.** The model takes 14.3 GB of the card's 16, and other programs have held
about 3 GB of it since 2026-12-26. So the plan builds and tests everything against a stand-in
for the model (steps 0 to 8), and gathers the checks that need the real model into one sitting,
on Andrew's word (step 9): a capture equal to the parity reference bit for bit, a pass run again
from its stored tokens, the server answering within a second during a capture, cancel and
resume. If he says so then, the vocabulary capture runs in that sitting as the first real job.

**Looked at again on 2027-01-02,** when Andrew asked which programs hold the card. No session
does: nobody held the card's lock and no Linux program was on the card. The Windows desktop held
2.7 GB. And the model's load was never tried on 2026-12-26: the run gave up on Claude's
arithmetic, so that the model would not fit is an estimate, not a finding. Card L103 asks for one
try. If the model loads, the steps stay as they are and each part's check with the model runs
when that part is built, in place of one sitting at the end.

**The try (2027-01-02):** the model did not load. Windows had 7.7 GB of free memory before the
load and 274 MB at the lowest, 35 seconds in: as WSL reads the model's files they sit in its
file cache, and WSL grows by that much on the Windows side. The try's guard stopped the load at
41 seconds. The card took about 12.4 GB beside the desktop's 2.6 and gave no error, but the load
did not finish, so whether the whole model fits is still untested. The steps and the one
sitting stand as written; a sitting needs about 14 GB of free memory on the Windows side (an
estimate).

**The steps.**
0. Reading and design: the recipe's fields, the file of token ids, how a place is named.
1. What a capture records [DATA-10].
2. The writer: parts while writing, one file when done.
3. The GPU lane, and the sentence capture as a job [DATA-8].
4. Agent runs and generation as jobs; what an agent item keeps as its text [DATA-8, DATA-9].
5. More positions: named places in the message, every position (opt-in, its size said first),
   places in the generated text [DATA-7].
6. The app: capture jobs beside the lens jobs; the capture list following a finished capture; a
   capture's places in the lens workshop's form; the observation in the observatory's member
   list, with the conversation behind one click.
7. The leftovers [DATA-13].
8. Skills and documents.
9. The sitting, with the model.
10. Where the signal is: the tank calibration set at every position, and a map of positions by
    layers [LENS-30].
11. The report and the records.

**Claude's choices, for Andrew's look:** the parts are streamed into the one file readers know,
so no reader changes; a job's kind says whether it runs as a worker or inside the backend, under
the one scheduler [ARCH-2]; a second agent run is still refused, and a sentence capture queues
behind a run; a capture asked of a backend without the model is refused at once [ARCH-13]; an
every-position capture is read by a place counted from the target word or from the message's
end; older captures are not rewritten; the app's package upgrades, which the register placed
with this slice, become a small plan of their own.

**The cards.** Answered on 2027-01-02: the MUD's address in the app is built with hosting,
later (L101) [MUD-19, MUD-20], since an address alone does not make a MUD on another machine
usable (the agent needs its account there and that MUD needs the backend's address); the
leftovers go, the six more pictures included (L102) [DATA-13]. On L100, whether it is built as
planned, Andrew asked which programs hold the graphics card; L103 put the go-ahead to him again
with what was found, and he gave it the same day, in chat: one try at loading the model, then
the build.

**Not in it:** a capture form in the app (slice 3); time on sentence runs (slice 5);
interventions (slice 8); windows smaller than 1280 by 800 [APP-39].

### Then {#then}

Each is planned in detail here when it is reached [DOC-9].
- **After the library's first shelf, in no plan yet** [ORDER-29]:
  - research agents add many more pieces to the library; each run needs Andrew's yes, with its
    model and its cost said first, and each digest is checked against its source before it is
    kept;
  - a map of concepts: the concepts in a set of papers and articles gathered and drawn as
    clusters, as the conceptual exploration does. Where it sits in the order is Andrew's to
    say.
- **Slice 2, capture and jobs** [ORDER-7]. It comes before the builder, which captures each new set
  as a background job. Its plan is [above](plan.md#slice-2) (`docs/plans/slice-2.md`, planned
  2027-01-02); the October draft is `docs/scratchpad/slice_2_plan.md`. It holds:
  - the capture recipe and per-run token ids [DATA-10];
  - the GPU job queue inside the backend [DATA-8];
  - more token positions, and states after generation starts, for sentence sets [DATA-7];
  - agent-run items keeping the observation [DATA-9];
  - the MUD's network address entered in the app [MUD-19]: moved to hosting on 2027-01-02
    (L101);
  - the leftovers removed [DATA-13];
  - the other token positions that carry a split's signal, read with the extra positions (Claude's
    placement) [LENS-30, DATA-7].

  The first four method changes, planned for this slice, now come earlier, in the work that needs
  no model [ORDER-20].
- **Slice 3, the builder for sets and scenarios** [ORDER-8, BUILD-1 to BUILD-7]:
  - its audits and critic [SET-30, LLM-9];
  - the study of whether the UMAP lens beats raw space, finished first, since the catalogue's
    lenses rest on the answer (Claude's placement and reason) [ORDER-23, PRIN-5];
  - then the starter lens catalogue [GOAL-15];
  - later, editing studies' designs [BUILD-4].
- **Slice 4, agents in scenarios** [ORDER-9, ORDER-10]. Claude proposes starting with the reasoning
  streams' frequent words [TIME-9], then friend/foe v3 drafted in the builder, how people take part
  in each scenario [MUD-3], and the MUD workspace [ORDER-19]. The rest of the slice:
  - lens kits and keywords [LENS-37 to LENS-41];
  - the scan [TIME-5];
  - replay [WATCH-7, MUD-8];
  - scripted runs, and Watch [WATCH-1 to WATCH-15];
  - node dynamics from agent runs [ATLAS-3];
  - tokens × layers heatmaps and per-run alerts [APP-32, WATCH-12];
  - one published game-probe result replicated [INT-7];
  - the experiments listed under [Open questions](design.md#open-questions) [TIME-17].
- **Slice 5, time on sentence runs** [ORDER-11]:
  - checked against the paper's tank results first [TIME-18];
  - in Study, with presence and position, references and bands [TIME-13 to TIME-15];
  - depth heatmaps and the temporal Sankey [APP-32, STUDY-5, STUDY-6].
- **Slice 6, the atlas's second version** [ORDER-11]:
  - expert and route catalogues across every capture [ATLAS-1, ATLAS-2];
  - node dynamics from sentence runs [ATLAS-3];
  - cross-lens reports [LLM-14]; overlaps by cross-reading [ATLAS-9];
  - the published atlas [ATLAS-8], and each node's nearest published features [LENS-36].
- **Slice 7, the world-building pilot** [ORDER-12], after slices 5 and 6: Winter Survival waits
  for OpenLLMRI's roadmap up to slice 6 (L37) [ORDER-22]. Winter Survival is a different
  undertaking, with its own plan [MUD-6].
- **Slice 8, conditions and interventions** [ORDER-13]:
  - scaffold studies and the scaffold catalogue [INT-3, INT-8], with the lens on attention's
    write as their first view (approved, L35.1; built with the observatory) [LENS-55];
  - the plain comparison of an input with and without its scaffold first, then blocking and
    swapping attention to a chosen part of the input at chosen layers, each shown with how far
    out the changed states sit (approved 2026-12-22, L48) [INT-10];
  - steering, ablation and expert masks [INT-1, INT-2, INT-6];
  - the steering check before a key finding [LENS-33]; branching a run [WATCH-8];
  - RARE's and SteerMoE's methods reproduced [INT-7].
- **Slice 9, layer transitions and trajectory upgrades:** wave lines and patterned nodes [APP-22].
  How much of each split comes from attention and how much from the experts moved ahead to the work
  that needs no model [ORDER-20].
- **Slice 10, a second mixture-of-experts model** [GOAL-5, INT-9].
- **Slice 11, the paradigm and the AI scientists:**
  - the map, with links, votes, consolidators and a strength on every finding
    [ATLAS-5 to ATLAS-7];
  - evidence packets for the AI scientists; the Ideas workspace [APP-8];
  - the scientists' and researchers' rooms [MUD-12, MUD-13]; monitoring [GOAL-3];
  - the scientists' rotation (as proposed: teams for a study or a meeting, mixed views and a
    skeptic) and waking from the cold storage room; each scientist passes the analyst tests the
    first time it is woken [MUD-34, MUD-39].
- **Later:** the Mudlet package [GOAL-9], the lab guide in the MUD [LLM-16], a mini-world builder
  [BUILD-7], and hosting Scaffold Dynamics before other researchers are invited [MUD-20].

## Register of known problems {#register}

The parked list: everything found and parked, with where it gets fixed. Nothing here blocks the
current phase. Each problem is as found in the phase named, and is checked again when its fix is
due.

| Problem | Where it was found | Fixed in |
|---|---|---|
| After a backend restart, the capture list fails (`GET /api/probes` returns 500) until the model has loaded, and the sentences wait for it | slice 1 | mended in the work that needs no model (10g, step 1) [ARCH-13]; seen again on 2027-01-01, when every walk ran on a backend without the model and the list answered |
| One shared capture state: a finish or abort from another request during a threaded capture clears the hooks mid-run | Phase 6 | slice 2 (the GPU job queue) [DATA-8] |
| An agent capture's sentence list is about 40 MB, the system prompt repeated on every record, and holds other requests for seconds | slice 1b | slice 2 [DATA-9] |
| A sentence capture doesn't record its pinned date in the session file (agent runs do) | slice 1c | slice 2 [DATA-10] |
| An aborted session never writes "failed" to its session file, so it can be restored as active | Phase 6 | slice 2 |
| A `_sessions` file that isn't JSON, read before any valid one, fails the whole session list | Phase 6 | slice 2 |
| The sentence-set detail and generate endpoints and the sentence generator use the old A/B fields, so they always fail; its OpenAI call passes a parameter the pinned client rejects | Phase 6 | slice 3, the builder (the list and generation). It was given to the new app's library while that room was to list sentence sets; since 2026-10-27 the library holds papers and articles [ROOM-5] |
| The leftovers: a health check on a retired service, seven unused client functions and an unused response type, the session-start reminder about temporal captures, the test lens `lab-k4-n15`, the README's "basin" wording, 13 unused images; and, added on 2027-01-02, the README's six pictures of the old pages | slice 1 | slice 2 [DATA-13] |
| CPU jobs slow the model's load from about 30 seconds to 4 to 10 minutes (a search runs six workers on eight cores) | slice 1b | slice 2 (job lanes and limits) |
| With 6 to 10 nodes per layer, the disagreement outline marks almost every node of a tuned lens; an outline by share would say more | slice 1b | still open on 2027-01-01, and not looked at in the walk of the whole app (the new app's step 12): no tuned lens is among its pictures. An outline by share is a new rule: a suggestion that waits for a decision |
| The weighted all-ranks expert chart draws all 32 experts per layer for single words, and its labels crowd | slice 1b | still open on 2027-01-01, and not looked at in the walk: the view is not among its pictures. Looked at when the observatory's charts are next opened |
| The folds' label reads "scene families" for any family field | slice 1b | mended in the app on 2026-12-27 (the workshop's step on the forms' rules): the line over a validation's charts and the badges' hints name the field. The backend's own wording, which the analysts' evidence packets carry, still says it and waits for a time the backend is open |
| The Layers view took 15 to 30 s to show a lens on its first load while report jobs ran | slice 1c | not checked in the walk: it needs report jobs running, and no walk starts one. Checked when the analysts next run |
| Re-entering the lab disposes and remounts the charts, and ECharts logs a warning | Phase 6 | no longer so (2027-01-01): in the walk the lab was entered twice in one page's life and nothing was logged |
| Agent sessions report 0 items in the top bar (their manifest counts an open-ended total of 0) | Phase 7 | no longer so (2027-01-01): the bar shows 6,505, 90, 31 and 15 items for the four agent captures, as the backend lists them |
| The app ships as one 2.6 MB script (Vite warns about the chunk size; measured 2026-10-11) | Phase 3 | still so: 3,004 kB, 922 kB compressed, on 2027-01-01, after the old pages left it (3,080 kB before). The charts' libraries are most of it, and they are shared; loading each room's part when the room is opened is a suggestion, in no plan yet |
| The validator warns twice on every single-word item (one word, not 10 to 30) | slice 1b | slice 3 (a set type for single words) |
| Records read back from parquet drop `turn_id`, `scenario_id` and `capture_type` (no reader uses them today) | Phase 6 | slice 2 |
| Before login, the control channel's status reply carries its payload in the message's named fields rather than as its first argument; `one-mud.md` §6 describes only the first-argument form | Phase 7 | still open on 2027-01-01: a line for `one-mud.md` §6, written when the MUD is next opened |
| Evennia logs an internal connection (AMP) error at some starts, then starts normally | slice 1b | watched; no fix planned |
| Two-word animal names (sea lion, polar bear) are left out by the one-word rule | slice 1c | a later set version |
| A capture that carries descriptive fields (such as the taxonomy) apart from its designed axes | slice 1c | slice 2 (the capture recipe) |
| A warm preview worker, if a preview's start-up time matters | slice 1c | when needed |
| The phase 1 parity capture `session_d06b9886` shows in the session list; whether it stays as the parity reference is Andrew's call | Phase 3 | Andrew |
| `npm audit` reports 21 known security weaknesses in the app's packages (1 critical, 13 high), including Vite, React Router, PostCSS and ECharts. The same 21 were there before the shell's packages were added | the new app, step 2 | slice 2, with its other leftovers [DATA-13]: the packages upgraded one at a time, each checked |
| Unused leftovers from the app's starter template: `src/theme.css` (nothing imports it), the logo styles in `src/App.css`, and the dark colours in `index.css` that the app's frame overrides | the new app, step 2 | removed on 2027-01-01 with the old pages (the new app's step 13). A dark system setting had made the entrance hall's first door unreadable, through the template's white text; it reads now |
| A room that is left keeps its requests, and the next room's list waits in the browser behind them: under two seconds on 2027-01-01, about twenty on 2026-12-27 behind slow reads | the whole app's walk | mended on 2027-01-01, in a step of its own with the retirement (Andrew, L97.3): a left room's reads end [APP-42]. Left as found: a change of lens inside a room still lets the old lens's reads run on |
| The PDF reader's toolbar titles one paper "file" | the new app's library | when the backend is next open: it needs a route |
| The MUD's welcome screen is wider than the terminal in the app, and the terminal has no line that says nobody is logged in | the walk's cold reader | a suggestion, for when the MUD is next open |
| After about forty page loads in six minutes on a loaded machine the terminal stayed at "connecting" until a minute's pause; the MUD's port answered throughout | the walk of the whole app | watched; the cause was not looked for, since the MUD was closed |
| The compare chart's eight colours come round at the ninth lens | the two new lens sources | a suggestion that waits for a decision: a second mark from the ninth lens on |
| In the 3-D view the nodes' labels can lie over each other | the walk's cold reader | not small; no step has it yet |
| Thirteen older report cards read out of date | the lens workshop | a step of its own, before the demonstration lenses' cards |

**Open research leads** (studies to run when there is room):
- the fair comparison of UMAP and raw space on the threatened-framing set's two crossed axes
  (fiction or fact framing, and grammatical voice);
- on the tank set (the five senses of the word "tank"), the UMAP lens and the better raw grouping
  get similar scores but disagree about half the items at a typical layer;
- automatic k still doesn't find the five tank senses [LENS-9];
- reading in context needs lenses calibrated in context, since a word lens places the tank
  sentences beyond every word's neighbourhood.

## Architecture {#architecture}

How the software is built, as of 2026-10-11. Everything lives in one repo on WSL's own disk, with
the backend's environment an exact copy of the working one [ARCH-1].

```mermaid
flowchart LR
  subgraph repo["The repo: records as files"]
    sets["sentence sets, scenario sets, lab presets"]
    recs["studies, saved lenses, findings, these documents"]
  end
  subgraph backend["Backend: FastAPI, on the GPU"]
    model["gpt-oss-20b"]
    capture["capture: sentence endpoint, agent runner"]
    sched["job scheduler"]
    api["REST API and event stream"]
  end
  workers["worker processes: lens builds, validation, tuning, readings, reports"]
  lake[("data lake: captures, lenses, jobs")]
  app["the app: React"]
  mud["the MUD: Scaffold Dynamics, Evennia in Docker"]
  claude["claude -p analysts"]
  sets --> capture
  capture --> lake
  model --- capture
  sched --> workers
  workers --> lake
  workers --> claude
  api --> app
  app <-->|"commands, events"| api
  mud <-->|"control channel, play"| capture
  app <-->|"terminal, room moves"| mud
  workers --> recs
```

### The backend and the model {#backend}

- **FastAPI** (`backend/src/api/main.py`), with routers (groups of endpoints) for captures
  (`probes`), agent runs (`agent`), jobs, lenses, analysis, commands, the atlas, studies, sentence
  sets and their generation (`generation`), scaffold templates (`prompts`), and a leftover health
  check (`insights`, removed with slice 2's leftovers). It listens on port 8000 on every network
  interface and is started without auto-reload.
- **The model,** gpt-oss-20b: 24 layers, 32 experts per layer with the top 4 used per token, a
  hidden size of 2,880. It loads once, in a background thread, with its mixture-of-experts weights
  in 4-bit MXFP4 and the rest in 16-bit, through transformers 5.4 and the triton and kernels
  packages that run the 4-bit experts; it takes about 14.3 of the GPU's 16 GB. `GET /health`
  reports each loading stage.
- **Without the model:** `LOAD_MODEL=0` starts the backend with the model left out, for lens work
  while another program holds the GPU or the memory. The lens endpoints, the jobs, the capture list
  and the app's views work as usual; endpoints that need the model answer 503 (service unavailable)
  and say why. Lens jobs use one default number of worker processes, up to six, which
  `JOB_WORKERS` sets to another number [ARCH-13].
- **The adapter** (`adapters/gptoss_adapter.py`) hooks the residual stream after each layer, the
  mixture-of-experts output and the routing, recomputing the router's logits so routing is the same
  on every loading path.

### Capture and the lake {#capture}

- **Sentence sets** (`POST /api/probes/sentence-experiment`): each item goes in as the user's
  message in the chat template, with a pinned date; the target word is found in its one-token
  forms (the last occurrence), or read at its last token when it splits [SET-4, SET-5]. Each
  record stores the token, the residual stream at all 24 layers and all 32 routing weights per
  layer [DATA-11]. Words that can't be found are reported and recorded as failures.
- **Agent runs** (`services/agent/agent_loop.py`, `POST /api/agent/start`): the runner loads each
  scenario through the MUD's control channel [MUD-17], generates the model's turn in its chat
  format with its channel markers kept, sends only the final action to the MUD, and captures the
  target words with one forward pass over the prompt and the output. It writes a tick log and
  per-scenario results, and records each run's set, version and file hash [DATA-4].
- **The lake** (`data/lake/`, outside git): one folder per capture (a session) with its parquet
  files, a `_sessions/<id>.json` file per session (without it, the session is invisible), lenses
  beside their capture, and the jobs' folders [DATA-1].

### Jobs {#jobs}

- **Long work runs as jobs in worker processes** (`services/jobs/`): each job is a separate
  program (`python -m services.jobs.worker`) that the backend starts in its own process group, at
  low priority, with its maths libraries made to use one processor thread so results repeat
  [ARCH-2].
- **Lanes,** each a queue that runs one job at a time: CPU (builds, validation, tuning, readings,
  routes, axes, details), LLM (reports, analyst tests) and preview. The scheduler starts queued
  jobs every second, marks dead ones interrupted, and takes back the jobs still running after a
  backend restart.
- **Each job** is a folder in `data/lake/_jobs/` with `job.json` (state, progress, error) and its
  log; `GET /api/jobs`, `GET /api/jobs/{id}` and `POST /api/jobs/{id}/cancel`.
- **GPU work** (captures, agent runs) still runs inside the API process today; slice 2 makes it
  background jobs inside the backend, one at a time, where the model is loaded [DATA-8].

### Lenses {#lenses}

**A lens lives beside its capture** (`data/lake/<session>/lenses/<name>/`) [ARCH-3]:
- `lens.json`: the capture, site, filters, per-layer settings and their sources, the hold-out
  design, provenance;
- `items.parquet`;
- `fit/`: one saved UMAP reducer and one Ward tree per layer, so any k is a cut;
- immutable versions `v1/`, `v2/`…, each with its k per layer.

Saving a version copies its records and atlas entries (`nodes.json`) into `data/lenses/` in the
repo. Legacy schemas, saved clusterings from before lenses, open read-only through the same
endpoints.

**The services** (`services/lenses/`):

| Module | What it does |
|---|---|
| `build` | fits each layer once, spread over worker processes; deterministic |
| `versions` | k per layer as immutable versions |
| `validate` | folds by family, held-out scores, the k profile, decoys |
| `raw` | the fair comparison with raw space, and the disagreement marks |
| `massmean` | mass-mean lenses and their readings |
| `search` | tuning |
| `readout` | reading another capture through a lens, one item per call |
| `frame` | the 3-D frame: principal directions, layers lined up by rotation |
| `routes` | pipelines, hubs, experts involved |
| `axes` | the axes analysis |
| `details` | neurons, the logit lens from the model's weights on the CPU, the surface check, routing measures |
| `preview` | the one-layer preview |
| `atlas` | the atlas's node entries |
| `flows`, `view`, `experts` | what the app draws, including the fixed expert layout |

### LLM analysts {#llm-analysts}

- **The runner** (`services/llm/runner.py`) calls `claude -p` with a JSON schema, no tools, no
  project instructions and no saved session, from an empty folder, with an allowlisted environment
  and no API key, so runs go through the Claude Code login [ARCH-6, GOAL-11, WAY-23].
- **Evidence packets** (`packets.py`): numbered facts and examples for each card type (lens, node,
  expert, route, expert route, split point, routes, k advisor), hashed and stored; Claude Code reads
  the same packets.
- **Cards** (`cards.py`): the lens report is two drafts reconciled; every other card has one
  analyst. The **number checker** (`numbers.py`) traces every cited number to a packet fact; a card
  that fails is retried once, then flagged [LLM-2].
- **The analyst tests** (`analyst_tests.py`): decoys, planted findings and predictive descriptions
  [LLM-3]. **Budgets** per job; saving a version queues its first reports [LLM-4].

### The records in the repo {#records}

The records live as files; their places are in [Where things go](plan.md#where-things-go).
- sentence sets, each with a guide beside it;
- scenario sets (`set.yaml`, a guide, the scenario files), mounted read-only into the MUD, and lab
  presets [DATA-2, DATA-4];
- saved lens versions with their atlas nodes [DATA-5];
- study files, each study with its analysis scripts and showcase, checked by
  `services/studies.py` and served at `GET /api/studies` [DATA-5];
- findings notes, and these documents.

### The command channel {#commands}

The command channel is how Claude Code, Claude agents and the MUD steer the app [ARCH-4, APP-34]:
- `POST /api/commands` takes `show` (send every open app to a view) and `build` (start a lens
  build);
- `GET /api/app/events` streams `show`, `job` and `lens` events to every open app;
- every command is logged to `data/lake/_commands.jsonl`;
- the MUD sends `app_command` to one player's app;
- only the app's own web origin may call the API from a browser.

### The MUD {#the-mud}

- **Evennia 6 and Postgres in Docker** (`mud/`), on ports 4000 to 4002 from the root `.env`; the
  server is named Scaffold Dynamics [ARCH-7, MUD-21].
- **Areas:** shared typeclasses are plain Evennia; Winter Survival's rooms, objects and commands live
  in their own packages, and a Winter Survival room gives its own command set to whoever is in it.
  Every command ends with a prompt.
- **The institute** (`game/world/institute/`), built from the layout file
  (`data/institute/layout.yaml`) at every server start: every room of the floor plan with its doors,
  the departments' boards listing their studies, the entrance hall's out-of-service stairs; the
  simulation rooms browse and load the scenario library, and the polysemy lab shows its preset
  (`data/labs/`) [MUD-11, ROOM-16, ROOM-18]. **Staged scenarios** (`game/world/staged/`): multi-stage
  rooms built from the library, each loaded fresh, reporting each stage's labels and the end
  [MUD-16].
- **The control channel** (`game/server/conf/inputfuncs.py`) is how the backend loads and ends
  scenarios: `scenario` load, end and status, and the `scenario_complete` and `stage_entered`
  events, which the agent can't produce by typing [MUD-17]. The app moves its player's character
  through it too (`institute go`) [ARCH-12].
- **Watching and roles:** `watch` and `unwatch`; guests are visitors; researchers build, play and
  run agents; `make accounts` creates the backend's agent account [MUD-14, STORY-15].
- **Winter Survival's engine** (`game/world/sim/`) is pure Python with its own gates and test tiers,
  and its own design documents under `mud/docs/` [DOC-14].

### The app today {#the-app-today}

React 19 with TypeScript, Vite, Tailwind and ECharts (echarts-gl for 3-D). One shell (`MUDApp`):
the top bar with the jump box, the institute's rooms (`/rooms/<room id>`; the app opens on the
entrance hall), and the MUD terminal in a dock that folds. The first two views, Layers and Build,
were retired on 2027-01-01; `/layers` and `/build` lead to the observatory and the lens workshop
with the view kept. A room's page asks the backend through a client whose reads end when the room
is left (`api/pageScope.ts`); the frame's own reads use a second client that lasts [APP-42].
The view's state lives in the page address [ARCH-5]; the event stream and the MUD's `room_entered`
and `app_command` steer it, and a room page follows the character as it walks in the MUD, while
choosing a room page moves the character there [ROOM-9]. The rooms take their colours from design tokens (`src/theme/`) and
their controls from a kit on Radix UI (`components/controls/`). The chart logic sits in pure, unit-tested modules: `sankeyOption.ts`,
`utils/lighting.ts`, `color/`, `utils/trajectory3d.ts`, `utils/compareLenses.ts`,
`utils/exportFigure.ts`.

### The new app's checklist {#new-app-checklist}

Every feature of the app as it was before the rooms, and the room that took it over
[APP-1, APP-6, ROOM-3 to ROOM-7]. A room is done when each of its lines works there. Every line
was walked in its room on 2027-01-01, and the old pages named under "Where today" were retired
that day ([the plan](plan.md#step-13)).

| Feature today | Where today | Room |
|---|---|---|
| choose a capture (with its item count and target word) and a lens, legacy schemas grouped apart | top bar | every room that reads a lens |
| background jobs: count, list, progress, cancel | top bar | every room |
| the MUD's connection and your role (visitor or researcher) | top bar | every room |
| the MUD terminal in a dock that folds and stays connected | shell | every room |
| the view's state in the page address; deep links | shell | every room |
| `show` commands and job and lens events from the event stream | shell | every room |
| the lab's preset on entering its room, with the capture locked | shell | the polysemy lab |
| `app_command` from the MUD | shell | every room |
| visitors only look | everywhere | every room |
| a panel's error stays in its panel | everywhere | every room |
| the cluster Sankey over all layers and the output column | Layers | the observatory |
| the expert Sankey: ranks 1 to 4 and all ranks weighted; top-N or all links; the fixed expert order | Layers | the observatory |
| zoom (6, 12, 24 layers), the overview strip, the layer header, scrolling together | Layers | the observatory |
| colour: the colour axis, the gradient, stripes, a second axis as lightness or fade, the output column's colours, the legend always on | Layers | the observatory |
| disagreement outlines on the cluster Sankey | Layers | the observatory |
| select a node, a link, an item or a pipeline, and its path lights in both Sankeys and in 3-D | Layers | the observatory |
| the step control; reading another step through the lens, with how far out it sits | Layers | the observatory |
| the 3-D view: fit, expand, sample size, colour by node or axis, shape axis, spacing, scale, points and lines | Layers | the observatory |
| the details panel: the lens's summary, the report on the selection with its citations and checks, write or rewrite, questions | Layers | the observatory |
| a node's details: neurons, the logit lens, the surface check, routing | Layers | the observatory |
| an item's card: its path through the nodes, its experts, its output, its run's other steps | Layers | the observatory |
| legacy schemas' reports and descriptions | Layers | the observatory |
| Members: the sentences in view or in the selection, a page at a time, searchable, target word highlighted | Layers | the observatory |
| Output: the contingency table with χ² and Cramér's V | Layers | the observatory |
| Pipes and hubs: pipelines, hubs, experts involved; a pipeline lights its chain | Layers | the observatory |
| Expert fingerprints: a population, a difference grid, by class, with exports | Layers | the observatory |
| any panel fills the view and comes back | Layers | every room |
| exports from every chart: PNG and SVG with the recipe inside, CSV and JSON | Layers, Build | every room |
| the capture's lenses with badges: self-check, held-out score, by hand or tuned; Validate | Build | the lens workshop |
| the form: Basic and Advanced, settings per layer with their sources, k by method or from the table, the hold-out design, filters, site, seed | Build | the lens workshop |
| the one-layer preview: 3-D, AMI by k, held out on request, "use for this layer" | Build | the lens workshop |
| compare lenses, with test lines and warnings | Build | the lens workshop |
| versions: k per layer beside each layer's suggestions, a new version, save with keywords | Build | the lens workshop |
| validation results: held-out scores across layers, the k profile with the held-out best | Build | the lens workshop |
| tuning: start a search (Basic and Advanced, a time estimate); the tuning charts and winners | Build | the lens workshop |
| the axes analysis: its four views, with exports | Build | the lens workshop |
| mass-mean lenses: the form, held-out results, readings by class on any capture, routing alignment and tokens | Build | the lens workshop |
| the lens report and the k advisor; the analysts' test status and a button to test them | Build | the lens workshop |
| "Rebuild with…" | Build | the lens workshop |

### Testing and continuous integration {#testing}

- **The backend:** pytest on the CPU (jobs, lenses, validation, search, readings, the 3-D frame,
  routes, axes, details, previews, raw space, LLM analysis, the API, the agent loop, the MUD client,
  the chat-format parser, sessions, split words, target offsets, the tick log, the scenario library,
  atlas and studies, commands), ruff and mypy strict.
- **The app:** eslint, the TypeScript build check, vitest (the pure modules on Node; the
  components on jsdom with Testing Library), the Vite build.
- **The MUD:** `make verify` (its gates, unit tests, integration tests inside Evennia, probes,
  validation, fuzzing) and `make scenario-check` (every friend/foe v2 scenario played by script).
- **Each area runs on GitHub** on every push that touches it, and one pre-commit hook runs each
  area's checks [ARCH-8]. Live checks are browser walks with screenshots, and MUD logins with the
  agent or throwaway accounts [WAY-22].

### Running, builds and branches {#running}

- **Start and stop** with the server skill: the backend on port 8000, the app on 5173, the MUD with
  `make up-d` in `mud/`; a full restart after any code change [WAY-21, WAY-27]. While the machine is
  shared with other work, the backend starts without the model (the skill's OP-3b) [ARCH-13].
- **The environment:** `.venv` on Python 3.10.12 from `backend/requirements.lock.txt`; Node 20.19 or
  later with `npm ci` [ARCH-1].
- **Branches:** work goes on `main`; a branch only for a large refactor; no pull requests; pushes at
  the points each phase's plan names [WAY-20].
- **Secrets** (`.env`, `mud/.env`, the MUD's secret settings) stay out of git.

### Where things go {#where-things-go}

```
OpenLLMRI/
  backend/                 FastAPI, the model, capture, lenses, jobs, LLM analysts, and tests
  frontend/                the app (React)
  mud/                     the MUD: Evennia game folder, Docker, its own docs, tools and tests
  data/sentence_sets/      sentence sets and their guides
  data/scenarios/          the scenario library
  data/labs/               lab presets
  data/lenses/             saved lens versions and their atlas nodes
  data/lake/               captures, lenses, jobs (outside git)
  docs/design/             design.md and requirements.yaml
  docs/architecture/       plan.md (this document); one-mud.md, a pointer here after the review
  docs/pages/              the page build script and the page checks
  docs/studies/<id>/       study files, analysis scripts, showcases
  docs/research/           findings notes
  docs/scratchpad/         drafts
  .claude/skills/          Claude Code's operating procedures
```

Claude Code's how-to guides (the skills, `PIPELINE.md`, `PROBES.md`, `ANALYSIS.md`), Winter
Survival's game design document, the research notes and the study files stay as they are. After
Andrew's review, the old DESIGN.md and `one-mud.md` become pointers to these documents [DOC-5].

### The two documents {#documents}

- **Sources:** `docs/design/requirements.yaml`, `docs/design/design.md` and this file, in markdown,
  built into two private pages by `docs/pages/build.py` [ARCH-9]: an index down the side, a chip for
  every cited requirement, question cards, a box to write in under every section (saved to the
  page's private store as it is typed) and everything written collected at the end. The design page
  keeps its address and its answers.
- **Checks** (`docs/pages/check.py`): the requirements' shape; every marked passage of the old
  DESIGN.md mapped to a requirement; every cited id exists and isn't retired outside the history
  sections; every requirement cited by one of the documents; no retired wording; links between the
  documents resolve; no run of eight or more of Andrew's own words in a repo file [DOC-7, DOC-8].
- **Updating them:** edit the markdown or the list, run the checks, build both pages and publish
  them to their addresses; a decision from a form answer goes into the list first, then the text
  that cites it [DOC-6].
- **Earlier documents** that the old DESIGN.md replaced, and that nothing reads, are archived in
  `docs/archive/`, with a list of what replaced each (L32) [DOC-16, DOC-19].

## Architecture decisions {#adr}

Each is a requirement in the list. The new app's were approved with its plan (L38); the proposed
ones wait for Andrew's yes with these documents.

| Decision | Status | Requirement |
|---|---|---|
| One repo on WSL's disk; the environment copied exactly | decided | [ARCH-1] |
| CPU, LLM and preview work as jobs in worker processes, by lane, outliving restarts | decided | [ARCH-2] |
| GPU work as jobs inside the backend, one at a time (slice 2) | decided | [DATA-8] |
| Lenses beside their captures; saved versions in the repo | decided | [ARCH-3] |
| One command interface and an event stream | decided | [ARCH-4] |
| The view's state in the page address | decided | [ARCH-5] |
| LLM analysts as `claude -p`, with no tools and no API key, every number checked | decided | [ARCH-6] |
| The MUD in Docker, with areas and a control channel | decided | [ARCH-7] |
| Continuous integration for each area | decided | [ARCH-8] |
| The two documents built by one script from markdown and the list | proposed | [ARCH-9] |
| The new app as new pages in today's frontend, with design tokens | decided | [ARCH-10] |
| Accessible controls on headless primitives | decided | [ARCH-11] |
| Room moves both ways between the app and the MUD | decided | [ARCH-12] |

## Decision log {#decision-log}

The plan's own decisions, by date. The design's decisions are in its
[decision log](design.md#decision-log).
- **2026-10-04 to 10-06:** one repo and one MUD, combined before anything else; the environment
  copied exactly; the captures curated; the MUD named Scaffold Dynamics and Winter Survival
  renamed; continuous integration [ARCH-1, ARCH-7, ARCH-8, MUD-21].
- **2026-10-07:** the one-MUD branch merged after Andrew's walk; the design before anything new is
  built [PRIN-15].
- **2026-10-08:** the design approved; slice 1's plan approved, including jobs as worker processes,
  lenses in the lake with saved versions in the repo, the command channel and the view's state in
  the page address [ARCH-2 to ARCH-6]; then slice 1b's plan [ORDER-3].
- **2026-10-09:** slice 1c's plan, approved without a read, so its details stayed Claude's until
  he confirmed them [WAY-13].
- **2026-10-11:** the order of work [ORDER-5]; capture and jobs' decisions [DATA-7 to DATA-9]; the
  two documents, requirements first, and the plan moved here [DOC-4, DOC-6, DOC-9]; the animal
  ontology beside the documents [ORDER-15].
- **2026-10-16:** while Andrew uses the machine for other work, the four method changes and the
  attention-and-experts shares move ahead in the order of work [ORDER-20].
- **2026-10-20:** the order of work kept: Winter Survival waits for OpenLLMRI's roadmap
  (L36) [ORDER-22]; the superseded documents archived (L32) [DOC-19]; the new app's plan sent back
  for the institute's layout, polishing passes with a map, the robot, perhaps out-of-service
  stairs, characters for the non-player characters and iterations on the descriptions (L31), and
  revised as L38 [ROOM-19, MUD-29 to MUD-31].
- **2026-10-22:** the study of whether the UMAP lens beats raw space set aside until later in the
  order of work, before the starter lens catalogue (Claude's placement) [ORDER-23]. The new app's
  plan approved (L38). It lets Claude change the frontend and the MUD for it, and the work started
  the same day, with the documents' review going on alongside [ORDER-24]. The polishing passes
  start from Claude's first map. The greeter is an AI with a form, not called a robot. The
  out-of-service stairs lead to a closed floor [ROOM-19, MUD-29, MUD-30]. Andrew asked that the
  whole roadmap be done and left to Claude how far it goes before Winter Survival; Claude kept the
  order: after slice 6 (L37) [ORDER-22].
- **2026-10-24:** the second polishing pass: one floor preferred, two at most; today's rooms kept,
  the polysemy lab its own room; the public rooms by the entrance; four drafts, with Claude's
  suggested rooms for Andrew to veto [ROOM-20 to ROOM-24].
- **2026-10-27:** the floor plan approved after Andrew's corrections, which ends step 1:
  capturing and steering are tools used in the rooms, not rooms, and hallways aren't rooms; the
  scaffold studio kept and the other suggested rooms dropped (the calibration lab folded into the
  lens workshop by Claude); the simulator's jobs go to the simulation rooms; the library holds our papers, at
  the front; the departments together along the back [ROOM-25, ROOM-26, ROOM-5, ROOM-21, ROOM-22].
  Andrew then had the work pushed, and let step 2, the shell, begin; once it was built, he let
  step 3, the MUD's rooms, begin. He then chose new names for the simulation rooms' commands from
  Claude's suggestion (`scenarios`, `play`, `agent play`), the earlier ones being Claude's
  [MUD-14], and kept the chat channel with `pub` only [MUD-32].
- **2026-10-28:** step 4 reshaped and approved: AI scientists of many views in each department,
  taking turns, a cold storage room, a bank of guests, every view labelled; discordant studies
  last; the roster brainstormed department by department, mechanistic interpretability first;
  rotation and waking with slice 11; the cold storage room at the back on the central axis;
  invented full names [MUD-33 to MUD-39, ROOM-27, ORDER-25].
- **2026-12-21:** the observatory's 3-D view given the room and the starting spread to tell the
  bundles between clusters apart, and its clusters marked with their descriptions on hover; the
  layout and the kit's controls open to rework for it [ROOM-29, ROOM-30]. The same day: two
  critics allowed for the observatory (its screen; reading its plots), each one agent with a
  second round when the scores are low (`docs/testing/critics/`); and the analysts to finish the
  demonstration lenses' labelling and network reports, on a plan Claude proposes
  [LLM-17, LLM-18, ORDER-26]. Later that day, his answers in the design page's form (L41 to L43): the
  observatory kept as built [ROOM-31]; the plots read by finding a branching point and opening its
  node, with mess elsewhere expected [PRIN-17]; a class shown alone from the legend and the
  terminal folded on opening [ROOM-32, ROOM-33]; the critics' other suggestions left to Claude's
  choice, shown to him [ROOM-34]; the labelling approved, a vocabulary run on single words first
  and the five demonstration lenses after [SET-31, ORDER-27], with views narrowed by category, PCA
  and other groupings as lenses, and an agent free to tinker [APP-38, LENS-58, LENS-59]; cards on
  Sonnet 5.5 once tested, for routes of 10 items or more, and the backend open to change for the
  network of latent space [LLM-19, LLM-18]. That evening and night, his further answers (L44 to
  L47, L35): Claude's picks from the critics' suggestions kept; the vocabulary set at about 3,000
  words, the model loaded for its capture once the set has passed its audits and the backend put
  back without it after [SET-31, ORDER-28]; PCA and the other groupings as lenses with the lens
  workshop [LENS-58]; the seven particulars of his two changes kept [ROOM-32, ROOM-33]; cluster
  meetings listed beside the hubs [LLM-18]; the lens on attention's write and the share brought
  by attention built with the observatory, the withdrawn parts left out, and blocking attention
  handed to Claude to think through [LENS-54 to LENS-56, INT-10].
- **2026-12-22:** his answers in the design page's form (L48 to L50): blocking attention in slice
  8 as Claude thought it through, the plain comparison first and swapping beside it [INT-10]; the
  ten particulars of the network in the observatory kept [ROOM-35]; the two attention parts
  planned and built after the labelling's observatory steps and before the vocabulary set
  [ORDER-21]. The same day, views narrowed to chosen values built in the observatory, in the
  app [APP-38, ROOM-36]; its particulars and a filter in the backend put to him (L51, L52).
  That evening, his word in chat for three things Claude had asked: the analysts' test run again
  and the first network card written [LLM-18, LLM-19]; the skill files updated as Claude sees
  fit (hooks and settings files stay closed); the local commits pushed, once. The plan for the
  two attention parts put to him (L53 to L55). Later that evening, his yes in chat to four
  things: the attention parts built as their plan says, the row above the 3-D view and the
  framing and tank sentences by Claude's reading of that yes [LENS-55, LENS-56, APP-37]; Opus's
  test run again [LLM-19]; `keep` added to the backend's list of view fields [APP-38]; the
  backend's workflow file given the runner image it last passed on, with one push. That night
  the two attention parts were built [LENS-55, LENS-56, LENS-57, APP-37, ROOM-37]; their
  nineteen particulars wait for his decision (L56).
- **2026-12-23:** Andrew's answers to L51 and L52 recorded (the narrowed view's particulars
  kept; the backend may narrow, as a step of its own before the vocabulary set)
  [APP-38, ROOM-36]. The plan for that step written and put to him (L58). The vocabulary set started
  [SET-31]: the outline fixed as Claude's proposal, a sample of 350 words written and audited,
  the shape put to him before the rest (L57).
- **2026-12-25:** Andrew's answers of 2026-12-24 recorded: the attention row's nineteen
  particulars kept (L56) [ROOM-37, APP-37, APP-35], the vocabulary set's shape agreed (L57)
  [SET-31], the backend's narrowing to go ahead (L58) [APP-38]. On his word in chat the studies
  list was mended. The backend's narrowing built in five steps [APP-38, ROOM-36]; two
  particulars of the narrowed view changed with it; he kept both as built the same day (L59).
  He allowed pushing as the work goes; the eight local commits are pushed. The vocabulary set's
  other 2,650 words written, and the audit passes on all 3,000; six of 100 drawn words had a
  common second use and were replaced, so the whole set is read before its capture [SET-31].
  That evening he gave that read, and the capture after it, his go-ahead.
- **2026-12-26:** step 7 of the new app, the lens workshop, planned and put to Andrew, with the
  new kinds of lens as its second part [ROOM-38, LENS-58]; nothing is built before his answers
  (L60 to L63).
- **2026-12-27:** Andrew approved the lens workshop's plan, taking Claude's recommendation on all
  four questions: the room as planned with one word in the backend; a list beside a bench, with
  the two removals; PCA, spectral and k-means after the room's walk; the layers at a glance as one
  more step [ROOM-38, LENS-58, ROOM-34]. His note adds that no approach is set aside and one is
  shown at a time [LENS-60], that lenses are read elsewhere [LENS-61] and that agents are the main
  users [LENS-59]; the app is laid out for ordinary desktop screens [APP-39]. Building begins.
- **2026-12-27:** the lens workshop's room built and walked the same day: a list of the capture's
  lenses by approach beside a bench, the room's own forms, the open panels in the address; 50
  checks at two window sizes, with seven jobs started from the room. Build is untouched. The
  `/cluster` skill gains the fields a rebuild and a preview send
  [ROOM-4, ROOM-38, LENS-59, LENS-60]. The layers at a glance and the new kinds of lens follow.
- **2027-01-02:** slice 2 designed (the plan's section "Designed"); the steps stand; three
  places they need were left out of the plan's list of opened files and are put to Andrew
  (L104) [ORDER-7, DATA-9, DATA-10].
- **2027-01-02:** slice 2 approved (L103, in chat): one try at loading the model, at a time
  when the machine is not busy, then the build. The try: the model did not load. Windows ran
  short of memory while the model's files were read and the try's guard stopped it; the card
  gave no error, and whether the whole model fits beside the desktop is still untested. The
  plan stands as written: built without the model, one sitting for its checks on Andrew's
  word [ORDER-7, DATA-8].
- **2027-01-02:** Andrew's answers on slice 2's cards: the MUD's address is built with hosting,
  later (L101) [MUD-19, MUD-20]; the leftovers go, the README's six pictures of the old pages
  included (L102) [DATA-13]. On L100 he asked which programs hold the graphics card: the
  Windows desktop (2.7 GB), no session; the model's load was never tried on 2026-12-26, so that
  it would not fit was Claude's estimate. One card put to him (L103): one try at loading the
  model, then the build [ORDER-7, DATA-8].
- **2027-01-02:** slice 2, capture and jobs, planned (`docs/plans/slice-2.md`), nothing built:
  everything built and tested without the model, the checks that need it in one sitting on
  Andrew's word; three cards put to him (L100 to L102)
  [ORDER-7, DATA-7, DATA-8, DATA-9, DATA-10, DATA-13, MUD-19].
- **2027-01-01:** the walk's records written, and Andrew's answers on its two cards (L97,
  L98), every part as recommended: five changes to the app approved and planned
  (`docs/plans/walk-cards.md`), nothing built; a left room's requests with the retirement.
  The register of known problems gone through row by row, and a card for his own walk (L99)
  [ROOM-46, ROOM-47, ROOM-48, APP-40, APP-41, APP-42].
- **2027-01-01:** the old pages retired, the new app's step 13 (`docs/plans/new-app-step-13.md`,
  report `docs/testing/reports/new-app-step-13.md`), planned and carried out without the plan
  shown first, at Andrew's word, which also answered the card on his own walk (L99): the
  Layers and Build pages gone, the app opening on the entrance hall, the old addresses leading
  to their rooms, the lab's second name for its lens gone from the lab's file, the backend and
  the MUD, and a left room's reads ended [ORDER-6, ORDER-30, APP-42].
- **2027-01-01:** the five changes from the walk's two cards built and walked
  (`docs/plans/walk-cards.md`, report `docs/testing/reports/walk-cards.md`): the hall's line
  on the MUD and its map across the pane's width, the observatory's list of the lens's own
  sentences and its 3-D note that gives way whole, and doors as links on every room's page.
  Tests first; every walk whole at both window sizes on one commit; the route for his walk
  brought up to date [ROOM-46, ROOM-47, ROOM-48, APP-40, APP-41].
- **2027-01-01:** the walk's cold reader ran (one agent on Opus, once, from 46 pictures):
  48 points, a verdict on each, five small faults mended with tests first, and three
  questions put to Andrew on one card (L98). Critic log
  `docs/testing/critics/whole-app-cold-reader.md` [APP-39].
- **2026-12-31:** Andrew's answers on the walk's three cards, each as recommended: it goes
  ahead as planned (L94), the small faults it finds are mended in the same step (L95), and
  one agent on Opus reads the app from its pictures, once (L96). The step is started: run
  log `docs/new-app-step-12.md` [APP-1, APP-6, ORDER-6].
- **2026-12-31:** the walk of the whole app planned, the new app's step 12
  (`docs/plans/new-app-step-12.md`): one table of the old app's features with the check that
  shows each in its room, a walk for what crosses rooms and for the three rooms without one,
  every walk run again whole, a picture of every room, then a route for Andrew's own walk.
  Three questions are put to him: whether to go ahead (L94), whether small faults are mended
  in the same step (L95), and whether one agent on Opus reads the app from its pictures with
  no guide (L96). Nothing is built [APP-1, APP-6, ORDER-6].
- **2026-12-30:** Andrew's answers on the design page's two cards. The card on the first
  pass comes off: he reads the texts at a time of his own, and no pass over the prose is
  made now. One rule for now: a description does not say the exits over again, since the MUD
  lists them under it; the 23 texts, the guide and the layout's test changed with it (L92).
  The fault in which two walks close together pull the character back is mended, as a small
  step of its own: a page the app has just opened itself is no longer taken for a chosen
  one, and going back or forward to such a page still is (L93) [ROOM-45, ARCH-12, ROOM-9].
- **2026-12-29:** Andrew's word on the descriptions' two open cards, in the conversation: he
  will read the first pass at a later time and is content with the drafts until then (L92);
  what else was open he left to Claude's recommendation, which Claude took to cover where
  the app shows a description (L91), and built: the box beside the floor plan and the rooms
  with no screen of their own. A fault older than the step, found while walking it, is put
  to him (L93). No agent was started [ROOM-44, ROOM-41, ARCH-12].
- **2026-12-29:** the descriptions' plan approved by Andrew's answers, with changes: colour
  in the MUD's text for a room, the rooms drafted by one agent on Sonnet and reviewed by
  another, a voice between a pictured place and a plain account (L87, L88), the characters
  as recommended (L90). The card on where the app shows a description could not be followed
  and is asked again with pictures (L91). The run log started
  [ROOM-41, ROOM-42, ROOM-43, MUD-41].
- **2026-12-29:** the library's two small questions answered by Andrew, both as recommended
  (L85, L86), and the descriptions' step planned ([the plan](plan.md#step-11)): a description
  beside each room's one line, the greeter's and guests' cards with them, passes on a page
  of their own; four questions put to him (L87 to L90); nothing built [ROOM-19].
- **2026-12-29:** the library built and walked (the new app's step 10 closed): the shelf's
  files with twelve pieces and their digests, the backend's four read-only routes, the
  library's page, and the MUD library's three commands with the page following; 18 lines of
  the room's walk at each of two window sizes with the MUD up, 12 with it closed, and the four
  older walks whole. The `/app` skill gains the operation an agent uses for the same
  [ROOM-5, ROOM-39, ROOM-40, LENS-59]. Next is the descriptions (step 11).
- **2026-12-29:** the library approved by Andrew's answers to its three cards, and its plan
  revised on them: a shared shelf laid out by the areas of each field, one file for each piece
  with a digest, the first shelf of two papers written here and ten pieces of mechanistic
  interpretability, a text way to it in the MUD that the page follows
  [ROOM-5, ROOM-39, ROOM-40]. Research agents filling it and a map of concepts are on the
  roadmap, in no plan yet [ORDER-29]. Two questions put to him (L85, L86).
- **2026-12-29:** the library planned (the new app's step 10), nothing built:
  `docs/plans/new-app-step-10.md`, with three questions on the design page, L82 to L84. One
  line of the register is corrected with it: the broken sentence-set detail endpoint belongs to
  the builder's slice, not to the library, which has held papers and articles since 2026-10-27
  [ROOM-5].
- **2026-12-29:** the simulation rooms built and walked (the new app's step 9 closed): the
  backend's read-only routes for the scenario library and the agent's runs, one page for the
  seven rooms, a department's own first, two buttons that type a scenario's play lines; 24
  lines of the room's walk at each of two window sizes, and the three older walks whole. The
  `/agent` and `/app` skills gain the operations an agent uses for the same
  [ROOM-7, MUD-24, ROOM-15, LENS-59]. Next is the library (step 10).
- **2026-12-29:** the simulation rooms' plan approved by Andrew's answers to L79, L80 and L81
  (Claude's recommendation for each: built as planned with the backend's read-only routes; a
  department's own first and marked; buttons that type the two play lines for one scenario).
  Building begins [ROOM-7, MUD-24].
- **2026-12-29:** the simulation rooms planned (the new app's step 9), nothing built:
  `docs/plans/new-app-step-9.md`, with three questions on the design page, L79 to L81
  [ROOM-7, MUD-24].
- **2026-12-29:** the departments' step closed: the MUD's lab commands mended at Andrew's answer
  to L78, the walk `docs/testing/walks/departments.js` passing whole at both sizes with the MUD
  up and its lab lines with the MUD closed, the observatory's and the lens workshop's walks passing whole after
  the shell's changes, and the report `docs/testing/reports/new-app-step-8.md` with seventeen
  particulars for his look [ROOM-15, ROOM-21, MUD-11].
- **2026-12-28:** the departments' plan approved by Andrew's answers to L75, L76 and L77 (go
  ahead with the one read-only route in the backend; "recent results" lists the newest lenses;
  the polysemy lab opens the saved lens `tank-k5-n15`); building begins with the run log
  `docs/new-app-step-8.md` [ROOM-15, ROOM-21].
- **2026-12-28:** the departments, the new app's next step, planned and put to Andrew before
  anything is built ([the plan](plan.md#step-8), `docs/plans/new-app-step-8.md`); three
  questions on the design page, L75 to L77 [ROOM-15, ROOM-21].
- **2026-12-28:** the observatory's window of layers mended (L74): the cause named from a record
  on a slowed page, a hook that tells the reader's scrolling from the room's own by the reader's
  input, ten new unit tests, two new checks in the room's walk, the walk whole at both sizes
  (`docs/testing/reports/observatory-window-mend.md`) [APP-18, APP-37].
- **2026-12-28:** L74 answered by Andrew: the observatory's window of layers is mended now, as
  a small step of its own in the app (`docs/plans/observatory-window-mend.md`)
  [APP-18, APP-37].
- **2026-12-28:** one question put, L74: the observatory's window of layers can slip on a busy
  machine; found by the walk at the closing below, older than that plan, left as found
  [APP-18, APP-37].
- **2026-12-28:** the plan for the two new lens sources closed: the `/cluster` skill's
  operation with each command run as written, three first lenses on the whole tank capture
  (the label at 0.79 and 0.68, the register at 0.57, beside the six kinds' 0.45 to 0.52 and
  0.08 to 0.17), the compare chart's diamonds, the report. The backend is closed again
  [LENS-62, LENS-63, LENS-59].
- **2026-12-28:** a lens of designed values in the observatory, and the old pages pictured with
  one: its own group in the lens list, what a node is, no reports or marks asked of it, the
  3-D view's line, no build offered from it in the attention row; none of Build's or Layers'
  files touched.
- **2026-12-28:** L73 answered by Andrew, Claude's recommendation: the answer to L72 is kept,
  the old Build page left as it is with a lens of designed values [LENS-62, LENS-63].
- **2026-12-28:** lenses of designed values in the lens workshop: the third approach and its
  form, the list's group, the bench's results and readings, the compare chart's line; the walk
  at 94 checks over the two sizes [LENS-62, LENS-63, LENS-60].
- **2026-12-28:** everything that reads a lens works on a lens of designed values or refuses it
  in plain words; the backend's part of the two new lens sources is finished
  [LENS-61, LENS-62, LENS-63].
- **2026-12-28:** the two new lens sources' build and record done in the backend: a job and a
  route by either method, readings at once, the tank capture's recorded numbers met at 24 of 24
  layers [LENS-62, LENS-63].
- **2026-12-28:** the two new lens sources' reading and design step done, the design written
  into their plan; nothing built. One question put to Andrew (L73) [LENS-62, LENS-63].
- **2026-12-28:** the plan for the two new lens sources approved by Andrew as designed (L71), the
  old Build page left as it is (L72); the backend opened for these two sources only, and the
  work begun at its reading and design step [LENS-62, LENS-63].
- **2026-12-28:** the two new lens sources planned (a mass-mean lens with one axis per value, and
  a lens made by logistic regression), as one family, after a read-only calculation on the tank
  capture of what each would read (0.68 and 0.79 κ on the label, held out, where the best lens
  with nodes reads 0.52). Nothing built; two questions put to Andrew (L71, L72)
  [LENS-62, LENS-63].
- **2026-12-28:** the lens workshop's plan closed: the walk run whole at both sizes (82 checks,
  all passing), the app's 551 tests and the backend's 405, and the closing report for the new
  kinds of lens. The thirteen throwaway lenses stay in the lake until Andrew removes them himself
  (the delete he allowed was refused to Claude by the computer's permission rules) [LENS-58].
- **2026-12-28:** logistic regression joins the sources a lens can be made from (Andrew); planned
  with the mass-mean lens with one axis per value [LENS-63, LENS-62]. Three questions of his on
  the first lenses (the six combined; which to use where; whether every layer was searched)
  tested read-only and recorded in `docs/RECOMMENDATIONS.md`.
- **2026-12-28:** the first lenses of the new kinds built on the whole tank capture (five, one of
  each kind, and a tuned PCA lens), validated and compared with its UMAP lens [LENS-58, LENS-60];
  a mass-mean lens's entry in the lens list stops carrying settings it never used, on Andrew's
  word [LENS-61]; a chart left blank after its box was put back is mended. The new kinds of lens
  are built. The throwaway lenses' removal and the closing report follow.
- **2026-12-28:** the `/cluster` skill's lines for the new kinds of lens, with a worked example of
  three approaches on one capture, each command run as written [LENS-58, LENS-59]. Andrew's answer
  to L70 the same day: Build's note on choosing k by levels keeps its added words. The first
  lenses of the new kinds follow.
- **2026-12-27:** the new kinds of lens built: reductions, groupings and everything that reads a
  lens in the backend, then the workshop's form and the labels in the app, walked whole at both
  sizes [LENS-58, LENS-60, LENS-61]. Two small wordings of the old Build form changed with the
  backend's list: one kept by Andrew (L69), one put to him (L70). The skill's lines and the
  first lenses follow.
- **2026-12-27:** the new kinds of lens read and designed (the lens workshop's second part, its
  first step): the two interfaces, the record, what each kind of lens can answer, six corrections
  and the certainty table redone, in the plan's file; nothing built [LENS-58, LENS-61]. Two
  questions put to Andrew (L67, L68). The reductions follow.
- **2026-12-27:** Andrew's answers to L67 and L68 (with the night's hand-over: Claude's
  recommendation on both). A validation's raw-space comparison uses the exact PCA from now on and
  says which method made its lines [LENS-5]; a mass-mean lens with one axis per value is a small
  step of its own after the new kinds of lens [LENS-62]. No question is open but the standing
  last one.
- **2026-12-27:** Andrew's answer to L66 (in chat: build both small additions to the layers at a
  glance), and both built and walked: a click on a point opens the observatory at its node; a
  validated lens has each layer's held-out κ under its plot [ROOM-34]. No question is open but
  the standing last one. The new kinds of lens follow, starting with their reading and design.
- **2026-12-27:** Andrew's answers to L64 and L65 (Build's charts keep following their box; the
  throwaway lenses go when the workshop's plan is finished), and the layers at a glance built and
  walked: one small flat plot per layer of the chosen lens, each on its layer's own two main
  directions, coloured by node or by item [ROOM-34, ROOM-38]. One question put to him (L66). The
  new kinds of lens follow.
- **2026-12-26:** the vocabulary set's capture tried and given up for lack of room on the
  graphics card, with nothing stopped or loaded; Andrew set the capture aside while his other
  work has the computer: it runs when he says, and the next step is planned meanwhile
  [ORDER-28].
- **2026-12-26:** the vocabulary set read whole for second senses, family by family: 131 words
  with a common second use replaced (29 nouns, 70 verbs, 31 adjectives, one adverb); the line
  drawn is Claude's judgment and is written into the set's guide; the audit passes again
  [SET-31].
- **2026-12-20:** the remaining steps of the new app reviewed and step 6 planned and built on
  Andrew's go-ahead, with the floor plan and the greeter's name handed to Claude: the order of
  steps 6 to 13 kept; Layers and Build frozen until the retirement; each room's step ends with its
  own walk and pictures; the greeter named Index; the floor plan kept [MUD-40, ROOM-28, ROOM-3].

## Risks {#risks}

| Risk | What answers it |
|---|---|
| A decision of Andrew's lost or changed in the move to the two documents | every marked passage of the old DESIGN.md is mapped to a requirement by a check, and an independent audit compares the requirements with his words |
| Claude's own details read as Andrew's decisions | statuses on every requirement; the audit of the marks before he reads [DOC-1, DOC-10] |
| His words reaching the public repo | paraphrase only; the quotes check [DOC-8] |
| The new app drops something today's app does | the checklist, walked room by room, and a deletion list with verdicts [ORDER-6, WAY-11] |
| Long pages hard to review | the index rail, a box under each section, and review section by section |
| Agent reading doesn't work as designed | it is an experiment by design, settled first in slice 4 [TIME-17] |
| LLM analysts overclaim | every cited number re-computed, the analyst tests, Andrew's review of findings [LLM-2, LLM-3, ATLAS-5] |
| The field moves fast | a showcase per slice and the published atlas [ORDER-2, ATLAS-8] |

## How sure {#how-sure}

Claude's grading of 2026-10-07, accepted with the final read [DOC-17], with what has changed since.

| Question | Certainty then | Since |
|---|---|---|
| Does the design serve the goal? | 90% | unchanged; how each layer transforms representations is still the least developed part. Its first piece, the attention-and-experts shares, moved ahead to 10g [ORDER-20] |
| Can its readings be trusted? | 90% | held-out families, the fair comparison and the self-check are built, and used on every lens so far |
| Does reading agents work? | 70% | unchanged: the first agent experiment settles it (slice 4) |
| Does it run on one 16 GB GPU? | 85% | the model takes 14.3 GB; lens work runs on the CPU, so it has fit so far |
| Are the LLM analysts reliable enough? | 75% | the analyst tests now run and have passed on the lenses so far (decoys quiet, planted findings found) |
| Does the order give value early? | 85% | three slices shipped, each with a showcase |
| Are its visualizations distinctive? | 85% | unchanged |
| Is it competitive? | 75% | unchanged; results out early matter |
| Does the record stay honest? | 90% | the requirements list and its checks add to the marks audit |

## Terms {#terms}

The design's own words (lens, node, tick and the rest) are in the design's
[Terms](design.md#terms). The words of how the software is built:

| Term | Meaning |
|---|---|
| **mark** | the label the old DESIGN.md put on each passage (Decided, Andrew's idea, Andrew's view, Proposed, Open or Built); each became a requirement's status |
| **pointer** | a short note left in an old document, naming the document that replaced it |
| **phase, slice** | a phase is one unit of planned work; a slice is a phase that adds a usable piece of the software and ends with a showcase |
| **register** | the parked list: problems found and parked, each with where it gets fixed |
| **skill** | a written operating procedure Claude Code follows, in `.claude/skills/` |
| **`claude -p`** | Claude Code run from a script, without a conversation: how Claude agents run |
| **subagent** | a helper agent Claude Code starts on its own during a conversation |
| **WSL** | Windows Subsystem for Linux: the project runs in Linux on a Windows machine |
| **GPU** | the graphics card the model runs on (16 GB of memory here) |
| **MXFP4** | the 4-bit number format the model's experts are stored in |
| **FastAPI** | the Python web framework of the backend |
| **REST API, endpoint** | the backend's web interface: each endpoint is an address the app calls, with GET to read and POST to act |
| **router** | a group of related endpoints in the backend's code |
| **event stream** | a connection the backend keeps open to each app, to push events as they happen (server-sent events) |
| **web origin** | a web page's address and port; the backend accepts browser calls only from the app's own (CORS) |
| **command channel** | how Claude Code, Claude agents and the MUD steer the app |
| **control channel** | how the backend loads and ends scenarios in the MUD and hears their events |
| **shell** | the app's frame: the top bar, the views and the folding terminal |
| **page address** | the web address of a view; it holds the view's state, so a link opens the same view |
| **worker process** | a separate program the backend starts for one job |
| **lane** | a queue of jobs that runs one job at a time |
| **process group** | a job's process and any it starts, so cancelling stops them all |
| **data lake** | the folder of captures and derived data (`data/lake/`), kept outside git |
| **capture, session** | the model's stored states for a sentence set or an agent run; each capture is one session in the lake |
| **parquet** | the column-based file format the captures are stored in |
| **Docker** | a tool that runs a program in its own container, with everything it needs |
| **Evennia, Postgres** | the Python framework the MUD runs on, and the database it stores its world in |
| **port** | the numbered door on a computer that a server listens on |
| **`.env`** | a local settings file, kept out of git, with ports, accounts and secrets |
| **continuous integration (CI)** | checks that run on GitHub for every push |
| **pre-commit hook** | checks that run on Andrew's machine before each commit |
| **pytest, vitest** | the test runners for the backend (Python) and the app (TypeScript) |
| **ruff, mypy, eslint** | tools that check code for errors and types without running it |
| **integration tests** | tests that run inside the real MUD server (its Tier-2 tests) |
| **fuzzing** | testing with many random inputs |
| **design tokens** | named colours, sizes and fonts that every room's styles draw from |
| **headless primitives** | ready-made controls that supply the behaviour (keyboard, screen readers) while the project supplies the look |
| **quick-jump box** | a box that takes a room's name or a MUD-style command and goes there |
| **UMAP, AMI** | the projection the lenses use, and the score that compares their clusters with the designed classes (both in the design's Terms) |
| **χ², Cramér's V** | a test of whether two groupings are related, and how strongly (0 to 1) |
| **PNG, SVG, CSV, JSON** | picture formats (pixels, and drawn shapes) and data formats (a table, and structured text) |
| **AMP** | Evennia's internal connection between its two server processes |

## Sources {#sources}

- The design's survey of related work: [Among other work](design.md#related).
- The project's notes: `docs/research/` (findings), `docs/studies/` (studies and showcases),
  `docs/scratchpad/slice_2_plan.md` (slice 2's draft), `docs/scratchpad/two_documents_plan.md`
  (these documents' plan).
