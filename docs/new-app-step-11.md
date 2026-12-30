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

Approved and started on 2026-12-29. His answers are recorded; the one open card (L91) is on
the design page with pictures. Steps 0 and 1 are done: the guide is written, today's text is
on record as the original, and the field runs end to end on the entrance hall: the backend
serves it, the MUD prints it folded and in colour, the app's type has it. The app's pages show
nothing new until L91 is answered.

## In flight

Step 2: the page "Institute Descriptions" (the tool is written and has run).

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
- [ ] 2. The tool and the page
- [ ] 3. The first drafts of every room: drafted, reviewed, checked
- [ ] 4. The characters
- [ ] 5. Pass one to Andrew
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
