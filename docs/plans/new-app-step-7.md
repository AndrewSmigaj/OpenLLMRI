# The new app, step 7: the lens workshop

Related: docs/architecture/plan.md "The new app" (the roadmap and the checklist), docs/design/design.md
"The app and its rooms" and "Lenses" (the design), docs/plans/new-app-step-6.md (the observatory's
plan, this plan's model), docs/new-app-step-7.md (this plan's run log, started on approval)

**Status:** planned on 2026-12-26; **waits for Andrew's approval. Nothing is built.** He set the
vocabulary set's capture aside the same day and asked for this step to be planned and shown to him
first [ORDER-28]. The questions are on the design page (L60 to L63).

## Context

Steps 1 to 6 of the new app are built. Step 7 moves today's Build screen into a room, the lens
workshop, without losing anything [APP-1, APP-5, ROOM-4]. Today's Build is the specification: its
code was read for this plan (`pages/BuildWorkspace.tsx` and the sixteen files of
`components/lenses/`: the page, the forms, the preview, the versions, the badges, compare,
validation and tuning whole; of the axes analysis and the three mass-mean results, their controls
and layout, not their chart code), and pictures of it are in `screens/new-app/workshop/original/`.

The roadmap also hands this step the new kinds of lens: PCA as a lens of its own and other ways of
clustering than Ward's [LENS-58], set through the same routes an agent can use [LENS-59]. They need
changes to the backend, which is closed. So the plan has two parts:

- **Part A, the room:** everything in Build, in the workshop. The app only, but for one word in
  the backend (below).
- **Part B, the new kinds of lens:** the backend and the workshop's form. It starts only when
  Andrew opens the backend for it, and the room does not wait for it.

No agents are started by this plan: no critics, no analysts. The walk does not press the two
buttons that start analysts (testing them, and saving a version, which queues its reports).

## What Build is today

One page that scrolls (pictures: `build-1600-top.png`, `-advanced.png`, `-validation.png`,
`-validation-k.png`). From the top:

1. **The build form.** One row: neighbours, dimensions, minimum distance, metric, k, a name, Build.
   "Advanced" opens k per layer (one k, a named method, or the table), the grouping and the site
   (source, token position, seed), the filters (labels, steps, last occurrence, a cap on items), the
   held-out families, and a table of settings per layer that says where each row came from.
   "Preview a layer" opens a one-layer preview under the row: settings and k for one layer, Preview
   or Hold out, the layer's clusters in 3-D, AMI by axis and by k, "Use for this layer", exports.
2. **The mass-mean form:** two labels, a token position, a name, Build.
3. **"Lenses on this capture":** a Compare button (several lenses' held-out scores on one chart,
   with test lines and warnings), and the analysts' test status with a button to test them.
4. **A card for every lens** (ten on the tank capture: five lenses, five legacy schemas). A card
   has the lens's summary, its version line, its badges (self-check, held-out score, settings by
   hand, tuned) with Validate, and a row of buttons, each opening a section inside the card:
   validation (three charts), axes (five charts), report, tuning (a chart and a table), tune (a
   form), "rebuild with…" (scrolls up to the form, filled in), k per layer (a table of 24 boxes
   beside each layer's suggestions, a new version, save with keywords, the k advisor), and "Open in
   Layers". A mass-mean lens has "results" (held-out scores, readings by class on any capture,
   routing and tokens). A legacy schema has only "Open in Layers".

Every number is typed into a box; the tune form's grid is typed as lists with commas. Which sections
are open is kept only while the page is open. On the tank capture the page is 1,113 pixels tall
with every section closed, and 1,875 with one lens's validation and k table open.

## The workshop: the original and the proposal

**As in the original:** every control, chart, table, export, warning and job of Build; what each
form sends; the checks on names and ranges; the badges; visitors only looking; a failed panel
staying in its panel; a finished build opening where lenses are read. The parts that show results
(validation, tuning's results, axes, compare, the mass-mean results, the reports, the badges, the
analysts' line) are **the same components Build uses**, placed in the room's panels, so they look
and behave as they do now.

**Changed (folding panels, visual controls and a details area are the approved shape of a room
[ROOM-12, APP-2]; the particulars are Claude's and wait for his decision, L60 and L61):**

| # | Original | Proposal | Why |
|---|---|---|---|
| 1 | a screen of its own, `/build` | the lens workshop's room page, with the room's accent band and its name in the top bar; the terminal folded when the room opens, as in the observatory | rooms are the app's places [ROOM-1, ROOM-11, ROOM-33] |
| 2 | one long page: the forms, then a card for every lens | two columns. Left, **the list**: the capture's lenses, each with its name, version and headline badge, legacy schemas grouped apart. Right, **the bench**: the chosen lens with its summary, badges and buttons, and its sections under it. The list folds to a strip and its width drags | the layout Andrew chose for the studies room (a list beside details); a lens's validation no longer sits a screen below its card [ROOM-12, ORDER-18] |
| 3 | the page's lens list and the top bar's lens picker are separate | one chosen lens: choosing it in the list or in the top bar is the same thing, and it is the lens the observatory opens. On the workshop's page the top bar also lists mass-mean lenses | one state, kept in the address |
| 4 | a row of buttons on each card opens sections inside it | each section is a folding panel on the bench: Validation, k per layer and versions, Tune, Tuning, Axes, Report; for a mass-mean lens, Results. A panel's title line says its state while folded ("not validated", "κ 0.62 at L13", "not run") | the kit's folding panel [ARCH-11]; the state is readable without opening |
| 5 | the two forms always at the top; Compare under them | "Build a lens", "Mass-mean lens" and "Compare lenses" are folding panels at the top of the bench, opened from three buttons over the list. On a capture with no lenses the build form is open | the bench shows what is being worked on |
| 6 | open sections are forgotten on reload | open panels are kept in the address (a new key, `open`), so a link, a reload or a `show` command reopens them, and the room reopens as it was left | deep links [ROOM-13]. Needs one word in the backend's list of view keys |
| 7 | numbers typed into boxes: neighbours, dimensions, minimum distance, k | sliders with the value beside them, which can still be typed for an exact value; the metric, the source and "k per layer by" as the kit's choices. Names, seeds and the cap on items stay typed | values set visually; clustering is the design's own example [APP-2] |
| 8 | the tune form's grid typed as lists with commas | each list is a row of values to switch on and off (5, 15, 50…), with a box to add one; the count of settings and the time estimate follow as now | the same |
| 9 | the preview opens under the form's first row and pushes the rest down | the preview sits beside the form on a wide window and under it on a narrow one; its settings are sliders too | settings and what they do in view together |
| 10 | k per layer set in a table of 24 boxes | the table stays. On a validated lens the k profile is drawn above it, and a click on a cell sets that layer's k; the change shows on the chart and in the table before "Cut a new version" | new: a chart to click in place of typing [APP-2, APP-6] |
| 11 | "Open in Layers"; a finished build opens Layers | "Open in the observatory"; a finished build opens the observatory | the room that replaced Layers |
| 12 | blue buttons, grey boxes | the kit's controls in the room's accent | one look per room |

**Fixed (implementation; the original's faults):**
- the k profile's legend is drawn over its layer labels (visible in `build-1600-validation-k.png`);
- the folds' line says "scene families" whatever field names the families (parked for this room in
  the roadmap); it will name the field.

**Removed: two things, for his yes (L61).** Build stays at `/build` whole until the retirement
(step 13), so nothing is lost while he decides.

| What goes | On purpose or missed | Needed? | What replaces it |
|---|---|---|---|
| sections of two different lenses open at the same time (two cards' validations, one under the other) | on purpose: the bench holds one lens | seldom: to compare two lenses' charts by eye | Compare, for scores per layer on one chart; a second browser window for the rest |
| the forms always in view | on purpose | no | the three buttons over the list; the build form opens by itself on a capture with no lenses |

**The other layout, if he prefers it (L61's second choice):** Build's own shape kept: one column of
lens cards with the forms on top, each card's sections folding inside it. Rows 1 and 6 to 12 of the
table still apply; rows 2 to 5 do not, and nothing is removed.

**The shell, so that the room does everything Build does:**
- the capture and lens pickers show in the top bar on the workshop's page;
- a `show` command may name `workspace: workshop` and `open`; `workspace: build` still opens Build;
- the jump box's `lens build` opens the workshop with the build form open (today it answers that
  the workshop will take this over), and a mass-mean lens named there opens in the workshop;
- the studies room's capture links open the workshop;
- the observatory, given a mass-mean lens, says it has no nodes to read and links to the workshop;
- the map's placeholder page for the workshop goes; the top bar's Build tab stays until step 13.

## Part A: steps

| # | Step | Check decision |
|---|---|---|
| A0 | **Records and references.** The run log; the rest of the original's pictures (every section of Build, on the tank capture and on a capture with a mass-mean lens, at 1600 × 900 and 1280 × 800); how long a small lens's jobs take here (a build, a validation, a preview and the smallest tune on about 100 items), so the walk's jobs are known to be small | `capture (for the owner)`: the reference pictures; `measurement (the four jobs' seconds, under a heavy slot)` |
| A1 | **The room's state and the shell.** `open` in the view state and, with his word, in the backend's list; `workspace: workshop`; the top bar's pickers on the workshop's page, mass-mean lenses listed there; the jump box; the studies room's links; the observatory's line for a mass-mean lens; which panels a lens has and what each title line says, as pure rules | `unit (open parses and round-trips, unknown ids dropped; where show opens; lens build; the panels of a UMAP lens, a mass-mean lens and a legacy schema; each title line's state)` |
| A2 | **The forms' rules, pure.** What Build's two forms work out inside 540 lines of component, as two modules with no drawing in them: the build form (defaults, a rebuilt lens's start, Basic's values reaching the rows that still hold them, a row edited by hand, a preview filling its row, the suggested name, the problems, what is sent) and the tune form (the grid, the count, the estimate, the problems, what is sent). The k profile's chart is moved out of the validation component unchanged, with the legend mended, so the versions panel can draw it; the folds' line names its field | `unit (each rule above as a case, written from the original's behaviour; the k profile's marks; the folds' line)`. These are silent-mistake rules: a wrong request builds the wrong lens without an error. Build's validation is pictured before and after the move |
| A3 | **The kit's two additions.** A slider whose number can be typed; a row of values that switch on and off with a box to add one | `unit in jsdom (keyboard, typing out of range, adding and removing a value)` |
| A4 | **The list and the bench.** The two columns; the list with its three buttons; the bench with the chosen lens's header and its panels holding Build's own results components; Compare; the analysts' line; the room's page | `unit in jsdom (choosing a lens writes the address; panels open from the address; a visitor's controls are off; a mass-mean lens and a legacy schema show their own panels; a capture with no lenses opens the form)`, `capture (for the owner)` |
| A5 | **The forms in the room.** The build panel (Basic, Advanced, the table per layer, "Rebuild with…"), the preview beside it, the mass-mean panel, the tune panel, the versions panel with the k profile to click | `unit in jsdom (the panels with the charts replaced: a slider changes what is sent; Rebuild fills the form)`, the rest by the walk |
| A6 | **The walk.** Every line of the checklist for the workshop and the shell's lines, against the real backend without the model: the tank capture (a validated lens, a tuned one, the lens on attention's write, legacy schemas) and a capture with a mass-mean lens; both sizes; no console errors. Jobs are started from the room on one small throwaway lens (about 100 items): build, preview, validate, cut a version, the smallest tune, axes, a mass-mean build. Pictures side by side with Build | `e2e (the walk, a script kept in docs/testing/walks/workshop.js)`, `capture (for the owner)`: he is the gate for the look. No critic round: it needs helper agents |
| A7 | **Records.** Both documents, the requirements, the report, the three pages, the memory note | `none (documents)`: the pages' check and the near-quote scan run instead |

Each step ends with its check, a commit by explicit paths, the run log ticked, and a push (he allowed
pushing as the work goes).

**Two ideas parked for this room (L63).** The critics' round on the observatory left two
suggestions waiting here [ROOM-34]: the 3-D view without perspective, and a row of small per-layer
plots. They are one thing in this room: **the layers at a glance**, a row of small flat plots of
the chosen lens, one per layer, coloured by node or by the colour axis, drawn from the data the 3-D
view already fetches. Flat plots have no perspective to mislead and show at once which layers
separate anything. Claude's recommendation: build it as one more step after the walk (new, the app
only), so that the walk first compares like with like. Not built without his yes.

## Part B: the new kinds of lens

**What exists.** A lens is fitted layer by layer by one function (`fit_reducer` in
`services/lenses/fit.py`: UMAP), grouped by one tree (Ward), and every k is a cut of that tree, so a
new version needs no refit. The build, the preview, the self-check and the validation all fit
through that one function. The list of methods the form reads already has a place for more than
one reduction and more than one grouping (`lens_methods` in `services/lenses/options.py`), and a
lens's record already names its grouping. PCA and spectral grouping exist too, but only inside a
lens's validation, as the two raw-space lines it is compared with (`services/lenses/raw.py`).

**Claude's proposal for what comes first** (his to choose, L62; LENS-58 left this to this plan):

| | First | Why | Later, and why |
|---|---|---|---|
| Reductions | **PCA** beside UMAP: standardized, then a chosen number of components (50 to start, as the comparison uses) | it is linear, exact and the same on every run; a capture is read through it by one multiplication; and a PCA lens with Ward at 50 components must give the very line the validation already draws, which checks the new code against the old | a sparse dictionary or an autoencoder's features: other instruments, each with its own validation |
| Groupings | **spectral** and **k-means** beside Ward | spectral is the second raw-space line, already written and scored; k-means is the plainest method and the one most readers know, and it is the last step of spectral, so it costs little | density methods (HDBSCAN) and mixtures: they choose their own number of groups or leave items out, which breaks "k per layer" and needs its own design |

Any reduction goes with any grouping, so the first set is six kinds of lens, of which UMAP with
Ward is today's.

**What changes.** A reduction becomes a small interface (fit, save, load, place another item) with
two implementations; a grouping becomes one (the groups at every k from a fitted layer, and whether
it has a tree) with three. A grouping without a tree keeps its groups for every k it offers, worked
out once at the build, so a new k is still a new version with no refit. The lens's record names its
reduction and grouping; old lenses read as UMAP and Ward. The form offers each reduction's own
settings (PCA has no neighbours, minimum distance or metric). Every label that says "UMAP" for any
lens names the lens's own reduction, in the workshop, the observatory and the frozen pages (through
the shared summary line). The `/cluster` skill gains the new options, which is all LENS-59 asks:
an agent sets them through the routes a person's form uses.

| # | Step | Check decision |
|---|---|---|
| B0 | **Read and design.** The five places that assume UMAP or a tree (the build, the preview, the validation and self-check, the versions, reading a capture through a lens) and the search behind tuning, read whole; the two interfaces written down in this plan, with what a version is for a grouping without a tree and what tuning searches for a PCA lens; the certainty table redone. Anything that changes this plan goes to Andrew before building | `none (a document)`: the table below is the check |
| B1 | **Reductions.** The interface; UMAP moved behind it unchanged; PCA; the record's new field | `unit (a UMAP build gives the same nodes as before the move, on the tests' fixture; a PCA lens finds planted classes and nothing in noise; two builds agree exactly; a PCA lens's nodes equal the raw-space grouping's on the same items)` |
| B2 | **Groupings.** The interface; Ward behind it unchanged; spectral and k-means; versions and suggestions for a grouping without a tree | `unit (Ward's cuts unchanged; every k from 2 to the method's top gives k groups; a new version needs no refit; the "levels" suggestion is offered only with a tree)` |
| B3 | **Everything that reads a lens.** Validation, tuning (what is searched depends on the reduction), reading another capture, the axes analysis's own rows, the methods and options the form reads | `unit`, and one cross-check on real data: a PCA lens with Ward at 50 components on the tank capture scores, held out, what the tank lens's validation already reports for raw space, layer by layer |
| B4 | **The workshop's form and the labels.** Reduction and grouping as choices, each with its own settings; the lens's kind named wherever it is shown | `unit (the form's rules: what is sent for each kind)`, `e2e (the walk's new lines)` |
| B5 | **The skill.** `/cluster` with the new options and one worked example an agent can follow: two new kinds built on a capture, validated and compared | the example's commands run as written |
| B6 | **First lenses and records.** PCA with Ward and PCA with spectral on the tank capture, validated, compared with its UMAP lens in the workshop, opened in the observatory; pictures; the documents and the report | `capture (for the owner)` |

Part B's lenses are built on the CPU, through the backend's jobs, without the model.

## Where the new files go

```
docs/plans/new-app-step-7.md                 this plan
docs/new-app-step-7.md                       its run log (on approval)
docs/testing/reports/new-app-step-7.md       its report
docs/testing/walks/workshop.js               the walk, as a script the Playwright tool runs again
screens/new-app/workshop/                    pictures (not tracked): original/, new/
frontend/src/
  pages/Workshop.tsx                         the room's body: the hints, then the two columns
  components/workshop/
    WorkshopView.tsx                         the list beside the bench, laid out with the shared panels
    LensList.tsx                             the capture's lenses and the three buttons over them
    LensBench.tsx                            the chosen lens: its header, then its panels
    BuildPanel.tsx                           the build form: Basic, Advanced, the table per layer
    PreviewPanel.tsx                         the one-layer preview
    MassMeanPanel.tsx                        the mass-mean form
    TunePanel.tsx                            the tune form
    VersionsPanel.tsx                        k per layer, the k profile to click, a new version, save
    KProfileChart.tsx                        the k profile, drawn from utils/kProfile.ts
  components/controls/NumberSlider.tsx       a slider whose number can be typed
  components/controls/ValueChips.tsx         values that switch on and off, with a box to add one
  hooks/useCaptureLenses.ts                  a capture's lenses, options and methods, kept current
  utils/lensForm.ts                          the build form's rules
  utils/tuneForm.ts                          the tune form's rules
  utils/kProfile.ts                          the k profile's chart, moved out of LensValidation
  utils/workshopPanels.ts                    the panels a lens has, which are open, each title line's state
  utils/foldsLabel.ts                        how a validation's folds are named
  (tests beside each, as the frontend keeps them)
backend/src/services/lenses/                 Part B only:
  reductions.py                              the interface, UMAP and PCA
  groupings.py                               the interface, Ward, spectral and k-means
  (tests in backend/tests/, beside the lens tests)
```

Changed files, Part A: `hooks/useViewState.ts` (`open`), `utils/rooms.ts`, `utils/jump.ts`,
`components/shell/LensPickers.tsx` and `TopBar.tsx` (optional props), `pages/RoomPage.tsx`,
`pages/Observatory.tsx`, `components/studies/StudyDetails.tsx`, `components/controls/index.ts`,
`components/lenses/LensValidation.tsx` and `LensAxes.tsx` (the k profile moved out; the folds'
line), `backend/src/api/routers/commands.py` (one word) with its test.
Not touched: `pages/BuildWorkspace.tsx`, and the forms only it uses (`LensForm`, `LayerPreview`,
`LensTune`, `LensVersions`, `MassMeanForm`), which step 13 retires. The results components are
shared from now on and stay.

## How sure

| Claim | Rests on | How sure, and what would raise it |
|---|---|---|
| Nothing in Build is lost | Build read whole against the checklist's eleven lines; the results shown by the same components; Build running beside the room for the walk | 90%. The walk raises it. Not asserted by the walk: a chart's pixels (judged from pictures); what the two analyst buttons start |
| The forms send what Build's forms send | the rules moved into pure modules, each written as a test from the original's code before the panels exist | 88%. Raised by A2's tests and by the walk reading the requests the room sends against Build's for the same settings |
| The shared panels are reused unchanged | the observatory's side column is the same split (a horizontal stack with a strip); the bench's sections are the kit's folding panel, which already takes its state from outside | 88%. Known at A4 |
| A list beside a bench reads better than one long page | his choice of the same layout for the studies room; ten cards on the tank capture | 75%: his look. The other layout is kept as a choice (L61) |
| Sliders suit these numbers | dimensions (2 to 50), minimum distance and k are short ranges. Neighbours run from 2 to 200 with the useful values at 5, 15 and 50, which a straight slider crowds into its first quarter | 70% for neighbours: it needs a scale that gives the low values room, and the typed number is the way out. A3 tries it before the form is built on it |
| A click on the k profile sets a layer's k | the chart library reports a click on a heatmap's cell; no test can run a canvas, so the walk checks it | 85% |
| One chosen lens for the list, the top bar and the observatory | the pickers and the observatory read: both need a small addition for mass-mean lenses, which today only Build lists | 85% |
| The walk's jobs stay small | not measured. A0 measures them on about 100 items before the walk is written | 75% until measured |
| The design is maintainable | the forms' rules are pure and tested, where Build has none; each panel fetches its own data, as now; the page holds only the layout. Known smell, with its end date: Build's own forms live until step 13 | 88% |
| PCA fits behind the same interface as UMAP | both are fitted on a layer's states and place new items; fitting happens in one function with four callers, read; reading a capture through a lens has UMAP's own loading, which the interface must cover | 85%. B0 raises it |
| Groupings without a tree keep "a new k needs no refit" | the groups for every k saved at the build; the versions code and the suggestions assume a tree today (read) | 75%. B0 designs it; B2's tests prove it |
| Tuning works for a PCA lens | the search is 573 lines shaped around UMAP's settings; its outline is read, not the whole | 65%: the lowest. B0 reads it whole before anything is built, and tuning for PCA can ship after the rest if it proves larger |
| The cross-check holds (a PCA lens equals the validation's raw-space line) | the same standardizing, components, tree and folds, if the lens uses them as the comparison does | 80%; a small difference would have a cause worth finding |

## Verification

Part A, when its checklist is done: the frontend's whole suite, lint, the type check and the build;
the backend's suite, ruff and mypy (one word changes) and a full restart of the backend; the walk
at both sizes with its pictures; the MUD's static gate (`make -C mud verify`) before each commit of
code; the pages' check and the near-quote scan. Part B adds the backend's whole suite at every
step, a full restart after each, the cross-check on the tank capture, and the walk's new lines.
Heavy steps run through `mlock heavy`, each on its own. The report says what was not tested and why.

## What needs his word

1. **The go-ahead for Part A as proposed** (L60), which includes one word in the backend's list of
   view keys. Without that word the open panels can live in the address as the page's own key:
   links still work, but the room forgets them when left and a `show` command cannot carry them.
2. **The layout** (L61): the list beside the bench, with the two removals above; or Build's shape.
3. **Part B** (L62): opening the backend for it, and the first set (PCA; spectral and k-means).
4. **The layers at a glance** (L63): after the walk, later, or not.
5. **The walk's throwaway lenses:** the walk builds one small UMAP lens, its tuned lens and one
   mass-mean lens on the tank capture, named `walk-…`. They are lake data and there is no route
   that deletes a lens, so they stay, listed in the report, until he says what to do with them.

## Decisions this plan touches

- **L38** (2026-10-22): the new app's plan, room by room; this is its step 7.
- **ROOM-4, ROOM-12, ROOM-13, APP-2, APP-6, ARCH-10, ARCH-11:** what the workshop holds and how a
  room is laid out. Approved with L38; the particulars here are Claude's.
- **ROOM-38** (2026-12-26, proposed): those particulars as one requirement, waiting for L60 and
  L61.
- **The review of 2026-12-20:** Layers and Build frozen until the retirement; each room's own walk;
  the shared panels. Kept.
- **ORDER-6, WAY-11:** nothing is removed without a list and his yes: the two removals above.
- **ORDER-28** (2026-12-26): the capture set aside; this step planned meanwhile. Nothing here loads
  the model.
- **LENS-58, LENS-59, L45.3** (2026-12-21): the new kinds of lens come with this step; which come
  first is Claude's to propose (Part B).
- **ROOM-33:** the terminal folded when a workbench room opens.
- **ROOM-34, L44:** the critics' suggestions parked for this room.
- **LLM-19:** analysts run only on his yes; none here.
- **WAY-22:** live checks with guest or throwaway accounts.

## Not in this plan

The vocabulary set's capture, lens and cards; any analyst or critic; restyling the results
components; a preview that redraws as a slider moves (a suggestion: it would start a job on every
change); deleting lenses; any change to Layers, Build's own files, the MUD's code, the hooks, the
settings or the workflow files; the departments (step 8).
