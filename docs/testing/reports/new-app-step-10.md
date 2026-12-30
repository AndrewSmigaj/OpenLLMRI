# Report: the new app, step 10 (the library)

Related: docs/plans/new-app-step-10.md (the plan), docs/new-app-step-10.md (the run log),
docs/testing/walks/library.js (the walk), docs/architecture/plan.md "The new app" (the roadmap),
docs/design/design.md "The app and its rooms" (the design), docs/architecture/one-mud.md (the
institute's rooms in the MUD)

2026-12-29. Planned that day and put to Andrew with three questions (L82, L83, L84). He
answered all three the same day in the cards' forms, each with a note that widens the library;
the plan was revised on his notes before anything was built. Built the same day in six commits
(`4d3a703`, `3c6b958`, `a2f4e2a`, `9302252`, `c9d4f1e`, and the one that carries this report),
each pushed. No agents were used. The model was never loaded. Two questions of Claude's are
open (L85, L86); neither blocks.

## What changed

- **The library has a shelf** (`data/library/`). One small file is the map: the kinds a piece
  can be (paper, article, finding, guide) and the fields the institute works in, each with its
  areas. Every piece is one file: a head (its card) and a digest written to be read by an
  agent, in five parts (what it shows, how, the terms it gave the field, the limits it names,
  why it is on this shelf). Status: new (approved, 2026-12-29).
  - **The map today:** mechanistic interpretability (circuits; superposition and features;
    causal interventions; representations and their geometry; how mechanisms form),
    linguistics (words and their meanings) and alignment (safety-relevant behaviour, seen
    inside). The fields, the areas and their names are Claude's.
  - **The first shelf, twelve pieces:** two written here (the September 2026 preprint with its
    PDF and its source text, and the July 2025 paper with its PDF) and ten from elsewhere,
    each held as a digest and links. Which two and which ten is Claude's choice (L85).
  - **Others' texts are not in the repository.** Each source was fetched, read, and its digest
    read back against it; the digest's `basis` says how much was read.
- **The backend reads the shelf and serves it by four read-only routes** (`GET /api/library`,
  with `?q=` to search; `/api/library/<id>`; `/api/library/<id>/text`; `/api/library/<id>/file`).
  A route serves only a file a piece names, inside the repository, of the type its field
  allows. What a piece names that does not resolve is reported beside the piece, and a file
  that cannot be read is listed with its error. Status: new (approved, 2026-12-29).
- **The library has its page** (`/rooms/library`, `pages/Library.tsx`). On the left: a search,
  Everything, Written here, and each field's areas with their counts. Beside them: the map
  with nothing chosen, a section's pieces, what a search fits, or a piece opened: its card,
  its digest, and the piece itself when the library holds it (a paper in the browser's own
  PDF reader, as tall as the shelf, with a link that opens it in a tab of its own). The
  address keeps the place. The page only reads. The original was a placeholder naming the
  step that would build it. Status: new (approved, 2026-12-29).
  - **The jump box** takes `library` and `library <words of a title>`.
  - **A study's panel names the pieces written from it,** each a link into the library, and a
    piece's card links to its study.
  - **The studies room's note reader and the library draw markdown with one shared component**
    (`components/reading/Markdown.tsx`). What the studies room shows is as it was.
- **The MUD can open a room's page at a place in it** (the shell's `open` command, beside
  `show`): followed while the app shows a room's page, as a walk is. Status: new (approved,
  2026-12-29).
- **The MUD's library has three commands, open to everyone** (L84): `sections` (the map,
  numbered, or one section's pieces by number or name), `read` (a piece by its number in the
  list last shown, or by words of its title: its card, its shelf note and its digest), and
  `find` (the pieces some words fit). They read through the backend, and each opens the
  library's page at the same place in the reader's own app. The original was a room with one
  line of description. Status: new (approved, 2026-12-29); the names are Claude's and wait
  for a decision (L86).

## Check decisions, as carried out

| Step | Decision in the run log | Carried out |
|---|---|---|
| 0 Reading and design | `none` | a probe page showed the walk's browser draws a PDF inside a page; a first and a middle page of each paper read as text; the files' shape settled on real pieces |
| 1 The first shelf | `none` (written content, read against its sources) | every source fetched and read before its digest; each card's facts compared with its source field by field; seven digests corrected in the reading back |
| 2 The backend's reader and routes | `unit`; the backend's whole suite | nine tests on the real files; the guard's test shown failing twice, once with each half of the guard taken out; 457 passed and 1 expected failure |
| 3 The page's rules | `unit` against the routes' real replies | 22 tests on replies copied from the running backend; the test that holds the page's search to the backend's shown failing with the rule changed |
| 4 The page | `unit`; `capture (for the owner)` | 18 tests (12 of the page, 5 of the rooms' rules, 1 of the jump); two shown failing with their rule taken out; pictures at both sizes beside the placeholder, each looked at, nine on the pictures page |
| 5 The MUD's library | `unit` in the MUD's integration tests; the static gate; live as a guest | ten tests on replies copied from the real routes; two shown failing with their rule taken out; the MUD's suite at 141 tests; each command read live with the page following |
| 6 The walk and the records | `e2e` at both sizes, then four older walks whole | below |

No critic gate: the allowance is used up and none was asked for. The owner is the gate for the
look.

## What ran, with results

**The library's walk** (`docs/testing/walks/library.js`), in a real browser against the
running backend, at 1600 by 900 and 1280 by 800. What the shelf must hold, and in what order,
is worked out in the walk from the backend's own replies and compared with the page. With the
MUD up: **18 lines at each size, all passing, no request refused, no console error.** With the
MUD's containers stopped: **12 lines at each size, all passing** (the six guest lines are not
run). What the lines hold:

- **From the entrance hall's map:** the library chosen and gone into; the sections and their
  counts on the left equal the backend's (nine sections; Everything 12, Written here 2); the
  map shows what was written here and every field's areas with their counts and their lines.
- **Every section, chosen on the left:** its heading, its field and what it says of itself,
  and its pieces as whole cards in the backend's order, newest first.
- **Every one of the twelve pieces opened:** its authors, kind, date and standing; its shelf
  note; what to know before reading; its areas; its links with their addresses; the line of
  its study; who wrote its digest, when and from what; the digest's five headings, its first
  line and its last line against the backend's text; what the library says it holds; a reader
  only where the library holds a file.
- **Both papers held here:** the button goes down to the reader, which stays inside the shelf
  (at least 320 pixels high); the reader's address and the link beside it are the file
  route, which answers `application/pdf`, shown in the page and named `<piece id>.pdf`, and
  begins as a PDF; the frame holds a document. The bytes the route sent were compared with the
  files on disk after the walk: 1,424,044 and 3,893,148 bytes, the files' own sizes.
- **A piece and its study lead to each other;** a study with no piece has no line of the
  library.
- **A study's note is still read in the studies room,** with its own heading and whole.
- **The jump box:** `library` opens the map; with words of one title, that piece; with words
  two pieces fit, what fits; with words nothing fits, it says so.
- **The search box,** for nine searches (a title's word, an author, a year, an area's name, a
  kind, a word cut short, two words, a hyphenated word, and words nothing fits): the page
  lists exactly what the backend's own search returns, in the page's order; emptied, it shows
  the map again.
- **A piece's ways back** to its section, to what a search fits, and to the map; an area on
  its card opens that area.
- **What the address names and the shelf does not hold** is answered in words.
- **As a guest in the MUD** (six lines): a visitor connects in the entrance hall and walks
  into the library, the app following with the terminal open, and `look` says how to begin;
  `sections` prints the map and brings the page back to its map; a section by its number
  prints its pieces and the page shows it; `read` with a number prints that piece and the
  page opens it within the section, its Back button leading there; `find` prints what the
  backend's search fits and the page shows the same search; `read` with words opens the one
  piece they fit; words two pieces fit ask which, and a number then reads one; a section by
  its name; a paper held here is not printed and the page opens it; a name and words that fit
  nothing are said plainly and leave the page where it is; walking out, the app follows.
  The terminal shows only its last rows, so what a command printed is read from its end: the
  last rows above the prompt must be the end of the text the backend's replies give.

The first whole run had two failing lines at each size, both the walk's own reading and
neither the page's: a field's name is drawn in capitals, and a list was read a moment before
the page had redrawn it. The walk was mended (it compares the name without its case, and
waits for the heading); the two lines were run again alone, and then the whole walk passed.

**The four older walks, run whole afterwards,** because the step changed files they share
(the room's page, the shell, the jump box, the rooms' rules, the studies room's reader):

- **The departments' walk:** 37 lines at each size, all passing, nothing refused, with the MUD
  up and a guest walking into the lab.
- **The simulation rooms' walk:** 24 lines at each size, all passing, with the MUD up; its
  three refused requests are the three it asks for on purpose.
- **The observatory's walk:** 56 lines at 1280 by 800, all passing. At 1600 by 900 the whole
  run passed 55 of 56: the line on a lens with no lens on attention's write stopped at an
  eight-second wait for the charts. The machine's load average was above 5 at the time, with
  two other sessions' heavy jobs beside the walk, and the browser's log holds no network error
  for the line. Run alone a few minutes later, it passed. It is read as the busy machine: the
  step changed no file among the observatory's own components.
- **The lens workshop's walk:** 50 lines at 1600 by 900 and 52 at 1280 by 800, all passing,
  with the six refused requests it means to see. One more line at each size is not walked
  while the MUD is stopped (a visitor's controls, which the page's tests hold). It ran its
  small jobs on the throwaway `walk-…` lenses and never pressed Save.

**The plan's closing checks:**

| Check | Result |
|---|---|
| The app's types (`tsc -b`) and lint | clean |
| The app's unit suite | 66 files, 748 tests, all passing |
| The app's build | built |
| The backend's lint and types | clean; 105 source files |
| The backend's whole suite, run after the file route's last change | 457 passed, 1 expected failure |
| The MUD's static gates | pass (11 tests) |
| The MUD's verification before step 5's commit (`make verify`) | gates, compose config, validate, probes and tests OK |
| The MUD's integration suite, on step 5's code, unchanged since | 141 tests, all passing |
| The MUD's commands, live as a guest | read in the walk's six guest lines at both sizes |

The MUD's containers were brought down after the guest walks, with their volume kept. The
scripted bot's smoke was not run (under what was not tested).

## Actions for agents

Everything the page and the MUD's library show comes from routes an agent can call [LENS-59].
What each does beside the route or command, and the skill operation that carries it:

| On the page or in the MUD | Route or command | Skill operation |
|---|---|---|
| the map of fields and areas, and every piece's card | `GET /api/library`; in the MUD, `sections` | `/app` OP-8 (new) |
| a section's pieces | the same reply, by a card's `areas` and `written`; in the MUD, `sections NUMBER_OR_NAME` | `/app` OP-8 |
| a search | `GET /api/library?q=WORDS`; in the MUD, `find WORDS` | `/app` OP-8 |
| a piece's card with its digest | `GET /api/library/PIECE_ID`; in the MUD, `read NUMBER` or `read WORDS` | `/app` OP-8 |
| a piece's text, when the library holds it | `GET /api/library/PIECE_ID/text` (its own file, its source, or text taken from its PDF, with a note) | `/app` OP-8 |
| a paper itself | `GET /api/library/PIECE_ID/file` | `/app` OP-8 |
| a study's pieces, and a piece's study | a card's `study`; `GET /api/studies` | `/app` OP-8 |
| open the page at a section, a search or a piece | the address: `/rooms/library?section=`, `?q=`, `?piece=`; the jump box's `library WORDS` | `/app` OP-8 |
| turn a player's own app to a place in the library | in the MUD, any of the three commands (the `open` app command) | `/app` OP-8 |
| add a piece | one file in `data/library/pieces/`, in the shape `data/library/library.yaml` describes; the list route then reports what it names that does not resolve | `/app` OP-8 |

The `/app` skill gained OP-8, and its description now names the library, so an agent looking
for the shelf finds it. Each command was run as written against the running backend. That a
new piece's file shows without a restart was checked with a copy of one piece, removed
straight after.

## What the walk and the build found, and what was done

- **A paper's reader was taller than the visible part of the room,** so a paper had two
  scroll bars (the first pictures). The reader now takes the height of the shelf it is read
  in; the walk holds that it stays inside the shelf.
- **The PDF viewer's own side panel took a quarter of the reader.** The reader's address now
  asks for the page fitted to the width with the panel closed.
- **A search that matched anywhere in a card brought nine of twelve pieces for "circuits",**
  through the name of the venue most of them share. The rule became: every word typed starts
  a word of the id, the title, an author, the kind, the date, the shelf note or an area's
  name. The page's rule and the backend's are held together by a test on fourteen real
  searches, and the walk compares nine more live.
- **A study's panel now asks for the library,** so a component test could have depended on a
  backend being up. The tests' shared set-up now refuses the network.
- **The reader's own toolbar titles the July 2025 paper "file".** That PDF carries no title
  of its own, and the viewer then takes the last part of the address. The file route now
  names the file for a save (`<piece id>.pdf`, tested), but the toolbar is unchanged and a
  save from the reader was not tried. A route whose address ends in the file's name would
  settle both; not built.
- **Two of the walk's own readings were wrong on its first run** (above); the page was right.
- **A card with its digest is longer than the terminal's window** while the page is open
  (about nine rows). It is read by scrolling back, or on the page, which has opened it.
- **The room's one line under its name still says the library holds what the institute
  writes.** The shelf is wider now. The line is in the layout file, which this plan does not
  open; the rooms' descriptions are the next step.

## Particulars decided while building, Claude's to answer for

The shelf:

1. **Which twelve pieces** (L85, open): the September 2026 preprint and the July 2025 paper,
   not the March 2026 paper, whose own first page says it is unfinished; and the ten from
   elsewhere.
2. **The map's three fields and seven areas,** their names and their one-line summaries.
3. **Four kinds:** paper, article, finding, guide. Only the first two are used so far.
4. **A digest's five parts,** and that a digest of an outside piece is written from its
   abstract, its summary and its limits, saying so in its `basis`.
5. **An article's own date is used where it is earlier than its arXiv record's** (two
   pieces); both links are on the card.
6. **The July 2025 paper's card carries a line to read first** (earlier work on another
   model; its PDF's text loses some letter pairs), and its standing reads "finished paper".

The backend:

7. **A search on the list route** (`?q=`), beyond the plan's text, so the page, the MUD and
   an agent narrow by one rule. Where a piece was published is not searched. A hyphenated
   word is two words.
8. **A file that cannot be read is listed with its error** and answers 404 on its own routes;
   a map that cannot be read answers 500 with why.
9. **The PDF reader is the one under a permissive licence,** not the faster one, whose
   licence would bind the whole project.
10. **The file route names the file `<piece id>.pdf`,** shown in the page and not downloaded.

The page:

11. **With nothing chosen the page shows the map,** not a list of everything.
12. **Section ids in the address** are the areas' ids and two more, `everything` and
    `written-here`. A piece in two areas is counted in both.
13. **A search narrows over every section;** the section chosen shows again when the box is
    emptied.
14. **Typed words name a piece only when they fit one;** words that fit several, or none,
    become a search that shows what fits.
15. **A piece's Back button says where it goes:** what fits the search, the section, or the
    map.
16. **A list's line names three authors and how many more;** a card names them all. Dates are
    written in words, by how much of the date the card gives.
17. **A paper's reader:** below the digest, with a button that goes down to it; as tall as
    the shelf; the page fitted to its width.
18. **A study's line is titled "In the library"** and shows nothing for a study with no
    piece.
19. **An `open` command is not followed on Layers or Build,** as a walk is not.
20. **Two files the plan did not name were changed:** `components/shell/JumpBox.tsx` (five
    lines, the `library` jump) and the component tests' shared set-up (`test/dom.ts`, which
    now refuses the network).

The MUD:

21. **The names `sections`, `read` and `find`** (L86, open); `section` is taken too.
22. **Everything and Written here are sections 1 and 2,** so every line of the map can be
    chosen by its number; a section's name may be cut short, and a name that fits several
    asks which.
23. **`sections` alone also sends the page to its map.** The plan named the page only for one
    section; with this the page always shows what the terminal last listed.
24. **`read` with words:** a typed id decides; one fit is read; several are listed with
    numbers and the page shows the same search; none says so and leaves the page.
25. **A piece read from a list opens on the page within that list,** so the page's way back
    leads to it. `find` with no fit still shows the search on the page.
26. **A paper's own text is not printed in the MUD;** the card says where to read it.
27. **The MUD holds a small copy of the page's rules** (the sections, their order, an
    authors' line), in Python where the page's are in TypeScript; each is tested on the
    backend's real replies. A list's line there gives the kind and the year.
28. **Two files the plan did not name:** the replies copied from the routes are kept in a
    JSON file beside the MUD's test, and one line of the institute's own test changed (the
    library's class).

The walk:

29. **The observatory's and the workshop's walks were run as well as the two the plan's table
    names,** as the run log's check decision says: the step changed files they share.
30. **The walk keeps no picture of the preprint in the reader:** its first page prints its
    author's address. The earlier paper's reader is pictured.

## What was NOT tested, and why

- **Whether the twelve are the right twelve, and the areas the right areas.** Both are
  choices for Andrew's look (L85, and the pictures).
- **The digests against the whole of each outside piece.** Each was read against the parts
  its `basis` names (the abstract, the summary, the limits), not the whole text.
- **A piece kept as markdown, live.** No piece on the first shelf is one. The page's test
  uses a piece made from a real card and the real text reply's shape; the walk cannot open
  one.
- **A file that cannot be read, live.** The shelf has none. The backend's test makes one, the
  page's rule is unit-tested, and the MUD's test reads a shelf with one through the backend's
  own router.
- **The outside links were not followed.** The walk compares each link's name and address
  with the card and stays inside the app.
- **Every row a command prints in the MUD.** The walk reads the rows the terminal still
  holds, the end of each text; the rows scrolled away are compared only in the MUD's unit
  tests, which hold each whole text.
- **A plain telnet client.** Only the app's terminal was used. The lines hold one character
  outside ASCII (the middle dot between a line's parts).
- **A researcher's account.** Live checks never log in as an admin; the commands do not look
  at the role, and the unit tests run them as a visitor.
- **The `open` command with the app on Layers or Build, live.** The rule is unit-tested.
- **A save from the PDF reader,** and so whether a saved file takes the piece's name.
- **The scripted bot's smoke.** It plays Winter Survival, which this step does not touch.
- **No critic looked at the page.** The allowance is used up and none was asked for.

## For Andrew

- **His look** at the page and at the MUD's commands: on the pictures page, the first section
  is the library, beside the placeholder.
- **Two open cards** on the design page, "Decisions needed": L85 (the first shelf as Claude
  chose it) and L86 (the names of the MUD library's commands). A paper is one file to swap
  and a name one line.
- **The thirty particulars above** are Claude's and wait for his look. The ones that shape
  the library most are 1 and 2 (what is on the shelf and how it is laid out), 4 (what a
  digest is), 11 (the map first) and 21 (the commands' names).
- **For the roadmap, from his answers, in no plan yet** [ORDER-29]: research agents filling
  the library (each run needs his yes, with its model and cost said first), and the map of
  concepts.
- **Suggestions, each waiting for a decision:**
  - the room's line in the layout file reworded, now that the shelf is wider than the
    institute's own papers;
  - the list route carrying the sections with their counts and taking a section's id, so the
    page, the MUD and an agent read them from one place, not from two copies of the rule;
  - a search inside the digests' text, which would find a term a piece gave the field;
  - `read` in the MUD printing the card and the digest's first part, and the rest on asking;
  - the library opening with the terminal folded unless it was walked into, as the
    observatory does: at the smaller size a paper's reader is 371 pixels high with the
    terminal open;
  - a file route whose address ends in the file's name, for the reader's title and a save;
  - the MUD's institute commands split into a file a room, now that three rooms have their
    own;
  - two older places that build a room's address by hand moved onto the one rule that now
    takes the keys;
  - the plan's own list (a copy of each outside text kept on the machine and not committed;
    the map marking the library when a piece is new; a piece proposed by an AI scientist; a
    paper's figures linked to their captures; findings notes and guides joined as pieces; the
    backend's command channel gaining `open`; a walk for the studies room; the README's
    links pointed at the library).
- **Still open from before:** the eighteen particulars in the simulation rooms' report and
  the seventeen in the departments'; the top bar cut at 1280; the slow list of lenses once
  after leaving the observatory; the thirteen out-of-date cards; the eighteen throwaway
  lenses and the listed old data, which are his to remove.
