# Run log: the new app, step 11 (the descriptions)

Related: docs/plans/new-app-step-11.md (the plan), docs/architecture/plan.md "The descriptions:
the plan" (the roadmap), docs/design/design.md "The app and its rooms" and "The AI scientists"
(the design), docs/architecture/one-mud.md (the institute's rooms in the MUD),
data/institute/GUIDE.md (how the institute's texts are written),
docs/testing/reports/new-app-step-11.md (the report, written at pass one)

## Read this first

The plan is `docs/plans/new-app-step-11.md`, approved by Andrew on 2026-12-29 by his answers in
the cards' forms, with changes (its first version is commit `89edacc`).

- **L87:** go ahead. The rooms were always meant to have descriptions: the institute is a MUD
  to be in and not only a tool to use, and being in it should feel good. The MUD's text for a
  room is colour formatted, the scheme left to Claude. The rooms' descriptions are drafted by an
  agent on Sonnet and reviewed by a second agent on Sonnet, which suggests improvements.
- **L88:** the voice sits between a pictured place and a plain account: informative, easy to
  read and to picture, without lingering or piling up prose, and with none of the mannerisms
  of AI writing.
- **L89:** not answered. He could not follow the card. It is asked again as L91, in plain
  words with pictures. Until L91 is answered the app's pages show nothing new.
- **L90:** as recommended: the greeter's and the seven guests' cards get their pass with the
  rooms; the 32 kept cards stay; no line about how a scientist looks until their minds.

It gives each of the 23 rooms a description of one paragraph beside its one line, in the layout
file; the MUD prints it on `look`, folded and in colour; a tool walks the MUD as a guest and
saves what is printed; a private page shows Andrew each room in walking order; passes go on
until he keeps everything.

**Open for this plan:** `data/institute/layout.yaml` (texts only: a `description` for each
room, and a summary reworded where the page lists it), `data/institute/roster/greeter.yaml` and
`guests.yaml` (texts, by his notes), a new `data/institute/GUIDE.md`. In the backend, one field
on the layout's room (`services/institute.py`) and its test. In the MUD,
`world/institute/build.py`, `typeclasses/institute/rooms.py` and
`tests/integration/test_institute.py`; the cards' and the boards' colours only if the pictures
show a clash. In the app, `types/institute.ts` now; the box beside the floor plan and the rooms
with no screen of their own only after L91. `scripts/render_institute.py`,
`docs/pages/build.py`, `docs/design/descriptions.md`. The `/app` skill's line.

**Agents:** two, one after the other and never together, both on Sonnet, by his answer to L87:
one drafts the rooms' descriptions, one reviews the drafts. This is a change from the plan as
first written, and from the usual rule here that texts are written in the main conversation;
it is his word. Each agent is told what it may read and changes no file but the one it is
given. Claude checks every draft against the layout before it is kept.

**Closed:** the Layers and Build pages and the forms only Build uses; hooks, settings, workflow
files and the Makefiles; the 32 kept cards; the floor plan itself (no name, size, door or
place changes). The model is not loaded: the backend runs with `LOAD_MODEL=0 JOB_WORKERS=2`
and is restarted whole after its change.

Texts are checked by reading them as printed. Walks are run when the machine is quiet (`mlock
status` and `uptime` first), under one hold a size; the app's files are not edited while a
walk runs; a failed walk line is checked against the browser's log for `net::ERR_` before it
is read as the app's. Pictures go in `screens/new-app/descriptions/` (not tracked) and on the
private pages.

## State

Approved and started on 2026-12-29. Steps 0 to 4 are done as far as they go without Andrew:
the guide is written, the text before this step is on record as the original, the field runs
from the layout file to the MUD's look in colour, every one of the 23 rooms has a first draft
(drafted and reviewed on Sonnet by his word, checked by Claude), and the page "Institute
Descriptions" (https://claude.ai/artifact/NYbz18AqUnCg9uH82Pyewr, slug
`ae798713-a38b-46ed-a038-c9805f84dc21`) holds every room and the eight draft cards for his
pass. No card of this plan is open: he reads the first pass at a time of his own, and the
drafts stand until then. On 2026-12-30, by his word, no description names its exits any
longer (ROOM-45). The two agents his answer allowed have run; no other agent may be started
without a new yes.

The app's part is built (L91, left to Claude's recommendation on 2026-12-29): the box beside
the floor plan shows the chosen room's description, and the rooms with no screen of their own
show theirs; pictured beside the screens as they were and walked at both sizes. A fault older
than this step, found while walking it (the app could pull the character back a room when
two walks came close together), was mended on 2026-12-30 by a plan of its own
(`docs/plans/following-mend.md`), at his answer to L93.

Step 5 is done: the pass is put to him, walked and reported
(`docs/testing/reports/new-app-step-11.md`). The MUD's containers are left up so the rooms
can be walked while the pass is read.

Not done in step 4: the seven guests' works are not read at their source. That takes a fetch
agent, which needs his yes (offered on the page: Haiku, roughly 0.1 to 0.2 million tokens, not
measured). What could be done by hand without an agent was done on 2026-12-29: the guests'
dates and the years of the works their cards cite, looked up in an encyclopedia's summaries
(the last entry has the table).

## In flight

Nothing. Step 6 begins when Andrew has read the texts and written under a room on the
descriptions' page, at a time of his own; no card asks for it. Also his: a yes or no to the
fetch agent. Each pass: read his
notes from the page's own store (`writing/descriptions--<a room's anchor>`), change the
texts, list the rooms he keeps in the page's source, run the layout's test, restart the MUD,
run the tool and the walk, build the page again. A changed text reaches the app's pages at
once (the layout's route reads the file each time); the layout fixture in the app's tests is
a copy of the reply as it stood on 2026-12-30 and need not follow the texts.

## Check decisions

Written before any code, from the plan's table.

| Step | Check decision |
|---|---|
| 0 | `none (reading and a document; the guide is checked by Andrew's first pass, and its list of mannerisms by the test of step 3)` |
| 1 | `unit (the backend's layout accepts a description and its route serves it; the real file still loads; in the MUD's integration tests a room with a description prints it folded at 78 with no line longer once the colour codes are taken out, a room without one prints today's line, the words seen are the description's own with nothing added or lost by the colours, a door's name said in the description carries the exits' colour and a name split over two lines is coloured on both, a hall with a description does not print the stairs' sentence twice and its stairs still answer, building again changes nothing)`; `capture (for the owner: the hall's look in the terminal, beside today's, at 1600 by 900 and 1280 by 800)`. The app's part, after L91: `unit (the box beside the floor plan shows the chosen room's description, a room with no screen shows its own, a room without a description shows what it shows today)` and its pictures |
| 2 | `e2e (the tool, with the MUD up, as a guest: reaches every room the layout names and reads every character the roster places, and stops with the room's name when it cannot)`; the page read by Claude before it is made |
| 3 | `unit (written first and seen to fail: every room in the real layout has a description that is not its summary, is one paragraph within the word limit, holds no command markup and none of the guide's listed words)`; each draft checked by Claude against the room's sheet of facts, one line a room in this log; `capture (for the owner: the page, each room with today's line, the draft and the look as printed)` |
| 4 | `capture (for the owner: the eight cards on the page)`; the roster's own tests |
| 5 | `e2e (a walk at both sizes: as a guest, look in the hall and in two other rooms prints the description in colour with no word broken across two rows of the terminal; no request refused; what the app's pages show by L91's answer; then the older walks whose rooms' texts are on screen, whole)` |
| 6 | each pass: step 3's unit test, the capture read again, `capture (for the owner)` |

No critic gate. The second agent of step 3 reviews drafts by Andrew's word and gives
suggestions, not a score.

## Checklist

- [x] 0. Reading and the guide
- [x] 1. The field, end to end, on one room (the app's pages wait for L91)
- [x] 2. The tool and the page
- [x] 3. The first drafts of every room: drafted, reviewed, checked
- [x] 4. The characters (the eight cards are on the page; their sources are not read at source: see State)
- [x] 5. Pass one to Andrew
- [x] The app's part (L91): the box beside the floor plan and the rooms with no screen of their own
- [x] The exits said once (his word, 2026-12-30): the 23 texts, the guide, the layout's test
- [ ] 6. His passes

## Entries

### 2026-12-29 21:28: his answers read; the plan revised

His four answers were read from the design page's forms. What they change, against the plan
as first written:

- **Colour.** The MUD's text for a room is colour formatted. The plan gains a paragraph on it
  and opens the room's look (`typeclasses/institute/rooms.py`). Colour is put on when the room
  is shown; the layout's text stays plain, so the app and an agent read plain words. The scheme
  is Claude's and is shown on the first pass.
- **Two agents for the rooms.** Step 3 was Claude writing every room in the conversation. It is
  now an agent on Sonnet drafting and a second agent on Sonnet reviewing. Claude's part: the
  guide, a sheet of facts for each room (its doors and their sides, who stands in it, what its
  screen shows, its commands), the check of every draft against that sheet, the reading as
  printed, and the choice of which suggestions go in, with the ones not taken listed. The Agent
  tool offers "Sonnet" without a version to pick; it runs the Sonnet current on this machine.
- **The voice.** Neither of the first two options but between them. The plan's four options
  and their samples are replaced by his wording as rules, with two samples of Claude's in it
  for the writer. The guide is to list the mannerisms of AI writing one by one, because a
  rule that only says "none" cannot be checked.
- **The card that could not be followed (L89).** Read back, it has three faults. It never says
  what is being asked. It uses names of Claude's for parts of the screen ("the map's panel",
  "a room with no page", "its one line") that Andrew has no way to know. It has no picture,
  though the question is where a thing appears on screen, and a change to the look of a screen
  is to be shown with the original beside the proposal. It is asked again as L91: the question
  first, in plain words, with five pictures (the hall with the box outlined; the box today and
  proposed; the lounge's page today and proposed). The proposed pictures are mock-ups drawn
  over the running app in the browser, with no change to the app's code. The page builder
  gained a line for a picture in a card (`<!-- picture: name.png | caption -->`), the pictures
  sent with the page and not kept in git.
- **The app's part waits.** The plan's step 1 built the app's two places with the field. They
  now wait for L91; the layout's route serves the description from step 1, so an agent reads
  it either way.
- **The characters:** as the plan had them.

New requirements: ROOM-41 (a description for every room), ROOM-42 (the voice), ROOM-43 (colour
in the MUD's text for a room), MUD-41 (the characters' pass, and no line about a scientist's
looks yet).

### 2026-12-29 21:52: step 0, the reading and the guide

**How the MUD shows a room, read at source** (the pinned image,
`/usr/src/evennia/evennia/objects/objects.py`). A look is a template: the name in bright cyan,
the description, the exits, the characters, the things. Evennia then takes every empty line
out, so the parts sit under one another with no gap. The institute's room
(`typeclasses/institute/rooms.py`) already supplies each part itself: the description with the
line on the room's commands under it, the people with their views, the board, the exits in the
layout's order.

**How the app's terminal draws colour** (`components/terminal/MUDTerminal.tsx`,
`utils/evenniaAnsi.ts`; read, not changed). It is green text on a dark ground at 12 pixels,
and it asks the MUD for its colour codes as typed and converts them itself. It converts the
sixteen basic colours only: a code from Evennia's 256-colour set would print as typed. Dark
grey on that ground cannot be read. So the scheme uses the sixteen codes and no grey. The
terminal is about 220 columns wide at 1600 and about 177 at 1280, and it breaks a longer line
in the middle of a word: today only the cold storage room's lists are that long. The cards and
the boards are folded at 78 already, so a look is folded there too.

**The tool came first.** The plan has `scripts/render_institute.py` in step 2. It was written
now, before the MUD's text changes, so that today's text is on record as the original:
`docs/testing/renders/institute-original.md` (plain) and `.json` (with the colour codes), 23
rooms and 40 cards, read whole. The tool has a small session of its own because the backend's
MUD client takes the colour codes out of what it reads; it uses the backend's own text
cleaner, layout and roster.

**The tool reads a reply up to the MUD's prompt.** Its first version took a reply to be over
when the MUD had sent nothing for 0.8 seconds. While the MUD's test suite was running on the
machine, a guest's login took longer than that, and the walk stopped at the first room having
read the welcome screen. The MUD ends every reply with a prompt, so the tool now waits for it
(30 seconds at most, then it stops and says which line had no answer).

**The layout has 23 rooms** (21 rooms and 2 corridors), not the 24 the plan said. Corrected in
the plan and above.

**No other MUD's builders' guide was read.** Fetching a page here runs through an agent, which
needs Andrew's yes. The guide's rules come from his answer on the voice and from the plan.

**The guide** is `data/institute/GUIDE.md`: a room's two texts; the voice in four points;
nine rules; the mannerisms to keep out; three samples; the colours; the cards; how a text is
changed. Claude's particulars in it, for the report:

1. The limits: three to five sentences, 12 to 90 words; a corridor one or two sentences and at
   most 40 words.
2. Sides are told as seen by someone coming in by the door nearest the entrance hall.
3. A door is said by the name of the room it leads to, written as the room is named, so the
   MUD can pick it out in colour.
4. Scientists on duty are never named in a description, because who is on duty changes; the
   greeter is, because it is always in the hall.
5. The mannerisms are in two lists: 48 words that the layout's test rejects, and eleven turns
   of phrase for a writer and a reviewer to look for.
6. A description names no command; the line under it does that.

Step 0's check decision is `none`. The guide is read by Andrew on the first pass.

### 2026-12-29 22:03: step 1, the field end to end on the entrance hall

**Built.**

- **The backend:** a room of the layout has a `description` (empty when the file gives none),
  and the layout's route serves it (`services/institute.py`).
- **The layout:** its heading says what a room's two texts are; the entrance hall has a
  description, the guide's first sample (Claude's; a draft, to be replaced in step 3).
- **The MUD's build:** a room's text is its description, as one line of plain words; a room
  without one gets its summary and notes as before. The stairs' sentence is not added to a
  description, which speaks of the stairs itself; `look stairs` and walking onto them answer
  as before.
- **The MUD's look** (`typeclasses/institute/rooms.py`): every part is folded at 78 characters
  as seen, colour codes counting for nothing; a list's later lines are set in by two spaces,
  and the cold storage room's groups by four. The names of the room's own doors are picked out
  wherever the description says them, whatever their case, each word coloured on its own so a
  name folded over two lines is coloured on both. The colours are named in one place at the
  top of the file.
- **The app:** the layout's type has the field. Five test helpers that build a room gained it,
  so that they compile. The copy of the layout's reply the tests use is the real reply of
  2026-12-28 and is typed loosely; it is copied again when the texts are kept.

**The colours, chosen on pictures of the app's terminal** (the hall, the library, the cold
storage room and a simulation room, at 1600 by 900 and at 1280 by 800):

| Part | Colour | Before |
|---|---|---|
| The room's name | bright cyan | the same |
| The description | the terminal's own green | the same |
| A door's name in the description | bright yellow | not marked |
| The exits' names | bright yellow | the terminal's green |
| The line on the room's commands | a darker green, its commands in bright white | the terminal's green, commands in bright white |
| The lists' labels | bright white | the same |

Looked at and not taken: the description in light grey (the cards and the boards are in the
terminal's green, and prose in two colours reads as two kinds of thing); an empty line
between the description and the lists (Evennia takes empty lines out of a look; keeping one
means the room carrying its own copy of Evennia's template; a suggestion for the pass). The
cards' and the boards' colours show no clash and are not changed.

**Claude's particulars, for the report.**

1. The two lines on a room's commands were reworded to fit one line of 78: a simulation
   room's "Every scenario in the library can be played from here: type scenarios to see them."
   lost its "from"; the library's "The shelf is laid out by field and area: type sections to
   see it, find <words> to search it." became "Type sections to see the shelf by field and
   area, find <words> to search it." Folded as they were, each left one or two words alone on
   a second line. Status: changed (waiting for a decision).
2. A door's name is picked out in a summary too, in a room that has no description yet.
3. The exits' line is written by the room itself now (it was Evennia's), so that it can be
   folded with its names in colour; its words are the same.

**Tests.** Six new ones in `tests/integration/test_institute.py` (`TestLook`), written before
the code and run against the old code: five failed; the sixth (building again keeps the
description) passes on the old code too, since it only says the build is steady. Three older
tests read a room's text and were brought to the new look: the hall's exits and a room's lists
are now read as seen (colour codes out, folded lines joined); the library's and a simulation
room's line on their commands by the new wording and colour; and the test that every room
holds its summary now accepts a description in its place. Two of those files
(`test_residents.py`, `test_library.py`) are outside the plan's list: they assert the look
this plan changes. One new test in the backend (`test_a_room_carries_a_description_beside_its_summary`).

**Checks.**

| Check | Result |
|---|---|
| The MUD's integration suite (`make -C mud test-int`) | 147 passed (141 and the six new) |
| `make -C mud lint`; `make -C mud verify SCENARIO=smoketest` | OK; "verify: gates + compose config + validate + probes + tests OK." |
| The backend's suite; `ruff`; `mypy` | 458 passed and one expected failure; clean; clean over 105 files (a first run during the suite showed three stale complaints that a second run did not) |
| The app: `tsc -b`, `eslint` on the touched files, the suite | clean; clean; 748 passed |
| The tool against a layout with a room the MUD lacks | stops: "could not reach Attic (attic): the MUD answered 'Entrance hall'"; writes nothing |
| The tool for real, as a guest | 23 rooms, 40 cards: `docs/testing/renders/institute.md` and `.json` |
| The telnet port | answers |

**Read as printed.** The hall, a simulation room, the library, the cold storage room and a
department's room were read in the app's terminal at both sizes and in the tool's file: no
word is broken across two rows; the cold storage room's lists, which ran past the terminal's
edge and broke inside names, now sit under their labels.

**Pictures** (`screens/new-app/descriptions/`, not tracked): `look-hall-1600-b.png`,
`look-hall-1280.png`, `look-library-1600.png`, `look-cold-storage-1600.png`,
`look-cold-storage-1280.png`, `look-sim-1280.png`; the original's hall and library in the
terminal are `original-hall-library-1600.png`, taken in the library's step.

**Not tested, and why.** The verify pass's scripted bot was not run: it plays Winter Survival,
which this step does not touch; the guest's walk is the live check of what changed. The app's
pages show nothing new, so no walk of the app was run; the older walks are run whole at pass
one (step 5).

**A slip, and the rule from it.** To run one test file I called the MUD's container with a
compose line of my own, without the MUD's own environment file. Compose took the database's
container for changed and made it again (the data is on its volume and was not touched); the
running server lost its connection, and a guest's login answered with an error until the
server was restarted. The MUD's tests are run through the Makefile's own targets, or with its
whole compose line.

### 2026-12-29 22:36: steps 2 to 4: the page, a first draft of every room, the characters' cards

**Step 2, the page. Built.**

- A fourth kind of page in `docs/pages/build.py`, `descriptions`, from
  `docs/design/descriptions.md`. A marker in the source is filled with a section for each
  room in walking order: its status, its one line, its description, and the room as the MUD
  printed it before this step (`docs/testing/renders/institute-original.json`) and prints it
  now (`institute.json`), drawn as terminal blocks in the app's terminal colours. The
  greeter's card sits under the entrance hall and the seven guests' cards under the cold
  storage room. One line of the source lists the rooms kept, each with its day; a room not
  listed reads "changed (waiting for a decision)", and one without a description
  "placeholder".
- Two small changes to the builder for every page: a page that cites no requirement drops
  the sentence about chips and the empty filter row, and every page carries a line saying
  what it is, which the artifact server asks for.
- The page was made as a private artifact once the drafts were in, with the same three
  capabilities the roster page declares (the note boxes need them).

**Step 2, checked.** The tool's walk had been checked in step 1's entry. The page was read
in the browser at 1600 by 900 before it was made: the top, the colours, a simulation room,
the hall, the review, the one-line table and a guest's card. Found and mended while reading:
terminal blocks wider than their box (ten of them, the original's unfolded lines; now
wrapped), an example sentence of a kept card that was not a real one (replaced by a sentence
from the card), and the two pictures of the app's terminal, which still showed step 1's text
(taken again after the drafts were in, cropped to the terminal). All four pages still build.

**Step 3, the test first.** `test_every_room_has_a_description_by_the_guide` in
`backend/tests/test_institute.py` holds every room of the real layout to the guide's rules a
test can check: a description that is not the summary, one paragraph on one line, 12 to 90
words in three to six sentences (a corridor up to 40 words in one or two), plain marks, and
none of the words the guide lists, which the test reads from the guide itself.
`test_the_guides_rules_catch_each_fault` shows each kind of fault caught on a made-up text.
Seen to fail before any text was written: 23 rooms at fault, 22 with no description and the
hall, step 1's sample, with six sentences against a limit of five.

**A change to the guide: three to six sentences** (it said five). The hall has seven doors
and needs six sentences to say where they are; the word limit is unchanged. Claude's; on
the page for his look.

**Step 3, how the drafts were made** (by his answer to L87).

1. Claude wrote a sheet of facts for each room from the layout, the MUD's code and the app's
   pages (`docs/scratchpad/institute_room_facts.py` writes `institute_room_facts.md`).
2. The writer, an agent on Sonnet, drafted all 23 from the guide and the sheet (77,974
   tokens).
3. Claude checked the drafts against the MUD's code and found four errors, all from the
   sheet and none from the writer: the sheet said anyone may play in a simulation room (the
   MUD lets only researchers play and start or stop the agent's runs; anyone lists and
   watches), it said a scaffold steers the agent (steering is another thing in this software;
   the design's glossary says a scaffold is text that guides how the agent reasons), it said
   the scientists will meet in the meeting room (a promise of what is not built), and it gave
   two departments no field. The sheet was corrected and the same writer sent back (88,824
   tokens in all); it also changed thirteen rooms from sizes in metres to plain shapes.
4. The reviewer, a second agent on Sonnet, was given only the guide and the drafts (77,690
   tokens). It would keep 12 rooms as drafted, suggested a small change in 11 and a rewrite
   of none, found none of the guide's listed words or turns of phrase, and left ten notes on
   the walk as a whole. Its file is `docs/scratchpad/institute_descriptions_review.md`; the
   writer's is `institute_descriptions_draft.md`. Neither agent changed any other file.
5. Claude weighed the review and put the texts into the layout file.

**The review: taken.** All eleven small changes. One wording for the simulation rooms' one
rule, the reviewer's two sentences, in all seven rooms. Claude's own, beside them: a gloss
from the design's glossary in three rooms (a lens in the lens workshop, the paradigm in the
meeting room, a scientist's view in the cold storage room), a comma in the department
corridor's list, "far wall" in the alignment simulation room, and Discordant studies no
longer says that it has no scientists and no studies, which would go out of date the day it
gets one (the guide's rule 7).

**The review: not taken.** Explaining item, node, k and held-out in the observatory and the
lens workshop (the rooms name what is on their screens; the words are the app's own, and
explaining each would double the text; put to Andrew on the page). Varying how the rooms
open and close (the reviewer itself advised keeping both: a door named last helps a reader
find the way out). Its question about colour was not an issue: only a room's own exits are
coloured.

**Claude's check of each text, against the sheet and the floor plan.**

| Room | Checked | Words, sentences |
|---|---|---|
| Entrance hall | the three simulation rooms on the left in order from the front door, the library right, the lounge at the left end of the far wall, the corridor in its middle; the stairs closed | 86, 6 |
| Public simulation room 1 | the furthest of the three from the front door; who may play as the MUD has it | 78, 5 |
| Public simulation room 2 | the middle one; the same rule | 73, 4 |
| Public simulation room 3 | nearest the front door; the same rule | 76, 4 |
| Library | the largest room (216 square metres against the hall's 172.8); the shelf by field and area, digests, search by title, author and notes, as the page has them | 64, 5 |
| Lounge | wide and shallow; its one door behind, toward the right | 40, 3 |
| Central corridor | 8 m long; the observatory left toward the far end, the studies room and the lens workshop right, the department corridor ahead | 33, 2 |
| Observatory | long and narrow; what its screen shows, in the app's words; opposite the lens workshop | 69, 4 |
| Lens workshop | the list beside the bench and the forms, as the room's page has them; the glossary's line on a lens; opposite the observatory | 74, 5 |
| Studies room | the board by department and what a study holds; its door near the corridor's end by the hall | 50, 3 |
| Meeting room | wide; says what it is set out for and promises no meeting; the glossary's line on the paradigm | 45, 3 |
| Scaffold studio | wide; the glossary's line on a scaffold; no tool promised | 38, 3 |
| Department corridor | the three doors behind; the five ahead in order from left to right | 39, 2 |
| Linguistics | its field in the library's words; the board's three columns; the lab left and the simulation room right in the far wall | 76, 4 |
| Polysemy lab | the word and its five senses as the capture has them; the one door | 57, 3 |
| Linguistics simulation room | small and shallow; the same rule | 64, 5 |
| General mechanistic interpretability | its field in the library's words; the simulation room in the middle of the far wall | 68, 4 |
| Mechanistic interpretability simulation room | wide and shallow; the same rule | 71, 5 |
| Cold storage room | narrow and deep; cards by department, search by name and by view, as the page has it; nobody can be woken | 63, 5 |
| Alignment | its field in the library's words; the simulation room in the middle of the far wall | 75, 4 |
| Alignment simulation room | wide and shallow; the same rule | 66, 5 |
| Discordant studies | the board and the door to its simulation room; nothing on who or what it holds | 38, 3 |
| Discordant studies simulation room | wide and shallow; the same rule | 65, 4 |

**Step 3, checked.**

| Check | Result |
|---|---|
| The layout's test, after the texts | passes; `tests/test_institute.py` 26 passed |
| The backend's whole suite | 460 passed, 1 expected failure (two tests more than before) |
| `ruff` on the backend, the tool, the builder and the sheet's script | nothing |
| The MUD's integration tests, with the texts in | 147, all passing |
| The MUD restarted and walked by the tool | 23 rooms and 40 cards; the longest printed line is 78; every room's printed text equals the file's; a room's own exits are yellow where its description names them |
| The backend's layout route | 23 rooms, 23 with a description, no problem reported; a changed text is served without a restart |
| The same in the app's terminal, by eye, at 1600 by 900 | the hall, the library and the cold storage room read as on the page, with no word broken across two rows; a third picture, of linguistics and the lab, came out empty (the terminal had folded) and was not taken again: step 5's walk covers it |

**Found while checking: a changed text reaches the MUD only when its server restarts.**
`make -C mud institute` alone, with the server running, wrote the new text and the screen
still showed the old one: the server keeps a room's text in memory. `make -C mud restart`
shows it. The guide's last section now gives the four steps in order (the test, the restart,
the tool, the page).

**Step 4, the characters.** The greeter's card and the seven guests' cards are on the page,
each as the MUD prints it, still drafts.

- The greeter's line on how it looks says "you", which the guide keeps out of the rooms'
  texts; a rewording is proposed on the page, nothing changed.
- The guests' dates and titles agree with what Claude knows. They were not read at their
  source: fetching a page runs through an agent, and an agent needs Andrew's yes. Offered on
  the page.
- The guide's word list run over all 40 cards: "you" in the greeter's line and in five kept
  cards' statements of belief, nothing else. The kept cards are closed to this step and are
  unchanged; whether the rule should hold for them is put to him.
- The roster's own tests pass with the suite above; no card's file changed.

**Put to Andrew on the page, all "changed (waiting for a decision)" or proposals:** the 23
drafts and the eight cards; the colours, with two things looked at and not done (the
description in light grey; an empty line between the description and the lists); the two
lines on a room's commands as reworded in step 1; four one-line texts Claude would reword
(the public simulation rooms, the library, the cold storage room, the scaffold studio), none
changed; six smaller choices (the hall naming its three simulation rooms one by one; the
simulation rooms sharing two sentences; six sentences allowed; furniture the layout does not
give; the simulation room's line saying "the library" for the scenario sets; the restart).

**Step 5, begun.** The page "Institute Descriptions" created (private). Card L92 added to the
design page, first in plain words, with a picture of the terminal and two sample texts: is
the voice right, and each room's word on the page. The design and plan pages updated; the
design's rooms section and change log, the roadmap's lines and the four requirements' built
state (ROOM-41, ROOM-42 and MUD-41 partly, ROOM-43 yes) brought in step.

**Not tested, and why.** The app's pages: nothing of them changed (L91). A walk at both
sizes with its lines kept in a file: step 5's, not yet run; the terminal was read by eye at
1600 by 900 only. The older walks whose rooms' texts are on screen: step 5's. The scripted
bot of the MUD's verify: it plays Winter Survival, which this step does not touch. Whether
the texts read well to Andrew: his pass.

### 2026-12-29 22:58: step 5, pass one put to Andrew, walked and reported

**The walk** (`docs/testing/walks/descriptions.js`). A visitor connects in the entrance hall,
drags the edge above the terminal up, walks into every room in the layout's order and looks.
What a room must print is worked out from the layout's route; the terminal is read as drawn,
each run of text with its colour. For each room: the rows under its name, joined by single
spaces, are the layout's description (so no word is broken across two rows); no row is longer
than 78; the exits listed are the layout's doors; a door's name is coloured in the
description wherever it stands, as in the exits, and nothing else is; the room's name is
coloured apart; the library and the simulation rooms have their one quieter line on their
commands and no other room has one. The plan asked for the hall and two other rooms; the walk
does all 23.

| Run | Result |
|---|---|
| 1600 by 900 | 25 lines, all ok |
| 1280 by 800 | 25 lines, all ok |
| A copy with three wrong expectations (the lounge's text, the library's coloured names, a 60-character limit in the central corridor) | each of the three failed and said what differed |

**The older walks, whole.** The first run of the library's walk failed at the visitor's
arrival: "the visitor was not let in", with the visitor standing in the hall. The browser's
log had no network error from that run. The cause is this step's: the three older walks
waited to see the MUD's line that lets a visitor in among the terminal's rows, and the hall's
look, ten rows now, fills the terminal as it opens, so the line is gone before it is read.
Each walk now reads the arrival from the line above the terminal, which names the room a
character stands in: the page's own state. The library's walk also expected the old wording
of the room's line on its commands; it expects the new wording and the room's description.

| Walk | 1600 by 900 | 1280 by 800 |
|---|---|---|
| The library | 18 of 18 | 18 of 18 |
| The simulation rooms | 24 of 24 | 24 of 24 |
| The departments and the lab | 37 of 37 | 37 of 37 |

The machine was quiet (load about 1) and the heavy slot was held for the walks.

**Records.** The report `docs/testing/reports/new-app-step-11.md`, as far as the first pass
(24 particulars of Claude's, what was not tested and why). The `/app` skill's OP-9: every
room's two texts by route, its command run as written. `docs/RECOMMENDATIONS.md`: five
observations and six suggestions. Pictures of the walk in
`screens/new-app/descriptions/walk/` (not tracked).

**Not tested, and why.** As the report lists: whether the texts read well (his pass); the
app's pages (L91); the guests' sources (an agent, his yes); the rules a test cannot check; a
researcher's look (read in the code); the terminal at the height it opens with.

### 2026-12-29 23:33: his word on the two open cards; the app's part begins

Neither card was answered in its form (both read empty). He answered in the conversation:

- **L92 and the notes under the rooms:** he will read the descriptions at a later time and is
  content with the first drafts until then. Step 6 waits for that; nothing in the texts
  changes meanwhile, and every room stays "changed (waiting for a decision)".
- **L91:** he left what else was open to Claude's recommendation where Claude judges it worth
  doing. His message did not name the card. Claude reads it as covering L91, the one design
  question still open in this plan, and builds the recommended option: the description in
  the box beside the floor plan and on the pages of the rooms with no screen of their own;
  the working rooms' screens stay as they are. If he meant otherwise, the change is three
  small files and comes out the same way it went in.
- **The fetch agent for the guests' sources** was the other thing asked. An agent needs his
  plain yes naming it, and this message does not name it, so none is started. It is asked
  again in plain words when this part is reported.

The check decision for the app's part was written with step 1's: `unit (the box beside the
floor plan shows the chosen room's description, a room with no screen shows its own, a room
without a description shows what it shows today)` and its pictures; step 5's walk gains the
lines for what the app's pages show.

### 2026-12-29 23:52: the app's part built, pictured and walked; a fault found and put to him

**Built** (three files of the app, a few lines each):

- `components/institute/RoomDetails.tsx`: the chosen room's description in grey, under its
  one sentence and above where it opens.
- `pages/RoomPage.tsx`: a room with no page (a place in the MUD only, a corridor) shows its
  description above the line its page had.
- `components/rooms/RoomPlaceholder.tsx`: a room still to build shows its description above
  its placeholder; its one sentence stays in the header.
- A room without a description shows what it showed before, in all three.
- `test/instituteReplies.ts`: the layout's part copied again from the real reply (it differs
  from the copy of 2026-12-28 only by the 23 descriptions; checked field by field).

**The check, as decided** (`unit`, and its pictures):

| Test (in `pages/rooms.test.tsx`) | Before the change | After |
|---|---|---|
| The box shows the chosen room's description under its sentence, and only when it has one | failed: no such text | passes |
| A room with no screen shows its description above its line (a place, a corridor, a room still to build) | failed: no such text | passes |
| A room without a description shows what it showed; a working room's page shows none | passed (a guard, not a new behaviour) | passes |

The whole app suite: 751 tests pass (748 and these three). `tsc`, `eslint` and the
production build are clean.

**Pictures** (`screens/new-app/descriptions/app/`, not tracked; on the pictures page): the
box with the observatory chosen, the lounge, the central corridor and the meeting room, each
before and after at 1600 by 900 and 1280 by 800. "Before" is the same page with the
descriptions withheld from the layout's reply, which the third test shows to be the screen as
it was. They match the mock-ups of the card.

**The walk** (`docs/testing/walks/descriptions.js`), four lines more a size, after the
visitor has left: the box shows the description under the sentence for four rooms; each of
the four rooms with no screen shows its description above its line, and the meeting room
above its placeholder; none of the 18 working rooms' pages shows a description; nothing was
refused.

| Run | Lines |
|---|---|
| 1600 by 900, first run | 27 of 29: two terminal lines failed, "the character is not in Department corridor" |
| 1600 by 900, after the walk's wait was mended | 29 of 29 |
| 1280 by 800 | 29 of 29 |
| The library's walk (it goes in through the box), 1600 and 1280 | 18 of 18 and 18 of 18 |

**The two failed lines, and what they found.** The browser's log had no network error. Both
came where the walk leaves a department's simulation room through the department into the
corridor. Two causes, one in the walk and one in the app:

1. The walk's own: it waited for the dock's line to contain "· Linguistics " and so took
   "Linguistics simulation room" for "Linguistics". It typed its second walk before the first
   had happened. The wait now matches the room's name whole. The same loose test stands in
   the three older walks, where no route passes from a room into one whose name begins the
   same way; they are left as they are and noted in `docs/RECOMMENDATIONS.md`.
2. The app's, older than this step: when two walks reach the app close together, it can pull
   the character back. The app opens the page of the room walked into; its other rule moves
   the character to a page that was chosen; when the second walk lands before the first
   page's opening has settled, that rule finds the page on the first room and the character
   in the second, and sends the character back. Measured with a probe
   (`.playwright-mcp/descriptions-race-probe.js`, not tracked): 0 of 22 on a quiet machine
   with the walks about 10 ms apart; 3 of 6 with the page's script slowed eight times, the
   dock reading Linguistics, Department corridor, Linguistics within half a second. The
   cause is in `pages/MUDApp.tsx`, which this plan does not open: nothing is changed, and it
   is put to him as L93 with the mend proposed.

**The guests' cards against a reference, by hand** (no agent; the second reading of his
message). The guests' dates and the years of the works their cards cite, looked up in the
summaries of an encyclopedia (Wikipedia's), which is a reference and not the works
themselves:

| What | Agrees | Not confirmed |
|---|---|---|
| The seven guests' dates | 7 of 7 (Plato's as "c. 428 to 423" to "348 or 347 BC") | none |
| The years of the 16 works cited | 12 | 4: the Cratylus (the summary gives a period, no year), The Library of Babel and Lovelace's notes (no year in the summary), The Anathema of Zos (no article) |

Two titles are printed differently there: "The Book of Pleasure (Self-Love): Psychology of
Ecstasy" (the card has "The Psychology of Ecstasy"), and "The Focus of Life: The Mutterings
of AOS" (the card has "AAOS"). Neither card is changed: which printing is the book's own is a
question for the source. What each card says a work argues is not checked by this at all.

**Records.** The design (the rooms' section, the change log, the new requirement ROOM-44,
card L91 closed and card L93 put), the roadmap, the report's new part, the pictures page,
`docs/RECOMMENDATIONS.md`.

**Not tested, and why.** The box at window sizes other than the two (not a target). A
researcher's view of these pages (they do not differ by role; read in the code). The app's
fault in L93 beyond the probe (it is his to decide). The three older walks' loose wait (no
route of theirs meets it; changing a walk without running it whole would prove nothing).
The simulation rooms', the departments', the observatory's and the workshop's walks were not
run again: none of their pages or files changed.

### 2026-12-30 00:02: the app's part committed, pushed and on the pages

Commit `2696f6b`, pushed. Before it: the documents' checker (only the 25 older `quotes:`
lines; marks and citations whole), the near-quote scan (one comment in the walk reworded,
its sized copies remade), and the MUD's verify pass (gates, compose config, validate, probes
and tests OK; its scripted-bot smoke not run: it plays a scenario, which this change does
not touch).

The four private pages updated: the design (the card on where the app shows a description
gone, L93 added, its five old pictures removed), the roadmap, the descriptions' page (a new
section "On the app's pages" with four pictures), and the pictures page (a new first
section, eleven pictures, each looked at first).

Left of this plan: step 6, his passes. Waiting for him: L92 and his notes under the rooms,
L93, and a yes or no on the fetch agent for the guests' sources.

### 2026-12-30 07:33: his two answers read; the exits said once

His answers were read from the design page's forms. The descriptions' page holds no note
of his yet.

- **The first pass (L92).** He had already said that he reads the texts at a time of his own.
  The card should not have gone on asking, so it comes off the design page, and no pass over
  the prose is made now. One thing he asks for now: a description must not name the room's
  exits one by one when the line of exits under it names them again. It may say in general
  words how many doors there are and what kind of rooms are behind them. He also asked why
  the review had not caught it.
- **Why the review had not caught it.** The fault was in the guide, which is Claude's. Its
  voice said a description tells where the doors lead, its rule 5 and its three samples named
  the doors, and the reviewer was given only the guide and the drafts. It found the hall's
  door names exact and advised keeping the doors as each room's last sentence. Claude read
  the same texts as printed and passed them. A reviewer held to a brief cannot see a fault
  the brief asks for; a second reader should also read cold, with no guide in hand.
- **The fault in the app (L93):** mend it now, as a small step of its own. It gets a short
  plan and a run log of its own.

**The check decision, for the exits' rule.** What can break: a text that still names an
exit; a text that falls outside the guide's limits once its sentence on the door is gone; the
MUD still printing the old text; a picture or a page still showing it.

- `unit`: the layout's test gains the rule in `faults_of` (a description names none of the
  rooms its own doors lead to, matched as whole words in any case, the way the MUD matches
  them), with a case in the test of the rules. It is shown to fail on the texts as they
  stand, before any is changed.
- The guide's fewest sentences for a room go from three to two, since the sentence on the
  door was often the third; the test's limit goes with it.
- `capture`: the MUD restarted, `scripts/render_institute.py` run, every room read as printed.
- `walk`: `docs/testing/walks/descriptions.js` whole at both sizes, once, after the mend of
  L93: it walks every room, so one walk covers both changes.
- Pictures are taken again wherever a page shows a text that changed.

No change to the MUD's code. It goes on colouring an exit's name wherever a description says
one, which by the new rule is only the stairs in the hall.

### 2026-12-30 08:15: the exits said once: built, read, walked

**The test first.** With the rule in the layout's test and the texts as they stood, the test
failed for 23 rooms of 23: every description named at least one of its own exits. After the
texts were changed the file passes (26 tests), and the backend's suite whole (460 passed, one
expected failure).

**The texts.** All 23, changed only where they named an exit. In fourteen rooms the last
sentence went, or the clause on the door. The hall now gives its doors by number and side.
The two corridors say where they run and how many rooms open off each side. The four
department rooms say a door, or two, in the far wall and what kind of room is behind. The
simulation rooms no longer name their department; the room's own name, printed above, does.
The lounge keeps where its one door stands and drops where it leads.

**The guide.** The voice's first point no longer asks for where the doors lead; rule 5 is
now the rule that the exits are said once; the three samples are rewritten; a room may have
two sentences; the table of colours and the steps for changing a text say the same.

**Read as printed.** The MUD restarted, `scripts/render_institute.py` run, all 23 looks read
in `docs/testing/renders/institute.md`: no exit named in any description, the exits once in
their own line. The app's fixture of the layout was copied again from the backend's reply; it
differs from the last copy in the 23 descriptions only.

**Walked.** `docs/testing/walks/descriptions.js` whole, 31 lines a size (the 29 of this plan
and two of the mend's), all passing at 1600 by 900 and at 1280 by 800, nothing refused, no
console errors. The MUD's verify pass is OK and its integration tests pass (147).

**Pictures.** The app's pictures were taken again by `.playwright-mcp/descriptions-app-pictures.js`
and cut with the boxes the first cuts used; the terminal's pictures are cut from the walk's
own, to the terminal's rows. Each was looked at.

**Pages.** All four built again and sent: design `1798647500-eee1` (the two cards gone, the
card's picture removed), plan `1798647502-8541`, "Institute Descriptions" `1798647504-3675`
(a new first section on the exits, five pictures replaced), pictures `1798647516-03bf` (the
descriptions' section, eight pictures replaced).

**Not tested.** Whether the reworded sentences read well: his to say, when he reads. The
rules a test cannot check, in the reworded sentences (sides and counts of doors): checked by
hand against the list of doors and the texts they replace, which gave the sides.
