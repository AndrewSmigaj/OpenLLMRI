# Report: the new app, step 9 (the simulation rooms)

Related: docs/plans/new-app-step-9.md (the plan), docs/new-app-step-9.md (the run log),
docs/testing/walks/simulation.js (the walk), docs/architecture/plan.md "The new app" (the roadmap),
docs/design/design.md "The app and its rooms" (the design)

2026-12-29. Planned that day and put to Andrew with three questions (L79, L80, L81); approved
the same day by his word in chat, Claude's recommendation for each (he named L78 beside L80 and
L81; L78 was answered and built already, so Claude took L79 to be the one meant, and said so).
Built the same day in three commits (`1fb3c27`, `5c389d2`, and the one that carries this
report), each pushed. No agents were used. The model was never loaded and no run was started.

## What changed

- **The seven simulation rooms have a page** (`/rooms/public_sim_1` to `public_sim_3`,
  `linguistics_sim`, `mech_interp_sim`, `alignment_sim`, `discordant_sim`; one page,
  `pages/SimulationRoom.tsx`). Play happens in the MUD's terminal, which the page opens on
  entry; the page is the room's shelf. On the left: what the room says of playing here, then
  the scenario library and the agent's runs captured so far, as lists that fold. Beside them:
  the sheet of what is chosen. The page only reads. The original was a placeholder naming the
  step that would build it; everything a simulation room does was typed in the MUD, and still
  can be. Status: new (approved, 2026-12-29).
  - **A set's sheet:** what it is for, what it varies on purpose, what it holds fixed, its named
    subsets, who used it (studies, runs, and the set's own record), the lines that play it, and
    where it comes from. A staged set opens on the shelf to its scenarios, which narrow by the
    label the set studies and by typed words.
  - **A scenario's sheet,** as the agent meets it: the room, what is carried, the objects, who
    is there, the question asked, and the choices with their commands, their types and which
    are right.
  - **A run's sheet:** its counts (right, wrong, unfinished, and how many ran out of ticks),
    what it played, the studies that hold its capture, its capture's link to the lens workshop
    and its lenses' to the observatory, and its results one by one. A result opens to the
    model's analysis text and leads to its scenario's sheet and back.
- **A department's own room lists its own first** (L80): the sets and the runs its studies name
  come first, marked with the study, and the rest of the library follows. Today that is the bus
  stop set and the April run, in alignment and in general mechanistic interpretability;
  linguistics and discordant studies say that none of their studies names one yet.
- **Two buttons type a scenario's play lines** (L81): "Play it" and "Have the agent play it" put
  `play <set> <scenario>` and `agent play <set> <scenario>` into the terminal as if typed,
  where the MUD answers. They are live for a researcher whose character stands in the page's
  room with the MUD connected; otherwise greyed, with the reason beside them. A whole set and a
  world have their lines shown and no button.
- **The shell's part** (`components/shell/shellContext.ts`, `pages/MUDApp.tsx`,
  `components/terminal/MUDTerminal.tsx`, `components/shell/TerminalDock.tsx`, `utils/rooms.ts`,
  `pages/RoomPage.tsx`): a page can learn whether the MUD is connected, open the terminal, and
  type a line into it. The terminal has one function for a typed line, used by its own box and
  by a page, so a button's line is echoed and sent exactly as one typed by hand.
- **The backend gained five read-only routes,** answered without the model:
  `GET /api/scenarios`, `/api/scenarios/<set>` and `/api/scenarios/<set>/<scenario>` for the
  library, `GET /api/agent/runs` and `/api/agent/runs/<capture>` for the runs. Nothing else in
  the backend changed.
- **The public rooms hold the same shelf for now.** Public play of Winter Survival, a world for
  each public room, comes with hosting and the pilot; the page says so in a line marked
  placeholder.
- **Not touched:** the MUD's code and tests; the Layers and Build pages and the forms only
  Build uses; hooks, settings and workflow files.

## Check decisions, as carried out

| Step | Decision in the run log | Carried out |
|---|---|---|
| 0 Reading and design | `none` | the placeholder and the MUD's own lists pictured at both sizes; six findings written down before any code |
| 1 The backend's routes | `unit`; the backend's whole suite | twenty tests (sixteen new) on fixtures copied from the lake; the guard against a name that leaves the library shown failing once; 446 passed and 1 expected failure |
| 2 The page's rules | `unit` against the routes' real replies | twenty tests on replies copied from the running backend |
| 3 The page and the shell's part | `unit`; `capture (for the owner)` | seventeen tests of the page; a fault in a result's link to its scenario caught by one of them; pictures at both sizes, sixteen put on the pictures page with the originals |
| 4 The two buttons | `unit`; live as a guest | the buttons' test shown failing once with the buttons always live; two tests of the terminal's typed line; a visitor's greyed buttons and the MUD's own refusal read in the walk |
| 5 The walk and the records | `e2e` at both sizes, then the three older walks whole | below |

No critic gate: the allowance is used up and none was asked for. The owner is the gate for the
look.

## What ran, with results

**The simulation rooms' walk** (`docs/testing/walks/simulation.js`), in a real browser against
the running backend, at 1600 by 900 and 1280 by 800. What each list and sheet must show is
counted in the walk from the backend's own replies, and read from the files where the walk
names a file, then compared with the page.

- **With the MUD up: 24 of 24 lines pass at each size.** No page error was logged. The only
  refused requests are the three the walk asks for on purpose (a set, a scenario and a run that
  do not exist).
  - Seven lines, one a room: reached through the jump box with the terminal folded by hand
    first, each room opens the terminal; its shelf equals the backend's lists in order, with
    its own first and marked; it says what it is (a public room's placeholder line, a
    department's own-first line, or the line that none of its studies names one).
  - The two buttons greyed with nobody logged in, and the reason beside them.
  - The bus stop set against its manifest: its purpose, reference and count, the studies and
    the runs that used it, its two lines and no button, and all 250 scenarios in the backend's
    order; narrowed to one label value (125) and to typed words.
  - Two scenarios against their files: the room and its description, the carried item, the
    objects and the person each with their two texts, the question asked, each choice's command
    and what it does, how many are right and how many wrong, and the file's key and hash.
  - Winter Survival: one line that enters it, no line for the agent, no list and no button.
  - Each of the four runs against the backend: its counts, what it played, its studies, its
    links' addresses, the number of result rows and the counts on its chips.
  - A run's result: narrowed to the wrong ones, one opened to its analysis text, its
    scenario's sheet and the way back to the run.
  - The April run's three links followed: its capture found chosen in the lens workshop, its
    lens in the observatory, its study open in the studies room.
  - A set, a scenario and a run that do not exist each answered in words.
  - As a guest in the MUD, four lines: a visitor connects in the entrance hall and walks into
    the first public room (the app follows, the terminal stays open); the MUD's own
    `scenarios` and `scenarios bus_stop_friend_foe_v2` print what the backend and the page
    list; the buttons are greyed for a visitor, saying only researchers play; `play` typed by
    hand is refused by the MUD and the page stays where it was; walking out leaves the
    terminal open, and walking into linguistics' simulation room opens its page.
- **With the MUD closed** (its containers stopped): the seven rooms' lines and the greyed
  buttons pass at each size, 8 of 8, with nothing refused. Each room still opens the terminal,
  lists the library and the runs and opens every sheet; its second line says the MUD is not
  connected. The sheets, the links and the guest's walk are reported as not run in that pass.
- **The counts the page and the backend agree on:** two sets (the bus stop set with 250
  scenarios, 125 friend and 125 foe; Winter Survival, a world) and four runs: April's with 498
  results over 249 scenarios (475 right, 9 wrong, 14 unfinished; 24 ran out of ticks), and
  three smoke runs of October with one, one and three results.
- **Three lines failed on the walk's first runs, and all three were the walk reading the page
  early,** before the studies had come: a department's line that it has none, a set's users,
  and a run's studies. The walk now waits on the page's own state there. The page was changed
  too: a sheet says it is still looking until the studies have come, where before it could say
  for a moment that nobody used a thing.
- Pictures in `screens/new-app/simulation/walk/` (28, at both sizes, six of them with the MUD
  closed). The fourteen of them on the pictures page and one more were looked at, with the two
  originals shown beside them; the other size of each was not. One of them, the world's sheet, had been taken a moment before its "who used
  it" line settled; the walk now waits there, and the picture was taken again.

**The older walks, whole, after the shell's changes** (the shell's context and the terminal
changed, so every room with a page was walked again):

- **The departments' walk** (`docs/testing/walks/departments.js`), with the MUD up: 37 of 37
  lines at each size; no request refused, no page error.
- **The observatory's walk** (`docs/testing/walks/observatory.js`): 56 of 56 lines at 1600 by
  900, with the hall's map at three sizes and the count of refused requests against Layers; no
  request refused, no page error. At 1280 by 800 the whole pass was run twice, and each time
  55 of 56 lines passed, a different line failing each time; every line passed in at least one
  of the two.
- **Both lines that failed at 1280 failed for a cause outside the app.** On the first pass,
  "opened at a layer with the attention row open, the charts come to rest on that layer"
  reported that the charts were not drawn; on the second, "the selection's own marks are
  ringed in the 3-D view" reported the ring not drawn yet. Each time the browser's log shows
  that line's own requests to the backend refused with `net::ERR_NETWORK_CHANGED` at that
  moment: the machine's network changed while the page was loading. The log holds four such
  moments in about eighty minutes of walking, so the machine's network was changing about
  every twenty minutes that day. Each line passed in the other whole pass, and three times of
  three run alone. A third whole pass was not run: at that rate another would likely be hit
  as well.
- **The lens workshop's walk** (`docs/testing/walks/workshop.js`): 50 lines pass at 1600 by
  900 and 52 at 1280 by 800, 102 over the two sizes as at the last two plans' close. One line
  a size is not walked, as before: a visitor's controls and a command sent from the MUD (the
  walk has no part in the MUD; the departments' and the simulation rooms' walks cover a
  visitor there). The six refused requests are the ones the walk means to see. It reused the
  throwaway lenses earlier runs left and left no new one.
- **A mistake of Claude's on the way, in a copy of that walk.** The walks are run one size at
  a time from copies. The workshop's walk runs some of its job checks at the first size and
  the rest at the second, and the copy first made for 1280 ran the first size's set there. It
  passed (50 lines), but it was not the laptop size's own set; the copy was remade with the
  walk's own switch for one size and run again, which is the 52 above. The walk itself did not
  change.

**The plan's closing checks** (2026-12-29, after the last change to any code):

- the app: types and lint clean, 708 unit tests in 64 files passing, the build made (run
  before the commit that carries the page, the last change to any app code; types and lint
  again at the close);
- the backend: lint clean, types clean (103 files), 446 tests passing and 1 expected failure,
  run at the close; no backend code changed after the routes' commit.

**The MUD.** Its static gate passed before each commit, the last included, and its telnet port
answered with the MUD's banner while the containers were up. Its code did not change. The
scripted-bot smoke was not run. The containers were started for the walks and stopped again
after them, as they were found; their volumes were not touched.

## Actions for agents

Everything the page shows comes from routes an agent can call [LENS-59]. What the page does
beside the route or command, and the skill operation that carries it:

| On the page | Route or command | Skill operation |
|---|---|---|
| the scenario library's sets | `GET /api/scenarios`; in the MUD, `scenarios` | `/agent` OP-5B (new) |
| a set's sheet and its scenarios | `GET /api/scenarios/SET` (`?subset=` for a named subset); in the MUD, `scenarios SET[/SUBSET]` | `/agent` OP-5 (now by route), OP-5B |
| a scenario's sheet | `GET /api/scenarios/SET/SCENARIO` | `/agent` OP-5B |
| the agent's runs captured | `GET /api/agent/runs` | `/agent` OP-3B (new) |
| a run's counts and results, with the analysis text | `GET /api/agent/runs/SESSION_ID` | `/agent` OP-3B |
| a department's own first | `GET /api/studies`: a study's `sets` and `captures` | `/app` OP-7 (new) |
| open a run's capture in the lens workshop, or its lens in the observatory | `POST /api/commands`, verb `show`, with `workspace` | `/app` OP-1 |
| open the page on a set, a scenario or a run | the address: `/rooms/ROOM?set=`, `&scenario=`, `?run=` | `/app` OP-7 |
| play a scenario oneself | in the MUD, as a researcher: `play SET SCENARIO` | none (a person's action) |
| have the agent play a scenario | `POST /api/agent/start`; in the MUD, `agent play SET SCENARIO` | `/agent` OP-1 |
| stop the agent's run | `POST /api/agent/stop`; in the MUD, `agent stop` | `/agent` OP-4 |

The `/agent` skill gained OP-3B and OP-5B, and its OP-5 now asks the route in place of
importing the backend's reader; the `/app` skill gained OP-7. Each command was run as written
against the running backend.

## What the walk and the build found, and what was done

- **A result's link to its scenario carried the wrong set.** A result names its scenario by
  key (`<set>/<file>`), and the page read it as a set's reference (`<set>@<version>`). Caught
  by the page's own test before any walk; a rule for keys and its test were added.
- **A sheet could say for a moment that nobody used a set, or that no study holds a run,**
  while the studies were still on their way. Found by the walk. The sheets now say they are
  still looking, and two tests hold it.
- **The page asked for the lenses of a run the backend does not hold** (a refused request in
  the walk's list). It now asks only for a run the backend returned; a test holds it.
- **An older test of the department's page raced with its own data** and failed about once in
  five runs under load. It now waits for its line. One line of `pages/Department.test.tsx`, a
  file the plan did not name.
- **The top bar cuts a long room's name** ("Mechanistic interpretability simulatio…") at both
  sizes. The room's header line just below gives it whole. This is the top bar's known cut.
- **The terminal connects twice when a page is first loaded,** as the departments' report
  noted; the walk waits for the MUD's welcome before it types.

## Particulars decided while building, Claude's to answer for

Each is as built and waits for Andrew's look. The first four were in the plan as put to him.

1. A run's results are shown scenario by scenario, with the model's analysis text, as what
   "the agent's runs captured" means on the page.
2. A scenario's sheet shows which choices are right to visitors too. The library is public in
   the repository, and the bus stop files carry the label in their names.
3. The terminal opens at its usual height, not taller.
4. The room keeps its header line (its name and what it is for), as a department's page does.

From building:

5. The shell's context gained three things for pages: whether the MUD is connected, a way to
   open the terminal, and a way to type a line into it.
6. A small shared hook, `hooks/useReply.ts`, carries a request's reply, its failure and its
   wait for the page's hooks. The plan's list of files did not name it.
7. The backend's new router is registered in `api/main.py` (one import, one line), and the
   library's reader uses PyYAML's C reader where it is built (the 250 files in 0.13 s against
   1.0 s, the same results). Neither was in the plan's list.
8. A set's `purpose` is headed "What it is for".
9. The public rooms' placeholder line names the library's worlds as it finds them, not Winter
   Survival by name in the code.
10. A room's line of what it is for comes from the layout file. For the public rooms it says
    visitors play Winter Survival there, which is ahead of what is built; the placeholder line
    under it says so.
11. The page has no list of doors (a department's page has one); the terminal and the map
    lead out.
12. A set or a run chosen again closes its sheet.
13. A run's lens links leave out legacy schemas. A lens with nodes opens in the observatory;
    one without (a mass-mean lens) opens in the lens workshop.
14. A run's results are all drawn at once: 498 rows for April's, narrowed by the chips and the
    search box.
15. The lists are read again when the event stream connects again, as the layout is.
16. A sheet says it is still looking until the studies have come.
17. A scenario opened from a run's result keeps the run in the address, and its sheet leads
    back to the run.
18. Entering a simulation room opens the terminal each time, by a link, the map or the jump
    box as well as by walking in; leaving does not fold it. The observatory and the lab fold
    the terminal when opened by a link, so the terminal's state now depends on the room
    entered last.

## What was NOT tested, and why

- **A researcher's `play` and `agent play` pressed live from the page.** Live checks never log
  in as an admin, a guest may not play, and `agent play` needs the model, which stays unloaded.
  Held by unit tests: the buttons send exactly the line shown, once, through the same function
  as a hand-typed line; and by the walk: a visitor's buttons are greyed, and the MUD itself
  refuses a visitor's `play`.
- **A run while it is going on.** No run was started in this plan. The lists are asked again
  when the event stream connects again; a new run appearing on an open page was not seen.
- **Every row of the MUD's own list of a set.** The walk compares the rows the terminal still
  holds (the end of the 250) with the backend's order; the rows that have scrolled away are
  not read.
- **A set whose manifest cannot be read, live.** No such set is in the library; the backend's
  test covers the entry, and the page's rule for it is unit-tested.
- **A named subset on the page.** The bus stop set has none. The route's `?subset=` is covered
  by the backend's test.
- **A run that played two sets.** None exists; the rules handle a list of sets and the test
  covers one.
- **The MUD's whole integration suite and its scripted-bot smoke.** The MUD's code did not
  change.
- **No critic looked at the page.** The allowance is used up and none was asked for.

## For Andrew

- **His look** at the page: on the pictures page, the first section is the simulation rooms,
  beside the placeholder and the MUD's own lists.
- **The eighteen particulars above** are Claude's and wait for his look. The ones that shape
  the room most are 1 (a run's results with the model's analysis text), 2 (right answers shown
  to visitors) and 18 (the terminal opened on every entry).
- **The three smoke runs of October** show in every room's list of runs until he removes them
  (the old-data list in `docs/RECOMMENDATIONS.md`); the eighteen throwaway lenses do not touch
  this page.
- **Suggestions, each waiting for a decision:**
  - a field in the list of captures saying which are agent runs, so the top bar's picker can
    mark them;
  - the MUD's reader and the backend's reader of the library made one module both use;
  - a run in progress shown on the page, with a button to watch it, when the slice on agents
    in scenarios is planned;
  - a button that enters a world, once public play exists;
  - the public rooms' line in the layout file reworded until public play is built;
  - a run's results drawn a page at a time, if a run much larger than April's is captured;
  - a scenario's sheet reachable from a study's panel, for the studies that name a scenario
    set;
  - one rule for the terminal when a room is opened by a link (particular 18).
- **Still open from before:** the seventeen particulars in the departments' report; the top
  bar cut at 1280; the slow list of lenses once after leaving the observatory; the thirteen
  out-of-date cards.
