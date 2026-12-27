# The new app, step 7: the lens workshop

Related: docs/architecture/plan.md "The new app" (the roadmap and the checklist), docs/design/design.md
"The app and its rooms" and "Lenses" (the design), docs/plans/new-app-step-6.md (the observatory's
plan, this plan's model), docs/new-app-step-7.md (this plan's run log, started on approval)

**Status:** planned on 2026-12-26; **approved on 2026-12-27**: Andrew chose Claude's
recommendation on all four questions (L60 to L63), in chat the evening before and then in the
form. Part A is being built (the run log is `docs/new-app-step-7.md`); the layers at a glance and
Part B follow the room's walk. He set the vocabulary set's capture aside on 2026-12-26 and asked
for this step to be planned and shown to him first [ORDER-28].

**What his answers added (2026-12-27).** A note with them, in plain words: mass-mean lenses stand
among the approaches, and no approach is set aside yet, because which one suits depends on the
part of latent space being read; so the workshop shows one approach at a time, picked and
switched, and never all at once [LENS-60]. Building a lens is a course of trials, by an agent or
by a person. Lenses will be read elsewhere too (dashboards, analyses) [LENS-61]. Agents will be
the main users, so every tool and approach must be usable by one [LENS-59]. Beyond that the
choices are Claude's. With the hand-over he also said the app is aimed at ordinary desktop screens
[APP-39]. What Claude changed in this plan on that note is marked "(2026-12-27)" where it stands:
row 5 of the table, the list's groups, a table of actions for agents in each step's record, and
three lines of Part B.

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
[ROOM-12, APP-2]; the particulars are Claude's, approved on 2026-12-27, L60 and L61):**

| # | Original | Proposal | Why |
|---|---|---|---|
| 1 | a screen of its own, `/build` | the lens workshop's room page, with the room's accent band and its name in the top bar; the terminal folded when the room opens, as in the observatory | rooms are the app's places [ROOM-1, ROOM-11, ROOM-33] |
| 2 | one long page: the forms, then a card for every lens | two columns. Left, **the list**: the capture's lenses, each with its name, version and headline badge, grouped by approach (lenses with nodes, mass-mean axes, legacy schemas; the groups are of 2026-12-27). Right, **the bench**: the chosen lens with its summary, badges and buttons, and its sections under it. The list folds to a strip and its width drags | the layout Andrew chose for the studies room (a list beside details); a lens's validation no longer sits a screen below its card [ROOM-12, ORDER-18] |
| 3 | the page's lens list and the top bar's lens picker are separate | one chosen lens: choosing it in the list or in the top bar is the same thing, and it is the lens the observatory opens. On the workshop's page the top bar also lists mass-mean lenses | one state, kept in the address |
| 4 | a row of buttons on each card opens sections inside it | each section is a folding panel on the bench: Validation, k per layer and versions, Tune, Tuning, Axes, Report; for a mass-mean lens, Results. A panel's title line says its state while folded ("not validated", "κ 0.62 at L13", "not run") | the kit's folding panel [ARCH-11]; the state is readable without opening |
| 5 | the two forms always at the top; Compare under them | "New lens" and "Compare lenses" are folding panels at the top of the bench, opened from two buttons over the list. The new-lens panel has a switch for the approach at its head (nodes per layer by UMAP, or one mass-mean axis; Part B adds its kinds under the first) and shows that approach's form alone. On a capture with no lenses it is open. (2026-12-27: first planned as a panel for each form) | the bench shows what is being worked on; one approach is shown at a time [LENS-60] |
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

**Removed: two things, approved on 2026-12-27 (L61).** Build stays at `/build` whole until the
retirement (step 13).

| What goes | On purpose or missed | Needed? | What replaces it |
|---|---|---|---|
| sections of two different lenses open at the same time (two cards' validations, one under the other) | on purpose: the bench holds one lens | seldom: to compare two lenses' charts by eye | Compare, for scores per layer on one chart; a second browser window for the rest |
| the forms always in view | on purpose | no | the two buttons over the list; the new-lens panel opens by itself on a capture with no lenses |

**The other layout (L61's second choice, not taken):** Build's own shape kept: one column of lens
cards with the forms on top, each card's sections folding inside it.

**The window (2026-12-27) [APP-39]:** the room is designed for ordinary desktop screens, at 1600 by
900, and checked down to 1280 by 800. There is no layout for a phone.

**Agents use what the room uses (2026-12-27) [LENS-59]:** every action of the room calls a route an
agent can call. Each step that adds actions lists them in the run log beside the route and the
skill operation (`/cluster`, `/app`, `/analyze`); a gap is closed in the skill, which is open, or
reported.

**The shell, so that the room does everything Build does:**
- the capture and lens pickers show in the top bar on the workshop's page;
- a `show` command may name `workspace: workshop` and `open`; `workspace: build` still opens Build;
- the jump box's `lens build` opens the workshop with the new-lens panel open (today it answers
  that the workshop will take this over), and a mass-mean lens named there opens in the workshop;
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
| A4 | **The list and the bench.** The two columns; the list in its groups with its two buttons; the bench with the chosen lens's header and its panels holding Build's own results components; Compare; the analysts' line; the room's page | `unit in jsdom (choosing a lens writes the address; panels open from the address; a visitor's controls are off; a mass-mean lens and a legacy schema show their own panels; a capture with no lenses opens the form)`, `capture (for the owner)` |
| A5 | **The forms in the room.** The new-lens panel with its switch: the build form (Basic, Advanced, the table per layer, "Rebuild with…") with the preview beside it, and the mass-mean form; the tune panel, the versions panel with the k profile to click | `unit in jsdom (the panels with the charts replaced: a slider changes what is sent; Rebuild fills the form)`, the rest by the walk |
| A6 | **The walk.** Every line of the checklist for the workshop and the shell's lines, against the real backend without the model: the tank capture (a validated lens, a tuned one, the lens on attention's write, legacy schemas) and a capture with a mass-mean lens; both sizes; no console errors. Jobs are started from the room on one small throwaway lens (about 100 items): build, preview, validate, cut a version, the smallest tune, axes, a mass-mean build. Pictures side by side with Build | `e2e (the walk, a script kept in docs/testing/walks/workshop.js)`, `capture (for the owner)`: he is the gate for the look. No critic round: it needs helper agents |
| A7 | **Records.** Both documents, the requirements, the report with its table of the room's actions beside the routes and skill operations an agent uses, the skills' own lines for the room (`/app`, `/cluster`), the three pages, the memory note | `none (documents)`: the pages' check and the near-quote scan run instead; each command added to a skill is run as written |

Each step ends with its check, a commit by explicit paths, the run log ticked, and a push (he allowed
pushing as the work goes).

**Two ideas parked for this room (L63).** The critics' round on the observatory left two
suggestions waiting here [ROOM-34]: the 3-D view without perspective, and a row of small per-layer
plots. They are one thing in this room: **the layers at a glance**, a row of small flat plots of
the chosen lens, one per layer, coloured by node or by the colour axis, drawn from the data the 3-D
view already fetches. Flat plots have no perspective to mislead and show at once which layers
separate anything. **New (approved, 2026-12-27), L63:** built as one more step after the walk (the
app only), so that the walk first compares like with like.

## Part B: the new kinds of lens

**What exists.** A lens is fitted layer by layer by one function (`fit_reducer` in
`services/lenses/fit.py`: UMAP), grouped by one tree (Ward), and every k is a cut of that tree, so a
new version needs no refit. The build, the preview, the self-check and the validation all fit
through that one function. The list of methods the form reads already has a place for more than
one reduction and more than one grouping (`lens_methods` in `services/lenses/options.py`), and a
lens's record already names its grouping. PCA and spectral grouping exist too, but only inside a
lens's validation, as the two raw-space lines it is compared with (`services/lenses/raw.py`).

**What comes first** (Claude's proposal, chosen by Andrew on 2026-12-27, L62; LENS-58 left this to
this plan). The backend is opened for this part alone, after the room's walk:

| | First | Why | Later, and why |
|---|---|---|---|
| Reductions | **PCA** beside UMAP: standardized, then a chosen number of components (50 to start, as the comparison uses) | it is linear, exact and the same on every run; a capture is read through it by one multiplication; and a PCA lens with Ward at 50 components must give the very line the validation already draws, which checks the new code against the old | a sparse dictionary or an autoencoder's features: other instruments, each with its own validation |
| Groupings | **spectral** and **k-means** beside Ward | spectral is the second raw-space line, already written and scored; k-means is the plainest method and the one most readers know, and it is the last step of spectral, so it costs little | density methods (HDBSCAN) and mixtures: they choose their own number of groups or leave items out, which breaks "k per layer" and needs its own design |

Any reduction goes with any grouping, so the first set is six kinds of lens, of which UMAP with
Ward is today's. The reading step (2026-12-27) corrected two things in this table, under "Part B,
designed" below: the comparison's PCA is not exact, so a PCA lens uses the exact solver; and the
check of the new code against the old line changed shape with it. The steps' files and checks as
they now stand are there too.

**On his note (2026-12-27).** Mass-mean lenses stand among these approaches, and none is set aside
[LENS-60]: the new-lens panel's switch keeps "one mass-mean axis" beside "nodes per layer", the
reductions and groupings are choices under the second, and the preview shows one approach at a
time on a layer and switches to another on the same layer. Lenses are read elsewhere too [LENS-61]:
B0 writes down what each kind of lens can answer (nodes per layer, flows, a space to place another
capture in, versions cut without a refit, a position on one contrast) as part of the lens's record,
so that the workshop, the observatory and later readers ask the lens and stop testing its kind in
ten places. What "mass-mean among the first set" needs beyond that is B0's to find and put to him
(for one, an axis per designed value on a set with more than two; a suggestion, not decided).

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
| B5 | **The skill.** `/cluster` with the new options and one worked example an agent can follow: two new kinds and a mass-mean axis built on a capture, validated and compared | the example's commands run as written |
| B6 | **First lenses and records.** PCA with Ward and PCA with spectral on the tank capture, validated, compared with its UMAP lens in the workshop, opened in the observatory; pictures; the documents and the report | `capture (for the owner)` |

Part B's lenses are built on the CPU, through the backend's jobs, without the model.

## Part B, designed (step B0, 2026-12-27)

The reading step. Read whole: `fit.py`, `options.py`, `versions.py`, `build.py`, `raw.py`,
`store.py`, `preview.py`, `frame.py`, `view.py`, `readout.py`, `validate.py`, `search.py` and
`massmean.py` in `backend/src/services/lenses/`. Read in part: `axes.py`, `details.py`, the
analysts' packets, the lens router. In the app: the lens types, every place that tests a lens's
kind or reads its settings, every label that says UMAP. Three short probes ran on the CPU (the
scratchpad's `b0_probe.py`, `b0_spectral.py`, `b0_seeds.py`; not kept in the repo); their numbers
are under "What the probes showed". Nothing was built.

### What the reading found

- **Fitting is one function called in five places** (`fit_reducer`: the build, the preview, the
  validation's folds, its seeds, and the self-check; the search scores through the validation's).
  Each then builds a Ward tree and cuts it. Reading a capture through a lens loads UMAP's saved
  file itself, with three checks that are UMAP's own (the rows' hash, the exact-neighbour path, the
  library's version) and places items one per call.
- **A lens's kind is tested in about thirty places** (fifteen in the backend, about as many in
  the app outside Build's own files), and every test means one of two things: "has nodes" or "is
  one axis".
- **The settings are flat**: a lens's record is UMAP's four settings with the seed, the grouping's
  name and the per-layer list beside them. Build's own forms (frozen) read them with defaults.
- **The search is general but for four places**: its grid, the tie-break among equal scores, the
  order it runs candidates in (slowest first) and the neighbours it hands the raw-space
  comparison. Everything else passes settings along as an object.
- **Versions read the trees in one function** (`new_version`); the k suggestions use the tree for
  "levels" only, and the groups at each k for the rest.
- **The 3-D view, the flat plots, flows, routes, node details, the network and the atlas read
  nodes and the embedding**, never the reducer: they work for any kind of lens as they are.
- **The analysts' prompt version hashes the prompts only**, so it does not move; a packet names
  UMAP's settings in two facts, which a PCA lens states as its own. A UMAP lens's packets must
  come out letter for letter as before, or its cards read out of date: B3 tests that.

### The two interfaces

`services/lenses/reductions.py`. A reduction is fitted on one layer's states:

```
fit(rows, settings, seed) -> Reduction     chosen by settings.reduction
Reduction.embedding                        the fitted items in the lens's space, [N, D]
Reduction.place(rows)                      other items in that space, placed in one call (a fold's held-out items)
Reduction.place_each(rows)                 the same, each item on its own, so that a reading never
                                           depends on what else was read with it (UMAP draws random
                                           numbers per call; for PCA it is place)
Reduction.save(folder, layer)              into the lens's fit/ folder
load(folder, layer, settings, rows)        refuses rows that are not the ones it was fitted on, and
                                           whatever else its method needs checked (UMAP: the
                                           exact-neighbour path, the library's version)
```

Each reduction also says, for the form and for agents: its label, its settings with their ranges
and defaults, what a search tries by default, and one sentence on what its space can be read for.
- **UMAP:** moved behind the interface unchanged: `fit_reducer` stays its fit, the saved file keeps
  its name (`fit/umap_LXX.joblib`).
- **PCA:** each neuron centred and standardized on the fitted items, then `components` principal
  components (2 to 200; 50 to start), with the **exact solver** (see the corrections). Saved as
  `fit/pca_LXX.npz`: the means, the scales, the components, the share of variance each holds and a
  hash of the rows. Placing an item is one multiplication.

`services/lenses/groupings.py`. A grouping is fitted on one layer's embedding:

```
fit(embedding, settings, seed, k_max) -> Grouping
Grouping.cut(k)                            node ids 0..k-1, numbered by first appearance in item order
Grouping.k_max                             the largest k it answers
Grouping.tree                              Ward's merge tree; none for the others
```

- **Ward:** unchanged; any k is a cut of its tree (`fit/ward.npz`, as today).
- **k-means:** at each k, ten starts from the lens's seed.
- **Spectral:** a nearest-neighbour graph on the embedding (`grouping_neighbors`, 15 to start),
  its first ten eigenvectors worked out once, then k-means on the first k of them: the raw-space
  comparison's recipe [LENS-5].
- **Without a tree, the groups at every k from 1 to 20 are worked out at the build** and saved
  (`fit/cuts.npz`, layers by k by items). A new version reads them, so a new k is still a new
  version with no refit; a k above 20 is refused, with the reason. The elbow and silhouette
  suggestions work from the saved groups; "levels" is offered only with a tree and refused
  otherwise (today a layer without a clear level falls back to the silhouette without a word from
  the form; that stays for Ward).
- **Held-out items are assigned the same way for every grouping:** by the vote of their fifteen
  nearest training items, as today, so the scores of two kinds of lens compare.

### The lens's record

- `kind`: `umap`, `pca` or `mass_mean`: the instrument that makes the lens's space. Lenses that
  exist keep theirs; nothing stored is rewritten.
- `settings.reduction`: the same word inside the settings, so that one layer's settings say what
  they are wherever they travel (a build request, a preview, a search's candidates, the per-layer
  list). Settings without it read as UMAP's. A check keeps it equal to `kind`.
- `settings.grouping`: `ward`, `spectral` or `kmeans`; `settings.grouping_neighbors` for spectral.
- A build request stays flat: `"reduction": "pca", "components": 50, "grouping": "kmeans"` beside
  the name and k. Without `reduction` it is today's request, so every command in the skills still
  runs as written.
- One reduction and one grouping for a lens; settings and k per layer, as today.

### What each kind of lens can answer [LENS-61]

A lens's summary gains `answers`, worked out in one function from its record. Whatever reads a
lens asks it, and those tests of `kind` go (Build's own stay until it retires).

| | Nodes and flows | A new k without a refit | Levels as a suggestion | Places another capture | The same on every run | A position on a contrast |
|---|---|---|---|---|---|---|
| UMAP, Ward | yes | any k | yes | yes: one item per call, at most 4,095 items, the same umap-learn | for a seed | no |
| UMAP, spectral or k-means | yes | k to 20 | no | as above | for a seed | no |
| PCA, Ward | yes | any k | yes | yes: one multiplication, no tie to a library's version | always | no |
| PCA, spectral or k-means | yes | k to 20 | no | as above | its space always, its groups for a seed | no |
| Mass-mean | no | | | reads any capture with no job | always | yes |

In the record: `nodes`, `flows`, `places`, `versions` (with `k_max`), `position`. A legacy schema
answers nodes and flows only.

### What tuning searches for a PCA lens

The components (10, 20, 50 and 100 to start) and k, layer by layer, by held-out AMI on the
selection folds, tested on the portions the selection never saw: the search as it is, with the
reduction's own candidates. Ties go to fewer nodes, then fewer components. The grouping stays the
source lens's. A grid of UMAP's settings sent for a PCA lens is refused with the reason, and the
other way round. Each reduction's settings give the four things the search needs from them (the
candidates, the tie-break, the running order, the neighbours for the comparison), so `search.py`
names no method.

### What the probes showed

On the tank capture's lens `tank-k5-n15` (499 items, stratified folds) and on the build's planted
and null layers. One k, three layers: a first look, not a result.

| | L4 | L13 | L20 |
|---|---|---|---|
| Held-out κ on the label at k 5: the UMAP lens (stored) | 0.45 | 0.62 | 0.41 |
| PCA then Ward, with the comparison's solver | 0.56 | 0.54 | 0.42 |
| PCA then k-means | 0.60 | 0.60 | 0.52 |
| PCA then spectral | 0.51 | 0.57 | 0.38 |
| The share of variance 50 components hold | 67% | 65% | 69% |

- **The new code path reproduces the old line.** A PCA class with fit and place, run through the
  validation's vote on the lens's own folds, gave the stored raw-space κ and AMI to four decimals
  at all three layers, for Ward and for spectral.
- **The build's self-check, at 100 and at 499 items** (planted classes must be found at 0.9 or
  better; nothing in noise): UMAP and PCA with Ward and with k-means found the planted classes at
  1.00 and nothing in noise. PCA with spectral found them at 1.00 with ten eigenvectors (at 100,
  499 and 1,000 items) and at 0.72 when asked for five at 499 items: the planted graph falls into
  five separate parts, and the answer then depends on how many eigenvectors are asked for. UMAP
  with spectral passed asked for five; with ten it was not probed.
- **The comparison's PCA is not exact.** At this size scikit-learn picks a fast approximate solver
  that draws random numbers from the seed. Another seed moves the distances between items by up to
  7 to 18% of their average, and Ward's groups with them: at k 5 the groups of two seeds agree at
  0.64 to 0.78 (adjusted Rand; 1 is identical), and at 0.55 to 0.82 with the exact solver's.
  K-means holds steadier (0.94 to 0.95 at k 5). The exact solver takes 0.25 to 0.47 s a layer at
  499 items and 5.3 s at 4,095.
- Two PCA fits took 1.3 to 1.7 s where two UMAP fits took 3 to 12 (the larger figure includes
  UMAP's start-up).

### Corrections to the plan above

1. **PCA lenses use the exact solver.** The plan called PCA exact and the same on every run; with
   the comparison's recipe it is neither. A PCA lens's space is then the same whatever the seed.
2. **The cross-check changes shape.** A PCA lens with Ward can no longer equal the stored
   raw-space line, which carries a seed's noise. B3 checks instead that the new code with the
   comparison's solver switched in gives the stored line exactly at all 24 layers, and reports the
   exact lens's own line beside it. **Answered 2026-12-27 (L67): the comparison itself moves to
   the exact solver from now on**, in B3, so there is one PCA in the code (the reduction's) and
   the comparison calls it. Every record that holds raw-space lines (a validation, a search, the
   axes analysis) names the method that made them; one made before has no such field, reads as
   the approximate method, and keeps its numbers until it is run again. The approximate method
   stays callable by one argument, used only by B3's check against stored numbers. The records
   beyond the validation's are Claude's particular: the same function makes all three.
3. **Agreement across seeds is left empty for a lens that has no seed in it** (PCA with Ward): a
   1.00 there would read as stability, and it is only the absence of chance. How steady such a
   lens is under a change of items is a different measure (a suggestion, below).
4. **Spectral always takes ten eigenvectors** in a lens. The comparison's own function keeps its
   count, so stored numbers reproduce; the axes analysis asks it for one k at a time and so gets
   fewer eigenvectors than a validation does (noted in `docs/RECOMMENDATIONS.md`, not changed).
5. **Build (frozen) lists the new kinds of lens and opens their results, and its own forms go on
   building and tuning UMAP lenses only.** Its tune form sent for a PCA lens is refused by the
   backend with the reason. The new kinds are built, previewed and tuned in the workshop.
6. **More of the app changes than "the form and the labels" suggests**, all of it named by the
   plan's two sentences on labels and on asking the lens: the pickers, the compare chart (which
   then compares kinds of lens, the first use of it), the validation's and the axes analysis's
   chart labels, the 3-D view's note on what its space can be read for, the attention row's copy
   of a lens's settings, the tuning table's line of settings. Shared components change only where
   they test a kind or name UMAP; Build's own files are not touched.

### The steps, as they now stand

| # | Step | Files | Check |
|---|---|---|---|
| B1 | Reductions; the record's new fields; `answers` | new `reductions.py`; `store.py`, `fit.py`, `build.py`, `preview.py`, `readout.py`, `validate.py` (fit and place only), `options.py`; tests | `unit`: a UMAP build gives the same nodes and the same saved file as before; a PCA lens finds planted classes and nothing in noise; two builds agree exactly, and so do two seeds; an item read through a PCA lens lands where its own fit put it; old records read as UMAP |
| B2 | Groupings; versions and suggestions without a tree | new `groupings.py`; `versions.py`, `fit.py`, `build.py`, `raw.py` (its two functions call the groupings), `validate.py`, `preview.py`; tests | `unit`: Ward's cuts unchanged; every k from 1 to 20 gives k groups; a new version needs no refit and no tree; "levels" refused without a tree; spectral's cut at k does not depend on which other k were asked |
| B3 | Everything that reads a lens; the comparison on the exact solver (L67) | `validate.py`, `search.py`, `axes.py`, `raw.py`, `details.py`, `packets.py`, the lens router, `options.py`; tests | `unit`, and on the tank capture: the cross-check as corrected (the approximate method switched in gives the stored raw-space lines exactly at all 24 layers; the exact method's lines are reported beside them); one layer of the tank lens validated again gives its stored lens lines; a new validation names its method and an old one reads as approximate; the tank lens's packet text unchanged |
| B4 | The workshop's form and the labels | `lensForm.ts`, `tuneForm.ts`, `layerPreview.ts`, the workshop's panels, the shared readers listed above, the types; tests; the walk | `unit`, `e2e` (the walk's new lines, and its Build lines again) |
| B5 | The `/cluster` skill, with a worked example | the skill | each command run as written |
| B6 | First lenses and records | lake data; pictures; the documents; the report | `capture (for the owner)` |

### How sure, redone

| Claim | Rests on | How sure, and what would raise it |
|---|---|---|
| PCA fits behind the same interface as UMAP | every caller read; a PCA class with fit and place run through the validation's vote in a probe | 92%; B1's tests |
| UMAP lenses come out unchanged | `fit_reducer` stays UMAP's fit; the tests compare a build with a direct UMAP call; settings gain one field in what they write | 88%; B1's tests, and one layer of the tank lens validated again in B3 |
| The new code reproduces the old raw-space line | equal to four decimals at three layers, two groupings, through a separate code path | 97% at those; all 24 layers in B3 |
| Groupings without a tree keep "a new k needs no refit" | the trees are read in one function; a validation already saves groups per k in the same layout (`raw_cuts.npz`) | 90%; B2's tests |
| All six kinds pass the self-check | five of the six probed at 100 and 499 items with the design's settings; UMAP with spectral only with five eigenvectors | 88%; B2's tests run all six |
| Tuning works for a PCA lens | the search read whole: four places name UMAP's settings | 85% for the backend; 80% for the table that shows a search (one line of text, read) |
| Existing cards stay current | packets take named fields; the prompt version hashes prompts only | 85%; B3's test |
| Build keeps working beside the new kinds | its forms read settings with defaults; existing lenses keep their `kind` | 88%; the walk's Build lines in B4 |
| The design is maintainable | two small modules; settings tagged by their reduction; one function says what a lens answers. Known smells: `kind` repeats the settings' reduction (a check keeps them equal); `grouping_neighbors` is read by one grouping only; Build's own forms until step 13 | 85% |
| A PCA lens with Ward is steady enough to read | not known: the approximate solver's small changes moved Ward's groups a good deal, which says Ward on this space is touchy | 60%: the lowest. B6 looks at it on real lenses (held-out scores, and the compare chart beside k-means); the measure that would settle it is a suggestion below |

### Put to Andrew, and answered (2026-12-27, Claude's recommendation on both)

- **L67:** the validation's raw-space lines on the exact solver from now on, or as they are.
  **His answer: the exact solver from now on;** a validation says which method made its
  raw-space lines, and one made before keeps its numbers until it is run again [LENS-5]. It is
  built in B3 (correction 2, above).
- **L68:** what a mass-mean lens needs on a set with more than two values (the plan left this to
  the reading). A mass-mean lens is one contrast between two values, so on the tank set's five
  every pair is a lens of its own, and none gives the held-out score the compare chart draws for
  the other approaches. The suggestion: one axis per value, each against the rest, in one lens.
  **His answer: a small step of its own after Part B, with its own short plan** [LENS-62]. It is
  not in this plan; today's two-value lens stays as it is.

### Suggestions recorded, not in Part B

- How steady a lens's nodes are when items are left out (agreement between lenses fitted on
  resampled items), beside agreement across seeds: the one measure that says something for a lens
  with no seed in it.
- A search that tries reductions against each other layer by layer, so that a lens could take
  UMAP at one layer and PCA at another. The record allows it later; one reduction per lens now.
- A search over the grouping's own settings (spectral's graph).
- More than 4,095 items for a PCA lens, which has no exact-neighbour limit of UMAP's.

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
    LensList.tsx                             the capture's lenses in their groups and the two buttons over them
    LensBench.tsx                            the chosen lens: its header, then its panels
    NewLensPanel.tsx                         the switch for the approach, and the chosen form under it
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
| A list beside a bench reads better than one long page | his choice of the same layout for the studies room; ten cards on the tank capture; chosen by him on 2026-12-27 (L61) | 80%: his look at the built room |
| One panel for a new lens, with a switch for the approach | his note that one approach is shown at a time; the two forms share nothing but the name box, so the switch only chooses which is drawn | 85%. The walk checks that each form sends what Build's sends |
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

## What needed his word, and what he said (2026-12-27)

1. **Part A as proposed** (L60): go ahead, with the one word in the backend's list of view keys.
2. **The layout** (L61): the list beside the bench, with the two removals.
3. **Part B** (L62): the backend is opened for it after the room's walk, with PCA, spectral and
   k-means first; mass-mean lenses stand among the approaches (his note).
4. **The layers at a glance** (L63): one more step after the room's walk.
5. **The walk's throwaway lenses:** the walk builds one small UMAP lens, its tuned lens and one
   mass-mean lens on the tank capture, named `walk-…`. They are lake data and there is no route
   that deletes a lens, so they stay, listed in the report, until he says what to do with them
   (approved with L60).

## Decisions this plan touches

- **L38** (2026-10-22): the new app's plan, room by room; this is its step 7.
- **ROOM-4, ROOM-12, ROOM-13, APP-2, APP-6, ARCH-10, ARCH-11:** what the workshop holds and how a
  room is laid out. Approved with L38; the particulars here are Claude's.
- **ROOM-38** (2026-12-26; approved 2026-12-27, L60 and L61): those particulars as one
  requirement.
- **L60 to L63** (2026-12-27): his four answers, above.
- **LENS-60, LENS-61, APP-39** (2026-12-27): no approach set aside and one shown at a time;
  lenses read elsewhere; ordinary desktop screens.
- **L67, L68** (2026-12-27): the comparison inside a validation on the exact PCA, built in B3
  [LENS-5]; a mass-mean lens with one axis per value as a step of its own after this plan
  [LENS-62].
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
settings or the workflow files; the mass-mean lens with one axis per value (a small step of its
own after this plan, L68); the departments (step 8).
