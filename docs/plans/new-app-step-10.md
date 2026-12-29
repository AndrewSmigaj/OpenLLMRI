# The new app, step 10: the library

Related: docs/architecture/plan.md "The new app" (the roadmap and the checklist), docs/design/design.md
"The app and its rooms" (the design), docs/architecture/one-mud.md (the institute's rooms in the
MUD), docs/plans/new-app-step-9.md (the simulation rooms' plan, this plan's model),
backend/src/services/studies.py (how a study's notes are served, which the library follows),
docs/new-app-step-10.md (this plan's run log, started on approval)

**Status:** planned on 2026-12-29, at Andrew's word that the library be planned next and the plan
shown to him before anything is built. **Nothing is built.** It waits for his answers to three
questions on the design page (L82, L83, L84). The app, the backend and the MUD stay closed until
he approves.

## Context

Steps 1 to 9 of the new app are built. Two rooms are still placeholders: the library and the
meeting room (which comes with the AI scientists' meetings). Step 10 builds the library.

What the design says the library is [ROOM-5]: it holds the papers and articles we write, and it
sits at the front, where visitors can go. A study's sets, captures and lenses are not the
library's: they are seen with the study, in the studies room.

**What stands today** (read in the repository and asked of the running backend for this plan):

- **There is no page to carry over.** The library's page is a placeholder. In the MUD the library
  is a room with one line of description and nothing in it.
- **The writing exists, scattered.** Three papers as PDFs, in three different folders, with an
  earlier version of one; two versions of an article and six drafts as markdown, in the research
  notes. The README links two of the papers. Nothing lists them all, and nothing a program can read says what each
  is.
- **The studies room already reads markdown.** A study's notes are drawn in the room with their
  tables, through a route that serves only the files the study names, so nothing else in the
  repository can be read through it. The library can follow the same rule and use the same
  reader.
- **The backend serves no PDF.** It does serve a study's showcase figure as a file, and its
  reply carries no header that forbids showing a file inside a page (asked of the running
  backend).
- **An agent cannot open the PDFs here.** Claude Code's reader of PDFs needs a program this
  machine does not have, so today the papers can be read by a person and not by an agent. Two of
  the three papers have their own source text beside them; the oldest has only its PDF. The
  backend's locked environment already holds a reader of PDF text: the newest paper's 51 pages
  gave about 133,000 characters in 0.7 seconds (measured).

## The library: what is proposed

Status: **new (approved with the rooms on 2026-10-20, L34, and given its purpose on
2026-10-27); its shape below is Claude's and waits for a decision.** There is no original page.

**The principle.** The library is where the institute's finished writing is read. A piece joins
the library by one entry in one catalogue file. The page, the MUD's shelf and an agent's routes
all read that file. The pieces' own files stay where they are: nothing is moved, edited or
rebuilt.

**The catalogue** is one small file in the repository. Each piece has: a short id; its title; its
kind (a paper or an article); its authors as the piece prints them; its date; its status in
exact words (for example "preprint, version 1.1"); the study it was written from, when there is
one; a shelf note of two or three sentences saying what it is; the file to read (a PDF or a
markdown file); for a PDF, its source text when the repository has it; links to where it is
published; and a caution when one is due (the March paper speaks of basins, which the design now
studies as metastable states).

**The page** has the shape of the studies room's: a list on the left, and whatever is chosen
beside it [ROOM-12].

```
┌ Library · The papers and articles we write ───────────────────────────────────────────────┐
│ [search titles and authors]          │ Unresolved: Semantic Metastability in a Language   │
│ PAPERS (3)                           │ Model Under Context Shift                          │
│   Unresolved: Semantic Meta…   2026  │ Andrew Smigaj · 8 September 2026 · preprint, v1.1  │
│   Attractor Basins in Resid…   2026  │ from the study: Unresolved (context shift)         │
│   How Neural Networks Organ…   2025  │ What it is, in two or three sentences.             │
│ ARTICLES (1)                         │ Open the PDF in a new tab · its file in the repo   │
│   Two interpretability prob…   2026  │ ┌────────────────────────────────────────────────┐ │
│                                      │ │                                                │ │
│                                      │ │   the paper, in the browser's own PDF reader   │ │
│                                      │ │                                                │ │
│                                      │ └────────────────────────────────────────────────┘ │
├──────────────────────────────────────┴────────────────────────────────────────────────────┤
│ ▸ MUD terminal                                                                            │
```

- **The shelf, on the left.** Every piece, papers first and then articles, the newest first in
  each, with its year. A box narrows the list by a word of the title or an author.
- **With nothing chosen,** the right side shows the shelf as cards: each piece's title, authors,
  date, status and shelf note. A visitor who has just walked in sees what the library holds
  without pressing anything.
- **A piece chosen** shows its card and, under it, the piece itself:
  - an article is drawn in the room, with its tables, by the reader the studies room uses for a
    study's notes;
  - a paper is shown in the browser's own PDF reader, inside the room, with a link that opens it
    in a tab of its own.
- **Its study is a link** to the studies room, with that study open. The other way, a study's
  panel names the pieces written from it, each a link into the library.
- **The address keeps the piece** (`piece`), so a link reopens it, as the studies room keeps its
  study. In the jump box, `library` followed by a word or two of a title opens that piece, as
  `study` does for a study.
- **Everyone reads.** The page needs only the backend, so it works with the MUD closed. The
  terminal is left as it is on entry.
- **Nothing is written from the page.** A piece is added by putting its file in the repository
  and its entry in the catalogue, through Claude Code or by hand; git keeps every earlier
  version. The backend reports an entry whose file or study does not exist, and the page shows
  that beside the piece, as a study's panel does.

**The MUD's library** is a question for Andrew (L84). Proposed: a shelf stands in the room, and
`look shelf` lists the pieces by kind, each with its authors, year, status and shelf note, read
from the same catalogue. It is to the library what the board is to the studies room, which he
approved when that room was built. Reading a piece itself stays in the app, whose page opens
when a character walks in. This opens the MUD for the shelf alone.

**What goes on the first shelf** is a question for Andrew (L83). The repository holds twelve
pieces of writing of this kind. Claude's verdict on each:

| The piece | What it is | Verdict |
|---|---|---|
| "Unresolved: Semantic Metastability in a Language Model Under Context Shift" | the preprint, version 1.1, 8 September 2026, 51 pages; written from the context-shift study | on the shelf, a paper |
| "Attractor Basins in Residual Stream Space: Polysemy Transitions, Fictional-Basin Capture, and the Geometry of Alignment Failure" | March 2026, 15 pages; the paper that introduced the platform; written from the suicide letter and tank study | on the shelf, a paper, marked as an earlier record whose wording (basins) is older than the design |
| "How Neural Networks Organize Concepts: Introducing Concept Trajectory Analysis for Deep Learning Interpretability" | July 2025, 37 pages; the method's forerunner, on GPT-2 | on the shelf, a paper, marked as earlier work |
| "Two interpretability probes, one self-correction, one finding I still can't fully explain" | an article by Claude, May 2026 | on the shelf, an article |
| "When the model knows you're lying…" | the first version of that article | left out: replaced by the one above |
| "When residual stream and output disagree: …" | Claude's first draft of a paper, May 2026 | left out for now: a draft, not reviewed |
| an earlier copy of that draft | the same title, shorter | left out: replaced |
| "Lens choice and layer trajectory in residual-stream cluster geometry" | Claude's working draft, April 2026 | left out for now: a draft, not reviewed, in older wording |
| "Multi-indicator basin signatures: a case study on prompt-induced mode shifts" | Claude's working draft, April 2026 | left out for now: a draft, not reviewed, in older wording |
| the combined draft those two were split from | its own first line says it is superseded | left out: replaced |
| "Capture, Resolution, and Persistence: …" and version 1.0 of the preprint | the working draft before the March paper; the preprint's first version | left out: each replaced by a piece on the shelf |

The reason for leaving the drafts out: the library is at the front, where visitors read, and a
draft nobody has reviewed would be read there as a finding. Each joins by one entry in the
catalogue when Andrew says it is ready. Findings notes are not the library's: they are read
with their study.

**Particulars that are Claude's, for Andrew's look when the first pictures are up:**
- a paper is read inside the room, in the browser's own PDF reader, beside a link that opens it
  in its own tab (the other way is the link alone);
- with nothing chosen, the right side shows the shelf as cards;
- the shelf notes' wording, written by Claude from each piece's own abstract or opening;
- each piece's exact status words, and the caution on the two older papers;
- a study's panel names the pieces written from it;
- `library` followed by a word of a title, in the jump box;
- **the text of a piece, for agents:** a route gives any piece as text. An article gives its
  markdown; a paper gives the source text the catalogue names; a paper with no source gives the
  text taken from its PDF, page by page, and says that it was taken so. This makes a PDF reader
  a named dependency of the backend (it is already in the locked environment).

**Not proposed, on purpose:** writing, editing or uploading a piece from the page; a form that
adds a piece; a search inside the pieces' text; comments or reviews; moving the papers' files
into one folder; rebuilding a PDF; a PDF reader of our own in place of the browser's.

## What it opens

- **Data:** the catalogue file, new, with the first shelf's entries.
- **The app:** new files for the library's page; `pages/RoomPage.tsx` and `utils/rooms.ts` (the
  room's page, the placeholder's line removed); `utils/jump.ts` (the `library` jump);
  `components/studies/NoteReader.tsx` (its drawing of markdown moved to a part the library
  shares; what the studies room shows does not change); `components/studies/StudyDetails.tsx`
  (the one line naming a study's pieces); `api/client.ts` and the types.
- **The backend, for read-only routes only** (it is closed; this plan asks for it to be opened
  for these): the catalogue; one piece; one piece's text; one piece's file. Only files the
  catalogue names are served. `backend/requirements.txt` gains the PDF reader as a named
  dependency.
- **The MUD, only if L84 says so:** the shelf (`typeclasses/institute/objects.py`), its placing
  in the build (`world/institute/build.py`), where the catalogue is found
  (`world/institute/paths.py`), one read-only mount (`mud/docker-compose.yml`), its test
  (`tests/integration/test_institute.py`), and the line about it in
  `docs/architecture/one-mud.md`.
- **Skills:** the `/app` skill gains the library's operation: the room's addresses, the four
  routes, and how a piece is added.
- **Closed:** the Layers and Build pages and the forms only Build uses; hooks, settings and
  workflow files; every paper's and article's own file. No agents. The model is not loaded.

## Steps

0. **Reading and design.** The studies room's reader and its route's guard read whole; a probe
   of whether the walk's browser draws a PDF inside a page; one page of each PDF's text read, to
   judge what an agent would get; the first shelf's entries written, with their shelf notes; the
   first picture of the page from the real catalogue at both window sizes, beside the
   placeholder; anything that changes this plan shown to Andrew.
1. **The catalogue and the backend's read-only routes.**
2. **The page's rules,** as one pure module: the shelf's order and groups, narrowing by a word,
   the piece that typed words name, what a piece offers (read here, a PDF, its study), a study's
   pieces.
3. **The page,** with the reader shared with the studies room, the jump, and the line on a
   study's panel.
4. **The MUD's shelf,** only if L84 says so.
5. **The walk and the records:** a walk of its own, the departments' and the simulation rooms'
   walks whole, the report, the skill's lines, the documents and the pages.

## Check decisions

| Step | Check decision |
|---|---|
| 0 | `none (reading, a probe and a picture; the design and the shelf notes are checked by Andrew's look at the picture)` |
| 1 | `unit (the catalogue's reply equals the real file, piece by piece; an entry whose file or study does not exist is reported beside the piece, not a crash; a catalogue that cannot be read says why; an id that does not exist answers 404; no route reads a path the catalogue does not name, tried with a made-up id and with a path that climbs out; the file route answers with the PDF's own bytes and type; an article's text equals its file; a paper's text equals its named source; text taken from a PDF says so and holds the paper's title; every route answers without the model)`; the backend's whole suite |
| 2 | `unit (each rule against fixtures copied from the routes' real replies: order and groups, narrowing, one piece named by typed words and none named by words that fit two, what each kind of piece offers, a study's pieces)` |
| 3 | `unit (the page lists the pieces by kind; nothing chosen shows the cards; a choice opens its card and its reader; an article's table is drawn; a paper's frame points at the file route and the link opens the same file; the study's link carries the study; the address keeps the piece; the jump opens a piece; a study's panel names its pieces; the studies room's own tests of a note still pass unchanged)`; `capture (for the owner: the library with nothing chosen, an article open and a paper open, at 1600 by 900 and 1280 by 800, beside the placeholder)` |
| 4 | `unit (in the MUD's integration tests: the library has a shelf that lists what the catalogue holds, by kind; no other room has one; a catalogue that cannot be read says so and the institute still builds; building again changes nothing)`; the MUD's static gate; live as a guest, `look shelf` read in the terminal |
| 5 | `e2e (a walk at both sizes: the library opens from the map, from the jump box and by a guest walking in; its shelf equals the backend's reply and, if L84, what the MUD's shelf prints; every piece opens; an article's first and last lines equal its file's; a paper's frame and its link answer with a PDF of the file's size; each study link lands in the studies room with the study open, and that study's line leads back; a note is still read in the studies room; the page with the MUD closed; no request refused; then the departments' and the simulation rooms' walks whole)` |

The observatory's and the lens workshop's walks are run again only if a file they load is
changed: this plan touches none, and the shell hands pages nothing new.

No critic gate is planned: the critic allowance is used up, and none is asked for here.

## Agents use what the room uses

The page is a view of the four routes, which an agent reads directly: the catalogue, a piece,
its text and its file. An agent adds a piece the way a person does, by its file and its entry in
the catalogue, and reads the route's report of what does not resolve. The step's report carries
the table of the room's actions beside the route or the skill's operation an agent uses for each
[LENS-59].

## Where the new files go

Names are Claude's.

- `data/library/catalogue.yaml`
- `backend/src/services/library.py`, `backend/src/api/routers/library.py`,
  `backend/tests/test_library.py`
- `frontend/src/pages/Library.tsx`, `frontend/src/components/library/` (the shelf, a piece's
  card, the reader of a piece) and their tests
- `frontend/src/components/reading/Markdown.tsx` (the drawing of markdown, shared)
- `frontend/src/utils/library.ts` and its test (the page's rules),
  `frontend/src/hooks/useLibrary.ts`, `frontend/src/types/library.ts`
- `docs/testing/walks/library.js`, `docs/testing/reports/new-app-step-10.md`
- pictures in `screens/new-app/library/`

## How sure

| What | How sure | It rests on | What would raise it |
|---|---|---|---|
| One catalogue file that names each piece's files where they are | 85% | The studies do the same with their notes (read whole); the four pieces' files and the two papers' sources are at the paths listed (checked) | Step 1's tests on the real file |
| The backend can serve the catalogue, a piece's text and its PDF with a small addition | 90% | The studies' service and its guard read whole; a figure is already served as a file, and the reply carries no header against showing it inside a page (asked of the running backend) | Step 1 |
| An article is drawn in the room by the studies room's reader | 90% | The reader read whole; the article has tables and no pictures (counted) | Step 3's tests |
| A paper is drawn inside the room by the browser's own PDF reader | 80% on a desktop browser | Chrome, Edge and Firefox draw a PDF inside a page by default; nothing in the backend's reply forbids it. Not tried here yet | Step 0's probe; Andrew's look on his own browser |
| The walk can picture the paper inside the room | 50% | The walk's browser may be one without a PDF reader | Step 0's probe. If it cannot, the walk checks the frame and the file's bytes, and the report says the inside was not pictured |
| The text taken from a PDF is good enough for an agent | 70% | The reader is in the locked environment; 51 pages in 0.7 seconds (measured). How formulas and tables come out was not read | Step 0 reads a page of each. Only the 2025 paper depends on it; the two newer ones have their source text |
| The MUD's shelf is a small addition, like the board | 85% | The board's class, its placing in the build, its test and the container's mounts read; the shelf needs one more mount | Step 4's tests; `look shelf` read live as a guest |
| What goes on the first shelf | 60% | The design names papers and articles; which pieces count as finished is Andrew's to say | L83 |
| The page's shape is one Andrew will keep | 60% | It follows the studies room's page and the rule for rooms | L82; the first picture |
| The shelf notes read as Andrew wants | 60% | They will be Claude's, written from each piece's own abstract | His look at step 0's picture |
| The design stays small | 85% | One catalogue, one small reader in the backend, one page, one reader shared with the studies room; nothing keeps state | The step's own diff |
| The other rooms keep working | 90% | The shell hands pages nothing new; the reader's move keeps the studies room's tests | The departments' and the simulation rooms' walks whole |

The weakest link that the build rests on is the PDF inside the page. It does not change the
design: the link that opens the paper in its own tab is there either way.

## Verification

At the plan's end: the app's types, lint, unit suite and build; the backend's lint, types and
suite; the library's walk, and the departments' and the simulation rooms' walks whole, at both
sizes on a quiet machine; if L84, the MUD's static gate and its integration tests, and
`look shelf` read live as a guest; the report with what was not tested and why.

## Questions for Andrew

- **L82:** go ahead with this plan as written, the backend opened for the library's read-only
  routes?
- **L83:** what goes on the first shelf?
- **L84:** does the MUD's library get a shelf that lists the pieces?

## Suggestions recorded, not in this plan

- The map marking the library when a piece is new.
- A piece proposed to the library by an AI scientist, with who proposed it and who reviewed it
  in its entry, when the AI scientists are built.
- A paper's figures linked to the capture or lens that made them.
- A walk of its own for the studies room, which has none.
- The README's two links to the papers pointed at the library's catalogue.

## A correction to the roadmap's register

One line of the roadmap's register of known problems gave the broken sentence-set detail
endpoint to "the new app's library (the list)". That was the library of the earlier design,
which listed sentence sets with the builder. Since 2026-10-27 the library holds papers and
articles, so the line's home is the builder's slice alone. The roadmap is corrected with this
plan.

## Decisions this plan touches

- L34 (2026-10-20): the rooms, the library among them [ROOM-1].
- The floor plan (2026-10-27): the library holds the papers and articles we write, at the
  front; this replaced Claude's earlier library of sets with the builder [ROOM-5, ROOM-22].
- The studies room's step (2026-10-29): a study's notes read in the room; a board in the MUD's
  studies room [STUDY-3, ROOM-18].
- L72, L73 (2026-12-28): Build and Layers untouched until the retirement.

## Not in this plan

The room descriptions (step 11); the walk of every room (step 12); the retirement (step 13);
the meeting room (the AI scientists' meetings); the builder; any change to a paper or an
article.
