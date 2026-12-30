# The new app, step 10: the library

Related: docs/architecture/plan.md "The new app" (the roadmap and the checklist), docs/design/design.md
"The app and its rooms" (the design), docs/architecture/one-mud.md (the institute's rooms in the
MUD), docs/plans/new-app-step-9.md (the simulation rooms' plan, this plan's model),
backend/src/services/studies.py (how a study's notes are served, which the library follows),
docs/new-app-step-10.md (this plan's run log)

**Status:** planned on 2026-12-29 and approved the same day by Andrew's answers to its three
cards (L82 to L84), each with a note that widens the library. This file is the plan as revised on those
answers; the first version is commit `a6d2592`. **Built and walked on 2026-12-29:** the run
log is `docs/new-app-step-10.md` and the report `docs/testing/reports/new-app-step-10.md`. The
MUD's four planned commands were built as three (`sections` prints the map, or one section when
given its number or name; `read`; `find`). Two small questions stay open (L85, L86).

## What Andrew decided (2026-12-29)

In plain words, from his three answers:

- **Go ahead as planned,** the backend opened for the library's read-only routes (L82).
- **The library is wider than the first plan had it** (L82). It gathers papers, findings, guides
  and other writing that the AIs should have at hand without searching for it; people read it
  too. It holds what others have written as well as what is written here. It is where the areas
  of each field are laid out (mechanistic interpretability, linguistics and others), for every
  team, and not kept inside a department.
- **A map of concepts comes later** (L82): a way to gather the concepts in a set of papers and
  articles and to draw their clusters, as the conceptual exploration does. It goes on the
  roadmap and is not in this plan.
- **The first shelf** (L83): the institute's two finished papers, and ten of the most
  influential pieces of mechanistic interpretability. Research agents add many more later.
- **Both ways in** (L84): the library is read mostly through its own page, and the MUD has a
  text way to it as well, which has to be simple to use and carefully built. His idea, put as a question
  to Claude: the library has sections; moving through them in the MUD lists things there and
  changes what the page shows.

## What Claude thinks (he asked)

- **Sections and a page that follows: yes.** The link exists already: a lab's `lens show` tells
  the character's app to open a lens. The library needs the same message with a room's page in
  it, which is a small addition to the shell.
- **The sections should be the fields' areas.** His two notes then meet in one structure: the
  map of each field is what the page lists on its left, what the MUD's library lists, and what
  an agent reads first. A piece sits in one area or several.
- **A digest is what makes a piece usable by an AI.** Every piece carries a digest written to
  be read by an agent: what the piece shows, how, the terms it gave the field, the limits it
  names, and why it is on this shelf. An agent gets the substance from the library itself and
  follows the link only when it needs the whole text.
- **Others' full texts are not copied into the repository.** The repository is public and most
  of these pieces may not be passed on. The library holds its own digest and the link. What is
  written here is held whole.
- **One file for each piece.** Many agents will add pieces. One file each means two additions
  never touch the same file, and a piece's card and its digest stay together.
- **The map of concepts can grow from the digests** when its turn comes; nothing is added for
  it now.

## Context

Steps 1 to 9 of the new app are built. Two rooms are still placeholders: the library and the
meeting room (which comes with the AI scientists' meetings). Step 10 builds the library.

**What stands today** (read in the repository and asked of the running backend):

- **There is no page to carry over.** The library's page is a placeholder. In the MUD the library
  is a room with one line of description and nothing in it.
- **The institute's own writing exists, scattered:** three papers as PDFs in three folders, and
  articles and drafts as markdown in the research notes. Nothing lists them, and nothing a
  program can read says what each is.
- **The studies room already reads markdown** through a route that serves only the files a study
  names. The library follows the same rule and shares the reader.
- **The backend serves no PDF,** but it serves a study's figure as a file, and its reply carries
  no header that forbids showing a file inside a page (asked of the running backend).
- **An agent cannot open the PDFs here.** Claude Code's reader of PDFs needs a program this
  machine does not have. The backend's locked environment holds a reader of PDF text: the
  newest paper's 51 pages gave about 133,000 characters in 0.7 seconds (measured).
- **The MUD can already tell the app to open something:** a lab's `lens show` sends the app a
  command, and the shell opens the lens (`pages/MUDApp.tsx`, read whole). The MUD's `lens`
  commands read through the backend, and their tests stand in for it.
- **The sources of the ten pieces can be fetched from here** (all ten were), so each digest is
  checked against its source and not written from memory.

## The library: the design

Status: **new (approved 2026-12-29; its particulars below are Claude's and wait for his look).**
There is no original page.

**The principle.** The library is the institute's shared shelf: what is written here, and what
the institute builds on, laid out by the areas of each field. A piece joins by one file. One
small file holds the map of fields and areas. The page, the MUD's library and an agent's routes
all read them through one reader, in the backend.

**The files.**

- `data/library/library.yaml`: the kinds a piece can be (paper, article, finding, guide; a new
  kind is one line), and the map: each field with its areas, every one with a name and a
  summary of one or two sentences.
- `data/library/pieces/<id>.md`: one piece. Its head is the card: title, kind, whether it was
  written here or elsewhere, authors as the piece prints them, date, status or venue in exact
  words, its areas, a shelf note of two or three sentences, links, and a caution when one is
  due. A piece written here also names its study, the file to read where it already is (a PDF
  or markdown; nothing is moved) and, for a PDF, its source text. Its body is the digest, with
  who wrote the digest and from what.

**The page** has the map on the left and what is chosen beside it [ROOM-12].

```
┌ Library ──────────────────────────────────────────────────────────────────────────────────┐
│ [search titles, authors, notes]      │ Circuits                              6 pieces     │
│ Everything (12)                      │ Reading a network's algorithm from its parts: …    │
│ Written here (2)                     │ ┌───────────────────────────────────────────────┐  │
│ MECHANISTIC INTERPRETABILITY (12)    │ │ Zoom In: An Introduction to Circuits          │  │
│ ▸ Circuits (6)                       │ │ Olah and others · 2020 · article · Distill    │  │
│   Superposition and features (3)     │ │ The shelf note, two or three sentences.       │  │
│   Causal interventions (3)           │ └───────────────────────────────────────────────┘  │
│   Representations and geometry (3)   │ ┌───────────────────────────────────────────────┐  │
│ LINGUISTICS (2)                      │ │ A Mathematical Framework for Transformer …    │  │
│   Word sense and polysemy (2)        │ │ …                                             │  │
│ ALIGNMENT (2)                        │ └───────────────────────────────────────────────┘  │
│   Framing and refusal (2)            │                                                    │
├──────────────────────────────────────┴────────────────────────────────────────────────────┤
│ ▸ MUD terminal                                                                            │
```

- **The map, on the left:** a search box; "Everything"; "Written here"; then each field with its
  areas, each with its count. The areas named in the sketch are examples: the first shelf's
  step writes the real map.
- **With nothing chosen,** the right side is the map laid out: the pieces written here, then
  each field with its areas as tiles (name, summary, count). A visitor who has just walked in
  sees what the library covers without pressing anything.
- **A section chosen** shows its name, its summary and its pieces as cards, the newest first:
  title, authors, year, kind, status, shelf note, and a mark on a piece written here.
- **A piece chosen** shows its card (its areas and its study as links, its links out, its
  caution), then its digest, then the piece itself when the library holds it: an article drawn
  in the room by the reader the studies room uses for notes; a paper in the browser's own PDF
  reader beside a link that opens it in its own tab. For a piece written elsewhere the page
  says that the library holds a digest and a link, and gives the link.
- **Words typed in the search box** list the pieces they fit, from every section.
- **The address keeps the place** (`section`, `piece`, and the search words), so a link reopens
  it and the MUD can set it. In the jump box, `library` followed by a word or two of a title
  opens that piece.
- **A study's panel names the pieces written from it,** each a link into the library.
- **Everyone reads; nothing is written from the page.** It needs only the backend, so it works
  with the MUD closed. A piece is added by its file, through Claude Code or by hand; git keeps
  every earlier version. The backend reports a piece whose file, study or area does not exist,
  and the page shows that beside the piece.

**The MUD's library** is a text way to the same shelf. The command names are Claude's
suggestions and wait for Andrew (L86); the plan uses them until he says otherwise.

- `sections` prints the map: the fields, their areas with counts, numbered.
- `sections <number or name>` prints one section's pieces, numbered: title, authors, year, kind.
  The character's app shows that section.
- `read <number or words of a title>` prints the piece's card, its shelf note and its digest.
  The character's app opens the piece. A paper's whole text is not printed in the MUD: it is
  read in the app or through the routes.
- `find <words>` prints the pieces the words fit; the app shows the same search.
- Everyone may use them, visitors too. The room's own line says how to begin.
- The commands read through the backend, as a lab's `lens` commands do, so there is one reader
  and no new mount. The app follows through one new command from the MUD (`open`, with a room
  and that room's address keys), which the shell turns into the room's page at that place.

**The first shelf** (L83). Twelve pieces, each with its digest.

- Written here, two papers. Which two is Claude's reading (L85 asks him to confirm):
  - "Unresolved: Semantic Metastability in a Language Model Under Context Shift", the preprint,
    version 1.1, September 2026;
  - "How Neural Networks Organize Concepts: Introducing Concept Trajectory Analysis for Deep
    Learning Interpretability", July 2025, with a caution that it is earlier work on other
    models.

  The March 2026 paper is the third candidate, and the README names it. Its own first page
  says its title will change and carries a note to reviewers about faults found since, so
  Claude does not count it as finished. It joins by one file if he says.
- Written elsewhere, ten. The choice is Claude's (L85): the pieces the field's later work leans
  on most, across its main lines of work:
  1. "Zoom In: An Introduction to Circuits" (2020)
  2. "A Mathematical Framework for Transformer Circuits" (2021)
  3. "In-context Learning and Induction Heads" (2022)
  4. "Toy Models of Superposition" (2022)
  5. "Interpretability in the Wild: a Circuit for Indirect Object Identification in GPT-2 small" (2022)
  6. "Locating and Editing Factual Associations in GPT" (2022)
  7. "Progress measures for grokking via mechanistic interpretability" (2023)
  8. "Towards Monosemanticity: Decomposing Language Models With Dictionary Learning" (2023)
  9. "Scaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet" (2024)
  10. "On the Biology of a Large Language Model" (2025)
- Next in line, for the research agents' first run: automated circuit discovery, the logit lens
  and the tuned lens, sparse autoencoders' first paper, the geometry of truth (the source of
  the mass-mean probe this software uses), causal abstraction, and the linear representation
  hypothesis.
- Not on the first shelf, by his answer: the March 2026 paper, Claude's article of May 2026,
  and the working drafts. Each joins by one file when he says.

**Particulars that are Claude's, for Andrew's look when the first pictures are up:**
- the sections are the fields' areas, with "Everything" and "Written here" above them;
- the first map: which fields and areas, and their summaries;
- with nothing chosen, the map laid out as tiles;
- one file for each piece, its digest as the file's body;
- the digest's five parts, and every digest's wording;
- others' pieces held as a digest and a link, not as their text;
- which ten pieces, and which two papers;
- each piece's kind (a paper or an article), status words and shelf note;
- a paper read inside the room, in the browser's own PDF reader, beside a link;
- a study's panel names the pieces written from it;
- `library` followed by a word of a title, in the jump box;
- the MUD's four commands, their names and what each prints;
- `read` in the MUD prints the digest, not the whole text;
- the search words kept in the address;
- **the text of a piece, for agents:** a route gives a piece the library holds as text. An
  article gives its markdown; a paper gives the source text its file names; a paper with no
  source gives the text taken from its PDF, and says so. This makes a PDF reader a named
  dependency of the backend. Of the two in the locked environment, the one named is the one
  under a permissive licence; the faster one's licence would bind the whole project.

**Not proposed, on purpose:** writing, editing or uploading a piece from the page; a form that
adds a piece; a search inside the pieces' whole text; comments or reviews; moving the papers'
files; rebuilding a PDF; a PDF reader of our own; copies of others' texts in the repository; the
map of concepts; any run of research agents.

## What it opens

- **Data:** `data/library/`, new: the map and the first shelf's twelve pieces.
- **The app:** new files for the library's page; `pages/RoomPage.tsx` and `utils/rooms.ts` (the
  room's page, the placeholder's line removed, where an `open` command leads);
  `pages/MUDApp.tsx` (the `open` command); `utils/jump.ts` (the `library` jump);
  `components/studies/NoteReader.tsx` (its drawing of markdown moved to a part the library
  shares; what the studies room shows does not change); `components/studies/StudyDetails.tsx`
  (the one line naming a study's pieces); `api/client.ts` and the types.
- **The backend, for read-only routes only:** the library (the map and every card, narrowed by
  words when asked: an addition of Claude's in the build, so the page, the MUD and an agent
  search by one rule); one piece with its digest; one piece's text; one piece's file. Only
  files a piece names are served.
  `backend/requirements.txt` gains the PDF reader as a named dependency.
- **The MUD:** the library's room class and its commands (`typeclasses/institute/rooms.py`,
  `commands/institute/commands.py`, `commands/institute/cmdset.py`), the class the build gives
  the room (`world/institute/build.py`), a test file of its own, and the lines about it in
  `docs/architecture/one-mud.md`. No mount and no change to the container.
- **Skills:** the `/app` skill gains the library's operation: the room's addresses, the four
  routes, the `open` command, and how a piece is added.
- **Closed:** the Layers and Build pages and the forms only Build uses; hooks, settings and
  workflow files; every paper's and article's own file. No agents. The model is not loaded.

## Steps

0. **Reading and design.** The studies room's reader and its route's guard read whole; the MUD's
   `lens` commands, their tests and the shell's handling of the MUD's commands read whole; a
   probe of whether the walk's browser draws a PDF inside a page; one page of each PDF's text
   read, to judge what an agent would get; the shape of the map file and of a piece's file
   settled on one real piece; anything that changes this plan shown to Andrew.
1. **The first shelf.** The map and the twelve pieces, each digest written by Claude and read
   against its fetched source; the ten's titles, authors, dates and links compared with their
   sources field by field.
2. **The backend's reader and its four read-only routes.**
3. **The page's rules,** as one pure module: the sections and their counts, a section's pieces
   in order, narrowing by words, the piece that typed words name, what a piece offers (a
   digest, its text here, a PDF, a link out, its study), a study's pieces, the place an address
   names.
4. **The page,** with the reader shared with the studies room, the jump, the line on a study's
   panel, and the shell's `open` command. The first pictures at both window sizes, beside the
   placeholder.
5. **The MUD's library:** the room's class, its four commands, the app told what to show.
6. **The walk and the records:** a walk of its own, the departments' and the simulation rooms'
   walks whole, the report, the skill's lines, the documents and the pages.

## Check decisions

| Step | Check decision |
|---|---|
| 0 | `none (reading and a probe; the design is checked by Andrew's look at the first pictures)` |
| 1 | `none (written content: each digest is read against its fetched source and each card's facts compared with it field by field, piece by piece in the run log; the files' shape is tested in step 2 on the real files)` |
| 2 | `unit (the library's reply equals the real files, piece by piece; every area a piece names is on the map and every file it names exists; a piece whose file, study or area does not exist is reported beside the piece, not a crash; a piece that cannot be read says why and the others still come; an id that does not exist answers 404; no route reads a path a piece does not name, tried with a made-up id and with a path that climbs out; the file route answers with the PDF's own bytes and type; an article's text equals its file; a paper's text equals its named source; text taken from a PDF says so and holds the paper's title; a piece held as a digest and a link answers its text route with that said; every route answers without the model)`; the backend's whole suite |
| 3 | `unit (each rule against fixtures copied from the routes' real replies: the sections with their counts, a piece in two areas counted in both, a section's order, narrowing by words, one piece named by typed words and none named by words that fit two, what each kind of piece offers, a study's pieces, an address read into a place and written back)` |
| 4 | `unit (nothing chosen shows the map; a section shows its pieces; a choice opens its card, its digest and its reader; an article's table is drawn; a paper's frame points at the file route and the link opens the same file; a piece written elsewhere shows its link and no reader; the study's link carries the study; the address keeps the place; the jump opens a piece; a study's panel names its pieces; an open command from the MUD leads to the room's page at the place it names, and one naming a room without a page does nothing; the studies room's own tests of a note still pass unchanged)`; `capture (for the owner: the library with nothing chosen, a section, a piece written elsewhere, an article and a paper open, at 1600 by 900 and 1280 by 800, beside the placeholder)` |
| 5 | `unit (in the MUD's integration tests, the backend stood in for with a reply copied from the real route: the library is the only room with these commands; sections prints the map with its counts; a section by number and by name prints its pieces and tells the app the section; read by number and by words prints the card and the digest and tells the app the piece; words that fit two pieces ask which; find prints the fits; a visitor may use them all; a backend that does not answer is said plainly; building the institute again changes nothing)`; the MUD's static gate; live as a guest, each command read in the terminal with the page following |
| 6 | `e2e (a walk at both sizes: the library opens from the map, from the jump box and by a guest walking in; its sections and counts equal the backend's reply; every piece opens; a digest's first and last lines equal its file's; a paper's frame and its link answer with a PDF of the file's size; a piece written elsewhere shows its link; each study link lands in the studies room with the study open, and that study's line leads back; a note is still read in the studies room; as a guest in the MUD, sections, a section, read and find print what the page shows and the page follows each; the page with the MUD closed; no request refused; then the departments' and the simulation rooms' walks whole)` |

The observatory's and the lens workshop's walks are run again only if a file they load is
changed. The shell's handling of the MUD's commands is such a file, so both are run whole at
the end.

No critic gate is planned: the critic allowance is used up, and none is asked for here.

## Agents use what the room uses

The page is a view of the four routes, which an agent reads directly: the library, a piece with
its digest, its text and its file. An agent with the repository reads the same files. An agent
adds a piece the way a person does, by one file, and reads the route's report of what does not
resolve. An AI scientist in the MUD reads the same shelf with the room's commands. The step's
report carries the table of the room's actions beside the route, the command or the skill's
operation an agent uses for each [LENS-59].

## Where the new files go

Names are Claude's.

- `data/library/library.yaml`, `data/library/pieces/<id>.md`
- `backend/src/services/library.py`, `backend/src/api/routers/library.py`,
  `backend/tests/test_library.py`
- `frontend/src/pages/Library.tsx`, `frontend/src/components/library/` (the map, a section's
  shelf, a piece's card, the reader of a piece) and their tests
- `frontend/src/components/reading/Markdown.tsx` (the drawing of markdown, shared)
- `frontend/src/utils/library.ts` and its test (the page's rules),
  `frontend/src/hooks/useLibrary.ts`, `frontend/src/types/library.ts`
- `mud/game/tests/integration/test_library.py`
- `docs/testing/walks/library.js`, `docs/testing/reports/new-app-step-10.md`
- pictures in `screens/new-app/library/`

## How sure

| What | How sure | It rests on | What would raise it |
|---|---|---|---|
| One file for each piece and one for the map, read by one reader | 85% | The studies do the same with a file each (read whole); a card with text under it is a common shape | Step 2's tests on the real files |
| The backend can serve the library, a piece, its text and its PDF with a small addition | 90% | The studies' service and its guard read whole; a figure is already served as a file with no header against showing it in a page | Step 2 |
| The digests are right | 75% | Each is read against its fetched source; fetching works (tried). They are Claude's summaries, and a summary can still miss | Andrew's or a researcher's read; a later check by a second reader |
| The ten are the right ten | 65% | They are the pieces later work cites most across circuits, superposition, features and interventions; the choice is a judgment | L85 |
| The first map of fields and areas | 60% | It is drawn from twelve pieces; more pieces will move it | His look; the research agents' first run |
| An article and a digest are drawn by the studies room's reader | 90% | The reader read whole | Step 4's tests |
| A paper is drawn inside the room by the browser's own PDF reader | 95% | Step 0's probe: the walk's browser drew a PDF inside a frame on a page, with its own reader's bar and pages (pictured) | Andrew's look on his own browser |
| The walk can picture the paper inside the room | 90% | The same probe | Step 6's walk |
| The text taken from a PDF is good enough for an agent | 60% | Step 0 read pages of all three papers. The two 2026 papers come out clean. The 2025 paper's text loses letter pairs such as "fi" and "fl" and its dashes, with both readers in the environment; it has no source text in the repository, so its card says so and its digest carries the substance | A repaired text, or the paper's source, if Andrew has it |
| The MUD's commands are a small addition | 80% | The lab's `lens` commands, their stand-in for the backend in tests and the app's command from the MUD read whole | Step 5's tests; each command read live as a guest |
| The page follows the MUD | 85% | The shell already opens a lens on the MUD's word; a room's page at a place is the same move | Step 4's tests; step 6's walk |
| The page's shape is one Andrew will keep | 60% | It follows his sections and the rule for rooms | The first pictures |
| The design stays small | 80% | Two kinds of file, one reader, four routes, one page, one room class with four commands; nothing keeps state | The step's own diff |
| The other rooms keep working | 90% | The shell gains one command and hands pages nothing new; the reader's move keeps the studies room's tests | The four older walks whole |

The weakest link in what the library says is the digests: they are marked as Claude's, each
names what it was written from, and the link to the source is beside it. The weakest link in
what it serves is the 2025 paper's text taken from its PDF, which is flawed and says so.

## Verification

At the plan's end: the app's types, lint, unit suite and build; the backend's lint, types and
suite; the MUD's static gate and its integration tests; the library's walk, and the
departments', the simulation rooms', the observatory's and the workshop's walks whole, at both
sizes on a quiet machine; each MUD command read live as a guest; the report with what was not
tested and why.

## Questions for Andrew

- **L85:** the first shelf as Claude chose it: the September 2026 preprint and the July 2025
  paper, and the ten pieces listed above.
- **L86:** the names of the MUD library's commands.

## For the roadmap, from his answers

- **Research agents fill the library.** Each run needs his yes, with its model and its cost
  said first. A piece arrives as one file; its digest is checked against its source before it
  is kept.
- **The map of concepts:** the concepts in a set of pieces gathered and drawn as clusters, as
  the conceptual exploration does. Its design is its own step.

## Suggestions recorded, not in this plan

- A copy of each outside piece's text kept on the machine and not committed, so an agent can
  read the whole of it without the network.
- The map marking the library when a piece is new.
- A piece proposed to the library by an AI scientist, with who proposed it and who reviewed it
  on its card, when the AI scientists are built.
- A paper's figures linked to the capture or lens that made them.
- A study's findings notes and the guides joined to the library as pieces that point at the
  files where they are.
- The backend's command channel gaining the same `open` command, so Claude Code can turn the
  open app to a piece.
- A walk of its own for the studies room, which has none.
- The README's two links to the papers pointed at the library.

## Decisions this plan touches

- L34 (2026-10-20): the rooms, the library among them [ROOM-1].
- The floor plan (2026-10-27): the library holds the papers and articles we write, at the
  front [ROOM-5, ROOM-22]. Widened on 2026-12-29 (L82 to L84) [ROOM-5, ROOM-39, ROOM-40].
- The studies room's step (2026-10-29): a study's notes read in the room; a board in the MUD's
  studies room [STUDY-3, ROOM-18].
- L78 (2026-12-29): a lab's `lens` commands open a lens in the app [ROOM-21, MUD-11].
- L72, L73 (2026-12-28): Build and Layers untouched until the retirement.

## Not in this plan

The room descriptions (step 11); the walk of every room (step 12); the retirement (step 13);
the meeting room (the AI scientists' meetings); the builder; any change to a paper or an
article; the map of concepts; research agents.
