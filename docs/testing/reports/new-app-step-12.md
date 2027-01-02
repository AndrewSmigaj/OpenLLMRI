# Report: the new app, step 12 (the walk of the whole app)

Related: docs/plans/new-app-step-12.md (the plan), docs/new-app-step-12.md (the run log),
docs/architecture/plan.md "The new app's checklist" (what is walked) and "Register of known
problems", docs/testing/walks/ (the walks), docs/testing/reports/new-app-step-6.md to
new-app-step-11.md (each room's report)

**Status: complete but for Andrew's own walk** (2027-01-01). This file was written as the
step went. It holds step 0 (the table, the gaps, the one table of actions for agents, and the
faults with a verdict each), step 1 (the missing lines, as first run), step 2 (the whole run),
step 3 (the mends), step 4 (every room pictured), step 5 (the cold reader, its list with a
verdict on each point, and the five small mends that followed) and step 6 (the records:
Andrew's answers on the step's two cards, and the register gone through). What was not
tested over the whole step is near the end, and the route for Andrew's walk is the last part.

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

## Step 3: the mends

Done on 2027-01-01, by Andrew's answer on the second of the step's three cards (L95): a small
fault is mended here, in the rooms' and the shell's files, with a test that fails without the
mend written first, and pictured before and after when it shows on a screen. What is not
small, or would change a screen by design, goes to him as a card (L97, three parts).

### What was mended

| Fault | The test, written first | The mend |
|---|---|---|
| The terminal connects twice on a page opened fresh | `frontend/src/hooks/useEvennia.test.tsx`: four tests on a stand-in socket. Two failed before the mend: a closed socket's late "closed" event opened a third socket, and a replaced socket's text was still handed on | `frontend/src/hooks/useEvennia.ts`: a socket's opened, message and closed events count only while it is the socket in use |
| A board's dates are the day in universal time | `frontend/src/utils/boards.test.ts`: two new tests. One failed before the mend: a lens built in the evening of 28 December, Pacific time, was dated the 29th | `frontend/src/utils/boards.ts`: a time is dated by the viewer's own day; a time that cannot be read keeps its first ten letters |
| The bar along the top at 1280: the item count cut to nothing, the last label past the window's edge with a visitor's chip, and (at both sizes) a long room's name cut | the new walk's seven bar lines, failing since step 2; and `frontend/src/components/shell/LensPickers.test.tsx`: two tests, one failing before the mend (a picker had no hint holding its chosen name) | `TopBar.tsx` and `LensPickers.tsx` in `frontend/src/components/shell/`, by the rule below |
| In the lens workshop at 1280 a tuned lens's legend lies over the layer names, and the axes chart's title is cut at both ends | `frontend/src/components/lenses/legends.test.tsx`: three tests, on a fixture copied by a script from a real axes reply and cut to two layers (`frontend/src/test/axesReply.ts`). Two failed before the mend | `frontend/src/utils/chartLegend.ts`, new: the small legend marks the k profile draws, the room a plot leaves for a number of legend rows, and a title in two lines. `LensTuning.tsx` and `LensAxes.tsx` use it. Each plot is as tall as it was; the charts are 26 and 22 pixels taller |
| `/cluster`: the line that sums up a search stops on a lens tuned before groupings existed | none (a skill's text): run as written on a lens of each kind | the line reads the record's grouping when it has one, and the text says an older search kept Ward |
| `/analyze`: the line that names a capture's sentence set prints `None` | none (a skill's text): run as written on two sentence captures and an agent's run | the line prints the capture's own name; the text says how the name gives the set, and where an agent's run finds its guide |

**The bar's rule, as mended.** Nothing is taken off the bar and nothing moves. Under 1440
pixels wide its parts stand 8 pixels apart (12 above). The room's name is always whole. When
the bar is tight the two pickers narrow first, down to 120 pixels each (they were held at 180
and 200), and each holds its chosen name whole in its hint. Under 1440 pixels the item count
is at most 144 pixels wide, and it is shortened further only when the bar is still too tight;
its hint holds it whole.

Measured in the page at 1280 wide, with nobody logged in:

| | Before | After |
|---|---|---|
| Lens workshop, the tank capture: the two pickers | 180 and 200 px | 175 and 162 px |
| the item count (109 px when whole) | 30 px, reading "49…" | whole |
| where the last part ends | 1280, the window's edge | 1268 |
| The mechanistic interpretability simulation room: the room's name | cut | whole, 279 px |
| Lens workshop, the objects capture, whose count names a long target word (223 px when whole) | not measured | 144 px, by the rule; the pickers 169 and 133 px |

At 1600 wide nothing in these is cut.

**The charts' room.** Both charts drew their legend on the canvas, where a legend that wraps
onto a third row lies over the layer names. Each now leaves room for three rows, drawn with
the small marks, which is what its names need at 1280. The axes' first chart has a title of
two lines: "Attributes recovered (of 3), held out", and under it the count's condition in
smaller letters. Its neighbour starts as low, which also puts its two axes' names under its
title, where they were beside it.

**One of the walk's own lines changed with the date's mend.** `docs/testing/walks/departments.js`
compared a board's newest date with the first ten letters of the backend's time. It now works
the viewer's day out in the page, as the app does. Run before that change, on the mended app,
the line failed (it found 2026-12-28 and expected 2026-12-29), which is the mend seen from
outside.

**Pictures** (in `screens/new-app/tour/mends/`, not kept in the repo; they go on the pictures
page in step 4): the bar before and after in the lens workshop at 1280, and after at both
sizes for the long room's name and for a long target word; the two charts before and after at
both sizes. The 1600 "before" pictures of the charts are the whole run's own, of 2026-12-31.
The 1280 ones were written over when the workshop's walk ran again, so they were taken again
on 2027-01-01 with the two chart files put back for a moment as they are in the last commit
(`42fc909`), and the mended files then put back and compared with their saved copies.

### Measured, and looked at: not mended

**The slow list after leaving the observatory.** The browser's own timings of each request
were read: the time before a request is sent (waiting in the browser) and the time from sent
to first byte (waiting on the backend). The observatory was opened on a lens and left for the
lens workshop as soon as its reads had begun.

| | The tank lens (its reads warm) | `onto-k8-n15` (not opened since the backend started) |
|---|---|---|
| Requests still unanswered on leaving | 15 | 19 |
| Of those, cancelled | none | none |
| The workshop's list shown after | 1.3 s | 1.8 s |
| The list's request: waiting in the browser | 0.4 to 0.7 s | 1.0 to 1.6 s |
| The list's request: waiting on the backend | 0.1 to 0.3 s | 0.05 to 0.5 s |

The wait is the browser's queue: the room that was left keeps its requests, the browser sends
only a few at a time to one address, and the next room's list takes its turn behind them.
Today every read of the observatory answers within two seconds, so the queue clears in under
two. The 20 seconds of 2026-12-27 were behind reads that took that long then, and the same
queue would hold the list as long again behind any slow read. On the development server each
part mounts twice, so every read is asked twice; a built app would ask half. Dropping a left
room's requests reaches the client and every hook that asks the backend: not a small mend.

**The other looks.**

| Fault | What was found | Verdict |
|---|---|---|
| Coming back into the lab logs a warning | the lab was opened, left for the hall and entered again twice in one page's life: no warning or error beyond the ones every page gives | no longer so |
| With nothing selected, Members counts the capture's sentences on a lens built on part of them | the list is written to hold every sentence of the capture until something is picked or the view is narrowed. On `walk-bench`, built on 100 of the tank capture's 499, it counts 499 | not a wrong number; a change of what the list holds. On the card (L97.1) |
| At 1280 the 3-D view's header line is cut short | the line's note (which layers, and what the space is) is the part written to give way: 344 of its 717 pixels show at 1600, and 24 at 1280 ("la…"). The whole note is in the box behind More and in its hint | leaving it out under a width takes something off the line. On the card (L97.2) |

### The walks, whole, after the mends

Run on 2027-01-01 with the MUD up, each at one size at a time. The machine was quiet for
the first six walks (its load between 1 and 6). During the observatory's, other sessions'
work raised it to between 11 and 21.

| Walk | Lines at 1600 | Lines at 1280 | Result |
|---|---|---|---|
| `institute.js` | 62 of 62 | 62 of 62 | passes |
| `departments.js` | 37 of 37 | 37 of 37 | passes, once its date line followed the mended rule. Its first run at 1280, before that change, had 35 of 37: the date line, and one line whose boards did not come in time, with nothing refused and no network error in the browser's log. That line passed in both whole runs after |
| `simulation.js` | 24 of 24 | 24 of 24 | passes |
| `library.js` | 18 of 18 | 18 of 18 | passes |
| `descriptions.js` | 31 of 31 | 31 of 31 | passes |
| `workshop.js` | 51 of 51 | 53 of 53 | passes |
| `observatory.js` | 65 of 65 | 62 of 65, then 64 of 65 | passes at 1600. At 1280 neither of two whole passes was clean, with the machine's load at about 20 from other sessions' work during both. First pass: the bar's line, which held the pickers to the old least width (changed, then passing), and two lines that timed out. Second pass: one other line that timed out. Nothing was refused and the browser's log shows no network error. Each of the three passed when run alone, and each passed whole in the other pass |

**With the MUD closed** (its containers stopped, the walks run, the containers started
again): the four walks with lines for it, at both sizes. `institute.js`: 32 of its 33 lines
pass and one is not run (the guest's tour, which needs the MUD). `departments.js`: 31 of 32,
and one not run (the lab walked into as a guest). `simulation.js`: 8 of 9, and one not run.
`library.js`: 12 of 12. These are the counts of step 2's whole run. They show the rooms'
pages working while the terminal cannot connect, which is where the mended hook goes on
trying.

**The step's other checks.** The app's types pass and its lint passes. Its unit tests: 767 in
70 files, all passing (756 in 67 before the step; the eleven new ones are the connection's
four, the dates' two, the pickers' two and the charts' three). The build passes: one script of 3,078.29 kB, 944.69 kB compressed (3,077.80 and 944.44 in step 2).
The backend and the MUD were not changed, and their suites were not run again.

### Not tested in this step, and why

- **A researcher's chip on the real bar.** Live checks never log in as a researcher. A chip of
  a researcher's size was added to the page by hand at 1280: nothing passed the window's edge,
  the tank capture's count stayed whole and its pickers were 133 and 126 pixels wide. That was
  measured before the count's 144-pixel limit was added, which only gives the pickers more.
- **A built app.** The walks run on the development server. The second connection showed
  there because a page's parts mount twice; the unit test puts a reconnection's events in the
  same order.
- **Whether the two charts read well in the old Build page**, which draws the same two
  components and so changed the same way. Build is pictured beside the workshop in step 4.
- **The legend's rows under 1280 wide.** The room is for three rows, which is what the names
  need at 1280, the smallest size the app is checked at.

### Suggestions from this step (each waits for a decision)

- **The item count could leave the bar under a stated width**, giving the pickers its room.
  Not recommended now: at 1280 both pickers show the start of their names and hold them whole
  in their hints.
- **A short reason in the hint of each control that is off for a visitor.** The walk counts
  10 such controls in the observatory and 46 in the lens workshop, and none says why it is
  off.
- **Unit tests for the jobs button and for the app's event stream**, which have none; the
  walks cover them in the browser.
- **A line in the `/app` skill for a study's note**, which has a route and no skill line.

## Step 4: every room pictured

Done on 2027-01-01. No code was opened and nothing was mended: the step takes pictures, looks
at each, and writes down what they show.

### What was pictured

| What | Where it opens | Pictures |
|---|---|---|
| Each of the 23 rooms, in walking order | its own address, nobody logged in, the MUD up; the observatory and the lens workshop on the tank capture's saved lens `tank-k5-n15`, the polysemy lab on its own preset | 46 |
| The library at one section | `?section=circuits` (see below) | 2 |
| The old Layers page | the same capture and lens as the observatory | 2 |
| The old Build page | the same capture and lens as the lens workshop | 2 |
| Build's two charts that the workshop shares | a tuned lens's search (`tank-k5-n15-tuned`), an axes analysis that is run (`objects-k3-n15-tuned`) | 4 |

Each is taken at 1600 by 900 and at 1280 by 800, into `screens/new-app/tour/`, by
`docs/testing/walks/tour-pictures.js` from commit `e7fd554`. The script waits for the page's
own state (the room's heading, the pickers naming the lens, the charts drawn, no request to
the backend still out) and says so when a page did not reach it. Every page reached it; the
backend refused nothing and no page logged an error. Each picture was opened and looked at.

They are on the page "New app pictures" as its first section, in walking order, with Layers
beside the observatory and Build beside the lens workshop, followed by step 3's mends before
and after. The page was read as built before it was sent.

**The library is shown at one section.** As it opens, the library lists the two papers
written here with their authors' names. That picture is kept in the local folder and is not
on the page; the page shows the room at its section Circuits, which holds neither paper.

### What the pictures show

- **A new small fault:** at 1280 by 800 the last chip of the strip of layers reads "Outp" for
  "Output", in the observatory and the polysemy lab. Every chip takes an equal share of the
  strip and hides what does not fit; at 1280 a share is about 24 pixels. Its hint names it,
  it is whole at 1600, and Layers shows it whole at 1280. It is in the faults' list below
  with its verdict.
- **A known one:** at 1280 the note above the 3-D picture shows two letters (Andrew's card
  L97, its second part).
- **Build, after step 3's mend:** both charts read as they do in the workshop at both sizes:
  the legends under the layer names, the axes chart's title in two lines. This closes the
  line left open in step 3's list of what was not tested.
- **Nothing else wrong was seen:** every room shows its own name whole in the bar at both
  sizes, the longest included; no text lies over other text; no room shows an error.

Seen and left as they are: the library's line under its name still says it holds what is
written here, though the shelf holds more (a suggestion already made in the library's
report); the scaffold studio has no page while the meeting room has a placeholder page, as
the layout gives each; Discordant studies is built and empty until its roster is decided; at
1600 a tuned lens's chart leaves one row empty under its legend, because room is kept for
three rows.

### Not tested in this step, and why

- **No line of a walk was run.** Steps 2 and 3 ran them whole; this step changed no code.
- **A researcher's view of any room.** Live checks never log in as a researcher.
- **A visitor's view of each room.** The walks check it, and the page's earlier sections
  picture rooms walked into as a visitor. These pictures are of rooms opened from their
  addresses with nobody logged in, so the terminal shows the MUD's welcome screen.
- **A reader who has not seen the app.** Every picture was judged by Claude, who built the
  rooms. The cold reader is the next step.
- **The descriptions under the pictures** were written from what was seen and were not read
  by anyone else.

### Suggestions from this step (each waits for a decision)

- **Keep the tour as the app's current pictures.** One script now pictures every room at
  both sizes in about four minutes. Run at the end of any step that changes a screen, it
  would keep one known folder current, where today each room's step keeps its own.

## Step 5: the cold reader

Andrew allowed one reader that has never seen the app (his answer to L96): one agent on Opus,
once, reading cold. Its gate has no threshold. It returns a list, and Claude gives a verdict
on every point. The setup, written before the reader started, the list as returned and the
table of verdicts are `docs/testing/critics/whole-app-cold-reader.md`.

### What the reader was given, and what it cost

- **Given:** 46 pictures, the 23 rooms at 1600 by 900 and at 1280 by 800, as step 4 left
  them; one sentence on what the software is for; that it reads as someone who knows the
  field and has never seen the app; the files' names in walking order. No guide, no code, no
  documents.
- **Not given:** the library as it opens (it names Andrew; the reader got the library on its
  section Circuits), and the two old pages, Layers and Build, which are frozen and go at the
  retirement. Leaving the old pages out was Claude's choice.
- **What it did:** 46 reads of pictures and no other tool call, in about five minutes.
- **Tokens,** summed from the agent's own record: 0.17 million new (137 thousand read in, 34
  thousand written) and 2.1 million read again from the cache, over 24 requests. The estimate
  given beforehand was 0.3 to 0.6 million.

### Its list, with a verdict each

The reader returned 48 points and named the ten it thinks matter most. Each was checked
against the pictures, the pages' code, and where it doubted a number, the backend's replies.

| Verdict | Points | Which |
|---|---|---|
| A small fault, mended in this round | 5 | the strip's last chip at 1280; the simulation rooms' opening sentences; the sentence of a department's simulation room; the lab's greyed capture picker; the cold storage room's repeated line |
| A question for Andrew: it would change a screen | 3, on one card (L98) | the names on the entrance hall's map cannot be read at 1280; no page says what the MUD is; rooms without a page, and a department's page, do not list their doors |
| Parked, with where its note goes | 10 | the rooms' texts and the roster's cards, which this plan does not open; the old pages' words, for the retirement; overlapping labels in the 3-D view, which is not a small mend |
| Known already | 7 | among them the note above the 3-D picture at 1280 (L97.2), the meeting room's placeholder, and Discordant studies empty until its roster is decided |
| Not a fault, with why | 23 | among them lists the reader saw cut by the terminal, and counts it doubted |

Two checks are worth their own lines:

- **The lists the reader saw cut by the terminal are not cut.** Each is a scrolling area of
  its own that ends above the terminal and reaches its last line (five rooms at both sizes,
  `.playwright-mcp/scroll-probe.js`). A still picture cannot show that.
- **The counts it doubted are the backend's own:** 32 validated lenses of all kinds on the
  tank capture; the agent runs' numbers of right and wrong; two studies of single words that
  are two studies.

What the reader did not raise and step 4 had seen: nothing. Everything in step 4's list of
what is not right yet came back in the reader's.

### The five mends

Each has a test written first and seen to fail, by L95's rule.

| What was wrong | Now | File | The test that failed first |
|---|---|---|---|
| At 1280 the last chip of the strip of layers read "Outp", in the observatory and the polysemy lab | A chip is never narrower than its label; the layers' chips each give a little, and the last reads "Output" | `components/observatory/FlowsPanel.tsx` | a new line in each of `observatory.js` and `departments.js`: "cut short: Output (31 px of text in 24)" at 1280 |
| A simulation room opened with "Researchers play scenarios and have the agent play them; visitors list the library there and watch.", "The shelf lists everything either way." and "…from here, with the line on its sheet." | "A researcher plays a scenario there, or has the agent play it; a visitor can list the scenarios there and watch the agent.", "The lists below can be read either way." and "…from here: choose it below for the line to type." | `pages/SimulationRoom.tsx` | `SimulationRoom.test.tsx`: the new words not found |
| A department's simulation room said "What Linguistics's studies name comes first, marked with the study.", which the reader could not parse | "The sets and runs that Linguistics's studies use come first, each marked with its study." With none: "No study of … uses a scenario set or an agent run yet, so the lists below are the whole library." | `pages/SimulationRoom.tsx` | `SimulationRoom.test.tsx`: two tests, the new words not found |
| In the lab the Capture picker is greyed and nothing said why | Its hint ends "A lab keeps its capture: it cannot be changed here." | `components/shell/LensPickers.tsx` | `LensPickers.test.tsx`: the hint held only the capture's name |
| The cold storage room said twice that waking comes with the scientists' minds: in the room's own line and beside the search box | The line beside the search box ends after "…stand in its own room." | `pages/ColdStorage.tsx` | `rooms.test.tsx`: the shorter line not found |

The ten rooms the mends show in were pictured again at both sizes and each changed place was
looked at beside its picture from before. The pairs are on the page "New app pictures", in
its first section.

**Taken back:** the first wording of the simulation room's first sentence said "the MUD
terminal below". Five walks find the terminal's own line by those two words, so the sentence
keeps "the terminal below" and no walk was changed for it.

**A walk's words followed the mend:** two lines of `simulation.js` looked for the old
sentence of a department's simulation room. They failed after the mend, for that reason alone,
and now look for the new one.

### The checks, after the mends

| Check | Result |
|---|---|
| Types and lint | clean |
| The app's unit tests | 768 pass in 70 files: the 767 of step 3 and one new, for the picker's hint |
| The build | 3,078.47 kB, 944.82 kB compressed |
| `simulation.js` | 24 of 24 at both sizes, once its two lines looked for the new sentence (19 of 24 at each size before that) |
| `departments.js` | 38 of 38 at both sizes, with its new line on the lab's strip |
| `library.js` | 18 of 18 at both sizes |
| `descriptions.js` | 31 of 31 at both sizes |
| `institute.js` | 62 of 62 at 1600. At 1280, 60 of 62 on the first pass: two lines on what is off for a visitor, which both passed run alone; 62 of 62 on the second pass |
| `workshop.js` | 53 of 53 at 1280 and 51 of 51 at 1600 |
| `observatory.js` | 66 of 66 at 1600, on a calm machine. At 1280, 64 of 66 in one pass on a machine that was stalling (below); each of the two lines passed run alone |

The backend and the MUD were not changed, and their suites were not run again.

**The machine during the observatory's pass at 1280.** Other sessions were busy, and Windows
itself was short of memory: its drive C: had about 75 requests queued, and WSL's disk and swap
are files on that drive. Two lines failed. One, on the attention row, passed when run alone.
The other asks the backend for an agent run's items, a reply of 40 MB, and timed out at 30
seconds, twice. Measured: the backend gives that reply in 0.5 to 0.8 seconds to `curl`; the
same request through the browser tool took over two minutes, because the tool's own process,
eleven days old, was reading its memory back from swap. The line passed alone once the machine
was calm. Neither failure is the app's.

### Seen while picturing, not a fault of the app's pages

At 1600, three pictures caught the terminal at "connecting" twice running, after about forty
page loads in six minutes with the machine's load at 11 to 15 from other sessions. The MUD's
port answered throughout, and a minute's pause put it right. The cause was not looked for:
the MUD is closed in this plan. It is recorded so that a later run that shows the same has
somewhere to start.

### Particulars of Claude's, for Andrew's look

- The two old pages were left out of what the reader was given.
- The reader was told it reads as someone who knows the field.
- A chip's least width is its label's, with two pixels of padding either side.
- The words of the four reworded sentences, and of the picker's hint.
- A fault the reader found is a small mend only when it changes no screen by design; the
  three that would are on the card.

### Not tested in this step, and why

- **A second reader.** The answer to L96 allows one, once. The mended sentences were not read
  by anyone but Claude.
- **A reader new to the field.** This one was told it knows the field; someone who does not
  would stop at more words.
- **Anything that moves.** The reader had still pictures: no hover, no scrolling, no typing
  in the terminal. Its points about cut lists come from that.
- **The old pages, and the library as it opens,** were not among its pictures.
- **A researcher's view.** Live checks never log in as a researcher.
- **The picker's hint in a picture.** It shows on hover; its unit test checks the words.
- **The MUD's scripted-bot smoke.** The mends are in the app; the MUD is not touched.

### Suggestions from this step (each waits for a decision)

- A one-line key for the map's colours in the entrance hall.
- The layout file's path moved from under the map into the export buttons' hint.
- A MUD welcome screen that fits the terminal's width in the app, and a line in the terminal
  that says nobody is logged in. Both are in the MUD, which is closed.
- A hint on "right" in a run's counts: right against what.
- Labels in the 3-D view that do not lie over each other. Not small; no step has it yet.
- The old pages' summary words ("499 probes", "5 hierarchical clusters/layer") go with the
  pages at the retirement.
- Plan words such as "(slice 11)" come off the pages when the rooms' texts are next opened.
- Hints on the roster's "kept" and "our label" badges.
- `tank-k6-n20-parity`, an older lens on no list, joins the old data suggested for removal.
- The layout's line for a public simulation room says visitors play Winter Survival, while
  the page says public play comes later: one of the two should give, when the rooms' texts
  are next opened.

## Step 6: the records

Check decision: `none (documents)`, with the near-quote scan and the pages' check. No code was
opened, no walk was run, and no picture was taken.

### Andrew's answers on the step's two cards

He answered L97 and L98 on 2027-01-01, in the cards' forms: every part the recommended
choice, and on each card a few words saying the recommendation stands.

| Part | Decided |
|---|---|
| L97.1 | With nothing picked, the observatory's list of sentences holds the lens's own, with the capture's count beside, as "100 of 499" |
| L97.2 | The note above the 3-D picture shows whole when it fits, else only its start ("layers 10–16"), else not at all |
| L97.3 | A left room's requests are dropped in a step of its own with the retirement of the old pages, which opens the same code |
| L98.1 | The entrance hall's map is drawn across the pane's full width, and the pane scrolls when the building does not fit |
| L98.2 | One line in the entrance hall, above the map, says what the MUD is and how to look around |
| L98.3 | Every room's page lists all its doors as links, the rooms without a page included; the observatory, the lens workshop and the polysemy lab have theirs in a small menu on the room's name in the bar |

**What follows.** Five of the six are changes to the app. None is a small mend under L95,
since each changes a screen by design; each is approved now. They are planned in
`docs/plans/walk-cards.md`, with a check decision for each, and are built before Andrew's own
walk, so that he walks the app as he approved it. Nothing of them is built yet: status
"changed (approved, 2027-01-01)", not built. The sixth, L97.3, goes with the retirement.

### The register of known problems, gone through

The roadmap's register (`docs/architecture/plan.md`, "Register of known problems") was read
row by row against what this step found. Rows about slices still to come were left as they
are.

| Row | How it stands on 2027-01-01 |
|---|---|
| The capture list fails after a backend restart until the model has loaded | Mended in the work that needs no model, and seen in this step: every walk ran on a backend without the model, and the list answers (HTTP 200) |
| The disagreement outline marks almost every node of a tuned lens | Still open, and not looked at in this step: the tour's pictures show each room as it opens, and a tuned lens is not among them. An outline by share is a new rule, so it waits for a decision |
| The weighted all-ranks expert chart crowds its labels on single words | The same: not among the pictures, not looked at, still open |
| The folds' label reads "scene families" | Mended in the app on 2026-12-27; the backend's own wording waits for a time the backend is open |
| Layers took 15 to 30 seconds to show a lens while report jobs ran | Not checked: it needs report jobs running, and no walk starts one. Checked when the analysts next run |
| Re-entering the lab logs a warning from the chart library | No longer so: the lab was entered twice in one page's life and nothing was logged |
| Agent captures show 0 items in the bar | No longer so: the bar shows 6,505, 90, 31 and 15 for the four |
| The app ships as one large script | Still so, and larger: 3,078 kB, 945 kB compressed. With the retirement, when the old pages leave the script |
| The control channel's status reply before login | Still open: a line for `docs/architecture/one-mud.md`, written when the MUD is next opened |
| The starter template's unused leftovers | Still there; on the retirement's deletion list |

Seven rows were added for what this step found and parked: a left room's requests (with the
retirement, L97.3); the PDF reader's toolbar titling one paper "file"; the MUD's welcome
screen wider than the terminal in the app; the terminal once staying at "connecting" after
many page loads on a loaded machine; the compare chart's colours coming round at the ninth
lens; labels in the 3-D view lying over each other; and the thirteen older report cards that
read out of date.

**A correction to the faults' table below.** Two of its rows said the outline and the
all-ranks chart would be looked at in the pictures. They were not: the pictures hold neither
view. The rows now say so.

### Not tested in this step, and why

- **Nothing was run.** The step writes documents.
- **The two register rows for the observatory's charts,** as said above.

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
- In `tour-pictures.js`, the part after the rooms: Layers, Build and Build's two charts.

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
| At 1280 wide the bar along the top cuts the capture's name and shortens the item count to a few letters | the observatory's step; the new walk's page lines for the observatory, the lens workshop and the polysemy lab fail on it at 1280 (the count's note is cut to nothing) | mended in step 3, pictured before and after |
| The bar cuts a long room's name at both sizes | the simulation rooms' step; the new walk's page line for the mechanistic interpretability simulation room fails on it at both sizes, at 1600 with room beside the name | mended in step 3 with the one above: the same bar |
| At 1280, with a visitor's chip, the bar's last label is cut at the window's edge | the departments' step; the new walk's line for a visitor's bar fails on it in the lens workshop (16 px past the window) | mended in step 3 with the one above |
| In the lens workshop at 1280 the axes chart's title is cut, and a tuned lens's legend lies over the layer names | the workshop's step | mended in step 3, pictured before and after |
| At 1280 the last chip of the strip of layers reads "Outp" for "Output", in the observatory and the polysemy lab | step 4's pictures | mended in step 5, in the round after the cold reader's list, with a walk line written first in each of the two rooms; pictured before and after |
| At 1280 the 3-D view's header line is cut short | the designed-values plan | not a mend: the note is the part written to give way, and leaving it out takes it off the line. Decided by Andrew on 2027-01-01 (L97.2): whole when it fits, else only its start, else nothing; planned in `docs/plans/walk-cards.md`, not built yet |
| The terminal connects twice on a page opened fresh | the departments' step; the new walk's line counts three connections opened and two left open, at both sizes | mended in step 3: the cause found by reading was shown by a unit test that failed first |
| The list of lenses is slow once after leaving the observatory at once | the workshop's step | measured in step 3: the wait is the browser's queue behind the left room's requests, under two seconds today. Not a small mend. Decided by Andrew on 2027-01-01 (L97.3): a step of its own with the retirement |
| With nothing selected, Members counts the capture's sentences on a lens built on part of them | the designed-values plan | not a wrong number: the list is written to hold the capture's sentences until something is picked. A change of what it lists. Decided by Andrew on 2027-01-01 (L97.1): the list holds the lens's own, with the capture's count beside; planned in `docs/plans/walk-cards.md`, not built yet |
| The compare chart's eight colours come round at the ninth lens | the designed-values plan | parked as a suggestion: a second mark from the ninth lens on is a change to the chart |
| The disagreement outline marks almost every node of a tuned lens | the register, for the observatory | not a small mend (an outline by share is a new rule): a suggestion. Not looked at: no tuned lens is among the step's pictures |
| The weighted all-ranks expert chart crowds its labels on single words | the register, for the observatory | not looked at: the view is not among the step's pictures. Left on the register |
| Re-entering the lab remounts the charts and the chart library logs a warning | the register, for the lab | the new walk enters the lab once in a page's life and logged no warning there; coming back in, twice in one page's life, logged none either in step 3. No longer so |
| Agent captures show 0 items in the bar | the register, for the simulation rooms | no longer so: the backend lists 6,505, 90, 31 and 15 items for the four |
| The app ships as one large script | the register, for the new app | measured in step 2's build: 3,077.80 kB, 944.44 kB compressed; parked to the retirement, when the old pages leave the script |
| A board's dates are the day in universal time | the departments' step | mended in step 3: a board dates a lens by the viewer's own day |
| The PDF reader's toolbar titles one paper "file" | the library's step | parked: it needs a route, and the backend is closed |
| The backend's words "scene families" in the analysts' evidence | the register | parked: the backend is closed, and the text is part of what the analysts read |
| What the old pages do with a lens of designed values | the designed-values plan | nothing: both pages go with the retirement |
| `/cluster`: the line that sums up a search stops on a lens tuned before groupings existed | step 2, the skills' lines run as written | mended in step 3, and run as written |
| `/analyze`: the line that names a capture's sentence set prints `None` | step 2, the skills' lines run as written | mended in step 3 from what the capture's record holds, and run as written |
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
was a claim from reading. In step 3 a unit test put the events in that order and failed as
read (three sockets where two were expected), and the mend made it pass.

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

Step 3 read them: it is the first. The numbers are in "Step 3: the mends".

## Not tested over the whole step, and why

Gathered from the steps' own lists. Each is a limit of what this report shows.

- **A researcher logged in.** Live checks never log in as a researcher or an admin [WAY-22].
  The walks press a room's buttons with nobody logged in, where the app holds nothing back,
  and as a guest, where it holds back whatever starts a job. Unit tests hold what a
  researcher's buttons send. `play` and `agent play` were not pressed live.
- **Anything that needs the model.** The backend ran without it throughout: no capture, no
  agent run, no run watched while it was going on.
- **The analysts.** Save, a report's Write button, Ask and the analysts' own test were never
  pressed: each starts calls on the Claude subscription.
- **A built app.** The walks run on the development server.
- **Windows smaller than 1280 by 800,** browsers other than the walk's, and phones [APP-39].
- **The observatory's walk whole at 1280 on a calm machine, after step 5's mends.** Its one
  pass there ran while the machine was stalling and lost two lines; each passed run alone. At
  1600 it passed whole.
- **The backend's and the MUD's suites after step 2.** Neither was opened after it. The
  MUD's static gate ran before each commit of code; its scripted-bot smoke was not run.
- **The skills' lines that start jobs.** Each was run as written when it was written; none
  was run again, since each leaves a lens behind.
- **A second reader, a reader new to the field, and anything that moves.** One reader read
  still pictures and was told it knows the field. The two old pages and the library as it
  opens were not among its pictures.
- **How the rooms' texts read.** This step does not ask.
- **Two views of the observatory** that the register names (the outlines on a tuned lens,
  the weighted all-ranks chart on single words): not among the pictures, not looked at.
- **Why the terminal once stayed at "connecting"** after about forty page loads in six
  minutes on a loaded machine. The MUD's port answered throughout; the cause was not looked
  for, since the MUD is closed.

## The route for Andrew's walk

The rooms in walking order, with two or three things to try in each. Every room is pictured
in the same order in the first section of the page "New app pictures". How long the walk
takes has not been measured.

**Before the walk.** The five changes approved on 2027-01-01 (the walk's two cards, L97 and
L98) were built the same day (`docs/testing/reports/walk-cards.md`). They change the entrance
hall, the observatory and the doors on every room's page; the rows below say where, each
marked "Changed". Every scripted walk was run whole on the built code at both window sizes.

**To start.** The app is at `http://localhost:5173`, with the backend running without the
model and the MUD up. "Institute" in the bar opens the entrance hall. There are three ways
to be in the app, and each shows something different:

- **nobody logged in:** every control works; the terminal shows the MUD's welcome screen;
- **a visitor** (`connect guest` in the terminal): the page follows the character from room
  to room, choosing a room in the app walks the character there, and whatever starts a job
  is off;
- **yourself, as a researcher:** no walk has ever pressed this view, so anything odd there
  is worth a note.

Four buttons start calls on the Claude subscription, and the walks never pressed them: Save
(in the lens workshop), a report's Write button, Ask, and the analysts' test.

| # | Room | Try |
|---|---|---|
| 1 | Entrance hall | Click a room on the map: the box on the right says what it is for, where its doors lead and who is in it. "Go in", or a double click, opens its page. The greeter's card is under "In the hall". The map is drawn across the pane's width, and the pane scrolls to the rest of the building; one line above it says what the MUD is. The hall's own doors are under its line at the top, and a chosen room's doors in the box are links. *Changed on 2027-01-01.* |
| 2 to 4 | Public simulation rooms 1 to 3 | Choose a set: its sheet, and its scenarios. Choose a scenario: its file as the agent meets it, and the two lines to type. Choose a run: its counts; narrow its results to the wrong ones and pick one to read the model's analysis text. In the terminal, `scenarios` lists the same sets. |
| 5 | Library | Choose a section on the left. Search for a name or a word. Open a piece: its card, its digest, and for a paper held here its reader. In the terminal, `sections`, `read` and `find` walk the same shelf, and the page follows. |
| 6, 7, 12, 13 | Lounge, central corridor, scaffold studio, department corridor | Rooms with no screen: the page shows the description, the room's doors as links, and a link back to the map. From any of them the building can be walked by doors alone. *Changed on 2027-01-01.* |
| 8 | Observatory | With the tank capture and the lens `tank-k5-n15` in the bar: click a node in the Clusters chart, then a flow; Details and Members follow. Change the layers in view (7, 13, all) and step along the strip of layers. Turn the 3-D view and rest the pointer on a ring. Light a pipeline from its chip. Colour by another axis. With nothing picked, Members lists the lens's own sentences: on a lens built on part of its capture (the agent run's `friend-foe-t1`) the count reads "479 of 6505". The note at the end of the 3-D line shows whole, or only its start, or not at all; fill the room with the 3-D view to read it whole. The room's name in the bar opens its doors. *Changed on 2027-01-01.* |
| 9 | Lens workshop | Choose a lens in the list: its bench opens, with Layers at a glance, Validation, k per layer and versions, Tune, Axes and Report. Tick several lenses and compare them. Open "New lens" and its Advanced part; a one-layer preview is a small job and safe to press. |
| 10 | Studies room | Filter by status, search, and choose a study: its question, sets, captures, lenses, findings and ledger. A note opens in place. A capture's link lands in the lens workshop and a lens's in the observatory, each already chosen. |
| 11 | Meeting room | A placeholder until the scientists' meetings. |
| 14, 17, 20 | Linguistics, general mechanistic interpretability, alignment | Read a scientist's card under "Working here". Open each board: open questions, findings proposed, recent results. A finding opens its study with its ledger line marked. Its doors are under the room's line at the top: every door, the corridor's included. *Changed on 2027-01-01.* |
| 15 | Polysemy lab | The observatory's screen on the lab's own capture: the capture picker is greyed and its hint says why; the lens picker is free. As a visitor, walk in from linguistics in the terminal: the lab's view opens. |
| 16, 18, 21, 23 | The departments' simulation rooms | The same shelf as the public rooms, with the sets and runs the department's studies use first and marked with their study (mechanistic interpretability, alignment). Linguistics and Discordant studies say that none is used yet. |
| 19 | Cold storage room | Search for a scientist or a view. The cards stand by department, then the guests. |
| 22 | Discordant studies | Built, and empty until its roster is decided. |

**Across rooms.**

- The jump box in the bar (Ctrl+K): type a room's name, `study` and a name, `library` and
  words of a title, or `lens show` and a lens's name.
- The jobs button in the bar opens the list of background jobs.
- Walk a few rooms in the terminal as a visitor, then fold the terminal and choose rooms in
  the app: the character should be where the page is, both ways.
- Narrow the window to about 1280 wide: the bar should stay on one line with nothing cut.

**What to note.** Anything that confuses, looks wrong or is missing, by room. Card L99 on
the design page has a box for it.
