# The new app, step 11: the descriptions

Related: docs/architecture/plan.md "The new app" (the roadmap and the checklist), docs/design/design.md
"The app and its rooms" and "The AI scientists" (the design), docs/architecture/one-mud.md (the
institute's rooms in the MUD), data/institute/layout.yaml (the floor plan, which holds each room's
text), data/institute/roster/ (the characters' cards), docs/plans/new-app-step-10.md (the library's
plan, this plan's model)

**Status:** planned on 2026-12-29. Nothing is built. It waits for Andrew's answers to four cards
on the design page (L87 to L90). The app, the backend and the MUD stay closed until he approves.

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
  (where exactly is L89).

Both live in the one layout file, as a `description` beside each room's `summary`, so the MUD and
the app still read one source [ROOM-16]. A room without a description falls back to today's
rule, so a room added later still says something.

**The rules for a description** (a first draft of the guide; the voice itself is L88):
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

**The voice: four options, with the same two rooms in each** (L88).

*1. A place you can picture (recommended).*
- **Entrance hall:** A high, quiet hall, lit by daylight through the glass front. Index stands
  where the light falls, a tall figure of fine scaffolding, and on the wall behind it hangs a map
  of the institute: one floor, drawn to scale. Most visitors are bound for the three doors on the
  left, the public simulation rooms. The library is on the right and the lounge is at the back,
  on the left. Straight ahead, the central corridor leads to the research rooms. A staircase
  climbs to a landing and stops at a rope.
- **Observatory:** A long room kept dim, so that the one bright thing in it can be read: the lens
  that is open, standing in the middle like a model of a building, a floor for each layer. Bands
  run from floor to floor where items travel together, wide where many go and thin where few do.
  The door gives onto the central corridor; lenses are made across it, in the workshop.

*2. Plain: what is here and what it is for.*
- **Entrance hall:** The entrance hall. Index, the greeter, stands by a map of the institute.
  Doors lead to the three public simulation rooms on the left, the library on the right and the
  lounge at the back; the central corridor goes on to the research rooms. The stairs are out of
  service.
- **Observatory:** Where a lens is read. One lens is open at a time, with its layers, the groups
  it makes at each layer and the paths items take between them. The lens workshop is across the
  corridor.

*3. Short and spare.*
- **Entrance hall:** The institute's entrance hall. Index waits by the map.
- **Observatory:** The observatory. One lens stands open, to be read layer by layer.

*4. The building drawn from the model it studies.*
- **Entrance hall:** The hall's far wall is ruled from floor to ceiling into twenty-four fine
  bands, one for each layer of the model studied here, and the daylight picks them out. Index
  stands in front of them, a tall figure of fine scaffolding, beside a map of the institute.
  Doors on the left lead to the public simulation rooms; the library is on the right and the
  lounge at the back. The central corridor runs on between the bands to the research rooms. A
  staircase stops at a rope.
- **Observatory:** The corridor's twenty-four bands run into this long, dim room and rise into
  the lens that is open: a floor for each band, with paths between the floors where items travel
  together. The workshop where lenses are made is across the corridor.

Why the first: a room should read as a place, and the hall is the first thing every visitor
reads. The second is close to what the summaries already say. The third adds little to a room's
name. The fourth is a larger act of design, a look for the whole building, which should be
Andrew's idea if it is anyone's; the AI scientists are also meant to redesign the institute
later [MUD-28].

**In the MUD.** `look` prints the description, folded at 78 characters as the cards are, then the
room's hint, its people, its boards and its exits as now. With a description, the stairs'
sentence is no longer added after it (the hall's description speaks of the stairs itself); the
stairs still say their sentence when looked at or tried.

**In the app** (L89; Claude's recommendation). The map's panel in the entrance hall shows the
chosen room's description under its summary. A room with no page (the lounge, the scaffold
studio, the two corridors) and the meeting room's placeholder show theirs. Every other page
keeps its one line: the terminal under it prints the description when someone walks in.

**The characters** (L90; Claude's recommendation). The greeter's card and the seven guests' cards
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
- **The MUD:** the build's rule for a room's description (`world/institute/build.py`) and its
  tests in `tests/integration/test_institute.py`. No new command, no change to the container.
- **The app:** `types/institute.ts`, `components/institute/RoomDetails.tsx` (the map's panel),
  `pages/RoomPage.tsx` and `components/rooms/RoomPlaceholder.tsx` (rooms with nothing else to
  show), and their tests.
- **Tools and pages:** a new `scripts/render_institute.py`; `docs/pages/build.py` and a new
  `docs/design/descriptions.md` for the page.
- **Skills:** the `/app` skill gains one line: the layout's route, and that each room carries a
  summary and a description.
- **Closed:** the Layers and Build pages and the forms only Build uses; hooks, settings,
  workflow files and the Makefiles; the 32 kept cards; the floor plan itself. No agents. The
  model is not loaded.

## Steps

0. **Reading and the guide.** The MUD's `look` for a room read whole; how other well-regarded
   MUDs and text games write a room (a short read, for the guide's rules, not for text);
   `data/institute/GUIDE.md` written from the rules above and Andrew's answer to L88; anything
   that changes this plan shown to him.
1. **The field, end to end, on one room.** The backend's field; the MUD's rule with the fold at
   78; the app's panel and the rooms with no page; the entrance hall written first, and read in
   the MUD and in the app at both window sizes.
2. **The tool and the page.** The walk through the MUD captured as it stands today (the
   original); the page built with today's lines; both read before the page is made.
3. **The first drafts of every room,** written by Claude in this conversation, in walking order,
   then captured and read end to end against the guide; the summaries read with them.
4. **The characters.** The greeter's and the guests' cards read against their sources and put on
   the page; the 32 kept cards read once, with any fault listed.
5. **Pass one to Andrew:** the walk at both window sizes, the older walks whose rooms changed,
   the report, the documents and the pages; the card on the design page.
6. **His passes,** each a small unit as described above, until everything is kept.

## Check decisions

| Step | Check decision |
|---|---|
| 0 | `none (reading and a document; the guide is checked by Andrew's answer on the voice and by his first pass)` |
| 1 | `unit (the backend's layout accepts a description and its route serves it; the real file still loads; in the MUD's integration tests a room with a description prints it folded at 78 with no line longer, a room without one prints today's line, a hall with a description does not print the stairs' sentence twice and its stairs still answer, building again changes nothing; in the app the map's panel shows the chosen room's description, a room with no page shows its own, a room without a description shows what it shows today)`; `capture (for the owner: the hall's look in the terminal and the map's panel, beside today's, at 1600 by 900 and 1280 by 800)` |
| 2 | `e2e (the tool, with the MUD up, as a guest: reaches every room the layout names and reads every character the roster places, and stops with the room's name when it cannot)`; the page read by Claude before it is made |
| 3 | `unit (written first and seen to fail: every room in the real layout has a description that is not its summary, is one paragraph within the word limit, and holds no command markup)`; `capture (for the owner: the page, each room with today's line, the draft and the look as printed)` |
| 4 | `capture (for the owner: the eight cards on the page)`; the roster's own tests |
| 5 | `e2e (a walk at both sizes: the map's panel shows a chosen room's description; a room with no page shows its own; as a guest, look in the hall and in two other rooms prints the description with no word broken across two rows of the terminal; no request refused; then the older walks whose rooms' texts are on screen, whole)` |
| 6 | each pass: step 3's unit test, the capture read again, `capture (for the owner)` |

No critic gate is planned: the critic allowance is used up, and Andrew is the gate for wording.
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
| The voice is to Andrew's taste on the first pass | 50% | A judgment. The samples in L88 are there to raise it before 24 rooms are written | His answer to L88; pass one |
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

- **L87:** this plan: go ahead as planned, with what it opens.
- **L88:** the voice of a room's description, from the four options and their samples.
- **L89:** where the app shows a room's description.
- **L90:** what this step does with the characters.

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
- **A line of presence for each scientist,** if L90 says later.

## Decisions this plan touches

- The polishing passes, then iterations on the room descriptions [ROOM-19]: this plan is those
  iterations.
- One layout file, read by the MUD and the app [ROOM-16]; the floor plan of 2026-10-27 [ROOM-25]:
  kept; only texts are added.
- A room is a place, never a tool: the reason for the recommended voice.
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
