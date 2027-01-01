# The five changes approved on the walk's two cards (L97, L98)

Related: docs/plans/new-app-step-12.md (the walk's plan, which raised the cards),
docs/new-app-step-12.md (its run log), docs/testing/reports/new-app-step-12.md (its report),
docs/testing/critics/whole-app-cold-reader.md (the reader's list), docs/design/design.md "The
rooms" and "Rules for every screen" (the design), docs/architecture/plan.md "The five changes
approved on the walk's cards: the plan" (the roadmap)

**Status: planned on 2027-01-01; nothing is built.** The changes themselves are approved (his
answers to L97 and L98 of the same day). This plan is how they are built and checked.

## Context

The walk of the whole app mended the small faults it found and put what was more than a small
mend to Andrew as two cards. He answered both on 2027-01-01, every part as recommended. Five
parts change the app; the sixth (a left room's requests, L97.3) goes with the retirement of
the old pages, as he chose.

None of the five is a small mend under L95: each changes what a screen shows, by design. Each
is now approved, so each is built here, with its check decided before any code. They are
built before Andrew's own walk, so that he walks the app as he approved it.

## The five changes

Each entry says what is there now, what it becomes, where, and which particulars are
Claude's.

### 1. The entrance hall says what the MUD is (L98.2)

- **Now (as built):** the bar says "MUD", and no page says what that is.
- **Becomes:** one line in the entrance hall, above the map, in the card's words: "The
  institute is also a text world, a MUD. The terminal below walks these same rooms: type
  connect guest to look around."
- **Where:** `frontend/src/pages/EntranceHall.tsx`.
- **Claude's:** it stands between the paragraph on how the building is laid out and the map;
  `connect guest` is set as something to type.

### 2. The hall's map is drawn across the pane's full width (L98.1)

- **Now (as built):** the drawing fits the height left above the terminal, so the whole
  building shows without scrolling. At 1280 by 800 it is 528 pixels wide in a pane of 928,
  and a room's name is 5.6 pixels tall; at 1600 by 900, 6.9.
- **Becomes:** the drawing is as wide as the pane, its height follows its shape, and the pane
  scrolls down to the rest of the building.
- **Where:** `frontend/src/components/institute/FloorPlan.tsx`,
  `frontend/src/pages/EntranceHall.tsx`.
- **Claude's:** the drawing's widest size stays as it is (1.4 times its own size). The
  card's sizes for the names (9.8 and 13.2 pixels) were worked out for the pane's whole
  width; the pane's own margin takes about 0.3 of a pixel off them. The walk measures what is
  drawn.
- **A sentence of the design changes with it:** that the whole building shows without
  scrolling [ROOM-28] gives way to the new rule [ROOM-46].

### 3. With nothing picked, the list of sentences holds the lens's own (L97.1)

- **Now (as built):** the list at the lower right of the observatory holds every sentence of
  the capture until a node or a flow is picked. On a lens built on 100 of a capture's 499
  sentences it counts 499.
- **Becomes:** it holds the lens's own sentences, and those of a step read through the lens.
  Its heading gives both counts when they differ, as "100 of 499".
- **Where:** `frontend/src/hooks/useReadingData.ts` (the rule),
  `frontend/src/components/observatory/TablesPanel.tsx` (the heading). The polysemy lab shows
  the same, since it is the same body.
- **Claude's:** when the lens holds every sentence, the heading stays as it is today.

### 4. The note above the 3-D picture gives way whole (L97.2)

- **Now (as built):** the note is one piece of text, cut with three dots where the line
  ends. At 1600 wide about half of it shows; at 1280, two letters.
- **Becomes:** the note is in two parts, its start ("layers 10–16") and the rest. The rest
  shows only when all of it fits; the start shows only when all of it fits; otherwise
  nothing shows. The whole note stays in the hint and in the box that "More" opens.
- **Where:** `frontend/src/components/observatory/SpacePanel.tsx`.
- **Claude's:** it is done by layout alone (a box one line high, whose parts drop out of
  sight when they do not fit), with no code that measures.

### 5. Every room's page lists its doors, as links (L98.3)

- **Now (as built):** a department's page lists the doors to its own rooms that have a page;
  the hall's box for a room chosen on the map lists its doors as plain names; a room without
  a screen lists none.
- **Becomes:** one rule gives a room's doors, from the layout's own list, in the layout's
  order. One part draws them as links, each to the room's address with the chosen capture
  and lens carried along:
  - in the header of every room's page, under the room's line;
  - on the page of a room without a screen, under its description;
  - for the observatory, the lens workshop and the polysemy lab, which keep no header, in a
    small menu that opens from the room's name in the bar;
  - in the hall's box for the room chosen on the map, where the names become links.
- **Where:** `frontend/src/utils/rooms.ts` (the rule), a new
  `frontend/src/components/rooms/Doors.tsx`, `components/rooms/RoomFrame.tsx`,
  `pages/RoomPage.tsx`, `components/shell/TopBar.tsx`, `components/institute/RoomDetails.tsx`,
  `pages/Department.tsx`.
- **One thing goes, on purpose:** a department's own list of doors in its left column. The
  header's list replaces it and holds more: the same doors, and the one back to the
  corridor. Nothing else is removed.
- **Claude's:** the entrance hall's door to outside is listed in words, not as a link. A
  door's link does what choosing any room in the app does today: the page opens, and a
  character in the MUD walks there.

## What it opens

- The app's source outside the frozen pages: the files named above and their tests.
- The walk scripts under `docs/testing/walks/`; pictures under `screens/new-app/tour/`.
- This plan's run log and report, the two documents and the pages.
- **Closed:** the backend; the MUD; the Layers and Build pages and the forms only Build uses;
  hooks, settings, workflow files, the Makefiles and other config; every room's text; the
  floor plan's own file (only how the hall draws it changes).
- **The model is not loaded.** No capture and no agent run.
- **Agents:** none.

## Steps

0. **Reading.** The files named; the walk lines that touch the hall's map, a department's
   doors, the 3-D line and the list, so that each line that must follow a change is known
   before the change. The "before" pictures copied aside.
1. **The hall's line** (L98.2).
2. **The list of sentences** (L97.1).
3. **The note above the 3-D picture** (L97.2).
4. **The hall's map** (L98.1).
5. **Doors** (L98.3).
6. **The whole run:** every walk whole at both window sizes on one commit, and every room
   pictured again, each picture looked at.
7. **The records:** the report with each change before and after; the route for Andrew's
   walk brought up to date; the documents and the pages.

## Check decisions

| Step | Check decision |
|---|---|
| 0 | `none (reading)` |
| 1 | `unit` (the line is on the hall's page, above the map; written first and seen to fail); `e2e` (the hall's line of the institute's walk reads it); `capture (for the owner)` |
| 2 | `unit` (the rule: a lens on part of a capture lists its own sentences, a read step's are kept, a narrowed view is as before; the heading's two counts; written first and seen to fail); `e2e` (a walk line on a lens built on part of its capture, found from the backend's own lists, and named as not run when the capture has none); `capture (for the owner)` |
| 3 | `e2e` (a walk line at both sizes: each part of the note that shows is whole, and what shows is what the line's width allows; seen to fail on today's code at 1280); `unit` (the hint holds the whole note); `capture (for the owner)` |
| 4 | `e2e` (a walk line: the drawing is as wide as the pane allows, a room's name is at least 9 pixels tall at 1280, and the lowest room is reached by scrolling; seen to fail on today's code); `capture (for the owner)` |
| 5 | `unit` (the rule for every room of the layout's fixture; the header, the page of a room without a screen, the bar's menu, the hall's box; written first and seen to fail); `e2e` (every room's page lists the layout's doors for it, each a link to its address; a visitor goes from the hall to the polysemy lab and back by doors alone, the character following; the bar stays on one line with nothing cut at both sizes, with a visitor's chip and without); `capture (for the owner)` |
| 6 | `e2e (every walk whole at both sizes on one commit)`, with the app's types, lint, unit suite and build; `capture (for the owner: every room again)` |
| 7 | `none (documents)`; the near-quote scan and the pages' check |

A failed walk line is read by the standing order: the browser's log for a network error
first, then the line alone, then timed against the backend, then sampled.

## Where the new files go

Names are Claude's.

- `docs/plans/walk-cards.md` (this plan), `docs/walk-cards.md` (its run log, when it starts),
  `docs/testing/reports/walk-cards.md`
- `frontend/src/components/rooms/Doors.tsx` and its test beside it
- other tests beside what they test, in the app's own test files
- pictures in `screens/new-app/tour/`; the "before" ones kept in `screens/new-app/tour/cards/`

## How sure

| What | How sure | It rests on | What would raise it |
|---|---|---|---|
| The hall's line is one line in one file | 95% | `EntranceHall.tsx` read: the paragraph and the map are siblings | Step 1 |
| The list's rule is a small change in one place | 90% | `useReadingData.ts` read: the lens's own items are already at hand there, and the list is already narrowed by them in a narrowed view | Step 2's unit test |
| A walk can show the list on a lens built on part of a capture | 60% | The only such lenses known are among the throwaway ones Andrew is about to remove. The line looks for one and says so when there is none; the unit test holds the rule either way | Looking through the captures' lenses in step 0 |
| The note can give way whole by layout alone | 80% | The line is a row with the note as its last, flexible part; a one-line box that wraps is a known way. Not tried in this row | Step 3, first at 1280 |
| The map reads at the pane's width | 85% | `FloorPlan.tsx` read: the drawing already scales from one box; only the box's rule changes. Clicks on rooms lower down rely on the walks scrolling to them | Step 4's walk line, then the institute's and the library's walks |
| One rule for doors serves every place | 85% | The layout's list of doors is already read in two places (the map, the hall's box) | Step 5's unit tests |
| The bar keeps to one line with the menu on the room's name | 70% | The bar was tight at 1280 and was mended in the walk; a mark that the name opens a menu adds a few pixels | Step 5, first at 1280 with a visitor's chip |
| The other rooms keep working | 85% | Every change has its test first; step 6 runs every walk whole | Step 6 |

The weakest links are the bar at 1280 and the walk line for the list. If the bar cannot hold
the menu's mark, the name alone opens the menu, with its hint saying so. The list's rule is
held by its unit test whether or not a lens on part of a capture is there to walk.

## Verification

At the plan's end, on one commit: the app's types, lint, unit suite and build; all seven
walks whole at both sizes on a quiet machine with the MUD up; every room pictured again and
every picture looked at; the report with each change before and after, what was not tested
and why.

## What this plan will not test, known now

- **A researcher's view.** Live checks never log in as a researcher.
- **The backend's and the MUD's suites.** Neither is opened; the MUD's static gate runs
  before each commit of code.
- **Windows smaller than 1280 by 800** [APP-39].
- **A second cold reader.** None is allowed; Andrew's walk is the review.

## Decisions this plan touches

- His answers of 2027-01-01 to L97 and L98, each part as recommended: the five changes
  [ROOM-46, ROOM-47, ROOM-48, APP-40, APP-41]; a left room's requests go with the retirement
  [APP-42].
- The whole building showing without scrolling [ROOM-28]: replaced for the hall's map by
  ROOM-46.
- The app is laid out for ordinary desktop screens [APP-39]: the two window sizes.
- The Layers and Build pages are frozen until the retirement: kept; none of the five
  touches them.
- A description does not name its room's exits [ROOM-45]: kept; the doors are listed beside
  the description, not in it.
- Agents are the main users of every tool [LENS-59]: a room's doors are already in the
  layout's route, so nothing is added for them.

## Not in this plan

A left room's requests (with the retirement); the retirement itself; the ten points of the
reader's list that were parked; any room's text; the MUD's welcome screen; a key for the
map's colours, and the other suggestions in the walk's report.
