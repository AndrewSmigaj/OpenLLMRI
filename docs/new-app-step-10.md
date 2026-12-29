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

Approved and started on 2026-12-29. The plan is revised on his answers and the records carry
them. Nothing is built yet.

## In flight

Step 0, reading and design: the PDF probe, one page of each PDF's text, and the shape of the
map file and of a piece's file settled on one real piece.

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

- [ ] 0. Reading and design
- [ ] 1. The first shelf: the map and the twelve pieces with their digests
- [ ] 2. The backend's reader and its four read-only routes
- [ ] 3. The page's rules
- [ ] 4. The page, the shared reader, the jump, the study's line, the shell's `open` command
- [ ] 5. The MUD's library
- [ ] 6. The walk and the records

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
