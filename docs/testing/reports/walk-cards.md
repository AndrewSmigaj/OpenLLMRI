# Report: the walk's five approved changes (2027-01-01)

Related: docs/plans/walk-cards.md (the plan), docs/walk-cards.md (the run log),
docs/testing/reports/new-app-step-12.md (the walk's report, which holds the route for
Andrew's walk), docs/design/design.md "The rooms" and "Rules for every screen" (ROOM-46,
ROOM-47, ROOM-48, APP-40, APP-41), docs/architecture/plan.md "The five changes approved on
the walk's cards: the plan" (the roadmap), docs/testing/walks/ (the walks)

The walk of the whole app put six things to Andrew on two cards (L97, L98). He answered
every part as recommended on 2027-01-01. Five of the six change what a screen shows, and
this plan built them that day, before his own walk. The sixth, dropping a left room's
requests, goes with the retirement of the old pages [APP-42]. All eight steps of the plan
are done.

Commits: `08fdfab` (the hall's line and map), `e6f6d5c` (the list and the note), `56435e9`
(doors). The whole run below is on `56435e9`.

## What changed, before and after

The pictures are in `screens/new-app/tour/cards/` (not in the repository); "before" is the
room's picture from the walk's fourth step, copied aside before anything was built.

| Change | Before | Built | Pictures |
|---|---|---|---|
| The entrance hall says what the MUD is [ROOM-47] | no page said it | one line above the map: the institute is also a text world, the terminal below walks the same rooms, and `connect guest` looks around | `before-01-entrance-hall-<size>.png`, `step1-hall-<size>.png` |
| The hall's map [ROOM-46] | fitted the height above the terminal; a room's name was 5.6 pixels tall at 1280 by 800 | drawn across the pane's width; a name is 13.2 pixels tall at 1600 by 900 and 9.8 at 1280 by 800; the pane scrolls to the rest of the building; a room chosen by the address is brought into view | `step4-hall-<size>-top.png`, `-bottom.png`, `-picked.png` |
| The observatory's list of sentences [APP-40] | every sentence of the capture until something was picked | the lens's own; when the lens holds fewer than its capture the count reads both, as "479 of 6505" | `room-list-part-<size>.png` in `screens/new-app/observatory/new/` |
| The note above the 3-D picture [APP-41] | cut with three dots; two letters left at 1280 | two parts, each whole or absent: all of it when it fits, else only its start ("layers 10–16"), else nothing; the hint and the box under "More" hold all of it | `step3-note-<size>.png`, `step3-note-<size>-filled.png` |
| Doors [ROOM-48] | a department listed the doors to its own rooms; rooms without a screen listed none; the hall's box named doors as plain words | every room's page lists all its doors as links, under the room's line; a room without a screen lists them after its line; the hall's box lists a chosen room's doors as links; the observatory, the lens workshop and the polysemy lab open theirs from the room's name in the bar | `step5-department-<size>.png`, `step5-corridor-<size>.png`, `step5-observatory-menu-<size>.png`, `step5-hall-box-<size>.png` |

**One thing was removed, as the plan listed it:** a department's own list of doors in its
left column. It held only the department's rooms that have a page. The list under the
room's line replaces it and holds every door, the corridor's included.

Where the code is: the hall's line and map in `pages/EntranceHall.tsx` and
`components/institute/FloorPlan.tsx`; the list's rule in `utils/sentenceList.ts`, used by
`hooks/useReadingData.ts` and `components/observatory/TablesPanel.tsx`; the note in
`components/observatory/SpacePanel.tsx`; doors in `utils/rooms.ts` (which rooms a room's
doors lead to, which rooms keep no header), `components/rooms/Doors.tsx`, and the four
places that show them (`components/rooms/RoomFrame.tsx`, `pages/RoomPage.tsx`,
`components/institute/RoomDetails.tsx`, `components/shell/TopBar.tsx`). The part that draws
the list of sentences is shared with the old Layers page and is not changed.

## Check decisions, as carried out

| Step | Decision | Carried out |
|---|---|---|
| 0, reading | none (reading) | done; the "before" pictures copied aside |
| 1, the hall's line | a unit test first; the hall's walk line; pictured | as decided |
| 2, the list of sentences | unit tests of the rule first; a walk line on a lens built on part of its capture; pictured | as decided: today's rule was first set in a function of its own, so the three new tests failed for the rule and not for a missing file |
| 3, the note | a walk line at both sizes, seen to fail first; a unit test; pictured | as decided; the third state (all of the note) was seen by hand, with the 3-D view filling the room |
| 4, the hall's map | a walk line: the pane's width, a name at least 9 pixels tall at 1280, the lowest room reached by scrolling; pictured | as decided; built right after the hall's line, before the list, since both are in the hall |
| 5, doors | unit tests of the rule for every room and of each place; walk lines; pictured | as decided: a stand-in that drew nothing was put in first, so 14 new tests failed for what was missing |
| 6, the whole run | every walk whole at both sizes on one commit; types, lint, the unit suite, the build; every room pictured again and looked at | as decided; see below |
| 7, the records | none (documents) | the near-quote scan, the pages' own check, each page read as built |

## What ran, with results

**Before each commit:** the app's types (`tsc -b`) and lint clean; the MUD's static gate
passed each time (its scripted-bot smoke was not run: it plays what these changes do not
touch). **The unit suite** on the last commit: 797 tests in 73 files, all passing. **The
build** passed (the script is 3,080 kB).

**Lines seen to fail first on the old code:** the map's line at all three windows; the
note's line at both sizes (the note was cut: 344 pixels of room at 1600, 24 at 1280); the
new unit tests of each step.

**The whole run, on commit `56435e9`,** the backend without the model, the MUD up, the
machine checked before each walk:

| Walk | Lines a size | 1600 by 900 | 1280 by 800 |
|---|---|---|---|
| The institute | 63 | 63 passed | 63 passed |
| The departments | 38 | 38 passed | 38 passed |
| The simulation rooms | 24 | 24 passed | 24 passed |
| The library | 18 | 18 passed | 18 passed |
| The descriptions | 31 | 31 passed | 31 passed |
| The lens workshop | 51 and 53 | 51 passed | 53 passed |
| The observatory | 68 | 68 passed | 68 passed |

No line failed and none was left out. The institute's walk has one line more than before
(a visitor goes from the entrance hall to the polysemy lab and back by doors alone, the
character following at each door) and its line on every room now also reads the doors
against the layout. The observatory's walk has two more (the note; the list on a lens built
on part of its capture).

**Requests refused** were the ones the walks ask for on purpose, the same as in the walk of
the whole app, and no others: the simulation rooms' three (a run, a scenario and a set that
do not exist); in the workshop the axes of a lens that has none (404), a validation the
walk itself breaks (its 500 is the walk's own reply; asked again afterwards, the backend
answered 200), and four a lens of designed values refuses by its kind (400). No walk
reported an error of the page's. The browser's log for the run holds no network failure,
and every error line in it is the browser's own line for a refused request: those above,
and a lens name that does not exist, which the observatory's walk asks for on purpose.

**What the walks measured.** The hall's map, with the header now a row taller: at 1600 by
900 it is 1,248 by 763 pixels, a name 13.2 pixels tall, and the pane scrolls 438 pixels; at
1280 by 800, 928 by 568, a name 9.8 pixels tall, scrolling 318. At 900 by 1000, below the
sizes the app is laid out for, a name is 5.8 pixels tall. The note: its start is 70 pixels
wide and the rest 647; the line has 344 pixels for it at 1600 (the start shows) and 24 at
1280 (nothing shows); with the 3-D view filling the room, 806 at 1600 (all of it) and 486
at 1280 (the start).

**Every room pictured again:** 56 pictures by the tour's script (23 rooms at two sizes,
the library twice, and the two old pages), none marked as not reaching its state.
Of these, the 46 pictures of rooms that go on the pictures page were looked at: the 23 at
1280 by 800 each at full size, the 23 at 1600 by 900 four to a sheet at half size, and the
entrance hall at 1600 also at full size. Every page with a header has its doors on one row
under its line (the department corridor's eight fit at 1280); the three rooms without a
header show the mark beside their name in the bar; nothing is cut or lies over anything
else. Not looked at: the library's two pictures as it opens, which stay on this computer
because the shelf names the authors of the papers written here (the picture at one section
is the one looked at); and the eight pictures of the old pages, which these changes do not
touch and which stay on the page as they were.

## Faults met on the way, with a verdict each

| What | Verdict |
|---|---|
| The new line on the list failed once at 1600 with "the charts are not drawn" | not the app's: the browser's log held no network error, the backend answered the two requests in 0.1 and 1.2 seconds, the machine's load was over 5 from other work; the line passed alone and in every later run, the whole run included |
| A guest was not let into the MUD | not the app's, and nothing of the MUD's changed: the MUD's database had recovered from an interrupted state in the hour the machine was short of memory, and the MUD's server still held the closed connection. The server was restarted through the MUD's own Makefile; the guest's lines then passed |
| The visitor's line in the lens workshop would have counted the room's name as a picker | a walk line changed to follow the page: the room's name is now a button whose name starts with "Lens"; the line leaves it out by its own name |

## What was not tested, and why

- **The doors' menu by keyboard alone.** The walks open it with a click. The menu is the
  kit's own popover, the one under the 3-D view's "More"; its keys were not walked here.
- **A window narrower than 1280 by 800.** The app is laid out for 1600 by 900 down to 1280
  by 800 [APP-39]. One measure was taken at 900 by 1000 (the map), nothing else.
- **The list's rule on a lens whose flows never arrive.** Then every sentence is listed, as
  before. A unit test holds it; no walk can make the flows fail to arrive.
- **The note of a legacy schema, or of a lens of three dimensions or fewer.** Their notes
  have other words for the second part and the same two parts; not walked.
- **All of the note, in a walk.** It shows only with the 3-D view filling the room; seen by
  hand at 1600, and pictured.
- **A researcher's view.** Live checks never log in as one.
- **The backend's and the MUD's own suites.** Neither was opened by this plan.
- **The hall's saved drawing opened in another program.** The walk reads its text, as
  before.

## Claude's own particulars

Each is beyond what the cards said, and is Andrew's to change.

1. **The order.** The hall's map was built right after the hall's line, before the list and
   the note, since both are in the hall and share its picture.
2. **The list's heading stays "Sentences".** A longer one ("Sentences in this lens") was
   built and pictured; at both sizes it pushed the count onto two lines, so it was dropped.
3. **Which sentences are a lens's own:** the ones its flows place. Every lens has them,
   legacy schemas too. A step read beside the lens keeps its sentences in the list.
4. **The note gives way by layout alone.** No code measures it: a part with no room wraps
   out of sight, the second part first.
5. **The hint and "More" hold the whole note,** the layers included (the hint held only
   the second part before).
6. **The map is at most 1.4 times its own size,** so it does not grow without end on a
   very wide window.
7. **A room chosen by the address is brought into view** on the map, since the building
   may not fit its pane; a room already in view does not move.
8. **Where the doors stand:** one row under the room's line, headed "Doors"; on a room
   without a screen, after the line that says so and above the link to the map, so the
   description still stands first.
9. **A door's look:** a dot in its room's colour, then the room's name; its hint is the
   room's one sentence. A door carries the capture and the lens chosen.
10. **The entrance hall's way outside** is listed among its doors as words, not a link.
11. **The three rooms with a menu** show a small drawn mark beside their name, and the
    menu closes when a door is taken.
12. **The header is one row taller** on every page that has one (about 20 pixels).

## Suggestions, none built

- **The doors' menu by keyboard,** as one more line of the institute's walk.
- **The two counts with a thousands mark** ("479 of 6,505"). The part that prints them is
  shared with the old Layers page, so it waits for the retirement.
- **The whole note in a walk,** by filling the room with the 3-D view in the note's line.
