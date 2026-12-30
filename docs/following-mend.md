# Run log: the app following the character, a mend

Related: docs/plans/following-mend.md (the plan), docs/design/design.md "The app and its
rooms" (ARCH-12, ROOM-9), docs/new-app-step-11.md (the step whose walk found the fault),
docs/testing/reports/following-mend.md (the report, written at the end)

## Read this first

The plan is `docs/plans/following-mend.md`, approved by Andrew's answer to L93 on 2026-12-30:
mend the fault now, as a small step of its own. Open: `frontend/src/pages/MUDApp.tsx`,
`frontend/src/utils/rooms.ts` with `rooms.test.ts`, a new `frontend/src/pages/MUDApp.test.tsx`,
and the walk `docs/testing/walks/descriptions.js`. Everything else is closed. No agents. The
backend runs without the model. The app's files are not edited while a walk or the suite runs.

## State

Built, walked and reported on 2026-12-30. Closed.

## In flight

Nothing.

## Checklist

- [x] 1. Tests first, then the mend
- [x] 2. The walk and the records

## Entries

### 2026-12-30 07:42: planned; step 1's check decision

The plan is written from the code as read today (the shell, the rule, the router). The design
differs from the card's sketch in one thing, set out in the plan: a page once walked into is
still the reader's choice when it is reached by going back or forward.

**Check decision, step 1.** What can break: the fault itself (the character sent back after
two walks close together); and the three things the rule must go on doing: a chosen page
moves the character, back and forward move it, logging in on a room's page moves it.

- `unit`, the rule (`rooms.test.ts`): a page the shell opened by following is no choice,
  whatever room the character is in by then; going back or forward to such a page is a choice;
  a chosen page moves the character as before.
- `unit`, the shell (`MUDApp.test.tsx`, new; the terminal, the event stream and the
  institute's data replaced): the MUD names a room with a page and then a corridor before the
  page shows, and no line sending the character back is sent; the same with a second room
  that has a page; a page chosen by the reader still sends the character; going back to a
  page walked into sends the character. The first two are shown failing before the mend.
- Then the app's types, lint, whole suite and build.

### 2026-12-30 08:15: step 1 done; step 2's check decision as carried out; the walk

**Step 1, the tests before the mend.** Three failed, as meant. The rule's test: a page of the
app's own making, with the character elsewhere, still named a room to send it to. The
shell's two: with the MUD naming the library and then the lounge before the library's page
showed, and with the MUD naming the observatory just as the library's page showed, the shell
sent the line that takes the character back to the library. The shell's other two tests (a
page the reader chooses; going back to a page once walked into) passed before the mend, as
they should: they guard what must not change.

**The mend.** `goFor` takes how the page came to change and names no room for a page the app
has just opened itself. The shell reads that from the change of page alone: the mark the
shell already puts on its own navigations, and the router's word for back and forward. No
state was added. After it: the two files' 29 tests pass, the types and the lint are clean,
the app's suite passes whole (67 files, 756 tests), and the app builds.

**The test of going back, shown to bite.** With the shell made to forget back and forward
(the card's sketch of the mend), that test failed; put right, it passes.

**Step 2, the walk's two lines.** The first writing of the slowed line waited for the dock
to name the first room before typing the second walk. Run with the mend taken out, it
passed 12 pairs of 12: it could not catch the fault. Tightened to type the two walks with
no wait between, as the probe of 2026-12-29 had in effect done, it failed 5 pairs of 12
with the mend out, each time with the character back in the department. With the mend in,
the walk passes whole at both sizes: 31 lines a size, 12 pairs of 12 at each, and the
browser's back taking the character to the page gone back to.

**Check decision, step 2, as carried out.** `e2e`: the descriptions' walk whole at 1600 by
900 and 1280 by 800 on a quiet machine (load about 1.6, no other session's heavy job), with
the two lines; the slowed line shown failing once with the mend out.

**Other suites.** The backend's suite (460 passed, one expected failure), the MUD's verify
pass (OK) and its integration tests (147, OK) were run for the day's commits; none is
touched by the mend. The simulation rooms', the departments', the library's, the
observatory's and the lens workshop's walks were not run again: each passes through the
shell, but none types two walks without a wait, and the rule is unchanged for a single walk
(the shell's tests and the descriptions' walk, which walks 23 rooms one at a time, show it).

**Not tested, and why.** A machine slow in itself and not by the browser's tool: none to
hand. Other window sizes: not targets. A researcher's account: the rule does not branch on
the role. The old Layers and Build pages: they do not follow the character. A change of
page by a `show` command arriving in the same moment as a walk: read in the code (it
carries no mark, so it counts as chosen, as before), not walked.
