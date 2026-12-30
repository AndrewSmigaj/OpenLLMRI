# Report: the app following the character, a mend

Related: docs/plans/following-mend.md (the plan), docs/following-mend.md (the run log),
docs/testing/walks/descriptions.js (the walk), docs/design/design.md "The app and its rooms"
(ARCH-12, ROOM-9), docs/architecture/plan.md (the roadmap)

2026-12-30. Approved that day by Andrew's answer to L93 (mend it now, as a small step of its
own), planned, built and walked the same day. No agent ran. The model was never loaded.
Status of the result: **as designed (a fault mended)**. Nothing on screen changed.

## What was wrong

Two walks typed close together could end with the character pulled back into the first
room. The app notes a walk at once but shows the room's page a moment later, and a second
rule sends the character to whatever page is shown when the page changes. When the second
walk was noted before the first page showed, that rule found the page on the first room and
the character in the second, and sent the character back.

## What changed

- `frontend/src/utils/rooms.ts`: the rule (`goFor`) is told how the page came to change, and
  names no room for a page the app has just opened itself.
- `frontend/src/pages/MUDApp.tsx`: the shell passes that on, read from the change of page
  alone. A few lines.
- `frontend/src/utils/rooms.test.ts` and a new `frontend/src/pages/MUDApp.test.tsx`: the
  tests below.
- `docs/testing/walks/descriptions.js`: two lines.

## What ran, with results

| Check | Result |
|---|---|
| The rule's test, before the mend | failed, as meant |
| The shell's two tests of the fault, before the mend | failed, as meant: the shell sent the line that takes the character back |
| The same three, after | pass |
| The shell's tests of a chosen page and of going back | pass before and after; the second fails if the shell forgets back and forward (tried) |
| The app's types, lint, whole suite, build | clean; 67 files, 756 tests passed; built |
| The walk's slowed line with the mend out | failed: 5 pairs of walks in 12 ended with the character pulled back |
| The walk whole, with the mend, 1600 by 900 | 31 of 31; 12 pairs of 12 ended in the second room |
| The walk whole, with the mend, 1280 by 800 | 31 of 31; 12 pairs of 12 |
| The backend's suite; the MUD's verify pass; its integration tests | 460 passed, one expected failure; OK; 147, OK (none touched by the mend) |

## Particulars decided while building, Claude's to answer for

1. **Going back or forward to a page once walked into still moves the character.** The
   card's sketch of the mend would have stopped that, since the mark it relied on stays on
   the entry in the browser's history. The router says when a change of page is a going
   back or forward, and that counts as the reader's choice.
2. **The MUD's `open` counts as the app's own change of page**, as a walk does: it carries
   the same mark. The character is already in that room, so nothing was sent before either.
3. **The shell has a test file of its own now**, with the terminal, the top bar and the
   institute's data replaced. It hears what the MUD would say and records what the shell
   sends.
4. **The walk's first slowed line could not catch the fault**, and was tightened after a run
   with the mend out showed so. The lesson is in `docs/RECOMMENDATIONS.md`.
5. **The two lines live in the descriptions' walk**, the walk that found the fault. The walk
   of the whole app (the new app's step 12) should carry them over.

## What was NOT tested, and why

- **The other rooms' walks** (the simulation rooms', the departments', the library's, the
  observatory's, the lens workshop's): not run again. Each passes through the shell, but
  none types two walks without a wait, and for a single walk the rule is unchanged, which
  the shell's tests and the descriptions' walk of 23 rooms show.
- **A machine slow in itself**, and not by the browser's tool: none to hand.
- **Other window sizes** than the two: not targets.
- **A researcher's account:** the rule does not branch on the role (read in the code).
- **The old Layers and Build pages:** they do not follow the character.
- **A `show` command arriving in the same moment as a walk:** read in the code, not walked.
  It carries no mark, so it counts as chosen, as before.

## For Andrew

Nothing to decide. To try it: in the app's terminal, as a guest, paste two room names one
after the other from a room where both lead on (for example `linguistics` then `department
corridor` from the linguistics simulation room); the character ends in the second room.
