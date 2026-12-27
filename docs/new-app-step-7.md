# Run log: the new app, step 7 (the lens workshop)

Related: docs/plans/new-app-step-7.md (the plan), docs/testing/reports/new-app-step-7.md (the report,
written at the end), docs/architecture/plan.md "The new app" (the roadmap)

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
(`session_1434a9be`). They are lake data, there is no route that deletes a lens, and they stay
until Andrew says. Each is listed under "Lenses this plan made".

## State

Approved 2026-12-27. A0 done; step A1 in hand.

## In flight

Nothing.

## Checklist

Part A, the room:

- [x] A0. Records and references: this log, the rest of the original's pictures at both sizes, how long a small lens's jobs take
- [ ] A1. The room's state and the shell: `open`, `workspace: workshop`, the pickers, the jump box, the links, the panels' rules
- [ ] A2. The forms' rules as pure modules; the k profile moved out with its legend mended; the folds' line
- [ ] A3. The kit's two additions: a slider whose number can be typed; values that switch on and off
- [ ] A4. The list and the bench, holding Build's own results components
- [ ] A5. The forms in the room: the new-lens panel with its switch, the preview, tune, versions with the k profile to click
- [ ] A6. The walk, at both sizes, with pictures beside Build
- [ ] A7. Records, the report with the table of actions for agents, the skills' lines, the pages

After the walk:

- [ ] The layers at a glance: a row of small flat plots of the chosen lens, one per layer

Part B, the new kinds of lens (the backend opened for it alone):

- [ ] B0. Read and design: the two interfaces, what each kind of lens can answer, the plan redone if the reading changes it
- [ ] B1. Reductions: UMAP behind the interface unchanged; PCA
- [ ] B2. Groupings: Ward behind the interface unchanged; spectral and k-means
- [ ] B3. Everything that reads a lens, with the cross-check on the tank capture
- [ ] B4. The workshop's form and the labels
- [ ] B5. The `/cluster` skill, with a worked example
- [ ] B6. First lenses and records

## Lenses this plan made

All on the tank capture (`session_1434a9be`), about 100 items each; they stay until Andrew says.

| Lens | Made by | For |
|---|---|---|
| `walk-timing` (UMAP, k 5, validated; 656 KB) | step A0's timing script, through the build and validate routes | how long a small lens's jobs take |

## Actions for agents

Filled in as steps add actions: the room's action, the route it calls, the skill operation.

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

