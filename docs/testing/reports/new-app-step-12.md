# Report: the new app, step 12 (the walk of the whole app)

Related: docs/plans/new-app-step-12.md (the plan), docs/new-app-step-12.md (the run log),
docs/architecture/plan.md "The new app's checklist" (what is walked) and "Register of known
problems", docs/testing/walks/ (the walks), docs/testing/reports/new-app-step-6.md to
new-app-step-11.md (each room's report)

**Status: in progress.** This file is written as the step goes. So far it holds step 0 (the
table, the gaps, the one table of actions for agents, and the faults with a verdict each),
step 1 (the missing lines, as first run) and step 2 (the whole run). The the mends, the pictures, the cold reader's list, what was not tested and
the route for Andrew's walk come with their steps.

## The table: every checklist line, its room and its check

The checklist is the roadmap's, 39 lines [APP-1, APP-6]. Each line was read against the bodies
of the walks' lines and against the unit tests, on 2026-12-31. A walk's line is named by its
first words. The walks: O the observatory's, W the lens workshop's, D the departments' (with
the polysemy lab), S the simulation rooms', L the library's, T the descriptions'.

**When each last passed whole,** before this step: O, W, D and S on 2026-12-29; L on 2026-12-29,
after the descriptions went into the app; T on 2026-12-30, after the mend of the app's following;
the app's unit suite (756 tests) on 2026-12-30. The whole run (step 2) fills this in again for
all of them on one commit.

"Thin" means the check is weaker than the line it stands for; what is missing is in the last
column and is taken up under "The gaps".

### Every room (the shell)

| Checklist line | Its check today | Verdict |
|---|---|---|
| choose a capture (item count, target word) and a lens, legacy schemas apart | O "pickers: the capture with its item count…"; W "the top bar: the capture and the lens, legacy schemas apart…"; D "the lab: opens its preset…, the capture locked, the lens free", "the lens picker changes the lens in place" | checked in the three rooms that read a lens |
| background jobs: count, list, progress, cancel | W "jobs: a one-layer preview…, counted in the top bar; …cancelled from its own line", "jobs: walk-bench built…; named in the top bar's list while it runs"; O sees the button | thin: checked in the workshop alone; the list has no unit test; a job's progress is not asserted anywhere |
| the MUD's connection and the viewer's role | D, S and L each take a guest in ("both pickers locked for a visitor", "the room says only researchers play"); unit tests of each room hold a visitor's controls off | thin: the light and the role's chip are not read on every page |
| the terminal in a dock that folds and stays connected | O "the room opens with the terminal folded, and one press opens it"; W "the terminal opens under the room and folds again…"; S "reached by a link with the terminal folded, it opens the terminal"; T "a visitor connects…, its edge dragged up" | thin: no check that a folded terminal keeps its connection |
| the view's state in the page address; deep links | nearly every line of O and W reads the address; W "the open panels are in the address… and a reload keeps them"; D, S and L open from addresses | thin: checked in the rooms with a walk; in the hall, the studies room and the cold storage room by unit tests only |
| `show` commands, and job and lens events from the event stream | O "a `show` command opens its view where the viewer is"; W "a `show` command opens the workshop…, from the room and from another", "jobs: Validate…: its line, its badges and its panel follow by themselves"; D "the lab: a show of its capture stays in the lab…" | thin: a command arriving while the viewer is in a department, a simulation room, the library or the studies room is not walked; the hook that reads the stream has no unit test of its own |
| the lab's preset on entering its room, the capture locked | D's five lines on the lab and its guest's lines; five unit tests | checked |
| `app_command` from the MUD | D "guest: lens show opens another lens, and a legacy schema, on the lab's page"; L's four lines where `sections`, `read` and `find` move the page | checked: these are the MUD's only commands that send one |
| visitors only look | D, S and L as a guest; unit tests for the observatory's and the workshop's controls | thin: the observatory and the lens workshop have never been opened by a visitor in a walk (the workshop's walk says so in its own output) |
| a panel's error stays in its panel | O "a panel's error stays in its panel"; W "a panel whose request fails says so in its own panel…"; S and L "what the address names and … does not hold is answered in words" | thin: a refused request in a department, the hall, the studies room or the cold storage room is held by unit tests only |
| any panel fills the view and comes back | O "any panel fills the room and comes back" (all four panels); the lab shares the observatory's body | checked where a room has panels to fill. The workshop's bench folds its list to a strip in place of filling (W "the list folds to a strip…"), as built in its step |
| exports from every chart: PNG and SVG with the recipe inside, CSV and JSON | O "exports: …" (four kinds offered, a CSV saved by name; the 3-D view's JSON read for its camera); W saves the validation's three JSON files with their recipes, the comparison's, the axes' CSV, the flat plots' and a reading's; unit tests of the export helper | thin: no PNG or SVG file has been saved and opened in a walk; the hall's two exports are not walked |

### The observatory

| Checklist line | Its check today | Verdict |
|---|---|---|
| the cluster Sankey over all layers and the output column | O "the cluster Sankey over all layers and the output column" | checked |
| the expert Sankey: ranks 1 to 4 and all ranks weighted; top-N or all links; the fixed expert order | O "the expert Sankey: ranks 1 to 4 and all, top-N or all links" | thin: the order of the experts is tested in the backend, and not read from the chart |
| the layers in view, the overview strip, the layer header, scrolling together | O "the layers in view (7, 13, all)…" | checked (the room shows 7, 13 or all layers, as approved in its step) |
| colour: the axis, the gradient, stripes, a second axis, the output column's colours, the legend | O "colour: axis, gradient, stripes…" | checked |
| disagreement outlines on the cluster Sankey | O "disagreement outlines on the cluster Sankey" | thin by nature: the note is asserted, the outlines are canvas and are judged from the picture |
| select a node, a link, an item or a pipeline, and its path lights in both charts and in 3-D | O "Members…; an item card with its path", "a link and a pipeline light", "a cluster pipeline's chip lights its members, rings its chain…", "the selection's own marks are ringed in the 3-D view", "a click on a node or a link in either chart selects it"; the lighting rule's unit tests | checked |
| the step control; another step read through the lens, with how far out it sits | O "the step control; a step read through the lens…" | checked |
| the 3-D view and its controls | O "the 3-D view: colour by node or item…", "the 3-D view fills its panel…", "the camera follows a change of spread…" | checked |
| the details panel: the lens's summary, the report with its citations and checks, write or rewrite, questions | O "the details panel…", "the report on the lens, with nothing selected"; W "reports: …numbers checked…; none pressed" | checked as far as the standing rule allows: Write, Rewrite and Ask each start analysts and are never pressed in a walk |
| a node's details: neurons, the logit lens, the surface check, routing | O "the details panel: …a node card and its details"; the panel's unit tests | checked |
| an item's card: its path, its experts, its output, its run's other steps | O "Members…; an item card with its path" | thin: the run's other steps are not asserted |
| legacy schemas' reports and descriptions | O "a legacy schema: its charts, and no LLM reports" | thin: that the old written descriptions and reports show is not asserted |
| Members: a page at a time, searchable, the target word highlighted | O "Members: the selection, a page at a time, searchable…", "…every sentence in Members" | thin: the highlight is not asserted |
| Output: the contingency table with χ² and Cramér's V | O "Output: the contingency table…" | checked |
| Pipes and hubs: pipelines, hubs, experts involved; a pipeline lights its chain | O "a link and a pipeline light; Pipes and hubs", "Pipes and hubs: the network of latent space beside the expert network…" | checked |
| Expert fingerprints: a population, a difference grid, by class, with exports | O "Expert fingerprints" (that it draws), "clusters against experts over the fingerprint…"; three unit tests on the population | thin: the grid by class and the exports are not asserted |

### The lens workshop

| Checklist line | Its check today | Verdict |
|---|---|---|
| the capture's lenses with their badges; Validate | W "the room: the list by approach…", "jobs: Validate on walk-bench…" | checked |
| the form: Basic and Advanced, settings per layer, k, the hold-out design, filters, site, seed | W "a new lens with nodes: Basic, a number typed…", "a new lens: one reduction and one grouping in view at a time…"; the form's unit tests | checked |
| the one-layer preview | W "…the preview opens beside the form", "jobs: a one-layer preview from the form…; held out on request", "jobs: a one-layer preview on PCA with K-means…" | checked |
| compare lenses, with test lines and warnings | W three lines beginning "compare:" | checked |
| versions: k per layer beside the suggestions, a new version, save with keywords | W "k per layer: …nothing cut, Save not pressed", "jobs: a new version of walk-bench cut from a click on the k profile" | checked but for Save, which starts analysts and is never pressed |
| validation results and the k profile | W "validation: held-out scores across the layers and the k profile, each chart with its exports" | checked |
| tuning: the form with its estimate; the charts and winners | W "tune: the form with its estimate…", "jobs: the smallest search…" | checked |
| the axes analysis: its four views, with exports | W "the axes analysis: not run on one lens, run on another…", "jobs: the axes analysis worked out…" | checked |
| mass-mean lenses: the form, held-out results, readings of any capture, routing and tokens | W "a mass-mean axis: its own group, its results…", "a new mass-mean axis…", "jobs: the mass-mean axis walk-axis built…" | checked |
| the lens report and the k advisor; the analysts' test status and its button | W "reports: the lens report and the k advisor…; none pressed" | checked; the test's button is seen and never pressed |
| "Rebuild with…" | W "Rebuild with…: the form filled in from a lens…" | checked |

**Count:** of the 39 lines, 22 are checked in their room as they stand, 3 are checked as far
as a rule allows (a press that starts analysts), and 14 are thin. No line is without any
check, and nothing the old pages do was found missing from its room.

## What the rooms gained after the checklist

| Room or part | Its list | Its check today |
|---|---|---|
| the entrance hall | the map, a room chosen and kept in the address, going in, the box beside the map, the people in the hall, two exports | five unit tests; O "the hall's map fits the window"; T reads the box's description. No walk reads the hall against the backend |
| the studies room | every study by department, the search and the status filter, a study's details, a note read, the jump box's `study` | four unit tests; other rooms' walks pass through (W "the studies room's captures lead to the workshop", L "a study's note is still read in the studies room", D and S link to it). No walk counts it against the backend |
| the cold storage room | everyone off duty by department, the guests, the search, a card | one unit test; D follows a link to it. No walk of its own |
| the departments and the polysemy lab | the boards, the studies beside them, the lab | D, 37 lines a size |
| the simulation rooms | the shelves of sets, scenarios, runs; a visitor's limits | S, 24 lines a size (8 with the MUD closed) |
| the library | the map, sections, pieces, digests, the reader, the search; the MUD's three commands | L, 18 lines a size (12 with the MUD closed) |
| the descriptions | every room's text in the MUD and in the app; the following of the character | T, 31 lines a size |
| the observatory after its step | the attention row, the narrowing, the network of latent space, lenses of designed values, the window of layers | O's later lines (the walk has 56 a size) |
| the workshop after its step | the layers at a glance, the new kinds of lens, lenses of designed values | W's later lines (50 and 52) |
| the meeting room | a placeholder until the scientists' meetings | one unit test; T reads its text |

## The gaps, and where each is closed

**In the new walk** (`docs/testing/walks/institute.js`, step 1), because they cross rooms or
belong to a room with no walk:

1. every room's page opened from its address: its name, the bar along the top on one line, the
   jobs button and its list, the MUD's light and the viewer's role, no error, no request refused,
   nothing wider than the window;
2. one connection held through a tour of all 23 rooms, the terminal folded for half the way;
   then the other way, a room chosen in the app and the character found there;
3. the chosen capture and lens carried from the observatory to the workshop by way of the
   library and the hall;
4. a `show` command arriving while the viewer stands in each kind of room;
5. a visitor in the observatory and in the lens workshop: the pickers and whatever starts a job
   are off, and the page sends nothing that writes (the controls give no reason: see step 1's
   findings);
6. every page with the MUD closed;
7. a request refused in a department, the hall, the studies room and the cold storage room: the
   rest of the page stands;
8. the hall, the studies room and the cold storage room, each against the backend's own replies;
   the hall's two exports.

**In the observatory's own walk,** because they are that room's:

9. the experts in the order the backend gives;
10. an item's card on an agent's run: its run's other steps;
11. a legacy schema: its written descriptions and its reports;
12. Members: the target word highlighted;
13. the fingerprints: the grid by class, and an export saved;
14. one PNG and one SVG saved from a chart, each holding its recipe.

**Not closed by a walk, and said so:** a job's progress as a number (no job of this step runs
long enough to read it twice); the presses that start analysts.

## Step 1: the missing lines, as first run

The fourteen gaps are closed by the new walk (`docs/testing/walks/institute.js`, 62 lines a
size with the MUD up) and six lines in the observatory's own walk. Run on 2026-12-31 on a
loaded machine, so these are passes and failures, not timings; the whole run of step 2 is the
one that counts.

| What | 1600×900 | 1280×800 |
|---|---|---|
| The new walk, MUD up (62 lines) | 60 pass, 2 fail | 55 pass, 7 fail |
| The new walk's pages and jobs list, MUD closed (24 lines) | 23 pass, 1 fails | 20 pass, 4 fail |
| The observatory's six new lines | 6 pass | 6 pass |

No request was refused and the console held no error. Every failing line is one of two faults
already in the table below: the bar along the top, and the terminal's second connection. What
passed: all 23 pages open from their addresses, MUD up and closed; the tour of 23 rooms on one
connection, twelve walked into in the MUD and ten chosen in the app with the terminal folded;
the chosen capture and lens carried across four rooms; a show command arriving in eight kinds
of place; the hall, the studies room and the cold storage room against the backend's replies,
with the hall's two exports; a refused request in six places; a visitor's limits in the two
workbenches.

Each kind of line was seen to fail once against a wrong expectation, but the guest leaving;
the run log lists what was changed and what each line then said.

**Findings that are not faults:**

- For a visitor, 10 controls of the observatory and 46 of the lens workshop are off that are
  on with nobody logged in, the pickers aside. As those rooms were built. None says why in its
  hint. *Suggestion:* a short reason in the hint of each control that is off for a visitor.
- An item the lens does not hold, opened by its address, shows its card's text with no path
  and no list of its run's ticks. As built: it has no place in the lens until a reading puts
  it there.

## Step 2: the whole run

On commit `d679458`, on 2026-12-31, on a quiet machine (the load under 2 on 8 cores before each
walk), nothing of code changed during it.

**The walks, MUD up.** Lines that passed, of lines handed back:

| Walk | 1600×900 | 1280×800 |
|---|---|---|
| institute (new) | 60 of 62 | 55 of 62 |
| observatory | 65 of 65 | 65 of 65 |
| lens workshop | 51 of 51 | 53 of 53 |
| departments | 37 of 37 | 37 of 37 |
| simulation rooms | 24 of 24 | 24 of 24 |
| library | 18 of 18 | 18 of 18 |
| descriptions | 31 of 31 | 31 of 31 |
| all seven | 286 of 288 | 283 of 290 |

The nine failing lines are the new walk's: seven for the bar along the top and two for the
terminal's second connection, both in the table of faults. One line of the lens workshop's
walk was lost to a network change in the browser on the first pass at 1600; it passed alone
and the walk passed whole on a second pass, which is the one counted. No request was refused
but those the walks ask for on purpose, and the console held no error.

**The walks, MUD closed:** the new walk 31 of 32 and 28 of 32 (the bar's cuts), the
departments' 31 of 31, the simulation rooms' 8 of 8, the library's 12 of 12, at each size; each
walk says which of its lines it did not run for want of the MUD.

**The plan tier:** the app's types, lint, 756 unit tests and build; the backend's lint, types
and suite (460 passed, 1 expected failure); the MUD's lint, static gate and 147 integration
tests: all pass. The build is one script of 3,077.80 kB (944.44 kB compressed).

**The actions for agents:** the 51 commands of the four skills that only read were each run
once as written, with real ids. All answer. Two are written wrongly and go to step 3: the
`/cluster` line that sums up a search stops on a lens tuned before groupings existed, and the
`/analyze` line that names a capture's sentence set prints `None`.

## Lines that go with the old pages

For step 13's list. These walk lines are about Layers or Build and go when the pages go:

- O: the second half of "a `show` command opens its view where the viewer is" (a show from
  Layers stays in Layers); the closing line that compares the requests refused in the
  observatory with those refused in Layers.
- W: "Build, kept as it is until the retirement…"; "the old Build page lists … with what it
  is…"; "Build's own tune and k forms…"; "Open in Layers takes … to the old Layers page…"; the
  words "as Build does" in the first build's line.
- D: the second half of "guest: walking out to linguistics leaves the lab; from the old Layers
  page, walking in loads the old preset there".
- The scripts `build-reference.js` (Build's pictures, the originals) and
  `observatory-storyboard.js`.

## Actions for agents, in one table

What an agent does in place of what a person does on each page [LENS-59], gathered from the
rooms' reports. The read-only lines are each run once in step 2, as the skill writes them. The
lines that start a job were each run as written when their skill's lines were written, and are
not run again.

| Room | A person | An agent | Skill | Kind |
|---|---|---|---|---|
| any | open a view in the app | `POST /api/commands`, verb `show` | `/app` OP-1 | changes what the app shows |
| the entrance hall | the map, a room's texts and doors | `GET /api/institute/layout` | `/app` OP-9 | read |
| the hall, a department, the cold storage room | who is where, and a card | `GET /api/institute/roster` | `/app` OP-5 | read |
| the studies room | the studies, one study | `GET /api/studies`, `GET /api/studies/STUDY_ID` | `/app` OP-5 | read |
| the studies room, a department | a study's note | `GET /api/studies/STUDY_ID/notes?path=` | none yet | read: a gap, below |
| the observatory | a lens's flows, experts, members, fingerprint, network, details, readings, cards | the lens routes | `/cluster` OP-L3, OP-L6, OP-L8, OP-L9; `/analyze` OP-1, OP-3 | read |
| the observatory | write a report, ask a question | `POST …/cards/CARD_ID`, `…/analysis`, `…/ask` | `/analyze` OP-2, OP-4, OP-6 | starts analysts, or writes a card |
| the lens workshop | the list of lenses; what a capture offers; the methods | `GET /api/sessions/SID/lenses`, `GET /api/captures/SID/lens-options`, `GET /api/lenses/methods` | `/cluster` OP-L1, OP-L3 | read |
| the lens workshop | validation, search, axes, a mass-mean lens's readings | `GET …/validation`, `…/search`, `…/axes`, `…/readings?target=` | `/cluster` OP-L4, OP-L5, OP-L7, OP-L10 | read |
| the lens workshop | build, preview, validate, cut a version, save, tune, axes, details, a mass-mean axis, a lens of designed values | the matching `POST` routes | `/cluster` OP-L1 to OP-L13; `/app` OP-2 | starts a job |
| a department | its boards | `GET /api/studies`, `GET /api/sessions/SID/lenses` | `/app` OP-5 | read |
| the polysemy lab | its preset | `GET /api/institute/labs/polysemy_lab` | `/app` OP-6 | read |
| a simulation room | sets, a set, a scenario, the runs, a run | `GET /api/scenarios…`, `GET /api/agent/runs…` | `/agent` OP-3B, OP-5, OP-5B; `/app` OP-7 | read |
| a simulation room | have the agent play, stop it | `POST /api/agent/start`, `…/stop` | `/agent` OP-1, OP-4 | needs the model |
| the library | the map, a search, a piece, its text, its file | `GET /api/library…` | `/app` OP-8 | read |
| every room's text | read, and see as the MUD prints it | `GET /api/institute/layout`; `scripts/render_institute.py` | `/app` OP-9 | read |

**Gaps:** a study's note has a route and no skill line. Playing a scenario oneself is a person's
action in the MUD and has no route, by design. The cold storage room's "waking" is not built.

## Faults, with a verdict each

Gathered on 2026-12-31 from the rooms' reports and the register. The verdicts are Claude's, by
Andrew's answer to L95: small ones are mended in this step, in the rooms' and the shell's files,
each with a failing test first.

| Fault | Found in | Verdict |
|---|---|---|
| At 1280 wide the bar along the top cuts the capture's name and shortens the item count to a few letters | the observatory's step; the new walk's page lines for the observatory, the lens workshop and the polysemy lab fail on it at 1280 (the count's note is cut to nothing) | mend here, pictured before and after |
| The bar cuts a long room's name at both sizes | the simulation rooms' step; the new walk's page line for the mechanistic interpretability simulation room fails on it at both sizes, at 1600 with room beside the name | mend here with the one above: the same bar |
| At 1280, with a visitor's chip, the bar's last label is cut at the window's edge | the departments' step; the new walk's line for a visitor's bar fails on it in the lens workshop (16 px past the window) | mend here with the one above |
| In the lens workshop at 1280 the axes chart's title is cut, and a tuned lens's legend lies over the layer names | the workshop's step | mend here, pictured |
| At 1280 the 3-D view's header line is cut short | the designed-values plan | looked at in step 3 with the other faults of width; mended here if small |
| The terminal connects twice on a page opened fresh | the departments' step; the new walk's line counts three connections opened and two left open, at both sizes | the cause is found by reading (below); mend here, with a unit test first |
| The list of lenses is slow once after leaving the observatory at once | the workshop's step | two causes are possible by reading (below); measured in step 3 before a verdict |
| With nothing selected, Members counts the capture's sentences on a lens built on part of them | the designed-values plan | looked at in step 3; mended here if it is a wrong number in the room's own file |
| The compare chart's eight colours come round at the ninth lens | the designed-values plan | parked as a suggestion: a second mark from the ninth lens on is a change to the chart |
| The disagreement outline marks almost every node of a tuned lens | the register, for the observatory | not a small mend (an outline by share is a new rule): a suggestion, looked at in the pictures |
| The weighted all-ranks expert chart crowds its labels on single words | the register, for the observatory | looked at in the pictures; a suggestion if still so |
| Re-entering the lab remounts the charts and the chart library logs a warning | the register, for the lab | the new walk enters the lab once in a page's life and logged no warning there; coming back in is looked at in step 3, and mended here if small |
| Agent captures show 0 items in the bar | the register, for the simulation rooms | no longer so: the backend lists 6,505, 90, 31 and 15 items for the four |
| The app ships as one large script | the register, for the new app | measured in step 2's build: 3,077.80 kB, 944.44 kB compressed; parked to the retirement, when the old pages leave the script |
| A board's dates are the day in universal time | the departments' step | looked at in step 3; mended here if small |
| The PDF reader's toolbar titles one paper "file" | the library's step | parked: it needs a route, and the backend is closed |
| The backend's words "scene families" in the analysts' evidence | the register | parked: the backend is closed, and the text is part of what the analysts read |
| What the old pages do with a lens of designed values | the designed-values plan | nothing: both pages go with the retirement |
| `/cluster`: the line that sums up a search stops on a lens tuned before groupings existed | step 2, the skills' lines run as written | mend the skill's line here |
| `/analyze`: the line that names a capture's sentence set prints `None` | step 2, the skills' lines run as written | mend the skill's line here, from what the capture's record holds |
| The analysts' line, with an axis on the bench, offers its test on the capture's first lens with nodes | the workshop's step | as in the original; left |
| The tank lens's report reads out of date | the workshop's step | one of the thirteen cards; waits for its own step |

## The two faults without a cause: what reading found

**The terminal connecting twice.** The hook that holds the MUD's socket
(`frontend/src/hooks/useEvennia.ts`) keeps one set of marks for whichever socket is current. A
socket's own "closed" event arrives a moment after it is closed. When a new socket has been
opened in between, the old socket's late event acts on the new one's marks: it forgets the new
socket and, taking the close for an accident, opens a third a second later. The second socket
is then left open and unused. On the development server every page mounts its parts twice,
which is exactly a close followed at once by an open, so every fresh page shows it. A built app
mounts once and would not show it there, but the same thing can follow any reconnection. This
is a claim from reading; step 3's unit test has to show it fail before the mend.

**The slow list after leaving the observatory.** Two causes are possible, and reading cannot
choose between them:

- the app never cancels a page's requests when the page is left (its client has a signal for
  its own time limit only), so the observatory's reads keep the browser's few connections to
  the backend, and the next page's list waits its turn in the browser;
- the backend goes on working out replies nobody waits for, and the list's reply queues behind
  them there.

The browser's own timings tell which: time spent queued in the browser, or time spent waiting
on the backend. They are read in step 3. If it is the first, a mend reaches into every hook
that asks the backend and is not small: it would go to Andrew as a card. If it is the second,
it is the backend's and is parked.
