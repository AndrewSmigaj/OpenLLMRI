# Run log: the new app, step 7 (the lens workshop)

Related: docs/plans/new-app-step-7.md (the plan), docs/testing/reports/new-app-step-7.md (the report
on the room and the layers at a glance), docs/testing/reports/new-app-step-7-new-kinds.md (the closing
report, on the new kinds of lens), docs/architecture/plan.md "The new app" (the roadmap)

## Read this first

The plan is `docs/plans/new-app-step-7.md`, approved on 2026-12-27 (L60 to L63, each Claude's
recommendation). Build (`/build`, `pages/BuildWorkspace.tsx`) is the specification and is not
touched, nor are the forms only it uses (`LensForm`, `LayerPreview`, `LensTune`, `LensVersions`,
`MassMeanForm`). The workshop is `/rooms/lens_workshop`. Pictures of the original and the room are
in `screens/new-app/workshop/` (not tracked) and on the private pictures page. The walk will be
`docs/testing/walks/workshop.js`.

The backend runs without the model (`LOAD_MODEL=0 JOB_WORKERS=2`); the model is not loaded for this
plan. The backend's code is closed but for one word (`open` in the list of view keys, step A1)
until the room's walk is done; Part B opens it for the new kinds of lens only. No agents: no
critics, no analysts, and the walk does not press the two buttons that start analysts (a saved
version is sent with a budget of none).

What Andrew's answers added, which every step keeps to: one approach to a lens is shown at a time,
picked and switched, and none is set aside [LENS-60]; agents are the main users, so each step that
adds actions lists them beside the route and the skill operation an agent uses [LENS-59]; the room
is laid out for ordinary desktop screens, 1600 by 900 and down to 1280 by 800 [APP-39].

Throwaway lenses made by this plan are named `walk-…`, on the tank capture
(`session_1434a9be`). They are lake data and there is no route that deletes a lens. They stay
until this plan is finished and are removed then, by hand (his answer to L65, 2026-12-27). Each is
listed under "Lenses this plan made". On 2026-12-28 he said Claude may remove them; the delete was
tried once and refused by this computer's permission rules, so they are still there and go when he
runs the line in the last entry himself.

## State

Approved 2026-12-27. Part A is done (A0 to A7): the room is open, with its own forms and Build's results components; it is walked at both sizes with jobs run from its forms (50 checks, all passing); the report is written, the skills' lines are in and run as written, and the three pages are brought up to date. Andrew answered L64 and L65 the same evening, each the recommended choice: Build's charts keep following their box, and the six throwaway lenses stay until this plan is finished, then go. The layers at a glance is built and walked the same evening. Andrew answered L66 that night, in chat: Claude's recommendation, which was to build both small additions (a click on a point opening the observatory there, and a held-out score with each plot). Both are built and walked. Part B's reading and design (B0) is done the same night: the backend's lens code read whole, three probes run, the two interfaces and the record written into the plan, six corrections to the plan, the certainty table redone (the last entry below). Its two questions (L67, L68) were answered the same night with Claude's recommendation on both: the comparison inside a validation moves to the exact PCA (built in B3), and a mass-mean lens with one axis per value is a small step of its own after this plan. B1, the reductions, is built the same night: UMAP sits behind the new interface and gives the same lens to the last number, PCA is the second reduction, a lens's record names its reduction, and a lens says what it can answer. B2, the groupings, is built the same day: Ward sits behind its own interface and gives the same lens to the last number, spectral and k-means are the two other groupings, a lens without a tree keeps its groups for every k from 1 to 20 so that a new k is still a new version with no refit, and a lens says what its grouping answers. Andrew answered L69 the same day, in chat: Build's line under "Grouping and site" keeps naming the three groupings. B3, everything that reads a lens, is built the same day: validation, tuning, readings, routes, the axes analysis, node details and the reports' evidence ask a lens what it can answer, so a lens of any reduction and grouping goes through all of them; tuning searches the lens's own reduction and keeps its grouping; the raw-space comparison is worked out by the exact PCA, and each record names the method that made its lines. One of its checks did not hold as written (the stored raw-space lines of the tank lens, made in October, are not given exactly by any of four versions of the code; its entry says what does hold). B4, the workshop's form and the labels, is built the same day: the form builds and tunes a lens of any reduction and grouping, one of each in view at a time; whatever reads a lens asks it what it answers and names its own reduction and grouping; the room is walked whole at both sizes with a lens on PCA with K-means built, validated, cut, searched and analysed from its forms, and one on PCA with Ward. The backend changed in one function (the axes analysis serves the lens's own rows under `nodes`). Andrew answered L70 on 2026-12-28, with the hand-over: Claude's recommendation, so Build's note beside the "levels" choice keeps its added words. B5, the `/cluster` skill, is done (2026-12-28): the skill names the new kinds of lens in every operation that takes them and holds a worked example of three approaches on one capture; every command it gained was run as written. On Andrew's word of 2026-12-28 a mass-mean lens's entry in the lens list stopped carrying settings it never used (its own entry below). B6, the first lenses of the new kinds on the whole tank capture, is done the same day: five lenses, one of each new kind, and a tuned PCA lens, each validated, put beside the capture's UMAP lens in the workshop and opened in the observatory; on these 499 items the six kinds reach the same best held-out score within 0.02, and differ in where they reach it and how well they hold across layers. One bug surfaced and was mended (a chart left blank after its box was taken away and put back). Part B is built. After it, at Andrew's asking, three calculations on the first lenses were run and recorded (the six combined; which lens reads what; every kind searched per layer), which added four searched lenses to the ones kept, and logistic regression joined the sources a lens can be made from, as his decision [LENS-63]. The plan closed on 2026-12-28: the walk run whole (82 checks, all passing), the app's and the backend's whole suites, and the closing report for the new kinds of lens. One thing is left: the thirteen throwaway lenses are still in the lake, the delete he allowed having been refused to Claude (the last entry).

## In flight

Nothing is being built. The plan is closed but for the removal of the thirteen throwaway `walk-…` lenses, which waits for Andrew's own hand (the last entry has the line). A list of other old data, with a verdict for each item, was put to him the same day; nothing on it is touched before his yes. Next is a short plan of its own for the mass-mean lens with one axis per value and a lens made by logistic regression [LENS-62, LENS-63], shown to him before anything is built.

## Checklist

Part A, the room:

- [x] A0. Records and references: this log, the rest of the original's pictures at both sizes, how long a small lens's jobs take
- [x] A1. The room's state and the shell: `open`, `workspace: workshop`, the pickers, the panels' rules
- [x] A2. The forms' rules as pure modules; the k profile moved out with its legend mended; the folds' line
- [x] A3. The kit's two additions: a slider whose number can be typed; values that switch on and off
- [x] A4. The list and the bench, holding Build's own forms and results components; the jump box and the links that lead to the room
- [x] A5. The forms in the room: the new-lens panel with its switch, the preview, tune, versions with the k profile to click
- [x] A6. The walk, at both sizes, with pictures beside Build
- [x] A7. Records, the report with the table of actions for agents, the skills' lines, the pages

After the walk:

- [x] The layers at a glance: a row of small flat plots of the chosen lens, one per layer
- [x] Its two small additions (L66): a click on a point opens the observatory there; a held-out score with each plot

Part B, the new kinds of lens (the backend opened for it alone):

- [x] B0. Read and design: the two interfaces, what each kind of lens can answer, the plan redone if the reading changes it
- [x] B1. Reductions: UMAP behind the interface unchanged; PCA
- [x] B2. Groupings: Ward behind the interface unchanged; spectral and k-means
- [x] B3. Everything that reads a lens, with the cross-check on the tank capture (as B0 corrected it); the raw-space comparison on the exact PCA, each record naming its method (L67)
- [x] B4. The workshop's form and the labels
- [x] B5. The `/cluster` skill, with a worked example
- [x] B6. First lenses and records

At the plan's end:

- [x] The walk whole, at both sizes, and the app's and the backend's whole suites
- [ ] The thirteen throwaway lenses removed (tried 2026-12-28 and refused to Claude; Andrew's own line)
- [x] The closing report for the new kinds of lens

## Lenses this plan made

All on the tank capture (`session_1434a9be`), about 100 items each (the axis: the 200 items of its two labels); they stay until this plan is finished, then are removed (L65). Thirteen: three are B4's and the four last are B5's. All thirteen were still in the lake at the plan's end, 37 MB together (the last entry).

| Lens | Made by | For |
|---|---|---|
| `walk-timing` (UMAP, k 5, validated; 656 KB) | step A0's timing script, through the build and validate routes | how long a small lens's jobs take |
| `walk-bench` (UMAP, 100 items, k 5, L12's settings from a preview; validated; v2 a draft cut from the k profile; axes run; 844 KB) | step A6's walk, from the room's build form, its Validate button, its k profile and its Axes panel | the walk's jobs from the room |
| `walk-bench-tuned` (the smallest search from `walk-bench`: one setting, one test draw; 732 KB) | step A6's walk, from the room's tune form | the walk's search |
| `walk-axis` (mass-mean, aquarium at −1 and vehicle at +1; 540 KB) | step A6's walk, from the room's mass-mean form | the walk's axis |
| `walk-skill` (UMAP, 100 items, k 5; 404 KB) | step A7, the `/cluster` skill's small build run as written | the skill's command |
| `walk-skill-tuned` (the smallest search from `walk-skill` over two metrics, one test draw; 816 KB) | step A7, the `/cluster` skill's smallest search run as written | the skill's command |
| `walk-pca-kmeans` (PCA with 20 components, K-means, 100 items, k 5; validated; v2 a draft with its own k at one layer; axes run) | step B4's walk, from the room's build form, its Validate button, its k table and its Axes panel | the walk's jobs on a lens of a new kind |
| `walk-pca-kmeans-tuned` (the smallest search from `walk-pca-kmeans`: 20 components alone, one test draw) | step B4's walk, from the room's tune form | the walk's search of a PCA lens |
| `walk-pca-ward` (PCA with 20 components, Ward, 100 items, k 5; validated) | step B4's walk, from the room's build form and its Validate button | a lens with no seed in it, for the validation's line and measures |
| `walk-kinds-pca-kmeans` (PCA with 20 components, K-means, 100 items, k 5; validated; v2 and v3 drafts at k 7; axes run; 6.6 MB) | step B5, the `/cluster` skill's worked example and its commands for a new k and the axes analysis, run as written | the skill's commands |
| `walk-kinds-spectral` (UMAP with spectral groups, 100 items, k 5; validated; v2 to v4 drafts cut by elbow, silhouette and k 20; 676 KB) | step B5, the worked example | the skill's commands; the first spectral lens built through the live route |
| `walk-kinds-axis` (mass-mean, aquarium at −1 and vehicle at +1; 540 KB) | step B5, the worked example | the skill's commands |
| `walk-kinds-pca-kmeans-tuned` (the search of `walk-kinds-pca-kmeans` over 10 and 20 components, one test draw; 5.4 MB) | step B5, the `/cluster` skill's smallest search of a PCA lens, run as written | the skill's command |

**Kept, not throwaways** (B6, 2026-12-28; the names are Claude's proposals): six real lenses on
the whole tank capture, 499 items, each validated, none saved: `tank-k5-pca50` (PCA with 50
components, Ward), `tank-k5-pca50-spectral`, `tank-k5-pca50-kmeans`, `tank-k5-n15-spectral` (UMAP
with 15 neighbours in 6-D, spectral groups), `tank-k5-n15-kmeans`, and `tank-k5-pca50-tuned` (the
search of `tank-k5-pca50` over 10, 20, 50 and 100 components).

**Four more, kept** (2026-12-28, after B6, to answer Andrew's question whether settings and k had
been searched for every layer; the `/cluster` skill's search command as written, with the number
of draws): `tank-k5-pca50-kmeans-tuned` and `tank-k5-pca50-spectral-tuned` (five test draws each;
11.8 and 8.6 MB), `tank-k5-n15-spectral-tuned` and `tank-k5-n15-kmeans-tuned` (one draw each, for
time; 1.9 and 2.2 MB). Each is validated by its search, none saved, no analysts. With
`tank-k5-n15-tuned` (October) and `tank-k5-pca50-tuned`, every one of the six kinds now has a
search on the same first test portion. The table and what it shows: `docs/RECOMMENDATIONS.md`,
the entry of that day; the script `docs/scratchpad/lens_tuned_table.py`.

## Actions for agents

Filled in as steps add actions: the room's action, the route it calls, the skill operation.

| In the room | Route | Skill operation | Since |
|---|---|---|---|
| open the workshop on a capture and a lens, with chosen panels open | `POST /api/commands`, verb `show`, with `workspace: workshop` and `open` (a list, or one string with spaces between) | `/app` OP-1 (the two fields are in its table, with an example) | A1 (the fields); A4 (the room and the skill's lines) |
| the list: a capture's lenses by approach, each with its version, its best held-out score and whether it was tuned | `GET /api/sessions/SID/lenses` (`kind`, `legacy`, `current`, `state`, `validation.best`, `tuning`, `contrast`) | `/cluster` OP-L3 | A4 |
| New lens, nodes per layer; "Rebuild with…" (the same form filled in from a lens's listing: `settings`, `k_per_layer`, `site`, `filters`, `holdout`) | `POST /api/lenses`, then `GET /api/jobs/JOB_ID` | `/cluster` OP-L1 and OP-L2, or `/app` OP-2 | A4 |
| New lens, one mass-mean axis | `POST /api/lenses/mass-mean` | `/cluster` OP-L5 | A4 |
| New lens on PCA (the form's Reduction switch), and one layer previewed on PCA (the preview's own switch) | `POST /api/lenses` with `"reduction": "pca"` and `"components"` (2 to 200; 50 when left out), the other fields as for any lens; `POST /api/lenses/preview` with `"settings": {"reduction": "pca", "components": 50}`; `GET /api/lenses/methods` lists each reduction with its settings' ranges; a lens's listing gains `answers` | `/cluster` OP-L1 ("Another kind of lens"), OP-L11 ("Another approach on the same layer") and OP-L3 (what the list says of each lens); `/app` OP-2 names the two fields | B1; the skill's lines B5 |
| New lens grouped by spectral or k-means (the form's Grouping switch), one layer previewed with a grouping, and a new k for such a lens | `POST /api/lenses` with `"grouping": "kmeans"` or `"spectral"` (and for spectral `"grouping_neighbors"`, 2 to 200; 15 when left out), the other fields as for any lens, either reduction; `POST /api/lenses/preview` with the same two words beside `settings`; `GET /api/lenses/methods` lists each grouping (`tree`, `seeded`, `k_max`, `settings`); a lens's listing says what its grouping answers in `answers.versions` (`k_max`, `levels`); `POST …/versions` needs no refit for k up to 20 and refuses `levels` and a larger k with the reason | `/cluster` OP-L1 ("Another kind of lens"), OP-L11, and OP-L3 ("A new k for a lens without a tree", with the reasons as given) | B2; the skill's lines B5 |
| a lens of any kind validated, tuned, read through, analysed and reported on from the bench; a search of a PCA lens from the tune form | every job route of a lens takes a lens of any reduction and grouping (`validate`, `tune`, `readings`, `routes`, `axes`, `details`, and the cards' routes); a lens's listing says what it answers in `answers` (now with `seeded`); `POST …/tune` takes `grid` as lists of the lens's own reduction's settings (a PCA lens: `"grid": {"components": [10, 20, 50, 100]}`; another reduction's settings in it are refused with the reason) and keeps the lens's grouping; `GET /api/lenses/methods` gives each reduction's `search` (its default grid) and `seconds_per_fit`; `GET …/validation`, `…/search`, `…/axes` and `…/marks` name the PCA under their raw-space lines in `raw_pca` (`exact`, or `approximate` for a record made before 2026-12-27); a validation's `seeds` and every `seed_ari` are empty for a lens with no seed in it | `/cluster` OP-L4 ("For a lens of any kind"), OP-L7 (the grid by reduction, and the smallest search of a PCA lens), OP-L8 and OP-L10 | B3; the skill's lines B5 |
| Validate, Validate again; the Validation panel; Compare lenses | `POST` and `GET /api/sessions/SID/lenses/NAME/validate` and `/validation` | `/cluster` OP-L4 | A4 |
| k per layer and versions: cut a version, save one | `POST …/versions`, `POST …/save` (a save queues reports unless `analysis_budget` is 0) | `/cluster` OP-L3 | A4 |
| Tune; the Tuning panel | `POST …/tune`, `GET …/search` on the tuned lens | `/cluster` OP-L7 | A4 |
| Axes | `POST` and `GET …/axes` | `/cluster` OP-L10 | A4 |
| Report; the analysts' line and its test | `GET …/cards`, `GET …/packets/CARD_ID`, `POST …/cards/CARD_ID`, `POST …/analysis`, `POST /api/analysts/tests` | `/analyze` OP-1 to OP-5 | A4 |
| a mass-mean lens's Results: scores, readings of a capture, details | `GET …/validation`, `GET …/readings?target=`, `POST` and `GET …/details` | `/cluster` OP-L5 and OP-L6 | A4 |
| Open in the observatory | `POST /api/commands`, verb `show`, with `workspace: observatory` | `/app` OP-1 | A4 |
| Preview one layer before a build, in-sample or held out; "Use for L…" copies its settings and k into that layer's row | `POST /api/lenses/preview` (a build's `session_id`, `source`, `token_position`, `filters`, `holdout` and `seed`, with `layer`, `settings`, `k` and `held_out`), `GET /api/jobs/JOB_ID`, then `GET /api/lenses/previews/JOB_ID`; the row is a build's `per_layer` and `k_per_layer` | `/cluster` OP-L11 (the fields a preview shares with its build, and how its result goes into one: step A7) | A5 |
| Set a layer's k from the k profile, or take a row of suggestions | read `GET …/validation` (`layers[L][k].heldout.label.ami`) and `GET /api/sessions/SID/lenses/NAME` (`manifest.suggestions`); send `POST …/versions` with `k_per_layer`, or `k_auto` (`elbow`, `silhouette`, `levels`, `heldout`) | `/cluster` OP-L3 and OP-L4 | A5 |
| Tune over chosen values | `POST …/tune` with `grid` (lists: `n_neighbors`, `dimensions`, `min_dist`, `metric`), `k_min`, `k_max`, `test_share`, `n_folds`, `family_field`, `seed`, `draws` | `/cluster` OP-L7 (the `metric` list and the smallest search: step A7) | A5 |
| open the new-lens form with its preview | `show` with `open: ["build", "preview"]` | `/app` OP-1 (`preview` is in its table) | A5 |
| the layers at a glance: a flat plot of each layer, by node or by item on the colour axis (it shows; it changes nothing) | read `GET …/trajectory` (`points` as `[item][layer]`, `share`) and `GET …/flows` (`assignments`); open it with `show` and `open: ["layers"]`, `color` | `/cluster`'s table of panels and OP-L3; `/app` OP-1 | the layers at a glance |
| the number under each plot of a validated lens: the layer's held-out κ at the version's k | read `GET …/validation` (`layers[L][k].heldout[AXIS].kappa`; `axes` names the axes scored) with the lens listing's `k_per_layer` | `/cluster`, under its table of panels (a command that prints them), and OP-L4 | the two additions (L66) |
| a click on a point of a plot: the observatory at the point's node | `POST /api/commands`, verb `show`, with `workspace: observatory`, `sel` (the node, `L12C2`) and `layer` (the node's layer counted from 0, less one) | `/app` OP-1 (an example under the layers at a glance) | the two additions (L66) |
| the axes chart's rows for the lens itself | `GET …/axes`: the lens's own rows are under `nodes` (`at_k`, `best_k`, `thresholds`, `decoys`) and counted in `recovered` and `recovered_strict` as `nodes_at_k` and `nodes_best_k`, whatever made the lens's nodes (until 2026-12-27 they were `umap`, `umap_at_k`, `umap_best_k`) | `/cluster` OP-L10 | B4; the skill's lines B5 |
| what the forms draw for each kind | `GET /api/lenses/methods`: each reduction's `settings` (ranges or choices), `defaults`, `search` and `seconds_per_fit`; each grouping's `tree`, `seeded`, `k_max` and `settings`; a tuned lens's `GET …/search` names the grouping it kept as `grouping: {grouping, grouping_neighbors}` | `/cluster` OP-L1 (a command that prints the list) and OP-L7 (a command that prints what a search tried and kept) | B4; the skill's lines B5 |
| three approaches built on one capture and compared: which lenses there are, of which kind, on how many items, with their best held-out scores, and layer by layer | `GET /api/sessions/SID/lenses` (`settings.reduction`, `settings.grouping`, `contrast`, `answers`, `n_items`, `validation.best`) and each lens's `GET …/validation` (`layers[L][k].heldout[AXIS].kappa` at the lens's `k_per_layer`; `folds.kind`) | `/cluster`, "Worked example: three approaches on one capture" (its steps 4 and 5 are the two commands) | B5 |

The gaps, closed at step A7 (its entry says what the skill already had): `/cluster` OP-L1 now
names `filters` and `seed` and how a rebuild's fields are read from a lens's listing; OP-L11 names
the fields a preview shares with its build; OP-L7 names the `metric` list and how its time divides
by the job workers. No action of the room is without a skill operation.

## Entries

**2026-12-27, approval.** Andrew's answers read from the design page's form (L60 to L63, each the
recommended choice) and his note from the plan page. Recorded in the design document (the cards
moved to the decision log; a section for the workshop; LENS-60, LENS-61 and APP-39 new; LENS-58,
LENS-59, ROOM-4, ROOM-34 and ROOM-38 brought up to date), the roadmap and the plan. Changed in the
plan on his note, as Claude's own choices: one panel for a new lens with a switch for the approach
in place of a panel for each form; the list grouped by approach; this log's table of actions for
agents; for Part B, a lens that says what it can answer.

**2026-12-27, step A0.** The reference pictures of Build: 46, by a script kept beside the walks
(`docs/testing/walks/build-reference.js`; it starts no job), in
`screens/new-app/workshop/original/`, at 1600 by 900 and 1280 by 800. On the tank capture: the top
of the page, Advanced, the preview opened, compare, and a lens's validation, k per layer with the k
advisor, axes (not run), report, tune and tuning, a legacy schema's card, and the form after
"rebuild with…" on the tuned lens. On the objects capture (`session_2be574c4`), which has mass-mean
lenses: the top of the page, a mass-mean lens's results, and an axes analysis that has run. A
section taller than the window is pictured a window at a time. Looked at: tune, k per layer, the
rebuilt form.

How long a small lens's jobs take here, on about 100 items of the tank capture, in a heavy slot
while two other sessions' heavy jobs ran (so these are under load, with two job workers):

| Job | Running | From queued |
|---|---|---|
| build, 24 layers | 85 s | 113 s |
| validation | 69 s | 86 s |
| preview of one layer, in sample | 13 s | 13 s |
| preview of one layer, held out | 16 s | 17 s |

The smallest tune was not run here, so that this step leaves one lens and not two: by the
backend's own figures (one setting, one test draw, five folds, 24 layers, two workers) its search is
about half a minute, and the tuned lens is then built and validated, so some four minutes; it is
measured when the walk runs it from the room. The walk's jobs together come to about ten minutes
under load, which is small enough to run from the room.

One more lens than the plan counted: the plan's three throwaway lenses are the walk's (a lens built
from the room, its tuned lens, a mass-mean lens), and the timing needed a build of its own
(`walk-timing`). It is listed above and said to Andrew.

A reordering, with nothing added or dropped: step A1 lands the rules (the open panels in the
address, the word in the backend, where a `show` command opens, the pickers' group for mass-mean
lenses, the panels' rules). The places that send people to the room (the jump box's `lens build`,
the studies room's links, the observatory's lines, the room's page in place of the placeholder)
land with step A4, when the room exists, so that no link leads to a placeholder in between.

**2026-12-27, step A1.** The room's state and the shell, with nothing yet on screen.

- The open panels are in the address under `open`, in the bench's order: `build`, `massmean`,
  `preview`, `compare`, `results`, `validation`, `versions`, `tune`, `tuning`, `axes`, `report`.
  Unknown names are dropped. `build` and `massmean` are the one new-lens panel on one approach or
  the other, so only the first named is kept [LENS-60]; `preview` belongs to `build`.
- The backend's one word: `open` among the view keys a `show` command takes. Its test already
  compares those keys with the app's view state, so it needed no edit.
- Where a `show` opens: one naming `workspace: workshop` opens the workshop; one naming none stays
  in the workshop when the viewer is on its page (my particular; the plan left it unsaid), and
  otherwise goes where it went before.
- The top bar's lens picker takes an optional group, "Mass-mean axes", shown on the workshop's page
  only; elsewhere it lists what it listed.
- The panels' rules as a pure module (`utils/workshopPanels.ts`): a lens's approach (nodes, an
  axis, a legacy schema), the list's three groups, which panels each kind of lens has, what each
  title line says folded (for instance "κ 0.62 at L13 (k 5) · weaker folds", "not validated", "v1
  saved · 1 version", "not run"), and what opening or folding a panel does to the others.

Checks: the app's unit tests 330 of 330 before the two form modules were begun (39 files; 11 cases
new in this step), its lint and type check clean; the backend's lint and strict type check clean,
its suite 359 passed and 1 expected failure; the backend restarted, and a `show` carrying
`workspace: workshop` and `open` reached the open app, which went to
`/rooms/lens_workshop?…&open=validation+versions` (the room's placeholder until A4); a `show` with
an unknown field is still refused. The MUD's verify gate passed (its live smoke not run: the MUD's
containers are stopped, and nothing under `mud/` changed).

Not in this step, moved to A4 as said above: the jump box, the studies room's links, the
observatory's lines and the room's own page.

**2026-12-27, step A2.** The forms' rules as pure modules, each written as tests from Build's own
code (read again line by line after the module was written), and the two mends.

- `utils/lensForm.ts`: what the build form starts from (the backend's defaults, or a lens's own
  values for "rebuild with…", with its table when its layers differ), Basic's values reaching the
  rows that still hold the form's settings, a row edited by hand, a row filled from a preview, how
  each layer's k is chosen, the suggested name, the problems that stop a build, and what a build
  and a preview send. Build's form keeps two switches for how k is chosen (a method's name, and
  "from the table"); the module keeps one value with three kinds, which sends the same in every
  case Build's radios can reach.
- `utils/tuneForm.ts`: what a search starts from, the grid as lists of values switched on and off
  (kept smallest first), the count of settings, the estimate in Build's own words and arithmetic,
  the problems, and what is sent.
- `utils/kProfile.ts`: the k profile's chart moved out of the validation component, which now
  calls it; the versions panel will draw the same chart with a draft's k, and `cellAt` gives the
  layer and k under a click.
- `utils/foldsLabel.ts`: the folds named by the field that holds the families.

The two mends, both of them the original's faults, seen in Build too (pictures of before in
`screens/new-app/workshop/original/`, of after in `screens/new-app/workshop/after-a2/`, at both
sizes; the 1280 one looked at):

- The k profile's legend has its own room under the layer labels (it wraps to two lines, and used
  to be drawn over the labels). The chart is 24 px taller, so its grid keeps its size.
- The line over a validation's charts, and over a mass-mean lens's results, names the field:
  "whole families by "order", 12 folds (merged from 41)" on the animals capture, "whole families by
  "domain", grouped across labels (a family holds more than one label), 5 folds" on the objects
  capture, "stratified, identical texts kept together, 5 folds (weaker: no families held out)" on
  the tank capture. The badges' hints say the same. The backend's own wording still says "scene
  families" whatever the field, and the analysts' evidence packets carry it; the backend is closed,
  so that waits (noted in the roadmap's parked list).

Three small differences from Build's code, each deliberate:

- A rebuilt lens whose k differs by layer but whose settings do not opens with rows holding Basic's
  values. Build fills them from the lens's settings or, where one is missing, from 15, 6, 0.1 and
  euclidean, whatever the backend's defaults are; the two agree unless those defaults change.
- A mark on the k profile at a k the validation did not score (a version cut at k 1, or above 10)
  is left out; Build's code placed it at an index that does not exist.
- The tune form's lists are kept smallest first and without repeats; Build sends them as typed.

Checks: the app's unit tests 381 of 381 in 43 files (51 new: 27 for the build form, 12 for the
tune form, 8 for the k profile, 4 for the folds' line), lint and type check clean. Build's
validation opened after the move on three captures at both sizes, with no console error.

**2026-12-27, step A3.** The kit's two additions, in `components/controls/`.

- `NumberSlider`: the kit's slider with a box where its value is read. Dragging and the arrow keys
  move in the slider's steps; a typed number is taken on Enter or on leaving the box, kept inside
  the range and rounded to the step's decimals (or to `precision`), so 0.12 can be set on a slider
  that steps by 0.05. A text that is not a number is dropped; Escape gives a typed text up. It is
  the kit's `Slider` with one optional prop added (`reading`, what is drawn where the value is
  read), so there is one slider in the kit, not two.
- `ValueChips`: a row of values, each a button that is pressed or not (the arrow keys move along
  the row, Space and Enter switch one), with an optional box that adds a value the row doesn't
  hold. A text the owner can't take stays in the box, marked. Its owner hears the list of values
  that are on, so the tune form's rules now take a whole list (`setGrid`, `setMetrics`,
  `gridValue`) where step A2 had them switch one value.

Checks: five cases in the kit's tests on jsdom (the arrow keys and a typed number; out of range,
between steps, not a number, given up, emptied; switching by mouse and by keyboard; adding a value,
one already there, one out of range; named values with no box); the app's unit tests 386 of 386 in
43 files, lint and type check clean. Pictured in the workshop's accent, before the room holds them:
`screens/new-app/workshop/kit-additions.png` and `kit-additions-used.png` (a number typed, a value
switched off, one added, one refused). The first picture showed the switched-off values too faint
to read; they are in the muted ink now.

Left for step A5, where the sliders are placed: whether a slider from 2 to 200 is fine enough for
neighbours at its low end, where the usual values sit (5, 15, 50). The number can be typed
meanwhile.

**2026-12-27, step A4: the room, with its list and its bench.** `/rooms/lens_workshop` is the
workshop now; the placeholder page that sent people to Build is gone from it.

What the room is (`pages/Workshop.tsx`, `components/workshop/`):

- Left, the list (`LensList`): the capture's lenses under "Lenses with nodes", "Mass-mean axes"
  and "Legacy schemas", each with one line saying where it stands (its version and state, its best
  held-out score and layer, whether it was tuned; an axis's contrast and accuracy; a schema's
  size). Over it, "New lens" and "Compare". The list folds to a strip, as the observatory's side
  panel does.
- Right, the bench (`LensBench`): the new-lens panel, the comparison, the analysts' line, then the
  chosen lens: what it is and its badges as Build's card says them, "Rebuild with…" and "Open in
  the observatory", and its sections as folding panels whose title lines say the state while
  folded (validation, k per layer and versions, tune, tuning when it was tuned, axes, report; a
  mass-mean lens has results; a legacy schema has none and says why).
- One new-lens panel with a switch for the approach, nodes per layer or one mass-mean axis, so one
  form is in view at a time [LENS-60]. On a capture with no lenses the form is open.
- The chosen lens, whether it is a legacy schema, and the open panels are in the address
  (`lens`, `legacy`, `open`), so a link, a reload or a `show` command reopens the room as it was.
  Choosing another lens keeps the same sections open.
- A visitor looks: the list, the forms and the buttons that start work are off, and sections still
  open and fold.

Decided here, mine to answer for:

- **This step holds Build's own forms inside the room's panels** (`LensForm`, `MassMeanForm`,
  `LensVersions`, `LensTune`, used as they are, not changed), and step A5 replaces those four with
  the room's own (sliders with typed numbers, the preview beside the form, switchable tune values,
  the k profile to click). So the room works whole after each commit, and nothing in it is a
  placeholder. The results components (validation, tuning, axes, report, comparison, the mass-mean
  results, the badges, the analysts' line) are Build's and stay.
- A finished build opens the new lens in the observatory, as Build opens it in Layers; a finished
  tuning puts the tuned lens on the bench with its search open, as Build does.
- The analysts' line follows the chosen lens when it has nodes, else the capture's first lens with
  nodes: as in the original.

The ways in, changed with the room:

- The jump box: `lens build` opens the workshop with the new-lens panel open (it answered that
  lenses are built in Build); `lens show` on a mass-mean lens opens it in the workshop with its
  results open (it answered that such a lens opens in Build); `lens` lists mass-mean lenses too,
  marked.
- The observatory: its line for no lens links to the workshop; a mass-mean lens chosen there (the
  workshop's picker offers them) gets a line saying it has no nodes to read across layers, with a
  link back. The observatory now lists the capture's lenses before it draws (about 15 ms measured),
  so it never asks for an axis's flows: the first version drew at once and the browser logged
  seven refused requests each time.
- The studies room: a study's capture opens in the workshop.
- A `show` command: `/app` OP-1 has the two fields and an example.

Checks. Unit tests: 13 cases for the room's page on jsdom, with Build's components replaced by
lines that say what they were given (the list by approach; choosing a lens writes the address;
panels open from the address and write it; a tuned and an unvalidated lens; a mass-mean lens and a
legacy schema; one approach at a time; rebuild and a finished build; a finished tuning; a capture
with no lenses and a name it doesn't hold; a visitor; the list folded; the jump box; the
observatory's lines), 3 more for the list's lines and the empty capture, the jump box's and the
observatory's cases brought up to date; the suite 403 of 403 in 44 files, lint and type check
clean. In the browser at 1600 by 900 and 1280 by 800: twelve states pictured at each size into
`screens/new-app/workshop/a4/` (the top, each section open, both new-lens forms, a mass-mean
lens, a legacy schema), and looked at beside Build's in `original/`; choosing, rebuilding,
switching the approach, folding the list, the jump box's two commands, the observatory's link and
a `show` naming a mass-mean lens with two panels all did what they should. No page error.

Seen in the pictures, left as they are for now:

- Build's components each draw a rule above themselves (they sat under a card's buttons), so an
  open section shows a faint second line under its title. The four that step A5 replaces lose it
  there; the shared ones keep it until Build retires, when the rule can leave the components.
- At 1280 wide, with the list open, the k table is wider than its panel and scrolls sideways
  (its last two layers start out of view), as Build's does on a narrower window. Step A5's own
  panel is to fit it.
- The axes section asks for an analysis that hasn't been run and the browser logs the refusal
  (404), as in Build.
- The tune form's estimate reads about 83 minutes for the default grid on 499 items, Build's own
  words and arithmetic; the `/cluster` skill says about 8. Not looked into; for step A5, where the
  tune form becomes the room's.

**2026-12-27, step A5: the room's own forms.** The four forms the room held from Build are
replaced by the room's own, each drawn from a module of rules: `BuildPanel` with `PreviewPanel`
beside it (from `utils/lensForm.ts` and the new `utils/layerPreview.ts`), `MassMeanPanel`
(`utils/massMeanForm.ts`), `VersionsPanel` with `KProfileChart` (`utils/kVersions.ts`,
`utils/kProfile.ts`) and `TunePanel` (`utils/tuneForm.ts`), all in `components/workshop/`.
Build's page and its five forms are untouched; the room no longer uses them.

Decided here, mine to answer for:

- **The rules are written a second time as modules**, as step A2 did for the build and tune forms:
  the preview's, the mass-mean form's and the k table's. Build's forms keep their own copies inside
  their components until the retirement (step 13), when the modules are the only ones.
- **Where the sliders stop** (`STOPS` in `utils/lensForm.ts`): neighbours every value from 2 to 30,
  then by 5 to 100, then by 10 to 200; dimensions every value from 2 to 16, then 20, 24, 32, 40 and
  50; k every value from 1 to 20, then 25, 30, 40 and 50. A typed number may be any value inside
  the limits, is sent as typed, and the thumb rests at the nearest stop. This answers step A3's
  open point on the neighbours slider (a straight track gave the useful low values too little room).
- **Three more optional parts in the kit:** `NumberSlider` takes `stops`; `Slider` takes `layout`
  (`row` lines a column of sliders up: labels, tracks and numbers in three columns) and `title`,
  and its thumb now reads its value to a screen reader.
- **The preview sits beside the settings** when the panel is at least 56rem wide and under them
  when it is narrower; whether it is open is the address's `preview`. "Use for L…" fills that
  layer's row and opens Advanced, where the row shows where its settings came from.
- **How each layer's k is chosen is a row of choices**, not Build's list of radio buttons: each
  method's note is its tooltip, and the chosen method's note is written under the row.
- **The k profile over the k table** shows held-out AMI on the label, the measure the held-out best
  is chosen by. A click on a cell sets that layer's k in the table and moves the chart's own mark
  (its legend then reads "the k set here"); nothing is cut until the button is pressed. The k
  boxes are two digits wide and drop the browser's step arrows (the arrow keys still step them),
  so 24 layers fit at 1280 wide with the list open; a changed box takes the room's accent.
- **A built axis goes onto the bench** with its results open, and the form stays for the next
  contrast. Build reloaded its list and left the new axis to be found.
- **The tune form's grid is values that switch on and off**, each list with a box to add a value;
  the k range, the test share, the folds and the test draws are sliders.
- **A mend in a shared hook, seen in Build too:** a chart drawn through `hooks/useEChart.ts` now
  keeps the size of its box (it kept its first width when the window changed or a panel beside it
  folded), and can report a click (optional; the k profile uses it). Build's charts are drawn
  through the same hook, so they follow their box too. The hook is not in the plan's list of
  changed files; making the size-following something a chart asks for is a small change if Build
  is to stay exactly as it was until it retires.

The tune form's estimate, left open at step A4: the arithmetic is right for this backend. The
defaults the backend reports are 5 test draws, 2 job workers and 0.005 s an item plus 0.25 s a fit;
on the tank lens that is 5 draws x 9 settings x 24 layers x 5 folds = 5,400 fits of about 1.85 s
each on 319 training items, about 83 minutes on 2 workers. The `/cluster` skill says about 8
minutes, which is what one draw on four workers comes to. No search was run to time it; step A7
corrects the skill's line.

Checks. Unit tests: 13 cases for the four forms on jsdom, each driven as a person would and checked
by what it sends (`components/workshop/panels.test.tsx`: a slider, a typed number and a choice
change the build sent and its proposed name; a number between two stops is kept; a taken name
stops the build; a rebuild opens filled in with its table; a held-out preview's settings go into
its layer's row and are sent; a visitor; the axis's contrast and its refusal of a label against
itself; the tune grid as values are switched and added; a row of suggestions taken and a version
cut; a click on the k profile; a save with its keywords, which waits while a k is changed); 4
cases for the mass-mean form's rules, 5 for the k table's, 8 for the preview's, 1 each for the
stops and for a slider with stops; the page's own test now stands the room's forms in and has two
more cases (the preview kept in the address; a built axis put on the bench). The suite 437 of 437
in 48 files, lint and type check clean. In the browser at 1600 by 900 and 1280 by 800, 18 pictures
in `screens/new-app/workshop/a5/` (a new lens, Advanced with the table, a preview's result, a
rebuild from the tuned lens, k per layer on a validated lens and on one that isn't, tune with
Advanced open, a new axis; the validation panel at 1280 with the list open and folded), looked at
beside Build's in `original/`: every field of Build's forms is in the room's. A preview of L12 on
the tank capture ran from the room (14 s) and drew beside the form; a click on the k profile set
L10 to k 7 and L12 to k 6, the held-out-best row was taken (L0 went to 10), and reset put them back; the
k table does not scroll sideways at either size; the validation panel's charts went from 599 to
475 px with the window and to 602 px with the list folded. No page error and no refused request.

Not done from the room's own forms yet: starting a build, an axis, a search, a cut or a save. They
start real jobs, and step A6's walk does that on small `walk-…` lenses; it does not press Save,
which starts the analysts.

Seen and left:

- The settings table sits under both of Advanced's columns, so on a wide bench a gap opens under
  the shorter left column.
- Build's job line (`JobProgress`, shared and used as it is) keeps Build's own greys and its rule
  above; it shows only while a job runs.
- The shared results components still draw the faint rule above themselves (step A4's first
  point); the four panels replaced here have lost it.

**2026-12-27, step A6, the walk.** `docs/testing/walks/workshop.js`, run with the Playwright
tool against the real backend (no model) at 1600 by 900 and 1280 by 800: 50 checks, 25 at each
size, all passing in one run from top to bottom, with no page error.

- **What the room shows of lenses that are there (14 checks at each size):** the list in its groups
  and the bench with each folded panel's state in its title line; the top bar's pickers, a lens
  chosen in the list or the top bar, a legacy schema; the open panels in the address, in the
  bench's order, kept by a reload; validation with its three charts and their exports (the recipe
  inside); k per layer with its four rows of suggestions, a click on the k profile, a row taken
  whole and reset (nothing cut); compare; the tune form with its estimate, its check on the name
  and its grid, and a tuned lens's charts and winners; the axes analysis not run and run; a
  mass-mean axis with its results, readings and details, and the observatory sending it back; the
  lens report, the k advisor and the analysts' line; the new-lens form (Basic, a typed number, a
  taken name, Advanced, the table per layer, the preview opening beside it); "Rebuild with…"; the
  mass-mean form (one approach shown at a time; a label against itself refused); the lens on
  attention's write.
- **The shell's lines (8 at each size):** a `show` command from the room and from another room;
  the jump box's `lens build`; the studies room's capture links; "Open in the observatory"; a
  request made to fail (the Validation panel says so, and the versions panel and the list stand);
  a lens the capture does not have, and no capture; the list folded to a strip with the bench and
  its charts taking the width; the terminal opened and folded.
- **Jobs from the room's own forms (7, each run once: 3 at the desktop size, 4 at the laptop's),**
  on about 100 items of the tank capture, with two job workers: a preview of L12 with 20
  neighbours (11 to 12 s, counted in the top bar while it ran), the same held out, and a third
  cancelled from its own line; a build with L12's settings taken from the preview (42 s; named in the
  top bar's list while queued; opened in the observatory when done, as Build does; its header says
  its settings are by hand, and a rebuild starts from its 100 items and its row for L12);
  Validate (60 s; the list's line, the badges and the panel followed without a reload); a new
  version cut from a click on the k profile (v2, a draft, L10 at k 7); the smallest search (one
  setting, one test draw; 104 s with the tuned lens's build and validation; the tuned lens came
  onto the bench with its search open and the form folded); the axes analysis (24 s); a mass-mean
  axis (seconds; it came onto the bench with its results open and the form stayed). These are
  quicker than step A0's timings, which were taken while two other sessions' heavy jobs ran.

The three lenses are listed above. A later run of the script finds them and reads them without
starting their jobs again; only the previews run each time.

Never pressed: Save, a report's Write and Write again, Ask, and the analysts' test. So not walked:
what those start. Also not walked: a visitor's controls, and a command sent from the MUD (the MUD
is stopped); the page's own tests hold a visitor's controls off.

How one of the checklist's lines reads in this room: a panel that fills the view. The room has two
panels; the list folds to a strip and the bench, with its charts, takes the width. There is no
separate fill button.

The backend answered two requests with a refusal: 404 for an axes analysis that is not worked out
(a lens answers so), and the 500 the walk itself makes. The browser's errors for the stopped MUD's
socket are set apart from the count.

Pictures: 64 in `screens/new-app/workshop/new/`, named as Build's are in `original/` (the top,
Advanced, the preview opened, compare, validation, k per layer, axes not run and run, report, tune,
tuning, a legacy schema, a rebuild, a mass-mean lens and its results, at both sizes), with the
room's own (a new lens, a new axis, a k set on the profile, the list folded) and the jobs' (the
top bar's list, a preview's result, and what each job left). Looked at: the top bar's list with the
build queued, the preview's result beside the form, the cut version at 1280 and the built axis at
1280.

Five mends on the way were to the script and none to the room: a folded panel's title line is found
by its `aria-expanded`; a row of choices is a `radiogroup`; a study is chosen before its captures
show; two checks read the page before it had drawn.

The jobs are started by the browser, so no command of Claude's wraps them: a small holder took a
heavy slot on the shared machine while they ran.

Seen and left:

- At 1280 wide the top bar cuts the capture's name and its item count (the shell's, in every room).
- Leaving the observatory the moment it opens, the next page's list of lenses once took more than
  20 s: the backend was still answering the observatory's reads. The walk waits for the observatory
  to draw before it goes on. Not looked into.
- With an axis on the bench, the analysts' line offers its test on the capture's first lens with
  nodes, as built at step A4.
- The tank lens's report reads out of date: one of the thirteen cards whose cause is not looked
  into yet.

**2026-12-27, step A7, the records.**

- **The `/cluster` skill.** The gaps listed at step A5 were read from an older copy of the skill;
  the file itself already had the one-layer preview (OP-L11), the hold-out design, the settings per
  layer with their sources, and `draws`. What it lacked, now added: under OP-L1, the items a build
  narrows to (`filters`) and its `seed`, the two routes that say what a capture offers and what the
  backend's defaults are, a small build of 100 items, and how a rebuild reads its fields from a
  lens's listing; under OP-L11, the fields a preview shares with its build, how its result goes
  into a build (`per_layer`, `sources`, `k_per_layer`), and the route that cancels a job; under
  OP-L7, the `metric` list, `whole_families`, the smallest search, and how the time divides by the
  job workers (the skill's figures were right for six; with this backend's two the default search
  is about 83 minutes by the backend's own arithmetic). A table of the room's panels beside their
  operations replaces the section on Build's rebuild and compare. Two operations were both
  numbered 11: the network of latent space is OP-L12 now, and `/analyze`'s one mention follows
  (the labelling's run log keeps its older number, as a record of its day). `/app` OP-1 points at
  the table.
- **Each added command run as written**, on the tank capture, under a heavy slot: the capture's
  options and the backend's methods; the small build (`walk-skill`, 42 s); the held-out preview of
  L12 on the same 100 items (done within the build's 42 s; 100 items, with held-out scores); a
  second preview cancelled by the cancel route (it answered cancelled); the smallest search over
  two metrics with one draw (`walk-skill-tuned`, 118 s with its build and validation; at L12
  euclidean won at k 8 and cosine is the runner-up). Two more small lenses on the tank capture, so
  six in all; listed above.
- **The report:** `docs/testing/reports/new-app-step-7.md`, for Part A, with the table of the
  room's actions beside their routes and skill operations.
- **Both documents.** The design document: the workshop's section says built and walked, with the
  three particulars decided while building; two question cards, L64 (Build's charts follow their
  box through the shared hook: keep, or put Build back) and L65 (the six throwaway lenses: keep
  until the plan ends, remove now, or keep); the log and the decision log. The roadmap: the
  step's status in four places, a paragraph on what was built, the open questions, the log. The
  requirements: ROOM-4 partly built, ROOM-38 built (with the three particulars), LENS-60 partly
  built; none new. `docs/PIPELINE.md` says where the workshop stands beside Build.
- **The pages' check:** the marks line is healthy (all 305 marked lines cited) and no citation
  problem is left (one list broken across two lines was mended); it prints FAILED for the 25 known
  older `quotes:` lines alone. The near-quote scan over every changed document finds only the
  known older phrases in untouched text.
- **The three pages**, each listed before it was sent: the design page (three open cards: L64,
  L65 and the standing last question), the plan page (it was one roadmap edit behind), and the
  pictures page, which has a new first section: Build beside the room in thirteen pairs at
  1600 by 900, and six of the room's own (one approach at a time, a job queued, the list folded,
  and three at 1280 by 800). All 32 pictures were looked at before they were sent.
- **Not run:** the app's and the backend's suites and the MUD's gate, because no code changed in
  this step (documents and skills only).

Seen while looking at the pictures, left: on Build's tune form the estimate reads 83 minutes for
nine settings and the room's reads 55 for six, as each should; the room's picture has one value
switched off by the walk.

### The layers at a glance (2026-12-27)

Andrew's answers read first, from the design page's form: L64, keep the mend (Build's charts
follow their box too); L65, the six throwaway lenses stay until this plan is finished, then go.
Both are Claude's recommendation. Nothing was removed.

- **Read before building:** how the 3-D view gets its points (`useLensTrajectory`, the route
  `…/trajectory`, `services/lenses/frame.py`), where each item's node comes from (the flows'
  `assignments`), how the observatory colours a point (`useReadingSpace`), the room's one-layer
  preview. The check decision was written above before any code.
- **Measured before building:** the share of each layer's spread the 3-D frame's first two
  directions hold, against the layer's own two main directions, on `tank-k5-n15`,
  `tank-k5-n15-tuned`, `objects-k3-n15-tuned` and `framing-k4-auto-levels`. From the front: 0.98
  at L0 falling to 0.41 on the tank lens, 0.34 to 0.51 over L3 to L15 of its tuned lens, 0.08 at
  L1 of the framing lens. The layer's own plane: 0.82 to 0.99 everywhere. That decided what a
  plot draws.
- **Built:** `utils/layerGlance.ts` (the plane, the turn, the grid, the colours, the chart, the
  hover, the export), `components/workshop/GlancePanel.tsx`, the id `layers` in the address's open
  panels and in the bench's rules, first among a lens's sections. The colour axis and the value
  shown alone come through the observatory's own colour hook and legend, used as they are.
- **Mended while looking:** the first row's names were cut at the top (the chart library draws a
  title's letters a little above the `top` it is given); each name is now set down within its
  line.
- **Checks:** 26 unit cases for the rules, 4 for the section in jsdom, 2 more for the page, 3
  lines in the panels' rules; the suite is 468 in 49 files, all passing; types and lint clean; the
  MUD's gate passed (its live smoke not run: the containers are stopped). The walk has a new part
  (`glance`, after the jobs at each size): 7 checks at each size, all passing on the second run.
  The first run failed one check at both sizes, and the fault was the check's own: it expected
  the hover's designed values in another order. The room's first check, which lists the title
  lines, was changed for the new section and passes. The walk's other checks were not run again.
- **Pictures:** `screens/new-app/workshop/new/workshop-{1600,1280}-glance-{node,item,register,only,tuned,3d}.png`.
- **The skills' lines, run as written:** `/cluster` (the section in the table of panels; the read
  command for the points, which answered with 24 layers, 499 items and three numbers a point);
  `/app` (`layers` in the `open` field; a `show` command for it, delivered to the open app).
- **Not built (L66, with Andrew):** a click on a point opening the observatory there; a held-out
  score in each plot's corner.
- **Not tested:** a lens larger than 499 items; see the report.

### The two small additions to the layers at a glance (2026-12-27, night)

Andrew's answer to L66 came in chat: Claude's recommendation, which was to build both. The form
holds no answer for that card. The check decision was written under "In flight" before any code
and is kept here:

| What | Check | Why |
|---|---|---|
| Where a click leads (the layer in view, the node chosen); which score a plot shows (the axis, the k, a k the validation lacks); the grid's height with the line under each plot; the line's text and place; the export's new field | unit tests on `utils/layerGlance.ts` | pure rules with edges (the first layer, a point with no node, a negative or missing score) |
| The section fetches the validation only for a validated lens, draws the lines, and hands a click on to the room; a visitor's click does nothing | tests in jsdom on the section and on the page | wiring that a unit test of the rules cannot see |
| The click really opens the observatory at the node, and Back returns to the room as it was; the lines are drawn and legible at both sizes | the walk's `glance` part, at 1600 by 900 and 1280 by 800, with pictures looked at | only the real chart library and the real pages show it |
| Nothing else moved | the whole app suite, types, lint, the MUD's gate | the shared grid rule changes shape (one more field) |
| No critic | none | the critic allowance is used up; the pictures go on the pictures page for Andrew |

- **Read before building:** how the room opens the observatory (`observe` in `pages/Workshop.tsx`),
  what the address's `layer` means there (the first column in view, clamped so the last steps fill
  the view), how a chosen node shows (`sel`), what the validation holds per layer and k
  (`heldout[axis]` with κ, accuracy, the worst fold and AMI, for every axis it scored), and the
  shared chart hook's click.
- **Built, a click:** a click on a point opens the lens in the observatory with the point's node
  chosen, the layer before the point's own first in view (so the node's arrivals show beside
  where its items go) and the rest of the address kept, the colour axis with it. Over a point the
  pointer says a click does something, and a line under the plots says what. A visitor's click
  does nothing and neither is offered, as the bench's own button is off for a visitor.
- **Built, a score:** on a validated lens a line under each plot reads "held out κ 0.57": the
  layer's held-out κ at the version's k, from the lens's validation. It is on the colour axis
  when the validation scored that axis, else on the first axis it scored; a line under the plots
  says which, and says of a tuned lens that its own validation reuses items that chose its
  settings. A layer whose k the validation did not score has no number. A lens that is not
  validated has no line and is drawn exactly as before. The room for the line is kept from the
  first draw, so the plots do not jump when the scores arrive. The JSON export's line per layer
  gains `heldout_kappa`, and its recipe says which axis.
- **Decided while building (Claude's):** κ, not AMI: it is the first line of the validation's own
  chart and the number in the lens's badge. Under the plot, not in the line above it: at the
  laptop size a plot is 111 pixels wide and the line above already holds the layer, the k and the
  share. On the colour axis: with the plots coloured on the register, a score on the label would
  be about something else.
- **Checks:** 11 more unit cases for the rules (37 in all), 5 more for the section in jsdom, 1
  more for the page; the suite is 485 in 49 files, all passing; types and lint clean. The walk's
  part for the plots has two new checks and is 9 at each size, all passing, with the room's first
  check; the walk's other checks were not run again. Three faults on the way were the walk's own:
  its first check wanted the note to end where it now goes on; the new click check looked for a
  point by its colour with the plots coloured by node on the register, where nodes are grey
  mixes; and the chart library lays a second canvas over a lit point, which the walk's reader of
  the plots now steps past. A visitor's click is held by the jsdom tests alone: the walk has no
  visitor, as the MUD is stopped.
- **Pictures:** `screens/new-app/workshop/new/workshop-{1600,1280}-glance-{scores-register,click}.png`
  are new; the other `glance-…` pictures were taken again and now show the scores.
- **The skills' lines, run as written:** `/cluster` (the row of the table of panels; a command
  that prints a lens's held-out κ per layer, which answered 0.15 at L0 rising to 0.62 at L13 on
  the tank lens, as the plots show); `/app` (the click as a `show` command, delivered to the open
  app, which opened the observatory at L12C2 with L11 first in view).
- **Not tested:** a lens larger than 499 items; a validation older than its lens's axes (the
  fallback to the first axis scored is held by a unit test, not seen in the browser).

### B0, the reading and design for the new kinds of lens (2026-12-27, night)

**Check decision (the plan's, set before the reading):** `none (a document)`. The plan gives this step no
test: its check is the certainty table redone, with what each number rests on. Probes on real
data were added where a claim could be tested with today's code, since a tested claim is worth
more than a read one.

- **Read whole** (`backend/src/services/lenses/`): `fit.py`, `options.py`, `versions.py`,
  `build.py`, `raw.py`, `store.py`, `preview.py`, `frame.py`, `view.py`, `readout.py`,
  `validate.py`, `search.py`, `massmean.py`. **In part:** `axes.py`, `details.py`, the analysts'
  packets and prompts, the lens router. **In the app:** the lens types, every test of a lens's
  kind, every read of its settings, every label that says UMAP.
- **Probes** (CPU, each under `mlock heavy`; scratch files, not in the repo):
  1. the build's self-check for the new kinds at 100 and 499 items; PCA with Ward, k-means and
     spectral on the tank capture at L4, L13 and L20, held out on the tank lens's own folds through
     a small class with fit and place;
  2. spectral on the planted layers with 15 to 150 graph neighbours;
  3. PCA under three seeds and under the exact solver, and what the exact solver costs.
- **What they showed:** the new code path gives the stored raw-space κ and AMI to four decimals
  (three layers, Ward and spectral); PCA with spectral misses the planted classes when asked for
  five eigenvectors (0.72) and finds them with ten (1.00); the comparison's PCA uses an
  approximate solver whose seed moves Ward's groups (agreement between two seeds 0.64 to 0.78 at
  k 5; k-means 0.94 to 0.95); the exact solver costs 0.25 to 0.47 s a layer at 499 items. A first
  look at scores, one k and three layers only: PCA with k-means 0.60, 0.60, 0.52 held-out κ at
  L4, L13, L20, where the UMAP lens has 0.45, 0.62, 0.41.
- **Written into the plan** (`docs/plans/new-app-step-7.md`, "Part B, designed"): what the reading
  found; the two interfaces; the lens's record (`kind` gains `pca`; the settings say their
  reduction; a grouping without a tree saves its groups for k 1 to 20); what each kind of lens can
  answer (`answers` in a lens's summary); what tuning searches for a PCA lens; the probes'
  numbers; six corrections; the steps with their files and checks; the certainty table redone.
- **Claude's particulars** (inside the plan; Andrew can change any): `kind` names the instrument
  and existing lenses keep theirs, so nothing stored is rewritten and Build's own files are not
  touched; PCA with the exact solver, 2 to 200 components, 50 to start; k to 20 without a tree;
  spectral's graph at 15 neighbours to start, ten eigenvectors always; held-out items assigned by
  the same vote for every grouping; one reduction and one grouping for a lens; agreement across
  seeds left empty for a lens with no seed in it; a search tries 10, 20, 50 and 100 components.
- **Put to Andrew:** L67 (the validation's raw-space lines on the exact solver from now on, or as
  they are) and L68 (a mass-mean lens with one axis per value, as a small step of its own after
  Part B). Neither holds up B1 to B6.
- **The lowest certainty:** whether a PCA lens with Ward is steady enough to read (60%). The
  approximate solver's small changes moved Ward's groups a good deal. B6 looks at it on real
  lenses; a measure of steadiness under a change of items is recorded as a suggestion.
- **Recorded elsewhere:** `docs/RECOMMENDATIONS.md` (the seed's noise in the raw-space Ward line;
  the axes analysis asking spectral for one k at a time; the first scores).
- **Not done:** no code; no lens built; UMAP with spectral not probed with ten eigenvectors; the
  probes cover three layers and one k.

### His answers to L67 and L68 (2026-12-27, night)

Given with the night's hand-over, not in the form: Claude's recommendation on both.

- **L67:** the raw-space comparison inside a validation uses the exact PCA from now on; a
  validation says which method made its raw-space lines, and one made before keeps its numbers
  until it is run again. **What it changes here:** B3 gains it. The comparison calls the PCA
  reduction B1 builds, so the code holds one PCA; the approximate method stays callable by one
  argument, for the check that new code gives the stored lines exactly. Claude's particular: the
  search's and the axes analysis's records name their method too, since the same function makes
  their raw-space lines.
- **L68:** a mass-mean lens with one axis per value, each against the rest, is planned as a small
  step of its own after this plan, with its own short plan [LENS-62]. Nothing in B1 to B6 changes.
- **Written into:** the design document (both cards removed; the lenses section; the decision log;
  a new requirement, LENS-62; LENS-5's text), the roadmap (decisions, the step's row, the order),
  the plan ("Part B, designed": correction 2, B3's row, the two answers), this log.

### B1, the reductions (2026-12-27, night)

**Check decision (written before any code):** `unit`, with the backend's whole suite, ruff and
mypy, and a full restart of the backend. Why: a reduction is a contract that five callers and a
saved file depend on, and "UMAP lenses come out unchanged" is the claim most worth a test that
stays. No `e2e` here: nothing a person sees changes until the form does (B4). The tests, in a new
file `backend/tests/test_lens_reductions.py`:
1. a UMAP layer fitted through the interface equals a direct umap-learn call with the same
   settings and seed, and its saved file is the reducer without its rows, loadable against the
   same rows and refused against others;
2. a PCA build finds the planted classes and nothing in noise (the build's own self-check, and the
   nodes of a built lens against its labels);
3. two PCA builds of one capture agree exactly, and so do builds with two seeds;
4. an item placed through a saved and reloaded PCA layer lands where its own fit put it, and a
   reading of the lens's own capture through the job gives the lens's own places;
5. a record written before this step reads as UMAP and Ward, and a record whose `kind` and
   settings disagree is refused;
6. a build request without `reduction` is today's request; one with a reduction's settings out of
   range, or with settings per layer of another reduction, is refused;
7. a lens's summary says what it can answer, for a UMAP lens, a PCA lens and a mass-mean lens.
The existing lens tests run unchanged but for the names of the settings classes they import.

**Design particulars settled before coding** (Claude's, inside "Part B, designed"; two scratch
checks ran first, not kept: pydantic 2.5.2 reads settings tagged by `reduction` with a missing tag
as UMAP, and FastAPI 0.104.1 takes the flat tagged request as a body):
- the settings classes move into `reductions.py` beside their fits, so a reduction is one place:
  its settings with their ranges, its fit, its saved file, its label and what its space is read
  for;
- a lens's settings and a build's request are each one class per reduction (the reduction's own
  settings, flat, with what every lens holds), joined by the tag; settings per layer are typed by
  the lens's own reduction, so a lens with two reductions cannot be written;
- a build's request is the lens's settings plus where and what to build;
- each settings class says how wide its space is and how many neighbours the raw-space comparison's
  graph takes, so the callers stop reading UMAP's fields by name (two one-word changes outside
  this step's files, in the axes analysis and the lens router, which the types require now);
- the two gates that every reader passes ask the lens what it can answer now (opening a lens:
  nodes; reading a capture through it: places), so a PCA lens opens and reads at the end of this
  step. The other tests of a lens's kind stay for B3, and so does leaving the agreement across
  seeds empty for a PCA lens: until B3 a PCA lens's validation would show 1.00 there.
- PCA is fitted in double precision and saved as single (about 14 MB a lens at 50 components and
  24 layers, where a UMAP lens's fits take under 1 MB).

**Built, and what the checks showed (the same night):**
- `backend/tests/test_lens_reductions.py` holds 13 tests, all passing: the seven of the check
  decision, and beside them a PCA lens with settings per layer, the methods list, a preview on
  either reduction's settings, and settings that refuse another reduction's fields.
- The backend's whole suite: 373 passed and the one expected failure. One older test changed in
  what it expects, and for the reason this step exists: a record's settings per layer now name
  their reduction. Three test files changed only in the names they import. ruff is clean; mypy is
  clean from a fresh cache, over 99 files.
- **UMAP unchanged, shown beyond the unit test.** The tests' synthetic capture was built twice (one
  lens on the form's settings, one with settings per layer and a cosine layer), each lens validated
  on two seeds, and a second capture read through one, first with the code before this step and
  then with this step's. All 16 saved arrays are identical: the embeddings, the trees, the nodes,
  raw space's cuts, and the reading's places, neighbours, distances and percentiles. The records'
  suggestions, self-checks, validation layers and comparisons are identical but for the new
  `reduction` word in each settings entry of a self-check. The script was a scratch check and is
  not kept.
- The backend was restarted on the new code, without the model. Live: both reductions are listed
  with their ranges; the tank capture's sixteen lenses list as before, each with what it can answer
  (a mass-mean lens: position only; a legacy schema: nodes and flows, no placing and no versions);
  a one-layer PCA preview on the tank capture at L13 ran through the job worker in 2.9 seconds
  (held out at k 5 against the label: AMI 0.49, kappa 0.57, on stratified folds, the weaker kind);
  a request mixing two reductions' settings is refused with the field named.
- `/verify`: the static and unit gate passes; its live smoke was not run, the MUD's containers
  being stopped.

**Changed from the particulars above while building:**
- Validation through small root models in place of type adapters, because the type checker cannot
  type an adapter made from a tagged union; the build route takes one as its body, so the route
  needs no special marking.
- One addition: settings refuse a field that belongs to another reduction. Without it, a request
  for a PCA lens that also sent UMAP's neighbours was built on defaults and said nothing.
- The app's forms pick their settings field by field, so the new word in a record never reaches a
  request of theirs; no app file changed, and the app's suite was not run again.

**Not tested, and why:**
- No PCA lens was built on a real capture through the live route: the first ones are B6's, and
  one built now would be a seventh throwaway lens to remove by hand.
- The app with a PCA lens in its list: none exists yet, and the app's readers of a lens's kind
  change in B4.
- Until B3, three things are known and unchanged: a PCA lens's validation would show agreement
  across seeds as 1.00 (PCA has no chance in it), tuning refuses a lens that is not UMAP, and
  node details, the axes analysis and the analysts' packets still ask a lens for its kind.

### B2, the groupings (2026-12-27)

**Check decision (written before any code):** `unit`, with the backend's whole suite, ruff and
mypy, a full restart of the backend, and the same old-against-new comparison B1 ran. Why: a
grouping is a contract the build, the versions, the validation's folds, the preview and the
raw-space comparison all depend on, and two claims are worth tests that stay: "Ward lenses come
out unchanged" and "a new k needs no refit, tree or no tree". No `e2e`: nothing a person sees
changes until the form does (B4), but for one grey line (below). The tests, in a new file
`backend/tests/test_lens_groupings.py`:
1. Ward through the interface gives scipy's own tree and its cuts, numbered by first appearance,
   and a Ward lens's build keeps writing `fit/ward.npz` and no `fit/cuts.npz`;
2. for each of the three groupings, every k from 1 to 20 gives k groups, numbered from 0 by first
   appearance;
3. spectral's cut at k does not depend on the largest k asked for, and two fits with one seed
   agree;
4. all six kinds of lens (UMAP or PCA, with Ward, spectral or k-means) pass the build's own
   self-check at 100 items;
5. a k-means lens and a spectral lens build: the record names the grouping, `fit/cuts.npz` holds
   every cut from 1 to 20 and there is no tree, and v1's nodes are the saved cut at its k;
6. a new version of such a lens is made with the fitting switched off (so: no refit), at a k per
   layer; a k above 20 is refused with the reason; "levels" is refused with the reason, at the
   build's request and at the versions route; elbow and silhouette still suggest;
7. a lens without a tree validates, and its scores are its own grouping's (the in-sample cut the
   validation scores is the lens's saved cut);
8. a preview takes a grouping, and its nodes equal a build's for the same settings and seed;
9. the settings: neighbours for the graph are refused for a grouping that has no graph, spectral
   without them records 15, a record from before reads as Ward, and a lens says what it answers
   (Ward: any k, levels; the others: k to 20, no levels);
10. the methods list names the three groupings with what each needs;
11. the raw-space comparison's two functions give what the recipe written out by hand gives
    (the same eigenvector count and numbering as before, so stored numbers reproduce);
12. tuning refuses a lens whose grouping is not Ward (until B3 carries the grouping through).
The old-against-new comparison: the tests' synthetic capture built twice, validated on two seeds
and read, with the code at `83b0a51` and with this step's; every saved array and record must be
identical.

**Design particulars settled before coding** (Claude's, inside "Part B, designed"):
- `groupings.py` is the one place for grouping: Ward's tree and its cut move there from `fit.py`,
  and so do the k suggestions, which now work from any grouping's cuts. It also owns what a lens
  keeps so that a new k needs no refit (the trees, or with no tree every cut from 1 to 20) and
  the one function that cuts a saved lens, so `versions.py` opens no file of its own.
- The grouping is the lens's, not a layer's: `grouping` and `grouping_neighbors` sit beside the
  seed, flat in the record and in a build's request, as designed. The neighbours are absent
  unless the grouping is spectral, where they start at 15; sent with another grouping they are
  refused, for B1's reason (a setting that would be ignored without a word).
- A preview takes the same two words, flat, beside its k and seed.
- **Suggestions keep their shape.** For a grouping without a tree `levels` is an empty list, not
  a missing field: the app's k tables read it as a list, Build's frozen one included. Whether
  levels can be asked for is in what the lens answers (`answers.versions.levels`). Asking for
  them without a tree is refused where the request is read (a build) and at the versions route.
- The raw-space comparison's two functions call the groupings' own functions and keep their
  eigenvector count and their numbering, so a stored validation reproduces to the last number.
  A lens's spectral grouping always takes ten eigenvectors and numbers by first appearance.
- The validation's folds and seeds, the self-check and the preview fit the lens's own grouping.
- Tuning keeps a lens's grouping (the design), which the search cannot do before B3: until then
  it refuses a lens whose grouping is not Ward, with the reason.
- The methods list describes each grouping the way it describes each reduction: a short label, a
  sentence, whether it has a tree, whether the seed matters, its largest k, its settings.
- **One visible side effect, in Build (frozen):** its form prints the groupings the backend lists
  as one grey line under "Grouping and site". The line follows the list, so it will name three
  groupings where it named one, though Build's form goes on building Ward only. No file of
  Build's changes. The alternative is a second, one-entry list kept in the backend for Build
  until it retires. Told to Andrew with this step's summary.
- Not in this step: leaving agreement across seeds empty for a lens with no chance in it (B3);
  anything in the app (B4).

**Built, and what the checks showed (the same day):**
- `backend/src/services/lenses/groupings.py` is new. Ward's tree and its cut, and the k
  suggestions, moved into it from `fit.py`; spectral and k-means are the two other groupings. The
  build, the versions, the validation's folds and seeds, the self-check, the preview and the
  raw-space comparison's two functions all go through it.
- `backend/tests/test_lens_groupings.py` holds 12 tests (19 cases), all passing: the twelve of the
  check decision. All six kinds of lens pass the build's own self-check at 100 items, UMAP with
  spectral among them (the one kind B0 had not probed with ten eigenvectors).
- The backend's whole suite: 393 passed and the one expected failure (373 before; 19 new cases,
  and the import check now counts the new module). One older test changed in what it expects: a
  record's settings now hold `grouping_neighbors` (empty for Ward). ruff is clean; mypy is clean
  from a fresh cache, over 100 files.
- **Ward unchanged, shown beyond the unit test.** B1's comparison again: the tests' synthetic
  capture built twice (the form's settings; settings per layer with a cosine layer), each lens
  validated on two seeds, a second capture read through one, with the code at `83b0a51` and with
  this step's. All 16 saved arrays are identical (embeddings, trees, nodes, raw space's cuts, the
  reading's places, neighbours, distances and percentiles), and so are the records compared
  (suggestions, self-checks, validation layers, comparisons, the files in `fit/`). A scratch
  check, not kept.
- The backend was restarted on the new code, without the model (task `bjw3efvnr`). Live: the
  three groupings are listed with what each needs; the tank capture's sixteen lenses list as
  before (the ten lenses say any k and levels; the mass-mean lens and the five legacy schemas say
  no versions). Four one-layer previews on the tank capture at L13 ran through the job worker,
  held out at k 5 against the label, on stratified folds (the weaker kind), one layer and one k,
  so a first look and not a result:

  | | AMI | kappa | seconds |
  |---|---|---|---|
  | PCA 50, k-means | 0.49 | 0.59 | 3.7 |
  | PCA 50, spectral | 0.48 | 0.56 | 2.6 |
  | UMAP, Ward (today's request) | 0.44 | 0.52 | 23.6 |
  | UMAP, k-means | 0.47 | 0.61 | 22.8 |

  (B1's preview of PCA 50 with Ward, the same layer and k: 0.49 and 0.57.) Three requests were
  refused as designed, each 422: a preview at k 21 with k-means, a build asking k-means for
  levels (the reply gives the reason), and k-means sent neighbours.
- `/verify`: the static and unit gate passes; its live smoke was not run, the MUD's containers
  being stopped.

**Changed from the particulars above while building:**
- The suggestions' `levels` being an empty list for a grouping without a tree was the design;
  what follows from it is that the refusal has to come from the grouping, not from the
  suggestions: `resolve_k` takes the lens's grouping, and one function (`check_k`) refuses in
  three places (a build's request, a preview's request, a new version).
- A preview also refuses a k above 20 for a grouping without a tree, so it shows no k that a
  lens built from it could not hold.
- The methods list's top-level `defaults` gain `grouping: ward`.

**Not tested, and why:**
- No lens without a tree was built on a real capture through the live route, and no new version
  was cut on a real lens: the first ones are B6's, and either now would leave a throwaway to
  remove by hand. The tests build them on the synthetic capture, through the routes.
- The app: nothing of it changed and its suite was not run. Build's grey line under "Grouping and
  site" now reads "Ward; Spectral; K-means" (it prints the backend's list); not looked at in the
  browser, and pictured with B4's walk of Build. It is a change to a frozen view, so it was put to
  Andrew as a question on the design page (L69): keep it, or put the old line back for Build
  from a second list in the backend. **His answer the same day, in chat: keep it** (Claude's
  recommendation). Status: changed (approved, 2026-12-27).
- sklearn warns that a graph is not fully connected when spectral meets well-separated groups
  (the planted layer, the tests' capture); the comparison's spectral always did. The warning goes
  to the job's log; the groups are the planted ones.
- Until B3: tuning refuses a lens whose grouping is not Ward; a lens with no chance in it (PCA
  with Ward) would show agreement across seeds as 1.00; validating a PCA lens through the route
  is still refused with a mass-mean lens's message (a test of the lens's kind B3 replaces); node
  details, the axes analysis and the analysts' packets still ask a lens for its kind.

### B3, everything that reads a lens (2026-12-27)

**Check decision (written before any code):** `unit`, with the backend's whole suite, ruff and
mypy, a full restart of the backend, the old-against-new comparison of B1 and B2 with a tuning
added to it, and four read-only checks on the tank capture (below). Why: this step changes what
six jobs and a dozen routes do with a lens, and three claims are worth tests that stay: "a UMAP
lens with Ward is read exactly as before", "a lens of another kind is read by the same code, with
its own settings and grouping", and "every record of raw-space lines says which PCA made them".
No `e2e`: nothing a person sees changes until the form does (B4). The tests, in a new file
`backend/tests/test_lens_readers.py`:
1. the comparison's PCA is the reduction's own, the same for any seed; the approximate method is
   still callable by one argument and gives what scikit-learn's automatic choice gives;
2. a new validation, a new search and a new axes analysis each name the method that made their
   raw-space lines, and so do the marks; a record without the name is served as the approximate
   method's;
3. a lens with no seed in it (PCA with Ward) says so in what it answers, its validation fits no
   other seed and leaves agreement across seeds empty; PCA with k-means, and any UMAP lens, keep
   theirs;
4. a search keeps its lens's grouping: the self-check, every fit of the selection and of the
   test group with it, and the tuned lens is built with it (its groups kept, and no tree);
5. tuning a PCA lens searches its components: the candidates are the grid's, ties go to fewer
   components, the tuned lens is a PCA lens with each layer's own components, and the record
   holds the grid as it was read;
6. a grid of another reduction's settings is refused with the reason, at the route and in the
   job; an empty or oversized grid is refused as before;
7. the routes ask the lens: a PCA lens's validation, tuning, reading, routes, axes analysis and
   evidence packets are accepted where its kind was refused, and a mass-mean lens is refused
   where it was, with its own message;
8. the evidence packets: a UMAP lens states its settings in the same words as before, lens-wide
   and per layer; a PCA lens states its components and never names UMAP;
9. a node-details record carries its lens's own kind;
10. the methods list gives each reduction's default search and its seconds per fit, and the
    top-level tuning defaults stay UMAP's.
One older test goes: B2's "tuning refuses a lens whose grouping is not Ward" (test 4 replaces it).

On the tank capture, read-only (scratch scripts, nothing written to the lake):
- **a.** the comparison run on `tank-k5-n15`'s items, folds and seed at all 24 layers with the
  approximate method switched in must give the stored raw-space lines exactly (every method, every
  k, and the ceiling); the exact method's lines are reported beside them;
- **b.** layer 13 of `tank-k5-n15` validated again (three seeds) must give its stored lens lines;
- **c.** thirteen evidence packets' text, saved from the running backend before any code changed
  (seven cards of `tank-k5-n15`, three of `tank-k5-n15-tuned`, two of `objects-k3-n15-tuned`, one
  of `framing-k4-auto-levels`), must come out letter for letter after the restart;
- **d.** the old-against-new comparison on the tests' synthetic capture: built twice, validated,
  read, and now tuned, with the code at `c50a51b` and with this step's. Arrays, validation layers,
  and the search's selection scores and winners must be identical; the raw-space lines are
  compared and any difference reported (at that size scikit-learn's automatic choice is already
  the exact solver).
Not checked live: a PCA lens validated or tuned through the running backend. None exists in the
lake before B6, and one built now would be a throwaway to remove by hand; the tests do it on the
synthetic capture, through the routes.

**Design particulars settled before coding** (Claude's, inside "Part B, designed"):
- **One PCA in the code.** `raw.pca_features` calls the reduction's PCA. Its argument `method`
  takes `approximate` for the earlier lines (check a, and test 1); nothing else passes it. This
  covers all three of the comparison's PCAs: the 50 components under raw Ward and raw spectral, the
  10 under the relevant neurons, and the 20 the axes analysis's principal-component row chooses
  among.
- **The name of the method** is `raw_pca` (`exact` or `approximate`) at the top of
  `validation.json`, `search.json` and `axes.json`, and in the marks' reply. A record without it
  is served with `approximate`; nothing stored is rewritten.
- **What a lens answers gains `seeded`:** whether another seed gives another lens (its
  reduction's chance, or its grouping's). It is the plan's column "the same on every run". A
  validation asks it: with no seed in the lens it fits no other seed, every k's `seed_ari` is
  empty, and the record's `seeds` is empty too, so that a reader can say why the line is missing.
- **What a search tries belongs to the reduction.** Each reduction has a grid (lists of its own
  settings): UMAP's is today's; PCA's is `components`, 10, 20, 50 and 100 to start. A request's
  `grid` is read as the source lens's reduction's, and a setting of another reduction in it is
  refused with the reason, at the route. Each layer's settings say three things the search asks:
  which of two equal scores is the simpler map, how costly a fit is beside another's (the slowest
  run first), and the neighbours for the comparison's graph (B1). `search.py` then names no
  reduction. The grouping is the source lens's throughout.
- **The methods list:** each reduction gains `search` (its default grid) and `seconds_per_fit`
  (what a form's time estimate uses). The top-level `tuning.grid` and `tuning.seconds_per_fit`
  stay UMAP's: the form's starting point, which Build's frozen tune form reads. PCA's seconds per
  fit come from B0's probe (the exact solver at 499 and at 4,095 items), not from a measurement
  of a whole fold: a rough figure, said to be one.
- **The routes ask the lens** (`answers`): a validation, a tuning, the routes job, the axes
  analysis and the cards need `nodes`; a reading made by a job needs `places`; readings with no
  job and the layer details belong to a lens that answers `position`.
- **A node-details record's `kind` is its lens's own** (`umap` or `pca`); a mass-mean lens's stays
  `mass_mean`. The app's reader tests for `umap` today, so a PCA lens's node details would not
  show until B4 changes that test; no PCA lens exists before B6.
- **The evidence packets:** each reduction's settings say how a report's evidence names them.
  UMAP's two names stay as they are, lens-wide and per layer, so no existing card reads out of
  date; a PCA lens states "PCA components".
- **Kept as it is, a known smell:** the axes analysis serves the lens's own rows under the key
  `umap` (and counts them as `umap_at_k`, `umap_best_k`), which the chart shared with Build
  reads. The label a person sees is B4's; the key is looked at again there.
- Not in this step: anything in the app (B4); the skill (B5).

**Built (2026-12-27):**
- `reductions.py`: each reduction has its grid (`UmapGrid`, `PcaGrid`: lists of its own settings,
  refusing another reduction's with the reason) and a rough cost of one fit; each layer's settings
  say which of two is the simpler map, how costly a fit is, and how a report's evidence names
  them. `describe()` gives each reduction's `search` and `seconds_per_fit`.
- `raw.py`: one PCA, the reduction's (`pca_features`), with `method="approximate"` for the
  earlier lines; `RAW_PCA`, and `with_method` for serving a record made before the name.
- `validate.py`: the comparison takes the PCA's method; a validation of a lens with no seed in it
  fits no other seed and leaves `seeds` and every `seed_ari` empty; the record names `raw_pca`.
- `store.py`: what a lens answers gains `seeded`.
- `search.py` names no reduction: `candidates` reads a request's grid as the lens's reduction's;
  ties go to the simpler map as the settings define it; the grouping is the source lens's in the
  self-check, every fold, the test and the tuned lens; the record gains `grouping` and `raw_pca`;
  `tunable` refuses only a lens without nodes.
- `axes.py`, `details.py`, `packets.py`, the lens router and the cards' router ask `answers`; the
  axes analysis names `raw_pca`; a node-details record's `kind` is its lens's own; the packets
  state each reduction's settings in its own words.
- `options.py`: the form's starting grid and seconds per fit are read from UMAP's own.
- Tests: `backend/tests/test_lens_readers.py`, the ten of the check decision. B2's line that a
  search refuses a lens not grouped by Ward is gone (test 4 replaces it), and three assertions in
  `test_lens_reductions.py` that listed a lens's answers whole gained the new one.

**What the checks showed:**
- **The tests:** the ten new ones pass; the whole suite: 403 passed and the one expected failure
  (404 collected; 394 before). ruff and mypy clean (mypy from a fresh cache).
- **Old against new on the tests' capture (d):** two lenses built, validated with two seeds, one
  read through, one tuned (four settings, two test draws), with the code at `c50a51b` and with
  this step's: all 22 arrays identical, and every record entry identical (the validations' layers
  and raw-space lines, the search's grid, candidates, selection scores, winners, baseline, raw
  lines and spread). At that size the approximate method is already the exact solver, as
  expected.
- **The packets (c):** all thirteen letter for letter, after each of the two restarts.
- **Layer 13 again (b):** `tank-k5-n15`'s layer 13 validated again with three seeds gives its
  stored profile exactly (36 entries: held-out scores, agreement, silhouette and agreement across
  seeds at every k from 2 to 10), on folds that equal the stored ones.
- **The raw-space lines at all 24 layers (a): did not hold as written.** With the approximate
  PCA switched in, the new code gives the stored record's raw Ward line exactly (all 216 cells)
  and its ceiling at every layer, which is what tests the PCA: Ward on those components has no
  chance in it. It does not give the stored spectral line exactly (31 of 216 cells differ, by up
  to 0.02 of κ, most at k 9 and 10) nor two cells of the relevant neurons' line (the AMI's fourth
  decimal). **This step is not the cause, nor is this plan:** the code before B1, before B2,
  before B3 and now were each run the same way, and all four agree with each other in every cell
  of every method at every layer; the new code run twice agrees with itself. The stored record
  was made on 2026-10-08 from a tree with uncommitted changes. What changed between then and the
  code before B1 was not looked for (candidates: the spectral grouping's k-means under another
  library build or thread count; an edit to the comparison since). It is recorded in
  `docs/RECOMMENDATIONS.md`.
- **The exact PCA beside today's approximate one** (the same run, `tank-k5-n15`, 24 layers, k 2
  to 10): raw Ward's held-out κ moves by a median of 0.015 and by more than 0.05 in 10 of 216
  cells (the largest: L3 at k 3 from 0.26 to 0.17, L14 at k 5 from 0.57 to 0.49), in no direction
  (mean −0.002); raw spectral by a median of 0.005 (two cells over 0.05); the relevant neurons'
  line and the ceiling do not move at all (their PCA was already exact at this size). At three
  layers (12, 14 and 20) whether the lens sits above raw Ward at k 5 depends on which PCA made
  the line. Nothing stored was rewritten: the tank lens's record keeps its numbers and is served
  as `approximate`.
- **Live, on the restarted backend** (without the model): the methods list gives each
  reduction's `search` and `seconds_per_fit`, with the top-level tuning defaults UMAP's; every
  lens of the tank capture lists `answers.seeded` (false for the mass-mean one); a stored
  validation, its marks, a stored search and a stored axes analysis are served with
  `raw_pca: approximate`, and a mass-mean lens's validation without the field; a tuning of a
  UMAP lens over PCA's setting, and one with a value out of range, are refused in one plain line
  and make nothing; a mass-mean lens is refused by tune, validate and axes in its own words.
- **The MUD's gate** (`make -C mud verify SCENARIO=smoketest`): its static and unit parts pass. Its
  live smoke was not run: the MUD's containers are stopped, and this step touches nothing of the MUD's.

**Changed from the particulars:**
- `compare_layer`'s argument is `pca`, not `method`: a local of that name already runs over the
  comparison's methods in its loop, and the first version silently passed the wrong one (mypy
  caught it).
- A refused grid is worded in one plain line (`components: not searched for a UMAP lens (its
  grid takes …)`, `n_neighbors: Input should be greater than or equal to 2`), at the route and
  in the job; the first version let the validation library's own report through. Before this
  step a bad grid was a 422 from the request's schema; it is a 400 with the reason now, since
  the grid is read against the lens's reduction, which the schema cannot know.
- `axes.umap_rows` is `lens_rows` and `details.umap_details` is `node_details`; the served keys
  (`umap`, `umap_at_k`, `umap_best_k`) are kept, as the particulars said.

**Not tested, and why:**
- **A PCA, spectral or k-means lens through the running backend** (validated, tuned, read,
  analysed): none exists in the lake before B6. The tests do each through the routes on the
  synthetic capture.
- **PCA's seconds per fit** (`0.0013, 0.1`) come from B0's probe of one fit, not from a whole
  fold of a search; the form's time estimate for a PCA search is rough until B6 times one.
- **The app:** untouched, and its suite not run again. Known until B4: `NodeDetails.tsx` tests a
  record's kind for `umap`, so a PCA lens's node details would not show; the k profile's label
  reads "agreement across N seeds" from `validation.seeds`, which is now empty for a lens with no
  seed in it; the tune form sends UMAP's grid whatever the lens.
- **Cards on a PCA lens by an analyst:** no analyst was run (none is, in this plan). The packets'
  facts for a PCA lens are tested; what an analyst makes of "PCA components" is not.
- **Why the October record's spectral line differs** (above): bounded to before this plan, not
  found.


### B4, the workshop's form and the labels (2026-12-27)

**Check decision (written before any code):** `unit` and `e2e`, as the plan's row says, with the
app's whole suite, its types and its lint; for the one backend function this step changes (below),
its test, the backend's suite, ruff, mypy and a full restart; `/verify` before the commit. Why: a
form that sends the wrong request builds the wrong lens without an error, so what each kind sends
is worth tests that stay; and whether a person can pick an approach, switch it and read which kind
of lens a chart is about can only be seen in the room. The unit tests:
1. **what a build sends, kind by kind:** UMAP with Ward as before, with the two words that name
   it; PCA with its components and none of UMAP's settings; spectral with its graph's neighbours,
   Ward and k-means without them; a table of settings per layer in the form's own reduction;
2. **switching:** each reduction keeps its lens-wide settings and its table while the other is in
   view; a grouping without a tree caps k at what it keeps and drops "levels"; a rebuild from a
   PCA or k-means lens opens on that lens's own reduction, settings and grouping;
3. **the preview:** what it sends for each kind; its line names the reduction and the grouping;
   "Use" from another approach than the form's switches the form to it and fills the layer's row;
4. **the tune form:** its grid is the lens's own reduction's, from the backend's list; what is
   sent (a UMAP lens's as before); the estimate uses that reduction's seconds per fit;
5. **asking the lens:** the list, the pickers, the compare chart, a step's reading, the attention
   row, the jump box and the badges take a PCA lens as a lens with nodes and a mass-mean lens by
   its position, from what the lens says it answers;
6. **labels:** the summary line, the comparison with raw space, the axes chart's rows, the tuning
   table's settings and the 3-D view's note read as before for a UMAP lens and name PCA for a PCA
   lens;
7. **the k profile:** no "agreement across seeds" measure when a validation has no seeds; the
   levels mark and the levels row left out for a lens without a tree; k capped at what it keeps;
8. **node details** show for a PCA lens's record.
The walk (`docs/testing/walks/workshop.js`, at 1600 by 900 and 1280 by 800) gains: the form
switched to PCA with K-means and back; a one-layer preview on PCA with K-means; a small PCA lens
with K-means built from the form (`walk-pca-kmeans`, 100 items), validated from the room, its k
set, and the smallest search of it run from the tune form (`walk-pca-kmeans-tuned`); the labels on
its bench; and Build's lines again with the new lens in its list and its grey grouping line
pictured. Both lenses are throwaways for the list under "Lenses this plan made". No Save, no
analysts.

**Design particulars settled before coding** (Claude's, inside "Part B, designed"):
- **The choice sits at the head of the form for nodes:** Reduction (UMAP, PCA) and Grouping
  (Ward, Spectral, K-means), from the backend's list, each with the backend's sentence on what it
  is read for. Under them the chosen reduction's own settings, and for spectral its graph's
  neighbours. One reduction and one grouping are in view at a time [LENS-60]. The grey line under
  Advanced that listed the groupings goes from the workshop's form (the choice replaces it);
  Build's stays (L69).
- **The app holds one description of each reduction's settings** (`utils/reductions.ts`): the
  fields a form draws, in order, with their labels and slider stops, and how the settings are put
  in words (the preview's line, the tuning table, the summary line, a suggested name). Ranges and
  defaults are read from the backend's list, no longer repeated in the app. The build form, its
  table, the preview and the tune form draw from it, so none of them names a reduction.
- **Each reduction's settings and table are kept while another is in view,** so trying PCA on a
  form filled from a tuned UMAP lens loses nothing.
- **The preview has its own two switches,** starting from the form's: a layer can be tried on
  another approach without touching the form. "Use for L…" says so when it would switch the
  form's reduction or grouping.
- **A suggested name tells the kinds apart:** a PCA lens `…-pca50`, a grouping other than Ward as
  a last part (`…-kmeans`).
- **Asking the lens** (`answers`, from the listing): the shared readers that tested a kind ask it.
  Build's own file keeps its tests of the kind (frozen), which read a PCA lens as a lens with
  nodes already.
- **Labels in shared charts name the lens's own reduction** (the plan names this for the frozen
  pages too): a UMAP lens reads as it did, letter for letter. Two additions are shown in the
  workshop only, through props Build does not pass, so Build stays as in the original: the line
  under the comparison saying which PCA made its raw-space lines when it was the approximate one,
  and each lens's kind in the list.
- **The axes analysis's `umap` key** (looked at again, as B3 left it): it is not stored. The
  backend puts the lens's own rows under it each time the analysis is served, and it has three
  readers: the app's chart, one study's script, and one study's record of an exported figure.
  **Renamed** to `lens` (`lens_at_k`, `lens_best_k` among the counts): a PCA lens answering under
  `umap` would mislead an agent reading the route. This is the one backend change of the step
  (`serve_axes` in `axes.py`); the study's script follows in three lines, and the exported
  figure's record is left as the history it is.
- **Types:** two fields that Build's frozen forms read stay typed as UMAP's (`per_layer` in a
  lens's settings, a preview's `settings`); the workshop reads them through the one description
  above. A known smell until Build retires.
- Not in this step: the skill (B5); the first real lenses (B6); a history of what was tried on a
  layer in the preview (a suggestion, recorded at the end if it still looks worth it).

**Built (2026-12-27):**
- **One description of each kind** (`utils/lensKinds.ts`, new): each reduction's settings as
  fields a form draws (label, slider stops, the values a search offers) and in words (the
  preview's line, the tuning table, the summary line, a suggested name, what nearness means in its
  space); each grouping's name; a lens's reduction and grouping read from its settings (UMAP and
  Ward when a record names none). Ranges, defaults and choices come from the backend's list.
- **The build form** (`utils/lensForm.ts` rewritten, `BuildPanel.tsx`): two halves side by side,
  Reduction (a switch, the backend's sentence, that reduction's settings) and Grouping (a switch,
  the backend's sentence, k, and spectral's graph); they stack on a narrow form. The form keeps a
  part per reduction, so each one's lens-wide settings and table are there when it comes back
  into view. A grouping without a tree stops k at what it keeps (20), in the form and in every
  table, and is not offered "by levels". The table's columns are the reduction's own.
- **The preview** (`PreviewPanel.tsx`, `utils/layerPreview.ts`): its own two switches ("Try …
  with …"), starting from the form's and following the form when its approach changes; its line
  names the reduction with its settings and the grouping; "Use for L…" says "on PCA with K-means"
  when it would switch the form, and then switches it.
- **The tune form** (`utils/tuneForm.ts` rewritten, `TunePanel.tsx`): the lists to search are the
  lens's own reduction's, from the backend's list; a line says what is searched and that the lens
  keeps its grouping; the estimate uses that reduction's seconds per fit.
- **Versions** (`VersionsPanel.tsx`, `KProfileChart.tsx`, `utils/kVersions.ts`,
  `utils/kProfile.ts`): k up to what the lens answers; for a lens without a tree no levels row, no
  levels mark, and a line saying so; no "agreement across seeds" measure when a validation has no
  seeds.
- **Asking the lens** (`answers`): the list (each line now starts with the lens's kind), the top
  bar's pickers, the jump box, the badges, the observatory and its reading view, a step's reading,
  the reading summaries, the attention row's copy of a lens (it copies the lens's reduction, its
  own settings and its grouping), the summary line, node details.
- **Labels in shared charts:** the comparison with raw space, the axes chart's rows and notes, the
  tuning table's settings and its line on a grouping other than Ward, the compare chart's line of
  kinds when the lenses compared differ, the 3-D view's note (a prop; PCA's says its distances
  mean the same across the space). A UMAP lens reads as it did. In the workshop only: the line
  under the comparison when its raw-space lines rest on the approximate PCA.
- **The backend's one change:** `serve_axes` serves the lens's own rows under `nodes`, counted as
  `nodes_at_k` and `nodes_best_k`; one new test builds, validates and analyses a PCA lens with
  K-means and reads them. `docs/studies/animal_ontology/analysis/held_out.py` follows in three
  lines; the exported figure's record in `docs/studies/single_words/showcase/` is left.
- **Tests:** `utils/lensKinds.test.ts` (new), `utils/lensForm.test.ts` and `utils/tuneForm.test.ts`
  (rewritten), `components/lenses/labels.test.tsx` (new: the validation's, the tuning table's and
  the compare chart's labels, from what each chart is given to draw), `test/lenses.ts` (new: the
  answers of each kind and the backend's list, for fixtures), and cases added to the panels', the
  preview's, the list's, the attention row's, the k profile's, the versions', the summary line's,
  the jump box's and node details' tests.
- **The walk** (`docs/testing/walks/workshop.js`): eleven checks added, two at both sizes (the
  list's lines; the form's switches) and nine once (four at the desktop size, five at the
  laptop's).

**What the checks showed:**
- **The app's unit tests:** 548 pass in 51 files (507 before the step). Types and lint are clean,
  and the production build is made.
- **Do the tests see a broken rule?** Eleven rules were broken one at a time (a build sending
  spectral's graph for every grouping; k not brought down for a grouping without a tree; UMAP's
  settings sent with a PCA build; a preview not naming its reduction; the tune form listing UMAP's
  settings for any lens; the list asking a lens's kind by name; the validation's series named UMAP
  for any lens; the seeds measure offered without seeds; node details shown for UMAP alone; the
  attention row copying UMAP's neighbours into any lens; the levels row offered without a tree).
  Each made a test fail.
- **The backend:** 404 pass and one expected failure (403 before; the new one is the axes reply
  of a PCA lens with K-means). Ruff is clean over the backend and mypy over its source (with a
  fresh cache). Restarted without the model; the route serves `nodes`.
- **The walk** (`docs/testing/walks/workshop.js`): 82 checks pass, 40 at 1600 by 900 and 42 at
  1280 by 800 (69 before: eleven checks are new, two of them run at both sizes), with no console error. The
  two requests the backend refused are expected: the axes of a lens whose analysis is not run,
  and the request the walk breaks on purpose. Its new jobs, from the room's own forms on about
  100 items of the tank capture: a one-layer preview on PCA with K-means; `walk-pca-kmeans` built,
  validated, a second version cut with its own k at one layer, its smallest search
  (`walk-pca-kmeans-tuned`) and its axes analysis; `walk-pca-ward` built and validated. Save, the
  reports' buttons and the analysts' test were not pressed. The whole walk was run twice: once
  with the new jobs, and again after the list's change, reading what the first run left. A first
  run's one failure was the walk's own (a check that read k 5 in a header that says "5–7" once
  the lens has its second version).
- **What the walk found that the unit tests had not:** a search's record names the grouping it
  kept as an object (`{grouping, grouping_neighbors}`), not as a word. The app's type and the
  label test's fixture had it as a word, so the unit test passed and the tuned lens's page broke
  in the browser. The type, the tuning table and the fixture now follow the record. The lesson is
  the one the walk exists for: a fixture I write from memory tests my memory.
- **What the pictures showed:** at 1280 the line under a tuned PCA lens's name was cut at its last
  word ("tuned"), by one pixel. The kind moved beside the name (below); the walk now fails on any
  line that is cut.
- **How long the new kinds take,** on 100 items, two job workers: a PCA build 7 s with K-means
  and 4 s with Ward (the small UMAP build of step A7, `walk-skill`, took 42 s with a preview
  running beside it); a
  validation 27 s and 21 s; the smallest search with its build and validation 38 s (the form
  estimated "about 1 min" for the search alone); the axes analysis 21 s; a one-layer preview on
  PCA with K-means 0.6 s.
- **`/verify`:** the MUD's gates, compose config, validation, probes and its 232 pure tests pass.
  Its live smoke was not run: the MUD's containers are stopped.

**Changed from the particulars:**
- **The description's file** is `utils/lensKinds.ts`, not `utils/reductions.ts`: it describes the
  groupings' names and a lens's kind too.
- **The axes key** is `nodes` (`nodes_at_k`, `nodes_best_k`), not `lens`: the axes reply already
  has a `lens`, the lens's name.
- **The form's Basic block is two halves,** Reduction with its settings and Grouping with k and
  the graph, not two switches over one block of settings: k belongs to the grouping, and each
  half carries the backend's sentence on what it is for.
- **A lens's kind sits beside its name in the list,** not at the start of its line: the line
  stays as it was (the version, the best held-out score, "tuned"), a long name gives way with its
  tooltip, and the kind is never cut. The list's lines read as before this step.
- **The preview's line** now names the reduction with its settings in brackets and the grouping
  ("L12: 100 items, PCA (20 components), K-means, k 6; …"); a UMAP preview's line changed with it
  ("UMAP (20 neighbours, 6-D, min distance 0.1, euclidean), Ward, k 6").
- **Two wordings that show in Build too** (shared charts): the tuning table now names a metric
  other than Euclidean in a layer's settings (it was left out, so two layers tuned to different
  metrics read alike), and the compare chart's note for a capture without such lenses reads "No
  lenses with nodes on this capture yet." (it said UMAP lenses).
- **A third throwaway lens,** `walk-pca-ward`: K-means starts from a seed, so the validation of a
  lens with no seed in it could only be seen on PCA with Ward.
- **The levels mark** is left out of the validation's k profile, not only the versions', for a
  lens without a tree (the same chart in both places).

**Not tested, and why:**
- **Node details of a PCA lens in the browser:** working them out reads the model's files, and
  the model stays off. The component's test shows a PCA record; the backend's tests work one out.
- **A spectral lens built from the form:** the form's switch, its graph slider and the name are
  walked, and the request is unit-tested; the first spectral lens comes with the first real
  lenses (B6).
- **The axes chart's legend and the titles drawn inside charts:** they are drawn on a canvas. The
  walk reads the technique list beside the chart and the figure named in an export; the unit tests
  read what each chart is given to draw.
- **Build's own forms on a new kind:** they build and tune UMAP lenses only, by the plan's
  correction 5. The walk checks that Build lists a PCA lens and draws its validation.

**Noticed, not changed** (in `docs/RECOMMENDATIONS.md`): the study script
`docs/studies/animal_ontology/analysis/held_out.py` writes the key `lens` twice in its result, so
the lens's name is replaced by its rows (ruff's F601; older than this plan); a number cleared by
hand in the settings table snaps to its lowest value; the Seed box is offered for a lens whose
fits use no seed (it still seeds the self-check).

**Found after the commit, while writing the pictures page (2026-12-27):**
- **A second line of Build changed at the groupings step and was not said then.** Build's note
  beside the "levels" choice for k ends with "(a grouping with a tree only)": it prints the
  backend's list, like the line under "Grouping and site" (L69). The walk's picture of Build
  shows it beside the original's. Put to Andrew as L70, status "changed (waiting for a
  decision)"; nothing is changed until he answers.
- **The picture of the PCA lens's tune form was older than the list's change** (the last whole
  walk found the tuned lens already made, so it skipped the form). Retaken by hand with the
  walk's own steps, without pressing Tune; it says that the proposed name is taken, which is
  true now.
- **An older flaw seen in the pictures, not changed:** at 1280 the axes panel's first chart cuts
  its title at both ends when the stricter count is chosen (the title is longer than the chart
  is wide). It is in a chart Build shares. In `docs/RECOMMENDATIONS.md`, with a suggestion.

### His answer to L70 (2026-12-28)

Given with the hand-over: Claude's recommendation. Build's note beside the "levels" choice for k
keeps the words it gained at the groupings step, "(a grouping with a tree only)": one note for
both forms, and Build goes away with the old views. Nothing changes in the code. The design
document's card is removed and its workshop section says "changed (approved, 2026-12-28)"; the
pictures page's tag follows.

### B5, the `/cluster` skill (2026-12-28)

**Check decision (written before any change):** each command the skill gains or changes is run
as written against the live backend, with only `SID` and `NAME` filled in, and every sentence
added that says what a reply holds is read against that reply. No unit test and no walk. Why: a
skill is prose and commands that an agent copies; nothing in the app or the backend changes, so
their suites would pass whatever the skill said, and the one way a skill line can be wrong (a
field that is not there, a request the backend refuses, a reason it does not give) shows only
when the command is sent. What is run, on 100 items of the tank capture (`session_1434a9be`),
without the model, the jobs under a heavy slot:
1. **the methods list** (`GET /api/lenses/methods`), with a line that prints each reduction's
   settings, defaults and search lists and each grouping's tree, seed and top k;
2. **the worked example**, in order: a lens on PCA with K-means, a lens on UMAP with spectral
   groups, and a mass-mean axis, each built and followed to its end; the two with nodes
   validated; the three listed side by side with their kinds and held-out scores, and the two
   with nodes per layer beside the capture's own UMAP lens;
3. **one layer previewed on another approach** (PCA with K-means beside the preview's other
   fields);
4. **a new k for a lens without a tree:** a k within what it keeps makes a version with no
   refit; "levels" and a k above 20 are refused, and the skill quotes the reasons as given;
5. **the smallest search of a PCA lens**, and its record's `grid` and nested `grouping`;
6. **the axes analysis of a lens of a new kind,** for the lens's own rows under `nodes` and the
   counts `nodes_at_k` and `nodes_best_k`;
7. **the validation of a lens with no seed in it** (`walk-pca-ward`, made in B4) read for its
   empty `seeds` and `seed_ari` and its `raw_pca`.
Lines whose commands do not change (reading a capture through a lens, routes, node details, the
network) are reworded only where they name UMAP for what any lens with nodes does; each such
sentence is checked against B3's entry and the code it names, not by a new run. The example makes
four more small throwaway lenses (`walk-kinds-pca-kmeans`, `walk-kinds-spectral`,
`walk-kinds-axis`, `walk-kinds-pca-kmeans-tuned`), listed above with the others and removed with
them. No version is saved and no analyst is started. Not checked here, and left to the first real
lenses (B6): the example's times on a whole capture, and on more than two job workers.

**Built** (`.claude/skills/cluster/SKILL.md`; one clause in `/app` and one in `/analyze`):
- **The head of the skill** says a lens is a reduction and a grouping, names the three
  approaches, and points at the worked example; the defaults gain `reduction` and `grouping`.
- **OP-L1, "Another kind of lens":** the two fields with their settings and what each kind can be
  read for (the backend's own descriptions), one build command, what differs from a UMAP lens
  with Ward (one reduction's settings at a time, k up to 20 without a tree, seeds, time), and a
  command that prints the methods list.
- **OP-L3:** what the list says of each lens (`kind`, `settings`, `answers`, in a table), and a
  new k for a lens without a tree, with the two refusals quoted as the backend gives them.
- **OP-L4:** how held-out items get their node for any kind, the empty seed measures of a lens
  with no seed in it, and `raw_pca`.
- **OP-L7:** the search is over the lens's own reduction and keeps its grouping; each
  reduction's default grid and seconds per fit; the grid's refusal; what the record says it
  searched and kept (the nested `grouping`); the smallest search of a PCA lens with a command
  that prints its record.
- **OP-L8, OP-L10, OP-L11:** a reading is through any lens with nodes; the axes analysis's own
  rows are `nodes`, with the three old names; a preview on another approach, with its command.
- **The table of the room's panels,** troubleshooting (422) and the rules (ask a lens what it
  answers) follow.
- **The worked example,** five steps: the capture's labels; three builds (PCA with K-means, UMAP
  with spectral groups, a mass-mean axis); two validations; the lenses side by side; the lenses
  with nodes layer by layer. Then how to read it: lines compare only on the same items held out
  the same way, and a mass-mean axis's score answers another question than a lens with nodes'.

**What the check showed** (each command sent as the skill writes it, `SID` as
`session_1434a9be`, `NAME` as `walk-kinds` or the lens's name, `A` and `B` as aquarium and
vehicle; the jobs under a heavy slot):
- **The methods command** prints both reductions and the three groupings with the ranges,
  search lists, seconds per fit, trees, seeds and top k the skill's table and prose state.
- **The three builds** finished in 9 s (PCA with K-means), 30 s (UMAP with spectral groups: the
  first spectral lens built through the live route) and 1 s (the axis); the two validations in
  29 s and 68 s. About two and a half minutes in all, which the example now says.
- **Side by side and layer by layer:** both commands print every lens of the capture as
  written. On these 100 items the best held-out κ is 0.725 for UMAP with spectral groups (L10),
  0.61 for PCA with K-means (L10), beside 0.71 for the walk's UMAP lens with Ward and 0.60 for
  its PCA lens with Ward; the axis reads 0.88 on its two labels. A hint and no more: 100 items,
  stratified folds; B6 measures on the whole capture.
- **The preview on PCA with K-means,** held out, took 1.2 s; its result names `settings` and
  `grouping`. My first wording named a `scores` field that does not exist and said "under a
  second": both corrected from the reply (`in_sample` and `heldout`; about a second).
- **A new k:** `{"k":7}` made a draft at once; "levels" and k 21 were refused (400) in the words
  the skill quotes; on the spectral lens, elbow, silhouette and k 20 each made a version.
- **The search of a PCA lens** over 10 and 20 components took 55 s with its build and
  validation; its record prints `grid`, the nested `grouping`, `raw_pca` and each layer's winner
  as the skill's command reads them. A UMAP setting in a PCA lens's grid is refused (400) with
  the reason.
- **The axes analysis** of the PCA lens with K-means took 26 s; its reply has `nodes` and counts
  `nodes_at_k` and `nodes_best_k`.
- **Requests that must be refused** (sent under a name that exists, so none could start a
  build): a PCA build with a UMAP setting, neighbours for K-means, k 21 or "levels" with
  K-means, 300 components, a UMAP row in a PCA lens's table: each 422 with the reason. The
  command channel refuses the same mix and takes a sound PCA request as far as the name check.
- **A lens with no seed in it** (`walk-pca-ward`): `seeds` null, `seed_ari` null, `raw_pca`
  `exact`; a K-means lens has `seeds` 3.
- **Two sentences of mine were wrong and are corrected:** that a search's k goes up to 20 for a
  grouping without a tree (it stops at 10 for every grouping: the route's own limit), and what
  `seeds` counts (the seeds a layer is fitted with, three, not the extra ones).

**Changed from the particulars:**
- **Two more skills, one clause each:** `/app` OP-2 names `reduction` and `grouping` among what a
  build through the command channel takes (checked by the two requests above), and `/analyze`
  says "the lens's own nodes" where it said the UMAP lens's.
- **The version commands were first sent from a loop** with the same address and body, then
  again exactly as written after a line-break slip of mine in the skill was mended; the second
  run made one more draft (v3) on the throwaway lens.
- **The example compares; it does not rank a mass-mean axis against the others.** The plan's
  row says "validated and compared". The axis's score is for two labels and the others' for all
  five, so the skill says what each number answers. One axis per value (L68) is what will put
  mass-mean on the same line.

**Not tested, and why:**
- **The example on a whole capture, and on more than two job workers:** B6 builds the first
  whole-capture lenses of the new kinds and times them.
- **A reading of another capture through a PCA lens by the skill's command** (OP-L8): its
  command did not change; the backend's tests place items through a PCA lens (B1, B3).
- **Node details of a PCA lens** (OP-L6): they read the model's files, and the model stays off.
- **The suggestion to build a lens with nodes on an axis's two labels** is a sentence with a
  filter the skill already documents, not a command that was run.

**Noticed, not changed** (in `docs/RECOMMENDATIONS.md`): a mass-mean lens's entry in the list
carries UMAP and Ward settings it never used; the same refusal answers 422 from a build or a
preview and 400 from a new version; a search's k stops at 10 though a lens without a tree keeps
20; a PCA lens is about ten times a UMAP lens on disk (it keeps each layer's components);
`CLAUDE.md` still describes a lens as UMAP with Ward alone (for B6's documents).

### His word on a mass-mean lens's listing (2026-12-28)

With the hand-over to this step, Andrew allowed the one backend change suggested in B5's entry: a
mass-mean lens's entry in the lens list stops carrying UMAP and Ward settings it never used. It
is a change outside the new kinds of lens, allowed by itself; nothing else in the backend opens
with it.

**Read first** (who reads a mass-mean lens's settings):
- **The backend:** nothing. The record's settings field has UMAP's starting values because every
  record has the field; `answers` returns before reading them for an axis, and every job that
  reads settings refuses an axis first (B3). The reports' evidence reads a record's settings
  with "or none", for lenses with nodes only.
- **The app:** every reader of `lens.settings` is behind a test of what the lens answers (the
  workshop's list, the compare panel, the tune form, the observatory's nearness note) or reads
  one field with a fallback (the frozen Build page's forms). The app's type for a lens's
  settings already has every field optional.
- **The repo's saved records** (`data/lenses/`): four lenses, none a mass-mean lens.

**The change, and why this shape:** for a mass-mean lens the list serves `settings` as an empty
object and `settings_origin` as null, and the lens's record is written without a `settings`
field. An empty object and not null: the app's type already says a lens's settings may hold
nothing, so no reader changes, and the frozen Build page's forms (which read
`lens.settings.metric` and the like without asking) keep working untouched; null would need
their types changed. Records written before keep their unused field on disk until something
writes them again; they list the same as new ones.

**Check decision (written before the code):** `unit`: a mass-mean lens built through its route
lists with empty settings and no origin while still naming its contrast and what it answers; its
record on disk has no settings field; a record that still has the old field reads and lists the
same way; a lens with nodes lists its settings as before. Why a test: the list is a contract
between the backend, the app and agents, and a slip here is silent (a field quietly back, or a
lens with nodes losing its settings). Beside it: the backend's suite, ruff and mypy; the app's
type check and suite (one type gains "or null"); a look at the workshop's list and Build's list
with an axis in them after a full restart; the `/cluster` skill's side-by-side command run as
written, since it prints each lens's settings.

**Built** (`backend/src/services/lenses/store.py`, about ten lines): a lens's record says whether
it has settings (`has_settings`: every kind but mass-mean); the list serves an axis's `settings`
empty, its `settings_origin` null and `selection_biased` false; `write_manifest` leaves the
field out of an axis's record. In the app, one type gains "or null" (`settings_origin`), with a
comment on `settings`; no component changes. The `/cluster` skill's line on what the list says
of each lens gains a clause (empty for a mass-mean lens).

**What the check showed:**
- **The new test** (`test_a_mass_mean_lens_has_no_settings_in_the_list_or_in_its_record`, in
  `backend/tests/test_lens_raw.py`) passes, and fails each way the change could come undone: with
  the list serving the record's settings again (ten unused fields back), and with the record
  written whole again. Its older record is the settings field of a real one in the lake.
- **The backend's suite:** 405 passed, one expected failure (404 before, and this test). Ruff
  and mypy strict: clean.
- **The app:** the type check passes with no component touched; 548 tests in 51 files pass.
- **After a full restart,** the tank capture's two axes (records written before the change) list
  with empty settings, no origin, their contrast and `answers.position`; a lens with nodes lists
  as before. The skill's side-by-side command, run as written, prints every lens.
- **In the browser at 1280×800:** the workshop's list and bench with an axis chosen, its New
  lens form opened from there (it starts from the usual values, as before), and Build's list
  with the two axes: no error on the page, and no line reads differently.

**Not tested, and why:** saving a version of a mass-mean lens (it copies the record's file as it
is, so an older record's unused field would go into the repo's copy; no axis is saved today and
Save starts analysts, so it was not pressed). The MUD's live smoke was not run: its containers
are stopped.

**Left as it is:** the five axes' records already in the lake keep their unused field on disk
(they are data, and nothing reads it); the record's model keeps the field in memory, since
making it optional would touch every reader of a lens's settings for no gain in what is served
or written.

### B6, the first lenses of the new kinds on the whole tank capture (2026-12-28)

**Check decision (written before any lens is built):** `capture (for the owner)`, with
measurements beside it. Nothing in the code changes in this step; a lens is data, and whether a
new kind of lens reads is Andrew's to judge from the lenses themselves and their pictures. No
unit test and no new walk lines. What is made and shown:
1. **Five lenses on the whole tank capture** (`session_1434a9be`, 499 items), one of each new
   kind, at k 5 with the settings of the capture's own UMAP lens with Ward (`tank-k5-n15`: 15
   neighbours, 6-D, seed 42, last occurrence) and PCA at its default 50 components, so the six
   kinds stand side by side on the same items: PCA with Ward, with spectral groups and with
   K-means; UMAP with spectral groups and with K-means. The plan's row names the first two; the
   others complete the table that says which of the two choices matters. Each is built through
   the live route as the skill writes it, followed to its end and validated.
2. **One search of a PCA lens** (the PCA lens with Ward, its default grid of 10, 20, 50 and 100
   components, k 2 to 10), which builds and validates a tuned lens: beside the capture's tuned
   UMAP lens it gives the test-portion score for each reduction.
3. **Pictures at 1600×900 and 1280×800:** the workshop's list with the new lenses, its compare
   panel with the six kinds on one chart, the layers at a glance of a PCA lens, and a PCA lens
   and a spectral lens open in the observatory, each beside the UMAP lens's own picture.
**Measured and written down** (none a gate):
- each lens's build and validation time on two job workers, and its size on disk;
- each lens's best held-out κ and its line per layer, beside the UMAP lens's, and whether the
  100-item hint holds (the reduction mattering more than the grouping);
- whether the lenses are scored on the same folds as the UMAP lens (their validations'
  raw-space Ward lines should be the same numbers), since lines compare only then;
- on real data, what B1's test shows on its fixture: a PCA lens with Ward should score, held
  out, what its own validation reports for Ward in raw space at 50 components;
- how steady PCA with Ward is beside PCA with K-means (the plan's lowest certainty, 60%);
- the time of a PCA search at 499 items, for the form's estimate.
**Names** (Claude's proposals, in the form's suggested style): `tank-k5-pca50`,
`tank-k5-pca50-spectral`, `tank-k5-pca50-kmeans`, `tank-k5-n15-spectral`, `tank-k5-n15-kmeans`;
the search's lens `tank-k5-pca50-tuned`. They are real lenses, kept; no version is saved, no
analyst is started, and the model stays off. The jobs run under a heavy slot.

**Built** (through the live routes, as the `/cluster` skill writes its commands; two job
workers; the model off; the jobs under a heavy slot):

| Lens | Reduction, grouping | Build | Validation | On disk |
|---|---|---|---|---|
| `tank-k5-pca50` | PCA 50, Ward | 18 s | 133 s | 17 MB |
| `tank-k5-pca50-spectral` | PCA 50, spectral (15 neighbours) | 15 s | 116 s | 17 MB |
| `tank-k5-pca50-kmeans` | PCA 50, K-means | 20 s | 68 s | 17 MB |
| `tank-k5-n15-spectral` | UMAP 15 neighbours 6-D, spectral | 59 s | 180 s | 1.8 MB |
| `tank-k5-n15-kmeans` | UMAP 15 neighbours 6-D, K-means | 112 s | 195 s | 1.8 MB |
| `tank-k5-pca50-tuned` | PCA tuned per layer, Ward | 398 s, the search with its build and validation | (inside) | 11 MB |

Every build passed its self-check. A PCA lens's size is its layers' components: 14 of the 17 MB,
about 590 KB a layer at 50 components. The capture's own UMAP lens is 2.5 MB.

**What was measured** (held-out κ on the label, at each lens's k 5, stratified folds of 499
items; read from the six validations by `GET …/validation`):

| Lens | Best κ | At | Worst fold's accuracy there | Mean κ over the 24 layers | Layers it leads | Agreement across seeds (ARI, mean) |
|---|---|---|---|---|---|---|
| `tank-k5-n15` (UMAP, Ward) | 0.617 | L13 | 0.56 | 0.454 | 0 | 0.75 |
| `tank-k5-n15-spectral` | 0.627 | L5 | 0.68 | 0.497 | 7 | 0.92 |
| `tank-k5-n15-kmeans` | 0.617 | L13 | 0.57 | 0.464 | 2 | 0.91 |
| `tank-k5-pca50` (PCA, Ward) | 0.624 | L5 | 0.64 | 0.476 | 1 | none: no seed in it |
| `tank-k5-pca50-spectral` | 0.612 | L5 | 0.67 | 0.469 | 0 | 1.00 |
| `tank-k5-pca50-kmeans` | 0.632 | L11 | 0.66 | 0.519 | 14 | 0.90 |

- **The 100-item hint does not hold.** On 100 items UMAP read 0.1 above PCA. On the whole
  capture the six kinds' best layers sit between 0.612 and 0.632, a spread smaller than the gap
  between one lens's folds. Neither choice decides the best score here: the mean over layers is
  0.472 for the three UMAP lenses and 0.488 for the three PCA ones; 0.465 for Ward, 0.483 for
  spectral, 0.491 for K-means.
- **They differ in where, and in how well they hold.** PCA with any grouping, and UMAP with
  spectral groups, are near their best by L4 to L8 (means there 0.56 to 0.61, against 0.49 and 0.50 for
  UMAP with Ward or K-means, which peak at L13). In the last five layers PCA with K-means keeps
  0.53 where UMAP with Ward has fallen to 0.41. PCA with K-means is above UMAP with Ward on 20 of
  24 layers (by 0.065 on average) and above PCA with Ward on 21. UMAP with spectral groups is above
  UMAP with Ward on 19.
- **The other axes read low for every kind** (best κ at k 5: register 0.27 to 0.32, structure
  0.07 to 0.20), as on the UMAP lens.
- **The lines compare:** every validation used the same five stratified folds as the UMAP
  lens's (the logistic ceiling is the same number at all 24 layers in all six records).
- **A PCA lens with Ward scores what its own validation reports for Ward in raw space,** in
  all 216 cells (24 layers, k 2 to 10), on κ, accuracy and AMI; and the PCA lens with spectral
  groups equals its validation's raw spectral line the same way. B1's test showed this on its
  fixture; it holds on real data.
- **The UMAP lens's stored raw-space lines are October's:** its record says `approximate`, and
  its Ward line differs from today's exact one in 209 of 216 cells (by up to 0.09), its spectral
  line in 188. That is L67's rule at work (a validation made before keeps its numbers until run
  again), and one more reason for the suggestion that waits: validate the demonstration lenses
  again before their cards.
- **How steady PCA with Ward is** (the plan's lowest certainty, 60%): it reads as well as the
  others held out (best 0.624, mean 0.476), and it is the same lens on every run. It is the
  jumpiest from one layer to the next (mean change 0.058, the others 0.039 to 0.044; one jump of
  0.22 from L3 to L4, where K-means on the same space moves 0.11), and K-means on the same space
  is above it on 21 of 24 layers. Steady enough to read; not the grouping to start from on PCA.
  Certainty now about 75%; what would settle it is still the measure under resampled items (a
  suggestion, not built).
- **The search of the PCA lens:** 4 settings over 24 layers, 5 folds and 5 test draws took
  252 s to search and 340 s with its test scores (398 s with the tuned lens's build and
  validation); the form says "about 10 min to search". The UMAP search of this capture took 29
  minutes in October. It chose 10 components at 13 layers, 50 at 5, 20 and 100 at 3 each, and k
  from 4 to 10.
- **Tuned PCA beside tuned UMAP, on the same five test portions** (the two searches drew the
  same items): at each search's headline layer the test κ is 0.639 for PCA (L5, k 5; 0.55 to
  0.66 over the draws) and 0.676 for UMAP (L12, k 6; 0.55 to 0.68). Over all layers the tuned
  lenses' mean test κ is 0.57 (PCA) and 0.56 (UMAP). Inside each other's range.

**Pictures** (`screens/new-app/workshop/new/workshop-<size>-first-….png`, 15 at 1600×900 and 17 at 1280×800): the
list with the new lenses; the compare panel with the six kinds on one chart (AMI, and κ), and
with the two tuned lenses' test lines; the validation, the layers at a glance and the 3-D view
of the PCA lens and of the UMAP lens with spectral groups, each beside the UMAP lens's own; the
tune form of the PCA lens; the tuned PCA lens's results. In the browser no page error; the 3-D
view of the PCA lens carries its own note on distances, the UMAP ones theirs.

**Changed from the particulars:**
- **Five lenses, not two.** The plan's row names PCA with Ward and PCA with spectral groups. All
  five new kinds were built, so the six stand side by side and the table can say which of the
  two choices matters; and one search, for the time and for the test-portion scores.
- **A bug surfaced, and is mended** (the one code change of this step): in the compare panel,
  unticking every lens and ticking one again left the chart blank. The chart hook
  (`hooks/useEChart.ts`) made its chart once, in the first box it was given; a panel that shows
  its box only while it has something to draw puts a new box there later, and the chart stayed
  in the old one. It now makes the chart again when its box is a new one, and lets the old one
  go. A test written first failed without the fix (`hooks/useEChart.test.tsx`, three tests);
  in the browser the picture script unticks every lens and ticks six, and the chart draws. The
  hook is shared with the Build page's charts, which gain the same mend and nothing else. The
  app: type check and linter clean, 551 tests in 52 files, the build passes.
- **The report waits for the plan's end.** The row says "the documents and the report"; the
  closing report for the new kinds of lens is written once the throwaway lenses are removed (the
  plan's order), so this entry, the documents and the pictures page carry the records until then.
- **The project's guide** (`CLAUDE.md`) names the new kinds in its five lines that described a
  lens as UMAP with Ward alone, and the `/cluster` skill states the times measured here.

**Not tested, and why:**
- **The walk** (`docs/testing/walks/workshop.js`, 82 checks) was not run again: one hook
  changed, its own tests and the picture script's run cover the change, and the walk's lenses
  and checks are as they were. It runs whole with the closing report.
- **Node details of the new lenses** (they read the model's files; the model stays off), **a
  saved version, cards and reports** (Save starts analysts), **a reading of another capture
  through a PCA lens** (the tank capture has no second step to read).
- **More than two job workers:** the backend runs with two beside the other sessions on this
  computer; the times above are for two.
- **Another seed, k or number of components for the five lenses:** each is one build at the
  UMAP lens's own settings. The search covers components and k for PCA with Ward alone.

**Noticed, not changed** (in `docs/RECOMMENDATIONS.md`): the form's estimate for a PCA search
is about twice the time measured; the views show less of a PCA lens (the 3-D view keeps 27 to 40%
of its variance and the flat plots 20 to 30%, against 90 to 98% and 79 to 96% for the UMAP lens); the tuned lens's chart sets its legend
on the layer names (its first row overlaps them); K-means on a UMAP lens took about twice as long to build as
spectral groups.

### The plan's end: the walk whole, the removal, the closing report (2026-12-28)

**Check decision** (set before this was run, by B6's entry, which left the walk to run whole with
the closing report, and by the plan's verification): `e2e (the walk whole, at both sizes)` with
the plan's own verification beside it: the app's type check, lint, whole suite and build, and the
backend's lint, type check from a fresh cache and whole suite. Why: one shared hook changed after
the walk's last whole run (the chart made again when its box is replaced), and the plan's
verification names both suites and the walk at its end. Nothing in the code changes in this
entry, so no new test and no `/verify`. The walk runs while the throwaway lenses are still
there, since it builds six of them again when they are missing.

**What ran, and what it showed:**
- **The walk** (`docs/testing/walks/workshop.js`), whole, with a heavy slot held for the jobs it
  starts: **82 checks, all passing**, 40 at 1600 by 900 and 42 at 1280 by 800; its pictures span
  a little over five minutes. No page error. It found its six lenses and read them without
  building again, and ran four one-layer previews, one of them cancelled by its own check. Two
  refused requests, both meant: 404 for an axes analysis not yet run (as in Build), and the 500
  the walk itself answers with to see one panel fail alone (the backend's log has no 500).
- **The app:** type check and lint clean; 551 tests in 52 files pass (5 s); the build passes
  (8 s).
- **The backend:** ruff clean; mypy clean from a fresh cache over 100 files; 405 passed and the
  one expected failure (167 s).

**The removal, tried once and refused.** Andrew said on 2026-12-28 that Claude may run the
removal line. The targets were looked at first: thirteen folders named `walk-…` under the tank
capture's lenses, none saved, none with a card, a report or a reading (the table under "Lenses
this plan made" says what each was for). The one command was sent and denied: a forced recursive
delete is on this computer's list of commands refused to Claude, there is no route that deletes a
lens, and a refused action is not done another way. Nothing was removed. The line, for Andrew to
run himself:

```bash
cd ~/OpenLLMRI/data/lake/session_1434a9be/lenses && rm -rf walk-timing walk-bench walk-bench-tuned walk-axis walk-skill walk-skill-tuned walk-pca-kmeans walk-pca-kmeans-tuned walk-pca-ward walk-kinds-pca-kmeans walk-kinds-spectral walk-kinds-axis walk-kinds-pca-kmeans-tuned
```

Each lens's verdict (made on purpose, not needed after this plan, what stands in its place) is in
the closing report's table. A later run of the walk makes six of them again.

**Other old data** (his word of the same day, to clear what will not be used again): read-only
counts were taken of the lake, the browser tool's scratch folder and the legacy schemas, and a
list with a verdict for each item is in `docs/RECOMMENDATIONS.md` (the entry of this day) and was
put to him in chat. Nothing on it is removed before his yes; lake data never is.

**The closing report:** `docs/testing/reports/new-app-step-7-new-kinds.md`. Part A's report
points to it, and the roadmap and the design document say the plan is closed.

**Not tested, and why:** the report's own section. In short: the look by anyone but Claude; node
details, a saved version, cards and a reading of another capture on a lens of a new kind (the
model is off and analysts are not started); other captures than the tank one.
