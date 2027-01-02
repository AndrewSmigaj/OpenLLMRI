# Run log: the walk's five approved changes (cards L97, L98)

Related: docs/plans/walk-cards.md (the plan), docs/architecture/plan.md "The five changes
approved on the walk's cards: the plan" (the roadmap), docs/design/design.md "The rooms" and
"Rules for every screen" (the design), docs/new-app-step-12.md (the walk's run log, which
raised the cards), docs/testing/walks/ (the walks), docs/testing/reports/walk-cards.md (this
plan's report, written at its records step)

## Read this first

The plan is `docs/plans/walk-cards.md` (commit `8a039c9`). The five changes themselves were
approved by Andrew on 2027-01-01 by his answers on the walk's two cards (L97, L98), every part as
recommended; he gave the go-ahead to build them by the plan on the same day, in chat.

The five, each with its requirement:

1. The entrance hall says what the MUD is, in one line above the map [ROOM-47].
2. With nothing picked, the observatory's list of sentences holds the lens's own, with the
   capture's count beside when the two differ [APP-40].
3. The note above the 3-D picture shows whole when it fits, else only its start, else nothing
   [APP-41].
4. The hall's map is drawn across the pane's full width, and the pane scrolls [ROOM-46].
5. Every room's page lists its doors as links; the observatory, the lens workshop and the
   polysemy lab have theirs in a small menu on the room's name in the bar [ROOM-48].

**One thing is removed on purpose:** a department's own list of doors in its left column.
The list under the room's line replaces it and adds the door back to the corridor.

**Not here:** a left room's requests [APP-42], which go with the retirement.

**Open for this plan:** the app's source outside the frozen pages, for the five changes and
their tests (the files the plan names); the walk scripts under `docs/testing/walks/`;
pictures under `screens/new-app/tour/` (not tracked); this run log and the report; the two
documents and the pages.

**Closed:** the backend (`backend/src/`); the MUD (`mud/`); the Layers and Build pages
(`pages/LayersWorkspace.tsx`, `pages/BuildWorkspace.tsx`) and the forms only Build uses
(`LensForm`, `LayerPreview`, `LensTune`, `LensVersions`, `MassMeanForm`); hooks, settings,
workflow files, the Makefiles and other config; every room's text; the floor plan's own
file. The model is not loaded: the backend runs with `LOAD_MODEL=0 JOB_WORKERS=2`.

**Agents:** none.

**How each step goes.** The check decision is written here before any code. A unit test for
a change is written first and seen to fail. A change that shows on a screen is pictured
before and after, the "before" picture copied aside first. The app's files are not edited
while a walk or a suite runs. Walks are run when the machine is quiet, under one hold a
session; a failed line is read by the standing order (the browser's log for a network error,
then the line alone, then timed against the backend, then sampled). Live checks log in as a
guest, never as a researcher. No page text may hold the two words the walks find the
terminal's own line by.

## State

Started on 2027-01-01. Done: the reading, the hall's line on the MUD and the hall's map (built out of the plan's order, right after the line: see the entry of 16:09). Also done: the list of sentences, the note above the 3-D picture, and doors: all five changes are built. Left: the whole run and the records.

## In flight

Step 6, the whole run: every walk whole at both sizes on one commit, on a calm machine.

## Checklist

- [x] 0. Reading: the files, the walk lines that must follow each change, the "before"
  pictures copied aside
- [x] 1. The hall's line on the MUD (L98.2)
- [x] 2. The list of sentences (L97.1)
- [x] 3. The note above the 3-D picture (L97.2)
- [x] 4. The hall's map across the pane's full width (L98.1)
- [x] 5. Doors as links on every room's page (L98.3)
- [ ] 6. The whole run: every walk whole at both sizes on one commit; every room pictured
  again and looked at
- [ ] 7. The records: the report, the route for Andrew's walk brought up to date, the
  documents, the pages

## Entries

### 2027-01-01 16:02 PST: started; step 0, the check decision

**Check decision for step 0: `none (reading)`.** Nothing is changed in this step. It reads
the files the plan names and the walks' lines, and ends with three lists written here: the
walk lines that must follow each change, the pictures copied aside, and whether any lens
built on part of its capture exists for the list's walk line.

### 2027-01-01 16:06 PST: step 0, the reading (done)

Nothing was changed. Read: `pages/EntranceHall.tsx`, `components/institute/FloorPlan.tsx` and
`RoomDetails.tsx`, `pages/RoomPage.tsx`, `components/rooms/RoomFrame.tsx`,
`components/shell/TopBar.tsx`, `utils/rooms.ts`, `pages/Department.tsx`,
`hooks/useReadingData.ts` and `useReadingLists.ts`, `components/observatory/TablesPanel.tsx`
and `SpacePanel.tsx`, `components/FilteredWordDisplay.tsx`; and the walks' lines on the hall,
the doors, the list and the bar.

**The walk lines that must follow each change**

| Change | Lines that change | Lines added |
|---|---|---|
| The hall's line | none | the institute walk's line on the hall's map reads it |
| The list of sentences | none (the observatory walk's line on every sentence opens a lens that holds its whole capture) | one line in the observatory's walk, on a lens built on part of its capture |
| The note above the 3-D picture | none (no line reads the note today) | one line in the observatory's walk, at both sizes |
| The hall's map | the observatory walk's line "the hall's map fits the window" (three window sizes) asserts that the pane does not scroll: it is rewritten to the new rule | none |
| Doors | the departments' walk reads a department's doors from the left column's list, in two lines (the doors, and the door from linguistics into the lab): both follow to the list under the room's line, with the layout's doors as what is expected | the institute walk: every room's page lists the layout's doors as links; a visitor goes from the hall to the lab and back by doors alone; the hall's box lists links |

Lines that click a room on the map (the institute's and the library's walks) rely on the
browser scrolling to what it clicks; they are run after the map's change.

**What the bar's check needs.** The institute's walk finds the room's name in the bar by its
hint and compares the name's text with the layout's. The name keeps its hint, and the mark
that it opens a menu is drawn, not typed, so its text stays the name.

**A lens built on part of its capture exists among the kept ones.** From the backend's own
lists: `friend-foe-t1` on the agent run `session_b629b6c5` holds 479 items of the capture's
6,505 rows, and the observatory's walk already opens it. So the list's walk line can run
without the throwaway lenses (the plan held this at 60%; it is now about 90%). The other
lenses on part of a capture are the throwaway `walk-…` ones (100 of 499), two legacy
schemas on the same agent run, and mass-mean lenses, which the observatory does not read.

**The "before" pictures.** 46 pictures of the tour (every room at both sizes, as the fourth step of
the walk took them) are copied to `screens/new-app/tour/cards/` as `before-<name>`. The two
pictures of the library as it opens are left out: they name the author of the two papers
and stay where they are.

**Particulars settled in the reading (Claude's).**

- The list's own count. The part that draws the list already prints "n of m" when it is
  given a total; the old Layers page shares that part, so it is left as it is and only what
  the observatory hands it changes.
- Which items are the lens's own. The flows' item paths: every lens has them, legacy schemas
  too, and they arrive with the charts. While they have not arrived the list is as today.
- A room without a screen lists its doors after the line that says it has no page, above
  the link back to the map, so the description still stands first.

### 2027-01-01 16:08 PST: step 1, the check decision (before any code)

**Check decision for step 1: `unit`, `e2e`, `capture (for the owner)`.**

- `unit`: in the rooms' page tests, the hall shows the line, it stands after the paragraph on
  the building and before the map, and `connect guest` is set apart as something to type.
  Written first and seen to fail.
- `e2e`: the institute walk's line on the hall's map reads the line on the page.
- `capture (for the owner)`: the hall pictured at both sizes, beside the "before" picture.

The line's words are the card's. It does not hold the two words the walks find the
terminal's own line by.

### 2027-01-01 16:09 PST: step 1, the hall's line (built and checked; committed with the map)

- **Built:** one paragraph in `pages/EntranceHall.tsx`, between the paragraph on the building
  and the map, in the card's words; `connect guest` is set apart the way the simulation
  rooms set a line to type.
- **`unit`:** the new test in `pages/rooms.test.tsx` failed first (the line was not on the
  page) and passes now; the file's 33 tests pass.
- **`e2e`:** the institute walk's line on the hall now reads the line's words and that it
  ends above the map; run alone at both sizes, it passes.
- **`capture (for the owner)`:** `screens/new-app/tour/cards/step1-hall-1600.png` and
  `-1280.png`, both looked at; the "before" pictures are `before-01-entrance-hall-…`.

**Found, and the order changed for it.** The line takes two rows of height from the map. At
1280 by 800 the map then reaches its smallest height and the pane scrolls a little, so the
observatory walk's old line "the hall's map fits the window" would fail between this step
and the map's. The map's step (4 in the plan) is therefore built next, before the list and
the note, and the two are committed one after the other. What is built does not change,
only the order.

### 2027-01-01 16:09 PST: step 4, the hall's map: the check decision (before any code)

**Check decision: `e2e`, `unit` (one small rule), `capture (for the owner)`.**

- `e2e`: the observatory walk's line on the hall's map is rewritten to the new rule and
  seen to fail on today's code before the change. At 1600 by 900, 1280 by 800 and 900 by
  1000: the drawing is as wide as the pane's own width allows (or 1.4 times its own size,
  whichever is less), to a pixel; it keeps its shape; when the building does not fit, the
  pane scrolls and the lowest room is brought into view by scrolling; nothing scrolls
  sideways. At 1600 and 1280 a room's name is drawn at least 9 pixels tall (the size of its
  letters as drawn, the measure the card used).
- `unit`: a room chosen by the address is scrolled into view when the page opens (added
  because the building no longer fits: a link that picks a room low on the map would
  otherwise open with the chosen room out of sight). Written first and seen to fail.
- `capture (for the owner)`: the hall at both sizes, at the top and scrolled to the bottom.
- After the change, the lines that click rooms on the map are run: the institute walk's two
  lines on the hall and the library walk's first line.

The plan's wording "at least 9 pixels tall at 1280" is kept; the third window (900 wide) is
below the sizes the app is laid out for [APP-39], so there only the width, the shape and
the scrolling are checked.

### 2027-01-01 16:16 PST: step 4, the hall's map (built and checked)

- **The walk line first.** The observatory walk's line on the map was rewritten to the new
  rule and run on the code as it stood: it failed at all three windows (the drawing did not
  keep the pane's width and its own shape together), as it should.
- **Built:** `components/institute/FloorPlan.tsx` draws the plan as wide as the box it is
  given, up to 1.4 times its own size, with the height its shape makes;
  `pages/EntranceHall.tsx` no longer gives the map the height left over, so the pane
  scrolls. The room chosen is brought into view when it changes, so a link that picks a room
  low on the map opens with it in sight (a room already in view does not move).
- **`e2e`:** the rewritten line passes at all three windows. What it measured: at 1600 by
  900 the drawing is 1,248 by 763 pixels in a pane 1,248 wide, a room's name 13.2 pixels
  tall, the pane scrolling 417 pixels; at 1280 by 800, 928 by 568, a name 9.8 pixels tall,
  scrolling 297; at 900 by 1000, 548 by 335, a name 5.8 pixels tall, no scrolling (below
  the sizes the app is laid out for). The two name sizes are the card's own numbers.
- **`unit`:** the new test (a room chosen by the address is asked to come into view, and
  so is one chosen by a click) failed first and passes; the file's 34 tests pass.
- **The lines that click rooms on the map,** run alone at both sizes after the change: the
  institute walk's two lines on the hall and its line that carries the chosen capture
  through the hall; the library walk's line that goes in from the map. All pass.
- **`capture (for the owner)`:** `screens/new-app/tour/cards/step4-hall-<size>-top.png`,
  `-bottom.png` and `-picked.png` (opened with the lowest room picked: the pane opens
  scrolled to it). Looked at: 1280 top, bottom and picked; 1600 top.
- **The app's types and lint** are clean for the changed files; the MUD's static gate ran
  before the commit and passed (its scripted-bot smoke was not run: it plays what this
  change does not touch).

Not tested: a window narrower than 1280 beyond the one measure above; the saved SVG opened
in another program (the walk reads its text and its note, as before).

### 2027-01-01 16:15 PST: step 2, the list of sentences: the check decision (before any code)

**Check decision: `unit`, `e2e`, `capture (for the owner)`.**

- `unit`: the rule, as a function on its own (which sentences the list holds): a lens on
  part of its capture lists its own sentences; a read step's are kept beside them; a
  narrowed view holds the kept ones, as before; while the lens's items are not known, every
  sentence is listed, as before. And what the list's line says: both counts and whose
  sentences they are when the lens holds fewer than the capture, and the line as today when
  it holds them all or the view is narrowed. Written first and seen to fail.
- `e2e`: one new line in the observatory's walk, on the kept lens `friend-foe-t1` (479 items
  of the agent run's rows): with nothing picked the list's count reads the lens's items "of"
  the capture's sentences, both numbers taken from the backend's own lists; and the lens
  that holds its whole capture still reads as before (the walk's line on every sentence).
  If the capture has no such lens the line says "not run".
- `capture (for the owner)`: the list on that lens, at both sizes.

A particular of Claude's, beyond the card: when the two counts differ the heading says
whose sentences they are ("Sentences in this lens"), since "479 of 6,505" beside the plain
word could be read as 479 loaded so far. When the lens holds every sentence the heading is
as today.

### 2027-01-01 16:22 PST: step 2, the list of sentences (built and checked)

- **The unit tests first.** Today's rule was first set in a function of its own
  (`utils/sentenceList.ts`) and the eight new tests run against it: the three for the new
  rule failed (a lens on part of its capture, a read step kept beside it, the second count),
  the five "as before" passed. Then the rule was changed, and all pass.
- **Built:** `listedSentences` and `captureCount` in `utils/sentenceList.ts`;
  `hooks/useReadingData.ts` lists by the rule, the lens's own items being those its flows
  place; `components/observatory/TablesPanel.tsx` hands the list the capture's count when
  the lens holds fewer. The part that draws the list is not changed.
- **`e2e`:** the new line in the observatory's walk finds the lens in the backend's lists
  (`friend-foe-t1`: 479 items; its capture: 6,505 sentences) and reads "479 of 6505" on the
  list with nothing picked; the line on a lens that holds its whole capture ("every
  sentence in Members") still passes. Both at both sizes. On the first run the new line
  failed at 1600 with "the charts are not drawn": the browser's log had no network error,
  the backend answered the run's two requests in 0.1 and 1.2 seconds, the machine's load
  was over 5 from other sessions, and the line passed alone and then in both later runs.
  Read as the slow first draw of a 40 MB capture on a busy machine, not as the app's.
- **`capture (for the owner)`:** `screens/new-app/tour/cards/step2-list-1600.png` and
  `-1280.png`, both looked at.

**A particular tried and dropped.** The longer heading ("Sentences in this lens") was
built and pictured: at both sizes it pushed the count onto two lines ("479 of" above
"6505"). The heading stays "Sentences", as the card had it; the count alone says it, and
the bar beside the capture's name gives the same 6,505.

Not tested: the rule on a lens whose flows never arrive (then every sentence is listed, as
before: held by the unit test alone); the polysemy lab, which shares the body (its preset's
lens holds its whole capture, so its list reads as before).

### 2027-01-01 16:22 PST: step 3, the note above the 3-D picture: the check decision (before any code)

**Check decision: `e2e`, `unit`, `capture (for the owner)`.**

- `e2e`: one new line in the observatory's walk, at both sizes, on the tank lens with
  layers 10 to 16 in view: every part of the note that shows is whole (nothing cut, no
  three dots), and what shows is what the line's own width allows (the start and the rest
  when both fit; the start alone when only it fits; nothing when it does not). Seen to
  fail on today's code before the change.
- `unit`: the hint holds the whole note (the layers and the rest), and so does the box
  that "More" opens; the note is in two parts. Written first and seen to fail.
- `capture (for the owner)`: the 3-D line at both sizes.

### 2027-01-01 16:27 PST: step 3, the note above the 3-D picture (built and checked)

- **The walk line first.** The new line ran on the code as it stood and failed at both
  sizes: the note was cut (344 pixels of room at 1600, 24 at 1280).
- **The unit test first.** It failed (the note was one piece); it passes now, and the
  file's 10 tests pass.
- **Built:** in `components/observatory/SpacePanel.tsx` the note is a box one line high
  with two parts, its start ("layers 10–16") and the rest. A part that does not fit wraps
  out of sight, the rest first and then the start; an empty first part, a line tall, lets
  the start wrap as well. No code measures anything. The hint and the box that "More"
  opens hold the whole note, the layers included (the hint held only the rest before).
- **`e2e`:** the line passes at both sizes. What it measured: the start is 70 pixels wide
  and the rest 647. At 1600 by 900 the line has 344 pixels for the note: the start shows,
  whole. At 1280 by 800 it has 24: nothing shows.
- **The third state, seen by hand:** with the 3-D view filling the room at 1600 the line
  has 806 pixels and the whole note shows; at 1280, filled, 486 pixels and the start alone.
- **`capture (for the owner)`:** `screens/new-app/tour/cards/step3-note-<size>.png` and
  `-filled.png`; looked at: 1600, 1280 and 1600 filled.

Not tested: the note of a legacy schema or of a lens of three dimensions or fewer (other
words for the rest, the same two parts); the whole note in the walk itself (it is seen only
with the view filling the room, by hand).

### 2027-01-01 16:28 PST: steps 2 and 3 committed and pushed

`08fdfab` (the hall's line and map) and `e6f6d5c` (the list and the note) are on
`origin/main`. Before each commit: the app's types and lint clean for the changed files,
and the MUD's static gate passing.

### 2027-01-01 16:28 PST: step 5, doors: the check decision (before any code)

**Check decision: `unit`, `e2e`, `capture (for the owner)`.**

- `unit`, each written first and seen to fail:
  - the rule (`doorsOf` in `utils/rooms.ts`), on the real layout's fixture: every room's
    doors are the rooms on the other side of its doors, in the order the layout lists
    them; a door is listed from both its sides; every room has a door; a name the layout
    does not hold has none;
  - the part that draws them (`components/rooms/Doors.tsx`): each door is a link to its
    room's address with the chosen capture and lens carried along and a page's own keys
    left behind; a room without a page is a link too; the entrance hall's door to outside
    is words, not a link;
  - the places: under the room's line in the header of a room's page; on the page of a
    room without a screen, after its line; in the hall's box, where the names are links;
    in the bar, where the name of the observatory, the lens workshop and a lab opens a
    menu with them and any other room's name opens none;
  - the removal: a department's left column has no list of doors.
- `e2e`: the institute's walk: every room's page lists the layout's doors for it, each a
  link to its address (in the bar's menu for the three rooms that keep no header); the
  hall's box lists links; a visitor goes from the hall to the polysemy lab and back by
  doors alone, the character following; the bar stays on one line with nothing cut at
  both sizes, with a visitor's chip and without (the lines that read the bar already do
  this for every room: they are run again). The departments' walk: its two lines that
  used the left column's list follow to the list under the room's line.
- `capture (for the owner)`: a department, a room without a screen, the observatory with
  its menu open, and the hall's box, at both sizes.

**Particulars of Claude's, for the report.** The list is one row under the room's sentence,
headed "Doors". The three rooms with a menu show a small drawn mark beside their name. A
link's hint is the room's one sentence. The menu closes when a door is taken.

### 2027-01-01 16:52 PST: step 5, doors (built and checked)

- **The unit tests first.** The two rules were first set apart as they stood (`doorsOf`,
  `isWorkbench` in `utils/rooms.ts`) and a stand-in put for the doors' part that drew what
  the pages drew (nothing): of the new tests 14 failed (no page listed doors as links, the
  bar's name opened nothing, the department still had its own list) and those that hold
  today's rule passed. After the build all pass.
- **Built:**
  - `components/rooms/Doors.tsx`: a room's doors as a list of links, each to its room's
    address with the capture and the lens carried along, its hint the room's one sentence,
    a dot in the room's colour before it; the entrance's way outside is words. `DoorsLine`
    is the list on one line after the word "Doors".
  - Under the room's line in the header of every page that has one
    (`components/rooms/RoomFrame.tsx`).
  - On the page of a room without a screen, after its line and above the link to the map
    (`pages/RoomPage.tsx`).
  - In the hall's box, where the names were plain (`components/institute/RoomDetails.tsx`).
  - In the bar, for the observatory, the lens workshop and a lab: the room's name is a
    button with a small drawn mark, and opens a menu with the doors
    (`components/shell/TopBar.tsx`); the menu closes when a door is taken.
  - **Removed, as the plan says:** a department's own list of doors in its left column
    (`pages/Department.tsx`). It held only the department's rooms with a page; the list
    under the room's line holds every door, the corridor's included.
- **`unit`:** 88 tests in the five files; the whole suite is 797 tests in 73 files, all
  passing; the app's types and lint clean.
- **`e2e`, at 1600 by 900 and 1280 by 800, the MUD up:**
  - the institute's walk: each of the 23 rooms' pages lists the layout's doors, in its
    order, each a link to that room's address with the capture and the lens carried along
    (read in the bar's menu for the three rooms without a header), the bar on one line
    with nothing cut: 23 of 23 at both sizes;
  - the hall's box lists a chosen room's doors as links to their addresses: ok, ok;
  - a visitor in the observatory and in the lens workshop: pickers off, nothing that
    writes, the bar on one line with nothing cut, with the visitor's chip: ok at both;
  - a visitor went by doors alone, the character following at every door: entrance hall,
    central corridor, department corridor, linguistics, polysemy lab, and back the same
    way: ok, ok;
  - the departments' walk: its doors line for three departments and the lab's line (the
    door from linguistics opens the lab's own view): ok at both sizes;
  - the descriptions' walk: its three lines on pages (the box, a room without a screen, a
    working room) and nothing refused: ok at both sizes.
- **`capture (for the owner)`:** `screens/new-app/tour/cards/step5-department-<size>.png`,
  `step5-corridor-<size>.png`, `step5-observatory-menu-<size>.png`,
  `step5-hall-box-<size>.png`; looked at: all four at 1280, the hall's box and the
  observatory's menu at 1600.

**A walk line changed to follow the page.** The visitor's line counted the bar's controls
whose name starts with "Capture", "Lens" or "Choose" as the pickers; in the lens workshop
the room's name is now a button whose name starts with "Lens". The line leaves that button
out by its own name.

**The MUD, not the app.** On the first run the guest was not let in. The MUD's log said
its connection to its database was closed: the database had recovered from an interrupted
state at 14:15 PST (the hour the machine was short of memory), and the MUD's server had not
used its connection since. The server was restarted through the MUD's own Makefile
(`make -C mud restart`); the guest's lines then passed at both sizes. Nothing of the MUD's
was changed.

Not tested here, left for the whole run: every other line of every walk with the header one
row taller (about 20 pixels on every page that has a header); the doors' menu by keyboard
alone; a window narrower than 1280.
