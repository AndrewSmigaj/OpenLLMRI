# The app following the character: a mend

Related: docs/architecture/plan.md (the roadmap), docs/design/design.md "The app and its rooms"
(the design: ARCH-12, ROOM-9), docs/new-app-step-11.md (the run log of the step whose walk
found the fault), docs/RECOMMENDATIONS.md (the entry of 2026-12-29 on the fault),
docs/following-mend.md (this plan's run log)

**Status:** approved by Andrew on 2026-12-30: his answer to L93 is to mend it now, as a small
step of its own. Nothing else in the app is opened by that answer.

## Context

Rooms move both ways [ARCH-12]: the app's page follows the character as it walks in the MUD,
and choosing a room's page moves the character there. On 2026-12-29 the descriptions' walk
showed that two walks typed close together can end with the character pulled back into the
first room. With the browser's script slowed eight times it happened in 3 rounds of 6; on a
quiet machine in 0 of 22.

What is known, from reading `frontend/src/pages/MUDApp.tsx`, `frontend/src/utils/rooms.ts` and
the router's own code (React Router 7.8.2):

- When the MUD says the character entered a room, the shell notes the room at once and asks
  the router to open that room's page. The router makes every change of page a transition,
  which React is free to show later than the note.
- A second rule runs whenever the page shown changes: if the page's room is not the
  character's room, the character is sent to the page's room (`goFor`). It cannot tell a page
  the reader chose from a page the shell opened itself.
- So when a second walk is noted before the first walk's page shows, the rule finds the page
  on the first room and the character in the second, and sends the character back. The second
  room may have a page or not (a corridor): both were seen.

## The mend, designed

- The shell already marks a change of page that it makes itself, by following the character
  or at the MUD's `open` (`walked`, in the navigation's state). The rule leaves such a page
  alone: `goFor` is told how the page came to change.
- One thing beyond the card's sketch, Claude's: that mark stays on the entry in the browser's
  history. Left at that, going back or forward to a page once walked into would stop moving
  the character there, which it does today. The router says when a change of page is a going
  back or forward, and that counts as the reader's choice, as it does now.
- No list and no timing: whether a change of page was the shell's own is read from that
  change alone.

Nothing on screen is meant to change. Status word for the result: **as designed (a fault
mended)**.

## What this plan opens, and what it does not

- **Open:** `frontend/src/pages/MUDApp.tsx`, `frontend/src/utils/rooms.ts` and its test
  `rooms.test.ts`, a new test of the shell `frontend/src/pages/MUDApp.test.tsx`, and the walk
  `docs/testing/walks/descriptions.js`.
- **Closed:** the backend and the MUD; the Build and Layers pages and the forms only Build
  uses; hooks, settings and workflow files. No agents. The model is not loaded.

## Steps

1. **Tests first, then the mend.** The rule's cases; a test of the shell with the terminal
   and its data replaced, in which the MUD names two rooms before the page shows. Each is
   shown failing before the mend. Then the mend, the app's types, lint, suite and build.
2. **The walk and the records.** Two new lines in the descriptions' walk, then the walk whole
   at both window sizes; the report, the roadmap, the design document, the pages.

## Check decisions

| Step | Check decision |
|---|---|
| 1 | `unit (rooms.test.ts: a page the shell opened by following is no choice, whatever room the character is in by then; going back or forward to such a page is a choice; a chosen page moves the character as before. MUDApp.test.tsx: the MUD names a room with a page and then a corridor before the page shows, and no line sending the character back is sent; a second room with a page, the same; a page chosen by the reader still sends the character; going back to a page walked into sends the character. The first two shown failing once before the mend)` |
| 2 | `e2e (the descriptions' walk whole at 1600 by 900 and 1280 by 800 on a quiet machine, with two new lines: two walks typed close together with the page's script slowed eight times end in the second room, six rounds; the browser's back to a room walked into takes the character there)` |

No critic gate and no capture for the owner: nothing on screen changes.

## How sure

| What | How sure | What it rests on | What would raise it |
|---|---|---|---|
| The cause is the one described | 90% | the shell's and the rule's code read; the router's code read (`startTransition` around every change of page); the probe's samples of 2026-12-29 | the shell's test failing before the mend with exactly the line that sends the character back |
| The mend removes the fault | 90% | the rule no longer compares a page of the shell's own making with the character's room at all | the slowed line of the walk passing six rounds of six |
| Nothing else changes: a chosen page, back and forward, logging in on a room's page | 85% | each path read; logging in is handled apart, by the handler; the existing tests of the rules | the shell's tests of a chosen page and of going back; the walk whole |
| The design is easy to keep and extend | 90% | one rule in one pure function with one more argument; no state added; the router's own word for back and forward | nothing planned |
