# The new app, step 11: the descriptions

Related: docs/architecture/plan.md "The new app" (the roadmap and the checklist), docs/design/design.md
"The app and its rooms" and "The AI scientists" (the design), docs/architecture/one-mud.md (the
institute's rooms in the MUD), data/institute/layout.yaml (the floor plan, which holds each room's
text), data/institute/roster/ (the characters' cards), docs/plans/new-app-step-10.md (the library's
plan, this plan's model)

**Status:** approved by Andrew on 2026-12-29, by his answers in the cards' forms, with changes
(the plan as first written is commit `89edacc`). The run log is `docs/new-app-step-11.md`.

- **The plan (L87): go ahead.** The rooms were always meant to have descriptions: the institute
  is a MUD as much as a tool, and it should feel good to be in. Two changes of his: the MUD's
  text for a room is **colour formatted**, the scheme left to Claude; and the rooms'
  descriptions are **drafted by an agent on Sonnet and then reviewed by a second agent on
  Sonnet**, which suggests improvements.
- **The voice (L88):** between the first two options offered. A description informs, reads
  well and helps the reader picture the room; it does not linger or pile up prose; and it has
  none of the mannerisms of AI writing.
- **Where the app shows a description (L89): not answered.** The card could not be followed: it
  never said what was asked, it used Claude's names for parts of the screen, and it had no
  picture. It is asked again in plain words, with pictures, as L91. Until it is answered the
  app's pages show nothing new; everything else is built.
- **The characters (L90):** as recommended. The greeter's card and the seven guests' cards get
  their pass with the rooms; the 32 kept cards stay; how a scientist looks and speaks comes with
  their minds.

## Context

The roadmap's step 11 is passes with Andrew over every room's description and every character's,
in the MUD and in the app [ROOM-19]. What is there today:

- **A room has one line.** The layout file gives each of the 24 rooms a `summary`: one sentence
  saying what the room is for. The app shows it under a room's name, as the top bar's tooltip and
  on the map's panel. The MUD uses the same sentence as the room's description, with the stairs'
  sentence added in the hall. So `look` in the observatory prints a list of the app's panels, and
  no room reads as a place. The build's own comment says these lines stand in until this step.
- **A character has a card.** The 32 AI scientists' cards are kept (mechanistic interpretability,
  linguistics and alignment). The greeter's card (its form and what it does) and the seven
  guests' cards are still drafts from October: they have had no pass. Discordant studies
  has no roster yet; it waits for a conversation with Andrew.
- **No guide says how the institute's texts are written.** The MUD's prose guide that an older
  note names is not in the repository.

One fact checked for this plan: the app's terminal breaks a long line at its last column, in the
middle of a word. The cards and the boards read well because the MUD folds them at 78 characters
itself. A room's description is not folded today, since it is one short line.

## The descriptions: the design

Names are Claude's.

**Two texts for a room, each with one job.**
- The **summary** stays: one sentence, what the room is for. The app's headers, tooltips and
  links keep using it, so no screen gets more crowded [APP-4].
- The **description** is new: one paragraph that says what the place is like and what is in it.
  It is what `look` prints in the MUD, and what the app shows where someone asks about a room
  (where exactly is L91).

Both live in the one layout file, as a `description` beside each room's `summary`, so the MUD and
the app still read one source [ROOM-16]. A room without a description falls back to today's
rule, so a room added later still says something.

**The rules for a description** (a first draft of the guide):
1. One paragraph. Three to five sentences and no more than about ninety words; a corridor gets
   one or two sentences.
2. Present tense. It says what is there, and never what the reader feels or does.
3. It names only what the room has: its people, its boards, its doors, what its page in the app
   shows, and the building's own fabric (walls, light, floor). Nothing is put in for colour that a
   visitor would try to look at and not find.
4. It names no command. The hint line under it does that, as now.
5. It says where a door leads only where that helps someone find the way; the exits are listed
   under it anyway.
6. Nothing that goes out of date: no counts, no dates, no lens or study by name.
7. The same words as the app: a lens, a layer, a node, a study, a scenario set.

**The voice** (Andrew's answer to L88; the four options first offered, with their samples, are
in commit `89edacc`). A description sits between a place one can picture and a plain account of
what is there:

- it informs: what the room is for, what is in it, who is there, where its doors lead;
- it reads well and helps the reader see the room: where things stand, in a few concrete words;
- it does not linger: no sentence is there for mood alone, and no word a reader would skip;
- it has none of the mannerisms of AI writing. The guide lists them, so that a writer and a
  reviewer can check for each: stock words for atmosphere, rooms that wait or welcome, "not
  this but that" turns, lists of three for rhythm, dashes for asides, a closing line that sums
  the room up.

Two samples in it, Claude's, to show the voice to the writer; each is written again in step 3.
- **Entrance hall:** A tall hall with a glass front. Index, the greeter, stands in the middle
  beside a wall map of the institute. Three doors on the left open into the public simulation
  rooms, where anyone can play a scenario. The library is on the right and the lounge is at the
  back. Straight ahead, the central corridor runs to the research rooms and the departments. A
  staircase by the wall is roped off.
- **Observatory:** A long room kept dim so the display in the middle can be read: the open
  lens, drawn as a stack of floors, one for each layer, with bands between the floors where
  items travel together. The only door opens onto the central corridor, opposite the lens
  workshop.

**In the MUD.** `look` prints the description, folded at 78 characters as the cards are, then the
room's hint, its people, its boards and its exits as now. With a description, the stairs'
sentence is no longer added after it (the hall's description speaks of the stairs itself); the
stairs still say their sentence when looked at or tried.

**Colour in the MUD** (Andrew's, from L87; the scheme is Claude's and is shown on the first
pass). A room's text is coloured by what each part is, so that a reader learns the colours
once: the room's name; the description in the plain text colour; the names of the room's doors
picked out where the description says them, in the colour the exits' line uses, so the words
that can be typed to walk stand out; the hint under it quieter than the description, its
commands bright; the people and the things each with their label. Colour is put on when the
room is shown and is not in the layout's text, so the app and an agent read plain words. The
fold counts what is seen, not the colour codes. The cards and the boards take the same colours
only where they would otherwise clash; that is decided on the pictures in step 1.

**In the app** (open: L91, which asks L89 again). Claude's recommendation is unchanged: the box
beside the floor plan in the entrance hall shows the chosen room's description under its one
sentence, and the rooms with no screen of their own (the lounge, the scaffold studio, the two
corridors, and the meeting room until its screen is built) show theirs; every working room's
screen keeps its one sentence, since the terminal under it prints the description when someone
walks in. Nothing of this is built until L91 is answered. The layout's route serves the
description from step 1, so an agent reads it either way.

**The characters** (L90: as recommended). The greeter's card and the seven guests' cards
get their pass in this step, beside the rooms. The 32 kept cards are read once for faults of
wording only; anything found is listed for Andrew and nothing is changed without him. No
scientist gets a line about how it looks: they are views, and how each appears and speaks is
better designed with their minds (slice 11) [MUD-37, MUD-39].

**How a pass works.**
- One page, "Institute Descriptions" (a new page, private to Andrew), built from the layout and
  the roster. It reads top to bottom as a walk from the front door: for each room, today's line,
  the draft, and the `look` as the MUD really prints it, with a box for a note under it. One box
  at the top takes anything about the voice as a whole. The greeter's card comes in the hall and
  the guests' in the cold storage room.
- One card on the design page says a pass is ready and takes the answer: keep everything, notes
  left on the page, or something else.
- Each later pass is small: his notes are read, the texts changed, the walk through the MUD
  captured again, the page updated with what changed marked, and one commit. It goes on until a
  pass comes back with everything kept.
- Status words: a room's text is a placeholder today; a draft is "changed (waiting for a
  decision)"; a kept one is "changed (approved, with its date)". The run log holds the table.

**Read as it prints.** A small tool walks every room as a guest over the MUD's websocket, with
the client the backend's agent already uses, and saves each room's `look` and each character's
card to one file. The page shows that text, so what Andrew reads is what a visitor gets, with
its line breaks. The file is kept in git, so the change between two passes can be read.

## What it opens

- **Data:** `data/institute/layout.yaml`, for texts only: a `description` for each room, and a
  summary reworded where the page lists it (the library's line is too narrow since step 10).
  No name, size, door or place changes. `data/institute/roster/greeter.yaml` and `guests.yaml`,
  for texts, by Andrew's notes. A new `data/institute/GUIDE.md`.
- **The backend:** one field on the layout's room (`services/institute.py`) and its test. No new
  route: the layout's route already serves the file.
- **The MUD:** the build's rule for a room's description (`world/institute/build.py`), the
  room's look with its fold and colours (`typeclasses/institute/rooms.py`), and their tests in
  `tests/integration/test_institute.py`. The cards' and the boards' colours
  (`world/institute/residents.py`, `typeclasses/institute/objects.py`) only if step 1's pictures
  show a clash. No new command, no change to the container.
- **The app:** `types/institute.ts` for the field from step 1. After L91, and only as it is
  answered: `components/institute/RoomDetails.tsx` (the box beside the floor plan),
  `pages/RoomPage.tsx` and `components/rooms/RoomPlaceholder.tsx` (rooms with no screen of their
  own), and their tests.
- **Tools and pages:** a new `scripts/render_institute.py`; `docs/pages/build.py` and a new
  `docs/design/descriptions.md` for the page.
- **Skills:** the `/app` skill gains one line: the layout's route, and that each room carries a
  summary and a description.
- **Agents:** two, one after the other and never together, both on Sonnet, by Andrew's answer
  to L87: one drafts the rooms' descriptions and one reviews them. Each is told what it may
  read and that it changes no file but the one it is given. Roughly 0.2 to 0.4 million tokens
  each; not measured. No other agent.
- **Closed:** the Layers and Build pages and the forms only Build uses; hooks, settings,
  workflow files and the Makefiles; the 32 kept cards; the floor plan itself. The model is not
  loaded.

## Steps

0. **Reading and the guide.** The MUD's `look` for a room read whole; how other well-regarded
   MUDs and text games write a room (a short read, for the guide's rules, not for text);
   `data/institute/GUIDE.md` written from the rules above and Andrew's answer to L88, with the
   mannerisms to keep out listed one by one; anything that changes this plan shown to him.
1. **The field, end to end, on one room.** The backend's field; the MUD's rule with the fold at
   78 and the colours; the app's type; the entrance hall written first, by Claude, as the
   guide's sample, and read in the MUD's terminal at both window sizes. The app's pages wait for
   L91.
2. **The tool and the page.** The walk through the MUD captured as it stands today (the
   original); the page built with today's lines; both read before the page is made.
3. **The first drafts of every room.** An agent on Sonnet writes them in walking order, from the
   guide, the layout and a sheet of facts for each room that Claude prepares (its doors and
   which side each is on, who stands in it, what its screen in the app shows, its commands). A
   second agent on Sonnet, given the guide and the drafts and not the first one's reasoning,
   reviews them and suggests improvements. Claude checks every text against the layout, reads
   each as the MUD prints it, takes the suggestions that hold and lists the ones it did not
   take, with why. The summaries are read with them.
4. **The characters.** The greeter's and the guests' cards read against their sources and put on
   the page; the 32 kept cards read once, with any fault listed.
5. **Pass one to Andrew:** the walk at both window sizes, the older walks whose rooms changed,
   the report, the documents and the pages; the card on the design page.
6. **His passes,** each a small unit as described above, until everything is kept.

## Check decisions

| Step | Check decision |
|---|---|
| 0 | `none (reading and a document; the guide is checked by Andrew's answer on the voice and by his first pass)` |
| 1 | `unit (the backend's layout accepts a description and its route serves it; the real file still loads; in the MUD's integration tests a room with a description prints it folded at 78 with no line longer once the colour codes are taken out, a room without one prints today's line, the words seen are the description's own with nothing added or lost by the colours, a door's name said in the description carries the exits' colour and a name split over two lines is coloured on both, a hall with a description does not print the stairs' sentence twice and its stairs still answer, building again changes nothing)`; `capture (for the owner: the hall's look in the terminal, beside today's, at 1600 by 900 and 1280 by 800)`. The app's part, after L91: `unit (the box beside the floor plan shows the chosen room's description, a room with no screen shows its own, a room without a description shows what it shows today)` and its pictures |
| 2 | `e2e (the tool, with the MUD up, as a guest: reaches every room the layout names and reads every character the roster places, and stops with the room's name when it cannot)`; the page read by Claude before it is made |
| 3 | `unit (written first and seen to fail: every room in the real layout has a description that is not its summary, is one paragraph within the word limit, holds no command markup and none of the guide's listed words)`; each draft checked by Claude against the room's sheet of facts, one line a room in the run log; `capture (for the owner: the page, each room with today's line, the draft and the look as printed)` |
| 4 | `capture (for the owner: the eight cards on the page)`; the roster's own tests |
| 5 | `e2e (a walk at both sizes: the map's panel shows a chosen room's description; a room with no page shows its own; as a guest, look in the hall and in two other rooms prints the description with no word broken across two rows of the terminal; no request refused; then the older walks whose rooms' texts are on screen, whole)` |
| 6 | each pass: step 3's unit test, the capture read again, `capture (for the owner)` |

No critic gate is planned: the critic allowance is used up, and Andrew is the gate for wording.
The second agent of step 3 is a reviewer of drafts by Andrew's word, not a critic gate: it
gives suggestions and no score.
Texts are checked by reading them as printed, because a test can show that words appear and not
that they read well together.

## Agents use what the room uses

An agent reads every room's summary and description from the layout's route, which the app's
map reads too, and the characters' cards from the roster's route. An AI scientist in the MUD
reads them with `look`. The descriptions are data in one file with a guide beside it, so an AI
scientist who later redesigns the institute changes a room's text the way Claude does here
[LENS-59, MUD-28].

## Where the new files go

Names are Claude's.

- `docs/plans/new-app-step-11.md` (this plan), `docs/new-app-step-11.md` (its run log, on
  approval), `docs/testing/reports/new-app-step-11.md`
- `data/institute/GUIDE.md`
- `scripts/render_institute.py`, and what it writes: `docs/testing/renders/institute.md`
- `docs/design/descriptions.md` (the page's source)
- `docs/testing/walks/descriptions.js`
- tests beside what they test: `backend/tests/test_institute.py`,
  `mud/game/tests/integration/test_institute.py`, the app's test files for the panel and the
  room page
- pictures in `screens/new-app/descriptions/`

## How sure

| What | How sure | It rests on | What would raise it |
|---|---|---|---|
| One more field in the one layout file, the summary kept for the app's line | 85% | The layout's model, the MUD's build and the app's type read whole: each takes the field in a line or a few. A file of their own for the texts was weighed and set aside: two files would have to be kept in step | Step 1 |
| The MUD prints a folded paragraph that reads well in the app's terminal | 85% | The cards and boards are folded at 78 the same way and were walked at both sizes; the terminal's own breaking was read in its code | Step 1's pictures; step 5's check that no word is broken |
| The tool walks every room as a guest | 75% | The backend's client is read and in use by the agent. Not known: whether a guest's session marks the end of each reply the way the agent's does | Step 2's first run; if it does not, the tool reads until the MUD is quiet |
| The app's change is small and crowds no screen | 90% | Two components and the placeholder; pages with their own content are not touched | Step 1's pictures |
| The voice is to Andrew's taste on the first pass | 60% | His answer to L88 says what he wants in his own terms; the guide turns it into rules a draft can be checked against. Still a judgment | Pass one |
| An agent's drafts are true to the building | 70% | Each room's facts are handed to it on a sheet, and Claude checks every draft against the sheet and the layout; an agent left to read the layout alone gets sides and doors wrong | Step 3's check, a line a room |
| The colours look good in the app's terminal | 70% | Evennia's colour codes and the terminal's palette are known; taste and contrast are judged on pictures, not in code | Step 1's pictures at both sizes; his first pass |
| A description stays true as its room changes | 65% | The guide's rule 3 and rule 6 keep out what goes stale; no test can check that a text is true | A line in each room's future plan: read its description |
| The eight draft cards are right | 70% | They were written in October from named works; the guests' works were not each read at their source then | Step 4's read against the sources |
| Andrew's reading is light enough | 65% | One page in walking order, a box a room, one card to answer; 24 rooms and eight cards is still an evening's reading | Pass one; he can keep the rest after reading a few |
| The other rooms keep working | 90% | No page with its own content changes; the MUD's rooms keep their commands, people and exits | The older walks |

The weakest link is taste, not code: the first drafts may not be what he wants. That is why the
voice is asked first with samples, and why the plan ends in passes.

## Verification

At the end of pass one: the app's types, lint, unit suite and build; the backend's lint, types
and suite; the MUD's static gate and its integration tests; the descriptions' walk at both sizes
on a quiet machine; the older walks whose rooms' texts are on screen, whole (the hall's lines,
the departments', the simulation rooms' and the library's); the captured walk through the MUD
read end to end; the report with what was not tested and why.

## Questions for Andrew

Answered on 2026-12-29: L87 (go ahead, with colour and the two agents), L88 (the voice) and L90
(the characters, as recommended).

- **L91:** should the app's pages show a room's description too, and where (L89 asked again,
  in plain words and with pictures).

## Suggestions recorded, not in this plan

Each waits for a decision.

- **Things to look at in a room.** A room could hold a few nouns that answer `look` with a line
  (the map in the hall, the shelf in the library), so that what a description names can be
  looked at. It needs a small addition to the MUD's `look` in the institute and two to four
  lines of text a room. Better judged after pass one, when the rooms read as places.
- **The arrival screen.** What a visitor reads before the hall is the MUD's stock welcome with
  one line of ours. The captured walk will show it first, so it can be read with the rest; it is
  changed only on Andrew's word.
- **The roster of discordant studies,** when Andrew wants the conversation about it.
- **A line of presence for each scientist:** not now (L90); with their minds.

## Decisions this plan touches

- The polishing passes, then iterations on the room descriptions [ROOM-19]: this plan is those
  iterations.
- One layout file, read by the MUD and the app [ROOM-16]; the floor plan of 2026-10-27 [ROOM-25]:
  kept; only texts are added.
- A room is a place, never a tool: the reason a room gets a description at all.
- The greeter is an AI with a form, not called a robot, and is named Index [MUD-29, MUD-40]: its
  card's pass.
- The guests and the scientists' cards, views and not people [MUD-35 to MUD-37]: the guests'
  pass; the kept cards stay.
- The out-of-service stairs [MUD-30]: the hall's description speaks of them; their own sentence
  stays.
- Uncrowded screens [APP-4]: the app's pages keep their one line.
- The AI scientists redesign the institute in the long run [MUD-28]: texts as data with a guide.
- Names Claude gives are proposals; Andrew's words are not quoted in the repository.

## Not in this plan

The walk of every room (step 12) and the retirement (step 13); the scientists' minds, voices
and rotation (slice 11); the roster of discordant studies; any room's name, size or doors; the
scenarios' own rooms (Winter Survival and the staged sets have their own texts and rules);
research agents and the map of concepts for the library; the vocabulary set's capture, which
stays set aside.
