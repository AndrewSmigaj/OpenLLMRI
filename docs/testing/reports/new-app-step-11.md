# Report: the new app, step 11 (the descriptions), as far as the first pass

Related: docs/plans/new-app-step-11.md (the plan), docs/new-app-step-11.md (the run log),
data/institute/GUIDE.md (the guide for the institute's texts), docs/design/descriptions.md (the
source of the page the passes are read on), docs/testing/walks/descriptions.js (the walk),
docs/architecture/plan.md "The new app" (the roadmap), docs/design/design.md "The app and its
rooms" (the design)

2026-12-29. Planned that day and put to Andrew with four questions (L87 to L90). He answered
the same day, and his answers changed the plan before anything was built: colour in the MUD's
text for a room, the rooms drafted by one agent on Sonnet and reviewed by a second, and a voice
of his own wording. Built the same day in four commits (`65d4d21`, `f6ff99a`, `de47983`, and the
one that carries this report), each pushed. Two agents ran, one after the other, both on
Sonnet, by his answer: the writer (88,824 tokens over two runs) and the reviewer (77,690
tokens). The model was never loaded.

Added the same day, after his word on the two open cards (he will read the first pass at a
later time; where the app shows a description he left to Claude's recommendation): the app's
part, in one more commit. It is the section "The app's part" below.

**The plan is not closed.** This report covers its steps 0 to 5: everything up to the first
pass being put to Andrew. Left: his passes over the texts (step 6), and the app's part, which
waits for his answer to L91. The report is finished when they are.

## What changed

- **A room has two texts** (`data/institute/layout.yaml`). Its one sentence stays, and the
  app's pages show it as before. Its description is new: one paragraph saying what the place
  is like and what is in it, which the MUD prints when a character walks in or looks. Status:
  new (approved, 2026-12-29).
- **Every one of the 23 rooms has a first draft.** Status: changed (waiting for a decision);
  nothing is kept until Andrew marks it. Written by an agent on Sonnet from the guide and a
  sheet of facts for each room, reviewed by a second agent on Sonnet that saw only the guide
  and the drafts, then weighed and checked by Claude against the floor plan and the MUD's
  code.
- **The MUD's look is folded and in colour** (`mud/game/typeclasses/institute/rooms.py`).
  Every part of a room's text is folded at 78 characters. The room's name is bright cyan, the
  description the terminal's own green, a door's name bright yellow, inside the description as in
  the list of exits, the line on a room's commands a darker green with its commands in bright
  white, the lists' labels bright white. Status: changed (approved, 2026-12-29: colour was
  his word, the scheme was left to Claude and is on the page for his look).
- **The two lines on a room's commands were reworded** to fit one row: the library's and a
  simulation room's. Status: changed (waiting for a decision).
- **A guide for the institute's texts** (`data/institute/GUIDE.md`): what a room's two texts
  are, the voice in four points, nine rules, the mannerisms to keep out (48 words a test
  rejects and eleven turns of phrase), samples, the colours, the characters' cards, and the
  four steps for changing a text. Status: new (approved, 2026-12-29); its particulars are
  Claude's.
- **A tool that walks the MUD as a guest** (`scripts/render_institute.py`) and writes every
  room and every character's card as printed, plain and with the colour codes
  (`docs/testing/renders/`). The text before this step is kept beside it as the original.
- **A page for the passes**, "Institute Descriptions" (private; a fourth kind of page in
  `docs/pages/build.py`, from `docs/design/descriptions.md`): every room in walking order
  with its status, its one sentence, its description, and the room as the MUD printed it
  before and prints it now, with a box under each; the greeter's and the seven guests' cards;
  the review, Claude's choices and four one-sentence texts Claude would reword.
- **A test that holds every room to the guide** (`backend/tests/test_institute.py`), and
  **a walk** (`docs/testing/walks/descriptions.js`) in which a visitor looks in every room in
  the app's own terminal.
- **The `/app` skill gained an operation** (OP-9): every room's two texts by route.
- **The app's pages show nothing new.** The layout's type has the field
  (`frontend/src/types/institute.ts`) and nothing reads it yet. Status: as in the original,
  until L91 is answered.
- **The characters' cards are unchanged.** The greeter's and the seven guests' are on the
  page as drafts, as they have been since October.

## Check decisions, as carried out

| Step | Decision in the run log | Carried out |
|---|---|---|
| 0. Reading and the guide | none: reading and a document | as decided; the guide is read by Andrew on the first pass |
| 1. The field, end to end | unit, in the backend and in the MUD's integration tests; pictures for the owner | six new tests in the MUD written first (five seen to fail on the old code; the sixth only says the build is steady), one in the backend; pictures at both sizes. The app's part was not built: it waits for L91 |
| 2. The tool and the page | e2e: the tool as a guest; the page read before it is made | the tool reached 23 rooms and read 40 cards, and stopped with the room's name against a layout naming a room the MUD lacks; the page read in the browser |
| 3. The first drafts | unit, written first and seen to fail; each draft checked against its sheet; the page for the owner | the test seen to fail on 23 rooms, then pass; one line a room in the run log; the page created |
| 4. The characters | the eight cards on the page; the roster's own tests | on the page; the tests pass. The guests' works were not read at their source (see below) |
| 5. Pass one | e2e: a walk at both sizes, a look in the hall and two other rooms; no request refused; the older walks whole | the walk looks in all 23 rooms, not three; the three older walks that open the terminal were run whole. What the app's pages show waits for L91 |

No critic gate. The second agent reviewed drafts and gave suggestions, not a score.

## What ran, with results

| Check | Result |
|---|---|
| The backend's suite | 460 passed, 1 expected failure (458 before; one test more in step 1, two in step 3) |
| `ruff` (backend, the tool, the page builder, the facts script); `mypy` | nothing; no issues in 105 files |
| The MUD's integration suite (`make -C mud test-int`) | 147 passed, in step 1 and again with the 23 texts in |
| `make -C mud lint`; `make -C mud verify SCENARIO=smoketest` | OK; "verify: gates + compose config + validate + probes + tests OK." (without the scripted bot) |
| The app: `tsc -b`, `eslint` on the touched files, the suite | clean; clean; 748 passed (step 1; no app file changed since) |
| The tool, as a guest, after the restart | 23 rooms and 40 cards; the longest printed line is 78; every room's printed text equals the file's |
| The layout's route | 23 rooms, 23 with a description, no problem reported |
| The descriptions' walk, 1600 by 900 and 1280 by 800 | 25 lines a size, all ok: the visitor connects; each of the 23 rooms; nothing refused |
| The same walk with three wrong expectations (a text, a colour, a row's length) | each of the three lines failed, naming what differed |
| The library's walk, whole, both sizes | 18 of 18 a size, after two mends to the walk (below) |
| The simulation rooms' walk, whole, both sizes | 24 of 24 a size, after one mend to the walk |
| The departments' walk, whole, both sizes | 37 of 37 a size, after one mend to the walk |
| The page builder | all four pages build; the pages' check finds only its 25 known older lines |

The walks were run one at a time on a quiet machine (load about 1), with the heavy slot held.

## Actions for agents

| To do this | Use |
|---|---|
| Read every room's two texts and the doors | `GET /api/institute/layout` (the `/app` skill's OP-9); the file is read at each request |
| See every room and every card as the MUD prints it | `.venv/bin/python scripts/render_institute.py` with the MUD up; it writes `docs/testing/renders/institute.md` and `.json` |
| Write or change a room's text | `data/institute/layout.yaml`, by `data/institute/GUIDE.md` |
| Check a text against the guide's rules | `backend/tests/test_institute.py` (it names each room at fault and why) |
| Make a changed text show in the MUD | `make -C mud restart` (building alone leaves the old text on screen) |
| Look in every room in a real browser | `docs/testing/walks/descriptions.js`, with the backend, the app and the MUD up |
| Build the passes' page | `.venv/bin/python docs/pages/build.py descriptions <file>` |

## What the build and the walks found, and what was done

1. **Four errors in Claude's own sheet of facts,** found on checking the first drafts against
   the MUD's code: it said anyone may play in a simulation room (only researchers play and
   start or stop the agent's runs; anyone lists and watches), it said a scaffold steers the
   agent (the glossary: text that guides how the agent reasons), it said the scientists will
   meet in the meeting room (not built), and it gave two departments no field. The sheet was
   corrected and the writer sent back. Step 1's sample for the hall and the guide's own sample
   carried the first error and were corrected too.
2. **A changed text reaches the MUD only when its server restarts.** Building the institute
   again, with the server running, writes the new text and the screen keeps the old one. The
   guide now gives the steps in order.
3. **The three older walks waited for a line the hall's look now pushes out of sight.** Each
   read the MUD's line that lets a visitor in from the terminal's rows. The hall's look is
   now ten rows, which is all the terminal shows at the height it opens with, so the line was
   gone before a walk read it, and the library's walk failed there with the visitor standing
   in the hall. Each walk
   now reads the arrival from the line above the terminal, which names the room a character
   stands in. All three pass whole.
4. **The library's walk still expected the old wording** of the room's line on its commands.
   It now expects the new wording, and also that the look prints the library's description as
   the layout has it.
5. **The tool's first way of knowing a reply was over** (nothing sent for 0.8 seconds) read
   the welcome screen as a room while the machine was busy. It waits for the MUD's prompt now.
6. **On the page:** terminal blocks wider than their box (now wrapped); two pictures of the
   terminal that still showed step 1's text (taken again); an example sentence of a card that
   was not a real one (replaced by a sentence from the card).
7. **The layout has 23 rooms,** not the 24 the plan first said.

## Particulars decided while building, Claude's to answer for

All of these are on the page for his look where they show; none is his decision yet.

The guide:
1. The limits: three to six sentences and 12 to 90 words; a corridor one or two sentences and
   at most 40 words. Six was five until the hall, with seven doors, needed six.
2. Sides are told as seen by someone coming in by the door nearest the entrance hall.
3. A door is said by the name of the room it leads to, so the MUD can pick it out in colour.
4. Scientists on duty are never named in a description (who is on duty changes); the greeter
   is.
5. The mannerisms are two lists: 48 words the test rejects, and eleven turns of phrase for a
   writer and a reviewer to look for.
6. A description names no command; the line under it does.

The look:
7. The colours, as listed above. Looked at and not taken: the description in light grey; an
   empty line between the description and the lists (Evennia takes empty lines out of a
   look).
8. The two lines on a room's commands reworded to fit one row.
9. A door's name is coloured wherever the description says it, whatever its case, so a room
   that speaks of its own department by a door's name has that word in yellow too.
10. The exits' line is written by the room itself, so that it folds with its names in colour;
    its words are the same.
11. A room without a description would print its one sentence, as before this step.

The texts:
12. The hall names its three simulation rooms one by one, which takes most of a sentence; a
    shorter alternative is on the page.
13. The seven simulation rooms share two sentences on who may do what there.
14. Furniture the layout does not give (chairs and low tables, a long table, work tables, a
    display, a board).
15. Shapes in plain words in place of sizes in metres; only the central corridor keeps its
    length.
16. A gloss from the design's glossary in three rooms: a lens, the paradigm, a scientist's
    view.
17. Discordant studies does not say that it has no scientists and no studies, which would go
    out of date.
18. Not taken from the review: explaining item, node, k and held-out in the observatory and
    the lens workshop; varying how the rooms open and close.

The page, the walk and the records:
19. A room reads "changed (waiting for a decision)" until it is listed as kept in the page's
    source, with the day.
20. Every built page carries a line saying what it is, for search; a page with no requirement
    chips drops their row.
21. The walk looks in every room, where the plan asked for the hall and two others.
22. The layout's route in the `/app` skill is an operation with its command, where the plan
    said one line.
23. The requirements' built state: a description for every room, the voice and the
    characters' pass "partly"; colour in the MUD's text "yes".
24. The MUD's containers are left up after this step, so the rooms can be walked while the
    pass is read.

## The app's part (added 2026-12-29)

**What changed.** A room's description now shows on the app's pages in two places, as the
card L91 pictured them:

- **The box beside the floor plan** (`components/institute/RoomDetails.tsx`): the chosen
  room's description, in grey, under its one sentence.
- **The rooms with no screen of their own** (`pages/RoomPage.tsx`,
  `components/rooms/RoomPlaceholder.tsx`): the lounge, the scaffold studio and the two
  corridors show their description above the line their page had; the meeting room shows
  its above its placeholder, with its one sentence still in the header.
- **Every working room's screen is unchanged.** The terminal under it prints the description
  when someone walks in.
- A room without a description shows what it showed before.

**For agents.** Nothing new to call: a room's two texts are read by route (the `/app`
skill's OP-9), as before.

**The check, as decided** (`unit`, with pictures; the walk's lines from step 5's decision):

| Check | Result |
|---|---|
| Two tests written first and seen to fail (the box; the rooms with no screen), one guard (a room without a description; a working room's page) | failed, failed, passed before the change; all three pass after |
| The app's whole suite, `tsc`, `eslint`, the production build | 751 tests pass; clean; built |
| Pictures before and after, at 1600 by 900 and 1280 by 800: the box, the lounge, the central corridor, the meeting room | taken and read; they match the card's mock-ups |
| The descriptions' walk, with four lines more a size for the app's pages | 29 of 29 at both sizes, after one mend to the walk (below) |
| The library's walk, which goes in through the box | 18 of 18 at both sizes |

**What the walk found.**

1. **The walk's own wait was loose.** It took the dock's "Linguistics simulation room" for
   "Linguistics" and typed its next walk too soon. Two lines failed on the first run. The
   wait now matches the room's name whole. It had passed four times before by luck of timing.
2. **A fault in the app, older than this step** (put to Andrew as L93; nothing changed). When
   two walks reach the app close together it can pull the character back a room: the page
   follows the first walk, and the rule that moves the character to a chosen page then fires
   after the second. A probe saw it 0 times in 22 on a quiet machine and 3 times in 6 with the
   page's script slowed eight times. The mend proposed: that rule leaves alone a page the app
   opened by following the character (`pages/MUDApp.tsx`, `utils/rooms.ts` and its test, one
   walk line with the page slowed).

**The guests' cards against a reference, by hand.** No agent was started. The guests' dates
and the years of the works cited were looked up in an encyclopedia's summaries: all seven
guests' dates agree, and 12 of the 16 works' years. Four could not be confirmed there (the
Cratylus, The Library of Babel, Lovelace's notes, The Anathema of Zos), and two titles are
printed differently there ("Psychology of Ecstasy" without "The"; "The Mutterings of AOS"
where the card has "AAOS"). No card was changed. This checks dates and titles against a
reference; it does not check what a card says a work argues.

**Particulars of the app's part, Claude's to answer for** (numbered on from the list below):

25. In the box the description is grey and the one sentence keeps the full text colour, so
    the sentence still reads first.
26. It sits between the sentence and the line on where the room opens, so the "Go in" button
    moves down by the paragraph's height.
27. With the longest description (the observatory's) at 1280 by 800 and the terminal open,
    the list of doors begins at the box's lower edge and the rest is reached by scrolling the
    box. At 1600 by 900 the doors show. The greeter's card under it was already cut at that
    height before.
28. On a page with no screen the paragraph is as wide as the placeholder's box at most, in
    the full text colour, above the line the page had.
29. The meeting room shows its description above the placeholder's box, not inside it: the
    box says what is not built, the description what the place is.
30. No working room's page shows a description, not behind a link either (the card's second
    option was not taken).
31. The "before" pictures are the same pages with the descriptions withheld from the
    layout's reply; the guard test is what shows that to be the screen as it was.

## The exits said once (added 2026-12-30)

Andrew's word on the first pass: he reads the texts at a time of his own, and no pass over
the prose is wanted now. One rule for now: a description does not say the exits over again,
since the MUD lists them in the line under it (ROOM-45).

- **What changed:** all 23 texts, only where they named an exit; the guide's rule on doors,
  its three samples and its fewest sentences for a room (two, where it was three); the
  layout's test, which rejects a description that names one of its own exits; the app's
  fixture of the layout, copied again from the backend's reply. The MUD's code is unchanged.
- **What ran:** the layout's test failed for 23 rooms of 23 before the texts changed, and
  passes after; the backend's suite (460 passed, one expected failure); the MUD restarted
  and all 23 looks read as printed; the walk whole, 31 of 31 at both sizes; the MUD's verify
  pass and its integration tests.
- **Why the review had not caught it:** the guide, Claude's, asked for doors by the name of
  the room they lead to, and the reviewer was held to the guide. Claude passed the same
  texts. A second reader should also read cold, with no guide in hand.
- **Particulars, Claude's:** (32) no exit is named at all, where his example allowed doors
  told in general words, which the texts still do; (33) a room with one door says nothing of
  it, but for the lounge, which says where the door stands; (34) the simulation rooms no
  longer name their department, since the room's name above does; (35) the MUD goes on
  colouring an exit's name inside a description, which is now only the stairs in the hall.
- **Not tested:** whether the reworded sentences read well, which is his to say.

## What was NOT tested, and why

- **Whether the texts read well.** That is Andrew's pass; no test or reviewer stands in for
  it.
- **The app's pages at other window sizes** than 1600 by 900 and 1280 by 800: not targets.
- **The app's fault put as L93** was mended on 2026-12-30; its own report is
  `docs/testing/reports/following-mend.md`.
- **The three older walks' loose wait** (the simulation rooms', the departments', the
  library's): no route of theirs passes from a room into one whose name begins the same way,
  so it cannot bite there; they were not changed, since a walk changed and not run whole
  proves nothing. The simulation rooms', the departments', the observatory's and the lens
  workshop's walks were not run again for the app's part: none of their pages changed.
- **The guests' cards against their sources.** Their dates and most of the works' years agree
  with an encyclopedia's summaries (the app's part, above), which is a reference and not a
  reading. Reading the seven guests' works at source, and checking what each card says a work
  argues, takes a fetch agent, and an agent needs Andrew's yes.
- **The rules a test cannot check.** Present tense, only what the room has, no command
  named, sides told from the right door, nothing that goes out of date, the eleven turns of
  phrase: read for by the reviewer and by Claude, in every room, with no test behind them.
- **The scripted bot of the MUD's verify.** It plays Winter Survival, which this step does
  not touch.
- **The observatory's and the lens workshop's walks.** They do not open the terminal, and no
  app file changed.
- **A researcher's look.** The walk and the tool go in as a guest; a researcher sees the same
  room text (the look does not branch on the role), and that was read in the code, not walked.
- **The terminal at the height it opens with.** The walk drags the terminal taller, since it
  draws only the rows it shows. As it opens it shows about ten rows, the hall's look fills
  them, and the cold storage room's look is about 26: a reader scrolls, or drags the edge as
  the walk does.

## For Andrew

- **The texts are on the page "Institute Descriptions"**
  (https://claude.ai/artifact/NYbz18AqUnCg9uH82Pyewr), for whenever he reads them: "keep"
  under a room whose text is right, and what to change under one that is not. No card asks
  for it.
- **No card of this plan is open** (2026-12-30). The card on the first pass was taken off at
  his word; the fault in the app is mended (L93); L91 is closed, built as recommended.
- **An offer that needs a yes:** one fetch agent on Haiku to read the seven guests' works at
  their source, roughly 0.1 to 0.2 million tokens, not measured.
- **To read the rooms in place:** the MUD is up; `connect guest` in the app's terminal, then
  a room's name to walk into it.
- **Suggestions, none built:** in `docs/RECOMMENDATIONS.md`, the entry of 2026-12-29 on the
  descriptions.
