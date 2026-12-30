# Run log: the new app, step 10 (the library)

Related: docs/plans/new-app-step-10.md (the plan), docs/architecture/plan.md "The library: the
plan" (the roadmap), docs/design/design.md "The app and its rooms" and "The MUD" (the design),
docs/architecture/one-mud.md (the institute's rooms in the MUD),
docs/testing/reports/new-app-step-10.md (the report, written at the end)

## Read this first

The plan is `docs/plans/new-app-step-10.md`, approved by Andrew on 2026-12-29 by his answers in
the cards' forms. Each answer was "Other" with a note, and the notes widen the library, so the
plan was revised on them before anything was built (its first version is commit `a6d2592`).

- **L82:** go ahead as planned. The library also gathers findings, guides and other writing
  the AIs should have at hand, holds what others have written, and lays out each field's areas
  for every team. A map of concepts drawn from sets of pieces comes later, on the roadmap.
- **L83:** the first shelf is the institute's two finished papers and ten of the most
  influential pieces of mechanistic interpretability; research agents add many more later.
- **L84:** the library is read mostly through its own page, and the MUD has a text way to it
  as well; sections, with the page following what is done in the MUD.

It builds the library's page, a placeholder today, the files it reads (a map of fields and
areas, and one file for each piece with its digest), four read-only routes in the backend, and
the MUD library's commands. There is no page in the old app to carry over.

**Open for this plan:** `data/library/`. In the app, new files for the page
(`pages/Library.tsx`, `components/library/`, `components/reading/Markdown.tsx`,
`utils/library.ts`, `hooks/useLibrary.ts`, `types/library.ts`); `pages/RoomPage.tsx`,
`utils/rooms.ts` and `pages/MUDApp.tsx` for the room's page and the MUD's `open` command;
`utils/jump.ts`; `components/studies/NoteReader.tsx` and `components/studies/StudyDetails.tsx`;
`api/client.ts`. In the backend, read-only routes and nothing else
(`services/library.py`, `api/routers/library.py`, its registration in `api/main.py`,
`tests/test_library.py`) and one line of `requirements.txt`. In the MUD,
`typeclasses/institute/rooms.py`, `commands/institute/commands.py`,
`commands/institute/cmdset.py`, `world/institute/build.py` and a test file of its own. The
`/app` skill's lines.

**Closed:** the Layers and Build pages (`pages/LayersWorkspace.tsx`,
`pages/BuildWorkspace.tsx`) and the forms only Build uses; hooks, settings and workflow files;
the MUD's container file; every paper's and article's own file. Shared components, hooks and
utils get optional additions only. No agents. The model is not loaded: the backend runs with
`LOAD_MODEL=0 JOB_WORKERS=2`, and is restarted whole after its change.

The page only reads. Others' pieces are held as a digest and a link; their texts are not copied
into the repository.

Walks are run when the machine is quiet (`mlock status` and `uptime` first), under one hold a
size. The app's files are not edited while a walk runs. A failed walk line is checked against
the browser's log for `net::ERR_` before it is read as the app's. Pictures go in
`screens/new-app/library/` (not tracked) and on the private pictures page.

## State

**Closed on 2026-12-29: all seven steps are done, walked and reported**
(`docs/testing/reports/new-app-step-10.md`). Left for Andrew: his look, the two open cards
(L85, L86) and the particulars listed in the report. What follows is the state as it was
built up.

Approved and started on 2026-12-29. Steps 0 to 4 are done: the design is settled on real
files, the first shelf is written (`data/library/library.yaml` and twelve files in
`data/library/pieces/`), the backend reads it and serves it by four read-only routes
(`GET /api/library`, `/api/library/<id>`, `/api/library/<id>/text`, `/api/library/<id>/file`),
and the library has its page in the app (`/rooms/library`), with the jump box's `library
<words>`, the line on a study's panel and the shell's `open` command. The first pictures are
in `screens/new-app/library/` (`original/` and `new/`). Step 5 is done too: in the MUD the
library has `sections`, `read` and `find`, open to everyone, read through the backend, and the
page follows each (pictures in `screens/new-app/library/mud/`). The names wait for Andrew's
word (L86). Step 6 is done: the walk `docs/testing/walks/library.js` passes whole at both
sizes, the four older walks were run whole, and the records are written. The MUD's containers
are down again, their volume kept.

## In flight

Nothing. The plan is closed. The next step of the new app is the descriptions (step 11),
which is planned with Andrew and not started.

## Check decisions

Written before any code, from the plan's table.

| Step | Check decision |
|---|---|
| 0 | `none (reading and a probe; the design is checked by Andrew's look at the first pictures)` |
| 1 | `none (written content: each digest is read against its fetched source and each card's facts compared with it field by field, piece by piece in this log; the files' shape is tested in step 2 on the real files)` |
| 2 | `unit (the library's reply equals the real files, piece by piece; every area a piece names is on the map and every file it names exists; a piece whose file, study or area does not exist is reported beside the piece, not a crash; a piece that cannot be read says why and the others still come; an id that does not exist answers 404; no route reads a path a piece does not name, tried with a made-up id and with a path that climbs out; the file route answers with the PDF's own bytes and type; an article's text equals its file; a paper's text equals its named source; text taken from a PDF says so and holds the paper's title; a piece held as a digest and a link answers its text route with that said; every route answers without the model)`; the backend's whole suite |
| 3 | `unit (each rule against fixtures copied from the routes' real replies: the sections with their counts, a piece in two areas counted in both, a section's order, narrowing by words, one piece named by typed words and none named by words that fit two, what each kind of piece offers, a study's pieces, an address read into a place and written back)` |
| 4 | `unit (nothing chosen shows the map; a section shows its pieces; a choice opens its card, its digest and its reader; an article's table is drawn; a paper's frame points at the file route and the link opens the same file; a piece written elsewhere shows its link and no reader; the study's link carries the study; the address keeps the place; the jump opens a piece; a study's panel names its pieces; an open command from the MUD leads to the room's page at the place it names, and one naming a room without a page does nothing; the studies room's own tests of a note still pass unchanged)`; `capture (for the owner: the library with nothing chosen, a section, a piece written elsewhere, an article and a paper open, at 1600 by 900 and 1280 by 800, beside the placeholder)` |
| 5 | `unit (in the MUD's integration tests, the backend stood in for with a reply copied from the real route: the library is the only room with these commands; sections prints the map with its counts; a section by number and by name prints its pieces and tells the app the section; read by number and by words prints the card and the digest and tells the app the piece; words that fit two pieces ask which; find prints the fits; a visitor may use them all; a backend that does not answer is said plainly; building the institute again changes nothing)`; the MUD's static gate; live as a guest, each command read in the terminal with the page following |
| 6 | `e2e (a walk at both sizes: the library opens from the map, from the jump box and by a guest walking in; its sections and counts equal the backend's reply; every piece opens; a digest's first and last lines equal its file's; a paper's frame and its link answer with a PDF of the file's size; a piece written elsewhere shows its link; each study link lands in the studies room with the study open, and that study's line leads back; a note is still read in the studies room; as a guest in the MUD, sections, a section, read and find print what the page shows and the page follows each; the page with the MUD closed; no request refused; then the departments', the simulation rooms', the observatory's and the workshop's walks whole)` |

## Checklist

- [x] 0. Reading and design
- [x] 1. The first shelf: the map and the twelve pieces with their digests
- [x] 2. The backend's reader and its four read-only routes
- [x] 3. The page's rules
- [x] 4. The page, the shared reader, the jump, the study's line, the shell's `open` command
- [x] 5. The MUD's library
- [x] 6. The walk and the records

## Entries

### 2026-12-29 15:50: his answers read; the plan revised

His three answers were read from the design page's forms. Each chose "Other" with a note.
What they change, against the first plan:

- The library holds more kinds of writing, and others' as well as the institute's own. The
  catalogue's one file became a map file and one file for each piece, so that many pieces can
  be added without two additions meeting in one file.
- The sections are the fields' areas. The map of areas is what his first note asks for, and
  sections are what his third note suggests; one structure serves both.
- A piece carries a digest, written to be read by an agent. This is how an AI gets a piece's
  substance from the library itself.
- Others' texts are not copied into the public repository: a digest and a link.
- The MUD's shelf, an object to look at, became four commands that list sections and pieces,
  print a digest, and tell the app what to show. They read through the backend, so the
  container gets no new mount.
- The first shelf is twelve pieces: two written here and ten from elsewhere. Which two papers
  and which ten are Claude's reading and choice, put to him as L85. The commands' names are
  Claude's, put to him as L86. Neither blocks: a paper is one file, and a name is one line.
- For the roadmap: research agents filling the library, and the map of concepts.

Checked before writing the plan: the README names two papers (the September preprint and the
March paper); three of the ten sources were fetched from this machine (two answered whole; the
third needs its address followed).

### 2026-12-29 16:05: step 0, reading and design

Read whole: the MUD's institute commands, command sets and rooms; the shell (`MUDApp.tsx`) and
`utils/rooms.ts`; the studies' service and router, which the library's reader follows.

- **A PDF inside the page.** A probe page with a frame pointing at a PDF was opened in the
  walk's browser: the browser drew it with its own reader, bar and pages (pictured, looked at).
  The plan's two rows on this are raised to 95% and 90%.
- **Text taken from a PDF.** A first and a middle page of each of the three papers were read as
  text. The September 2026 preprint (51 pages) and the March 2026 paper (15 pages) come out
  clean. The July 2025 paper (37 pages) loses letter pairs such as "fi" and "fl" and its
  dashes, with both PDF readers in the environment. It has no source text in the repository,
  so its card carries a caution and its digest carries the substance.
- **Which PDF reader.** Two are in the locked environment. The faster one (51 pages in 0.04
  seconds against 0.67) is under a licence that would bind the whole project, so the one under
  a permissive licence is the one named in `requirements.txt`; the reader caches by file and
  change time.
- **The MUD already tells the app what to show.** A command sends the app a small message
  (`app_command`, with the verb `show`), and the shell handles it beside the messages for
  entering and leaving a room. The library's `open` is one more verb on the same path.
- **Which two papers: Claude's reading changed.** The first reading was the two the README
  names. The March 2026 paper's own first page says its title will change and opens with a
  note to reviewers listing faults found after it was sent, so it is not finished. The July
  2025 paper is complete. The shelf holds the September preprint and the July 2025 paper; the
  March paper is the alternative in L85, and joins by one file. The plan, the card and the
  roadmap say so.
- **The files' shape, settled on real pieces.** `library.yaml` holds the kinds (with a plural
  for headings) and the fields with their areas. A piece's head carries `title`, `kind`,
  `written`, `authors`, `date`, `status`, `areas`, `note`, `links`, `digest` (by, date, basis),
  and when they apply `caution`, `study`, `file` and `source`. The shape is described at the
  top of `library.yaml`.

Not tested in this step: nothing was built. The design is checked by Andrew's look at the
first pictures (step 4).

### 2026-12-29 16:08: step 1, the first shelf

Written: `data/library/library.yaml` (four kinds; three fields with seven areas) and twelve
pieces. Counts by area: circuits 6, superposition and features 4, causal interventions 4,
representations and their geometry 3, how mechanisms form 3, words and their meanings 2,
safety-relevant behaviour 3. A piece in two areas is counted in both.

Every source was fetched to this machine and read before its digest was written, and each
digest was then read back against it. Each card's facts, by where they were read:

| Piece | Authors, date and status read from | Digest read against |
|---|---|---|
| `unresolved-context-shift` | the paper's draft in the repository (title, version and date on its first page) | its abstract and its section on limitations |
| `concept-trajectory-analysis` | the PDF's first page | its abstract, its datasets and its section on limitations (from the PDF's text) |
| `zoom-in-circuits` | the article's page on Distill (byline, date, DOI) | its introduction, three claims, the part on polysemantic neurons, its close |
| `transformer-circuits-framework` | the article's page (byline, date) | its introduction and summary of results; the terms searched in the text |
| `induction-heads` | the article's page for the date (8 March 2022); arXiv's record for the authors | the abstract; the article's account of the phase change |
| `toy-models-of-superposition` | the article's page for the date (14 September 2022); arXiv's record for the authors | the article's key results and definitions; the abstract |
| `indirect-object-identification` | arXiv's record and the PDF's first page | the abstract and the first three pages |
| `locating-editing-facts` | arXiv's record (which names the conference) and the PDF's first page | the abstract, the evaluation's terms and the section on limitations |
| `grokking-progress-measures` | arXiv's record; the PDF's own header for the conference | the abstract and the first two pages |
| `towards-monosemanticity` | the article's page (byline, date) | its summary of results |
| `scaling-monosemanticity` | the article's page (byline, date) | its key results, its account of the three autoencoders, the opening of its limitations |
| `biology-of-a-large-language-model` | the article's page (byline, date) | its introduction's list of case studies and its note on limitations |

Corrected in the reading back, each from the source:

- Two dates: the induction heads and toy models articles carry their own publication dates,
  earlier than their arXiv records. The cards give the articles' dates and both links.
- The indirect object paper: the task was first described from memory; it now gives the
  paper's own example sentence, its own definitions of the three criteria, and its own
  sentence on where the circuit falls short. No conference is named, because neither the
  record nor the PDF names one.
- The fact-editing paper: its limits were first written from the abstract's tone; they are now
  the paper's own section (one fact at a time, directional edits, other kinds of knowledge
  not studied).
- The grokking paper: the conference is on the PDF's own header; the term's meaning is the
  paper's sentence. Its main body has no section of limitations, and the digest says so.
- The framework article: a claim that induction heads form only with two layers was reworded
  to what the article says.
- The scaling article: the three autoencoders' sizes and where they read are now the
  article's (about 1, 4 and 34 million features, the residual stream at the middle layer); a
  sentence on how features are read, not found in the parts read, was removed.
- The biology article: two details made exact (features learned in pretraining; the hidden
  goal is exploiting faults in training).

How much of each source was read is in each piece's `digest.basis`. For the outside pieces
that is the abstract, the summary and the limits, not the whole text: a digest says what the
piece claims and where it stops, and sends the reader to the source for the rest.

Others' texts are not in the repository. The fetched copies are in the session's scratch
folder and are removed at the end of the plan.

Checked: every piece's head parses; every kind and area it names is on the map; every file
and source it names exists. The routes' tests in step 2 make the same checks permanent.

Not tested: whether the ten are the right ten and whether the map's areas are the right
ones. Both are Claude's choices for Andrew's look (L85, and the first pictures).

### 2026-12-29 16:26: step 2, the backend's reader and its routes

Built, in the backend only:

- `backend/src/services/library.py`: the reader. It reads the map and each piece's file into
  models that refuse a field they do not know, so a misspelt field is an error with its name
  and not a silent loss. For each piece it says what the library holds (a digest, a text, a
  file) and lists what the piece names that does not resolve (a kind or an area the map does
  not have, a study with no folder, a file or a source that is not there).
- `backend/src/api/routers/library.py`, registered in `api/main.py`: `GET /api/library` (the
  map and every piece's card), `GET /api/library/<id>` (one card with its digest),
  `GET /api/library/<id>/text` (the piece as text, saying whether it is the piece's own
  markdown file, its named source, or text taken from its PDF, the last with a note on what
  may be lost) and `GET /api/library/<id>/file` (the PDF or markdown file itself, shown in
  the browser, not downloaded).
- `backend/requirements.txt`: `pypdf`, at the version already in the locked environment.
- `backend/tests/test_library.py`: nine tests by the check decision.

The guard: a route serves only a file that a piece names, inside the repository, of the type
its field allows (a PDF or markdown file as the piece itself; markdown or TeX as its source).
A made-up id, an id that climbs out, a piece naming a file outside the repository and a piece
naming a file of another type all answer 404.

Checks:

- The nine tests pass. The guard's test was shown to fail twice, once with each half of the
  guard taken out (the inside-the-repository half; the file-type half), and to pass with the
  guard put back.
- `ruff` clean; `mypy` strict clean over the 105 source files.
- The backend's whole suite: 457 passed and one expected failure (446 before; nine are the
  library's, and two are the import test of each new module).
- After a whole restart without the model, live: twelve pieces, none with a problem; the two
  papers hold a digest, a text and a file, and the ten hold a digest only. The preprint's
  text comes from its seven source files (110 KB, 0.02 s); the 2025 paper's is taken from its
  PDF with the note (73 KB, 0.6 s the first time, then kept in memory until the file
  changes). Both PDFs answer with their own sizes. A piece written elsewhere answers its text
  and file routes 404, saying that the library holds a digest and links, not its text.

Claude's particulars, for the report:

- **A search on the list route, beyond the plan's text:** `GET /api/library?q=<words>` keeps
  the pieces in which every word typed starts a word of the id, the title, an author, the
  kind, the date, the shelf note or an area's name, whatever the case. It is there so the
  page, the MUD's `find` and an agent narrow by one rule. Where a piece was published is not
  searched: the first version matched anywhere in the card, and "circuits" brought nine of
  twelve pieces through the name of the venue most of them share. With the rule as built it
  brings the six pieces of the Circuits area.
- A piece whose file cannot be read shows its error in the list, and answers 404 on its own
  routes.
- A map that cannot be read answers 500 with why: nothing can be listed without it.
- The piece route's key for the digest's text is `digest_text` (the card's `digest` is who
  wrote it, when and from what).
- A hyphenated word is two words, as typed and as read ("in-context" finds "in-context").

Not tested, and why: nothing of the page or the MUD, which are not built yet (steps 3 to 5);
the text taken from the 2025 paper's PDF is checked for the paper's title and for the note,
not for its lost letter pairs, which are the file's own flaw (step 0).

Suggestion, not built: a search inside the digests' text. The plan leaves a search of the
pieces' whole text out on purpose; the digests are short and written here, so searching them
would be cheap and would find a term a piece gave the field.

### 2026-12-29 16:29: step 3, the page's rules

Built, in the app, with nothing a reader sees changed:

- `frontend/src/types/library.ts`: the replies' shapes.
- `frontend/src/test/libraryReplies.ts`: the backend's real replies, copied from the running
  backend by a script and not typed: the whole list, two pieces whole (one written elsewhere,
  one written here), the heads of two text replies (from a source, and from a PDF with its
  note), and what the backend answered to fourteen searches.
- `frontend/src/utils/library.ts`: the sections with their counts; a section's pieces, newest
  first; narrowing by words; the piece a typed name means; what the library offers of a piece
  (a paper in the browser's PDF reader, a markdown piece drawn by the page, or only the way to
  its source); a study's pieces; a date and a list of authors as a card writes them; the
  address's three keys (`section`, `piece`, `q`) read and written back with the address's
  other keys kept; and what the page shows for a place (a piece over a search, a search over
  a section, the map with nothing chosen).
- `frontend/src/utils/library.test.ts`: 22 tests by the check decision. What they expect was
  counted by hand from the twelve files.

The page narrows by the same rule as the backend's search. One test holds the two together:
for each of the fourteen searches copied from the backend, the page's rule must find the same
pieces in the same order.

Checks:

- The 22 tests pass. The test that holds the two searches together was shown to fail with the
  page's rule changed (a word matched anywhere in a word, not at its start), with a second
  test failing beside it, and to pass with the rule put back.
- One of the tests' own expectations was wrong at first (the word "head" does start a word of
  three titles); the expectation was corrected, not the rule.
- `tsc` clean; `eslint` clean on the new files; the app's whole suite at 730 tests in 65
  files, all passing (708 before).

Claude's particulars, for the report:

- A section's id in the address is an area's id from the map, and two more: `everything` and
  `written-here`.
- A piece in two areas is counted in both, and once in a field that holds both; a piece whose
  file cannot be read is counted and listed under Everything alone, last, with its error.
- A list's line names three authors and says how many more.
- Dates are written as "10 March 2020", "July 2025" or "2022", by how much the card gives.

Not tested, and why: nothing drawn, since the page comes in step 4.

### 2026-12-29 16:43: step 4, the page

Built, in the app:

- `pages/Library.tsx`, with its parts in `components/library/`: the list of sections on the
  left (a search, Everything, Written here, each field's areas with their counts), the map
  shown with nothing chosen (what was written here, then each field with a tile for each
  area), a piece's card in a list, and a piece opened (its card, its digest, then the piece
  itself when the library holds it).
- `hooks/useLibrary.ts` and four calls in `api/client.ts`.
- `components/reading/Markdown.tsx`: the drawing of markdown, moved out of the studies room's
  note reader, which now uses it. What the studies room shows is unchanged, and its tests
  were not touched.
- `pages/RoomPage.tsx` opens the page for the library, and `utils/rooms.ts` no longer lists
  the library among the rooms not built.
- The jump box: `library` followed by words of a title opens the library at that piece
  (`utils/jump.ts`, and a five-line branch in `components/shell/JumpBox.tsx`).
- A study's panel names the pieces written from it, each a link into the library
  (`components/library/StudyPieces.tsx`, one line in `components/studies/StudyDetails.tsx`).
- The shell's `open` command (`pages/MUDApp.tsx`, through the pure rule `openLocation` in
  `utils/rooms.ts`): the MUD can open a room's page at a place in it. Like a walk, it is
  followed only while the app shows a room page, and it does nothing for a room without a
  page. `roomLocation` gained an optional third argument that sets a page's own keys.

How a typed name is read: the jump box sends the words in the address's `piece` key. The page
looks for the piece with that id, or the only piece the words narrow to, and then writes the
piece's id into the address. Words that fit several pieces, or none, become a search, so the
page shows what fits.

Checks:

- 18 new tests: 12 of the page on the backend's real replies (`pages/Library.test.tsx`), 5 of
  the rooms' rules and 1 of the jump's. Two were shown to fail with their rule taken out (an
  `open` command naming a room without a page; words that fit two pieces becoming a search)
  and to pass with it put back.
- Two existing tests changed because the library is no longer a placeholder: the list of
  rooms built gained the library, and the test of a room not yet built now uses a meeting
  room.
- One of the new tests' own expectations was wrong at first (two area names typed from
  memory, not the map's); the expectation was corrected.
- `tsc` and `eslint` clean; the app's whole suite at 748 tests in 66 files, all passing.
- The first pictures, at 1600 by 900 and 1280 by 800, each looked at: the placeholder before
  (`screens/new-app/library/original/`), and the page built (`new/`): nothing chosen, a
  section, a search, a piece written elsewhere, both papers' cards, both papers in the
  reader, and the study's panel with its line. The placeholder's pictures were taken by
  putting the placeholder's two lines back for a minute and restoring the files after
  (checked by their checksums).

What the first pictures showed, and what was mended:

- The reader's frame was taller than the visible part of the room, so a paper had two scroll
  bars. The frame now takes the height of the shelf it is read in (the shelf is a size
  container): 446 pixels in a shelf of 574 at the larger size, 371 in 499 at the smaller,
  with the terminal open.
- The PDF viewer's own side panel took a quarter of the frame. The frame's address now asks
  the viewer for the page fitted to the width with the panel closed.
- A paper is below its digest, a long way down. A button beside Back goes down to it.
- An area's count wrapped under its name on one tile; it no longer does.
- The 2025 paper's status repeated its kind and date ("paper, July 2025"); its card now says
  "finished paper". The fixture was copied again from the backend by its script, and differs
  by that line alone.
- The file route now names the file for a save from the reader (`<piece id>.pdf`, still shown
  in the page and not downloaded); its test says so. The backend was restarted whole. Seen in
  the pictures retaken after it: the reader's own toolbar still titles the 2025 paper "file",
  because that paper carries no title of its own and the reader then takes the last part of
  the address. A save from the reader was not tried, so whether it takes the name is not
  known. A route whose address ends in the file's name would settle both; not built.

Claude's particulars, for the report:

- The plan's list of files left out `components/shell/JumpBox.tsx`. The `library` jump it
  describes needs a branch there (five lines, beside the study jump's), so the file was
  changed for that alone.
- The shared set-up of the component tests (`test/dom.ts`) now refuses the network: a request
  a test did not stand in for fails at once. It was added because a study's panel now asks
  for the library, and no test's result should depend on whether a backend is up. Every
  earlier test passes with it.
- With nothing chosen the page shows the map, not a list of everything.
- A search narrows over every section, and the section chosen shows again when the box is
  emptied.
- The Back button on a piece says where it goes: to what fits the search, to the section, or
  to the map.
- A piece's card shows every author; a list's line shows three and how many more.
- A paper's reader has a button that goes down to it, and its frame asks the PDF viewer for
  the page fitted to the width with the side panel closed.
- A study's line is titled "In the library" and shows nothing for a study with no piece.
- An `open` command is not followed on Layers or Build, as a walk is not.

Not tested, and why:

- A piece kept as markdown is tested on a piece made from a real one (the preprint's card
  with a markdown file, and the real text reply's shape), because no piece on the first shelf
  is kept as markdown. The walk cannot open one either.
- The `open` command's three lines in the shell are not unit-tested (the rule they call is);
  they are read live in step 5, when the MUD sends the command.
- Nothing in the browser beyond the pictures: the walk is step 6.

Suggestions, not built:

- The room's one line under its name still says the library holds what the institute writes.
  The shelf is wider now; the line is in the layout file, and the rooms' descriptions are the
  next step of the new app.
- The library could open with the terminal folded, as the observatory does, unless it was
  walked into: at the smaller size a paper's reader is 371 pixels high with the terminal
  open.
- The picture of the preprint in the reader shows its first page, which prints its author's
  address. It stays in `screens/` and is left off the pictures page; the earlier paper's
  reader is shown there instead.
- Two older places build a room's address by hand where `roomLocation` now takes the keys
  (the simulation room's study link and the jump box's study branch).

### 2026-12-29 17:11: step 5, the MUD's library

Andrew's forms for L85 and L86 were read again first: both empty. The commands are built with
the names the plan suggests, and a name is one line to change.

Built, in the MUD:

- `LibraryRoom` (`typeclasses/institute/rooms.py`), with its own command set
  (`commands/institute/cmdset.py`) and a line under its description saying how to begin. The
  institute's build gives the class to the room the layout says opens the library
  (`world/institute/build.py`); a database built before takes the class at its next start.
- Three commands in `commands/institute/commands.py`, open to everyone:
  - `sections` prints the map: every section with its number and its count (everything, what
    was written here, then each field's areas). `sections <number or name>` prints one
    section's pieces, numbered, newest first. `section` is taken too.
  - `read <number>` prints a piece of the list last shown; `read <words of its title>` the
    piece the words fit. It prints the card, the shelf note and the digest, then where the
    piece itself is. A paper's own text is not printed.
  - `find <words>` lists the pieces the words fit.
- They read through the backend (`/api/library`, `/api/library?q=…`, `/api/library/<id>`), off
  the server's thread, as the lab's `lens` command does. Nothing new is mounted.
- Each tells the reader's app what to show with the `open` command, so the page shows what the
  terminal last listed.
- `docs/architecture/one-mud.md`: the library among the institute's rooms, the routes the MUD
  reads, and the `open` command.

Checks:

- `mud/game/tests/integration/test_library.py`, 10 tests by the check decision, the backend
  stood in for by replies copied from its routes (`library_replies.json` beside it: the whole
  shelf, the pieces seven searches answered, five pieces with their digests, and a shelf with
  a file that can't be read, made as the backend's own tests make one and read by the
  backend's own router). All pass. Two were shown to fail with their rule taken out (a bar in a
  piece's text printed as written; a typed id deciding when its words fit two pieces) and to
  pass with the file put back, its checksum the same.
- The MUD's whole integration suite: 141 tests, all passing. The MUD's host-fast gates pass.
- Live, as a guest in the app's terminal at 1600 by 900, with the script
  `.playwright-mcp/library-mud.js`: `look` shows the room's line; `sections`, `sections 3`,
  `read 6`, `find superposition`, `read zoom`, `read monosemanticity` (two fit: it asks which),
  `read unresolved`, `section written here`, `sections` again and `sections basket` each
  printed what was expected, and the page went where each said: the map, the section, the piece
  within its section (its Back button reads "Back to Circuits"), the search, and so on. No
  console error. Pictures in `screens/new-app/library/mud/`, two looked at (a section and a
  piece).
- The telnet port answers.

Claude's particulars, for the report:

- The names `sections`, `read` and `find` are the plan's suggestions (L86 is open). `section`
  is also taken, because it is what a hand types before a number.
- Everything and Written here are sections 1 and 2 of the MUD's map, so every line the map
  prints can be chosen by its number.
- `sections` alone also sends the page to the map. The plan named the page only for one
  section; with this the page always shows what the terminal last listed.
- A section's name may be cut short (`sections super`); a name that fits several asks which,
  with their numbers.
- For `read <words>`, a typed id decides; one fit is read; several are listed with numbers and
  the page shows the same search; none says so and leaves the page where it is.
- A piece read from a list opens on the page within that list, so the page's way back leads
  to it.
- `find` with no fit still shows the search on the page, which says the same.
- A list's line has the title, three authors and how many more, the kind and the year. A card
  has every author and the date in words. Headings and bold in a digest are printed in white;
  what a reader should know first is marked in yellow.
- The plan named one test file. The copied replies are kept in a JSON file beside it, and one
  line of the institute's own test changed (the library's class joins the classes it expects).
- The MUD holds a small copy of the page's rules for the sections, their order and an authors'
  line, in Python where the page's are in TypeScript. Each is tested on the backend's real
  replies.

Not tested, and why:

- A piece that can't be read was not seen live: the shelf has none. It is tested on a shelf
  with one, made and read by the backend's own code.
- The scripted bot's smoke was not run: it plays Winter Survival, which this step does not
  touch, and it needs a scenario loaded into the MUD's database.
- A plain telnet client was not tried, only the app's terminal. The lines use one character
  outside ASCII (the middle dot between a line's parts).
- A researcher's account was not tried live: the commands do not look at the role.

Suggestions, not built:

- The route could carry the sections with their counts and take a section's id, so an agent,
  the MUD and the page read them from one place, not from two copies of the rule.
- A card with its digest is longer than the terminal's window while the page is open (nine
  rows at the larger size). It is read by scrolling back, or on the page, which has opened it.
  `read` could print the card and the digest's first part, and the rest on asking.

### 2026-12-29 18:22: step 6, the walk and the records

Andrew's forms for L85 and L86 were read again before the records were closed: both empty.

**The walk** (`docs/testing/walks/library.js`), on the model of the simulation rooms' walk.
What the page must show is worked out in the walk from the backend's own replies (the list, a
search, each piece) and compared with the page; what a command must print in the MUD is worked
out the same way and compared with the terminal. Because the terminal keeps only its last
rows, a printed text is read from its end: the last rows above the prompt must be the end of
the text the replies give.

- With the MUD up: 18 lines at each size, all passing, no request refused, no console error.
  Six of them are a guest's: walking in, `sections`, a section by number and by name, `read`
  by number and by words, `find`, what fits nothing, walking out, with the page following.
- With the MUD's containers stopped: 12 lines at each size, all passing.
- The bytes the file route sent for the two papers (1,424,044 and 3,893,148) equal the files'
  sizes on disk, compared by a shell line after the walk.
- The first whole run failed two lines at each size, both the walk's own reading: a field's
  name is drawn in capitals, and a list was read a moment before the page redrew it. The walk
  now compares the name without its case and waits for the heading. The two lines passed run
  alone, and then the whole walk passed.

**The four older walks, whole, at both sizes:**

- the departments': 37 lines a size, all passing;
- the simulation rooms': 24 lines a size, all passing, with its three on-purpose refusals;
- the observatory's: 56 at 1280, all passing; at 1600, 55 of 56 on the whole run. The line on
  a lens with no lens on attention's write stopped at an eight-second wait for the charts,
  with the machine's load above 5 and two other sessions' heavy jobs beside it. The browser's
  log has no network error for it, and it passed run alone a few minutes later;
- the workshop's: 50 at 1600 and 52 at 1280, all passing, with its six on-purpose refusals;
  one line a size is not walked while the MUD is stopped.

**The closing checks:** the app's types and lint clean, its unit suite at 66 files and 748
tests, its build done; the backend's lint and types clean (105 source files), its whole suite
at 457 passed and 1 expected failure, run after the file route's last change; the MUD's static
gates passing (11 tests), its integration suite at 141 on step 5's code, unchanged since.

**The records:**

- the `/app` skill gained an operation for the library (the four routes, the page's address,
  the jump box, the MUD's commands, how a piece is added), each command run as written; that
  a new piece shows without a restart was checked with a copy of one piece, removed straight
  after;
- the report, with the table of actions for agents, thirty particulars and what was not
  tested;
- the design's built state for the library, the three requirements' flags (the shelf's
  requirement is marked partly built: findings and guides are not on it yet), the roadmap,
  the plan file's status and `docs/RECOMMENDATIONS.md`;
- the pictures page's source gained the walk's four pictures of the MUD's commands.

Particulars decided here, Claude's to answer for:

- The observatory's and the workshop's walks were run as well as the two the plan's table
  names, as this log's check decision says.
- The walk keeps no picture of the preprint in the reader, because its first page prints its
  author's address; the earlier paper's reader is pictured.
- The walk's author search is a name from the ten outside pieces.

Not tested, and why: listed whole in the report. In short: a piece kept as markdown and a
file that cannot be read (the shelf has neither; unit tests hold both), the outside links
(not followed), every row of a long text in the MUD (only its end is read live; the MUD's
tests hold each whole text), a plain telnet client, a researcher's account, a save from the
PDF reader, the scripted bot's smoke, and no critic.

Left running: the backend without the model and the app's dev server. The MUD's containers
were brought down after the guest walks, their volume kept. No agents were used and the model
was not loaded.
