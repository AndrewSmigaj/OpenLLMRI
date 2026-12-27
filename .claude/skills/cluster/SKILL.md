---
name: cluster
description: Build lenses (background jobs, k per layer, a new k without a refit, validation, node details, mass-mean axes, save) and look after legacy clustering schemas
---

# Lenses

A lens groups a capture's items at one site (a token position in the residual stream), layer by
layer (DESIGN.md C). Every layer is fitted once (6-D UMAP, then a Ward tree), k can differ per
layer and can change later without a refit, and the build runs as a background job. A lens lives
in `data/lake/<session>/lenses/<name>/`; saving a version copies its records and its atlas
entries (`nodes.json`) into `data/lenses/<session>/<name>/` in the repo, and queues its reports
(`/analyze`).

**Legacy schemas** (`data/lake/<session>/clusterings/<name>/`), built before lenses, stay
readable: in the app, and through the lens API with `?legacy=true`. They are no longer built; the
schema build route retired with lens slice 1.

All commands resolve `$ROOT` and `$PY` first:

```bash
ROOT=$(git rev-parse --show-toplevel)
PY="$ROOT/.venv/bin/python"
```

## Defaults (the one place to change them)

The `/probe` and `/agent` post-run steps read these when they propose a lens.

```yaml
lens_defaults:
  source:         residual_stream
  token_position: 1
  dimensions:     6            # UMAP dimensions
  n_neighbors:    15           # UMAP neighbours
  k:              6            # per layer; or k_per_layer, or k_auto (elbow, silhouette, levels)

filter_defaults:
  last_occurrence_only: true
  max_items:            null   # a lens holds up to 4,095 items; a larger capture is subsampled by class

session_kind:
  probe: { steps: null }       # sentence sets: token rows have no step, so leave the filter out ([0] finds nothing)
  agent: { steps: [1] }        # agent runs: the post-examine tick (turn 1 by convention)

lens_name_convention:
  # lowercase letters, digits, _ and -, up to 64; for example
  #   <study-and-axes>-k<k>-n<n>[-<sweep suffix>]   e.g. tank-k5-n15, bus-stop-k6-n15-step01
```

## Operations
### OP-L1: Build a lens (returns a job at once)

Defaults follow every kept schema: residual stream, 6-D UMAP, Ward, last occurrence.
Replace `SID`, `NAME` (lowercase, digits, `_`, `-`) and the k you want.

```bash
curl -s -X POST http://localhost:8000/api/lenses -H "Content-Type: application/json" \
  -d '{"session_id":"SID","name":"NAME","n_neighbors":15,"dimensions":6,"k":6,"created_by":"claude-code"}'
```

Other ways to set k: `"k_per_layer":[...24 values...]`, or `"k_auto":"elbow"`, `"silhouette"`
or `"levels"` (the suggestion each method makes per layer, named in the version).

More UMAP settings (DESIGN.md E3): `"min_dist"` (0.1 by default) and `"metric"` (`euclidean`,
`cosine`, `correlation` or `manhattan`), or each layer's own in `"per_layer":[{"n_neighbors":15,
"dimensions":6,"min_dist":0.1,"metric":"euclidean"}, ...24...]` with `"sources"` saying where each
came from (`form`, `table`, `preview`, `preview held out`). Only a search's settings read as
tuned; settings chosen on held-out previews mark the lens's validation selection-biased.

**What the lens is built on** (`"source"`, DESIGN.md `#attention-nodes`): `residual_stream` (the
default: the token's state after each layer), `expert_output` (what the experts write at each
layer) or `attention_write` (what attention writes at each layer: the layer's output, less the
output of the layer before, less the experts' write; before layer 0, the read token's embedding
row). The last is worked out from the two columns every capture stores, at the read token only
(`token_position` 1), and needs the model's files for layer 0. Every later job works on such a
lens unchanged. In the observatory, a lens on attention's write with the same capture, read
position, filters and items as the lens in view is that lens's attention row (`/app`: the `attn`
field); the row's own "Build one" builds it with the viewed lens's settings, named
`<lens>-attention`:

```bash
curl -s -X POST http://localhost:8000/api/lenses -H "Content-Type: application/json" \
  -d '{"session_id":"SID","name":"NAME-attention","source":"attention_write","n_neighbors":15,"dimensions":6,"k":6,"created_by":"claude-code"}'
```

**The hold-out design** (DESIGN.md C4): the lens records it, and every later job on it (validate,
tune, routes, axes) uses it unless the request names another. When the build names none, the lens
takes the one its capture's set declared (`metadata.holdout`, kept in the session file), else
whole `scene` families when the items have them, else stratified folds. To set it:
`"holdout":{"family_field":"order","whole_families":true,"max_folds":12,"test_share":0.2}`.
Family folds beyond `max_folds` merge round-robin, each still holding out whole families.

**Which items.** The capture says what there is to choose from (its labels, steps, sources,
category fields, declared hold-out and item counts), and the backend its defaults, metrics and
ways to set k:

```bash
curl -s http://localhost:8000/api/captures/SID/lens-options
curl -s http://localhost:8000/api/lenses/methods
```

`"filters":{"labels":["a","b"],"steps":[1],"last_occurrence_only":true,"max_items":100}` narrows
the items, each part optional; `max_items` subsamples by class. `"seed"` (42) seeds every fit. A
small lens for trying settings, about 40 seconds with two job workers:

```bash
curl -s -X POST http://localhost:8000/api/lenses -H "Content-Type: application/json" \
  -d '{"session_id":"SID","name":"NAME","k":5,"filters":{"max_items":100},"seed":42,"created_by":"claude-code"}'
```

**Rebuild a lens with a change.** A lens's entry in OP-L3's list carries what built it: `settings`
(with `per_layer` and `sources`), `k_per_layer`, `site` (`source` and `token_position`), `filters`
and `holdout`. Send those back under a new name with the change. In the app: "Rebuild with…" on
the lens workshop's bench.

### OP-L2: Follow the job

```bash
curl -s http://localhost:8000/api/jobs/JOB_ID
```

`state` goes queued, running (with `progress`), done. A failure carries `error` and `log_tail`.
A 24-layer lens takes about a minute.

### OP-L3: List, open, choose a new k, save

```bash
curl -s http://localhost:8000/api/sessions/SID/lenses
curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/flows"
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/versions \
  -H "Content-Type: application/json" -d '{"k":5}'
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/save \
  -H "Content-Type: application/json" -d '{"version":"v2","keywords":["tank"]}'
```

A legacy schema opens through the same endpoints with `?legacy=true`. Saving freezes a
version and copies its records into `data/lenses/<session>/<name>/` in the repo.

**A narrowed view.** `flows`, `expert-flows` (any `rank`, and `rank=0` for all four), `fingerprint`
and `members` take `keep`: chosen values of designed axes as `axis:value|value;axis:value`, each
name percent-encoded. They then answer for the kept items alone (an item is kept when, on every
chosen axis, its value is among those chosen), in the whole lens's node names, axes and expert
order; the recipe says so (`narrowed`: the choice, `items` of `of`). The lens is not refitted.
An axis or a value the lens lacks is dropped; a choice with nothing left answers for the whole
lens.

```bash
curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/flows?keep=label:scuba"
curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/expert-flows?rank=0&keep=label:scuba%7Cseptic;register:casual"
```

### OP-L4: Validate a lens (held-out scores and the k profile; a job)

Folds follow the lens's hold-out design (OP-L1): whole families of its families field, or the
field given as `family_field` (`""` for none); without families they are stratified with
identical texts kept together, and marked weaker. A family is keyed by the first two parts of its name unless `whole_families` is
set. When a family holds more than one label, fold i can't hold out family i of every label
without training on the family's other items, so the folds hold out whole families grouped
across labels instead (the result says so), placed so that each class is about as common in
every fold as overall (`folds.balance` gives each fold's class shares and the worst gaps). Every
k from 2 to 10 is scored at every layer, with five decoys per axis for the axes analysis (OP-L10),
the same draw it scores. A 24-layer lens takes a few minutes.

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/validate \
  -H "Content-Type: application/json" -d '{"created_by":"claude-code"}'
curl -s http://localhost:8000/api/sessions/SID/lenses/NAME/validation
```

Once validated, `"k_auto":"heldout"` (OP-L3's versions call) takes each layer's k with the best
held-out AMI (the nodes that best match the classes; held-out accuracy keeps rising with k); it
is selection-biased, and the version says so. For an unbiased choice, tune the lens (OP-L7). Every build also records a self-check
(planted classes found, nothing found in noise) in the lens list. A validation also scores raw
space on the same folds and k (PCA-50 Ward and spectral, relevant neurons, the logistic
ceiling: `comparison` in the result), and `.../marks` then lists the items where the lens and
raw space group differently.

### OP-L5: A mass-mean lens (one contrast, A at -1 and B at +1; a job)

Validated on held-out scene families as it is built (the paper's algorithm). Its readings work
on any capture at its site.

```bash
curl -s -X POST http://localhost:8000/api/lenses/mass-mean -H "Content-Type: application/json" \
  -d '{"session_id":"SID","name":"NAME","label_a":"A","label_b":"B","token_position":1,"created_by":"claude-code"}'
curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/readings?target=OTHER_SID"
```

### OP-L6: Work out node details (a job)

For every node of the current version: the neurons whose values track membership, the logit lens
(the tokens the node's centre favours, and those it favours more than the layer's average item),
the surface check, and how much of the next layer's routing the nodes explain. For a mass-mean
lens: the axis against each next layer's router (against 1,000 random directions) and the tokens
each class's mean favours. Read on the CPU from the model's files, in about ten seconds a lens.

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/details \
  -H "Content-Type: application/json" -d '{"created_by":"claude-code"}'
curl -s http://localhost:8000/api/sessions/SID/lenses/NAME/details
```

The details join the node cards, the reports' evidence and the atlas entries.

### OP-L7: Tune a lens (settings and k per layer, honestly scored; a job)

A search over UMAP's settings and k at every layer, chosen by held-out AMI on selection folds and
scored on a test portion the search never sees (whole families per label when the items name
them, else a stratified share, marked weaker). Settings that fail the self-check drop out. The
job then builds the tuned lens (`NAME-tuned` unless `name` is given) with each layer's winning
settings and k as v1, and validates it. It draws `draws` test portions (default 5; disjoint, the
first exactly the single portion of earlier searches): the tuned lens comes from draw 1, and the
others repeat the search to give each layer's test scores a spread (`spread`: mean, lowest,
highest). The default grid is 9 settings (n_neighbors 5, 15, 50 × dimensions 3, 6, 12): 5 to 8
minutes a draw for 500 items with six workers, so 25 to 40 at five draws. The time divides by the
job workers (`tuning.workers` in `GET /api/lenses/methods`; `JOB_WORKERS` when the backend
starts): with two, the same search is about 17 minutes a draw, 83 at five. The backend's own
estimate is draws × settings × layers × folds × (0.005 × training items + 0.25) seconds, over the
workers. The CPU lane runs one job at a time, so builds queue behind it.

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/tune \
  -H "Content-Type: application/json" -d '{"target_axis":"label","family_field":"scene","created_by":"claude-code"}'
curl -s http://localhost:8000/api/sessions/SID/lenses/NAME-tuned/search
```

`search.json` holds every candidate's selection scores, each layer's winner and runners-up, the
test scores of the winner and of the lens it started from, and the raw groupings and ceiling on
the test portion; `draws` holds every draw and `spread` each score's range over them. Quote the
test scores with their spread: the tuned lens's own validation reuses items that chose its
settings. Advanced fields: `grid` (`n_neighbors`, `dimensions`, `min_dist` and `metric` lists, at
most 60 settings; without `metric` the search keeps the source lens's own), `k_min`/`k_max`,
`test_share`, `n_folds`, `whole_families`, `seed`, `draws`, `name`.

The smallest search, to try the route or compare two metrics on a small lens (two settings, one
draw, so no spread): about two minutes on 100 items with two workers, the tuned lens's build
and validation included.

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/tune \
  -H "Content-Type: application/json" \
  -d '{"target_axis":"label","grid":{"n_neighbors":[15],"dimensions":[6],"min_dist":[0.1],"metric":["euclidean","cosine"]},"draws":1,"created_by":"claude-code"}'
```

To add draws to a lens tuned before draws existed, re-score it (a job; nothing is built). It
repeats the stored search, refuses unless draw 1 reproduces the stored test portion and winners,
and keeps the earlier record as `search.single.json`:

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME-tuned/rescore \
  -H "Content-Type: application/json" -d '{"draws":5,"created_by":"claude-code"}'
```

### OP-L8: Read a capture through a lens (a job)

Places each item of a capture in a saved UMAP lens's space at every layer, with its 15 nearest
lens items; its node is their vote, worked out when the reading is served, so a new version (k)
re-votes without reading again. The lens's own items keep their nodes. The usual use is a step the
lens wasn't built on: a lens on friend/foe tick 1 reading tick 0 (`"filters":{"steps":[0]}`, the
lens's own capture by default); `target` reads another capture at the lens's site. A reading also
says how far out its items sit: in the residual stream, each item's distance to its nearest lens
items as a percentile of the lens's own, with a warning when a layer's median passes the 75th
(the lens reading outside the context it was built from). About 40 seconds for 500 items.

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/readings \
  -H "Content-Type: application/json" -d '{"filters":{"steps":[0]},"created_by":"claude-code"}'
curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/readings?key=KEY&rank=1"
```

The POST returns the reading's `key` (for example `b629b6c5-steps-0`); the lens list names every
reading under `readings`. The GET gives each item's node per layer with the winner's share of the
vote (null for the lens's own items), its percentile per layer, and its expert at `rank`. In the
app, Layers' tick control offers the reading for a step the lens doesn't cover.

### OP-L9: Pipes and hubs (a job; every build also does it)

A lens's expert pipelines, its hubs and the experts involved in each designed value, from all four
of each item's experts and their gate weights (DESIGN.md C7). A pipeline follows the bundle: from
every (layer, expert) that 5% of the items (10 at least) have among their four, toward the expert
the members weight most at each next layer, kept at three layers or more; it says whether it is
found again in both halves of the folds. A hub is an expert whose items arrive from two experts or
more, counted between items. The experts involved differ by mean weight beyond a permutation
threshold (whole families move together when each holds one value). Seconds. Lenses built before
routes existed need the POST once; legacy schemas' are worked out when asked.

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/routes \
  -H "Content-Type: application/json" -d '{"created_by":"claude-code"}'
curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/routes"
```

In the app: the Pipes and hubs tab, the pipeline chips in the expert chart's header (a pipeline
lights its chain and its members), the expert chart's "all" rank (every expert sized by the
weight its items give it), and the fingerprint's "the rest (by class)".

**Brought by attention** (DESIGN.md `#attention-experts`). The same job, and every build, also
writes `brought.json`: for every item and layer, the four experts the router would give it with
its own attention at that layer replaced by the mean over the lens's items, worked out on the CPU
from the stored states and the router's weights in the model's files (seconds; left out, with the
reason in the job's result, when the files are missing). The result's `brought` says whether it
was written. An expert's card in the observatory counts from it: of the items routed to the
expert at the rank in view, those for which it would not be their expert of that rank, and how
many of those would still have it among their four. At rank 1 that second number is nearly the
whole of the first: attention there mostly changes the order of an item's four experts. Items
whose worked-out routing differs from the captured one at a layer are listed under `apart` and
left out of the counts. The reports' evidence for an expert holds the same counts as facts.

```bash
curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/brought"
```

`summary.by_rank` gives, per rank, the share of item-and-layer pairs whose expert changes and the
share of those that keep it among their four; 404 means the lens has no record yet (POST its
routes) or is a legacy schema.

### OP-L10: The axes analysis (a job)

How many of the capture's designed attributes (every axis with two values or more) each technique
recovers at each layer, held out on the lens's folds (DESIGN.md C8): the UMAP lens (from its
validation, at the version's k and at each attribute's best k), raw Ward and spectral groupings, a
linear probe (the ceiling), the attributes' partial directions and their best principal component.
Each score is a held-out kappa; an attribute counts as recovered beyond the 95th percentile of the
technique's scores for five decoys, pooled over layers. A decoy's values are drawn in the
attribute's proportions within each label value, so reading the label alone earns an attribute
nothing; they go per family when the attribute is constant within families, else per text; the
label, and attributes it determines (`decoys.nested`), keep decoys in overall proportions. A
second, stricter line counts an attribute only at or above half the best kappa the linear probe
reaches for it at any layer (`recovered_strict`, `strict_limits`), since nearly every attribute
passes the decoys. Beside it: effective dimensionality, the partial axes' angles beside
the design's own correlations, and their independent directions, both against permuted design
rows. About a minute for 400 items. The UMAP rows need a validation made since decoys were added
(OP-L4 again on older lenses). For a set whose families sit in another field (single words:
`family`), pass it; `whole_families` keeps names of more than two parts whole. OP-L4, OP-L7 and
OP-L9 take the same two fields.

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/axes \
  -H "Content-Type: application/json" -d '{"family_field":"scene","created_by":"claude-code"}'
curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/axes"
```

On a set without families the decoys are random per item, so the decoys' line is low and the
linear techniques often pass it for every attribute: read the stricter count and the strengths
(the heatmap), not only the decoys' count. In the app: the lens workshop's Axes panel (Build's
`axes ▾` until it retires), with a Count selector for the two lines.

### OP-L11: Preview one layer (a job, in seconds)

Fit one layer with given settings and k before building all 24 (DESIGN.md E3): its points on the
layer's three main directions, its nodes at k, and AMI with every designed axis at every k; with
`"held_out":true`, held-out AMI and κ too, on family folds of the items a tune would select from.
No label-based score ever sees the test portion a later tune holds out, so that tune's test score
stays honest. It runs as a job in its own lane (pinned like a build, so it equals a build's layer):
about 10 s at 500 items, about 20 s held out.

```bash
curl -s -X POST http://localhost:8000/api/lenses/preview -H "Content-Type: application/json" \
  -d '{"session_id":"SID","layer":6,"settings":{"n_neighbors":15,"dimensions":6,"min_dist":0.1,"metric":"euclidean"},"k":8,"held_out":true,"created_by":"claude-code"}'
curl -s http://localhost:8000/api/lenses/previews/JOB_ID
```

A preview takes what the build it prepares would take, so that it equals that build's layer:
`source`, `token_position`, `filters`, `holdout` and `seed` (OP-L1), and `n_folds` (2 to 10, 5)
when held out. On 100 items of a capture, held out:

```bash
curl -s -X POST http://localhost:8000/api/lenses/preview -H "Content-Type: application/json" \
  -d '{"session_id":"SID","layer":12,"settings":{"n_neighbors":20,"dimensions":6,"min_dist":0.1,"metric":"euclidean"},"k":5,"filters":{"max_items":100},"held_out":true,"created_by":"claude-code"}'
```

To build with a previewed layer, put its settings in the build's `per_layer` at that layer, its k
in `k_per_layer`, and `preview` (or `preview held out`) in `sources` there; the other layers keep
`form`. A preview's job is cancelled like any job:

```bash
curl -s -X POST http://localhost:8000/api/jobs/JOB_ID/cancel
```

In the app: the lens workshop's New lens form › Preview a layer (its 3-D view coloured by node or
any axis, with exports), and "Use for L…" copies the settings and k into the form's per-layer
table. Build has the same until it retires.

### In the app: the lens workshop

The room at `/rooms/lens_workshop` (`/app` OP-1 opens it on a capture and a lens, with chosen
panels open) is these operations with forms and charts; it does nothing a route here doesn't.
On the left, the capture's lenses by approach (lenses with nodes, mass-mean axes, legacy schemas:
OP-L3's list); on the right, the bench for the chosen lens. Its panels, by their names in `/app`'s
`open` field:

| Panel | What it does | Operation |
|---|---|---|
| `build` | a new lens with nodes per layer: Basic, Advanced, the table per layer; "Rebuild with…" fills it from a lens | OP-L1 |
| `preview` | one layer before the build, beside the form | OP-L11 |
| `massmean` | a new lens of one mass-mean axis | OP-L5 |
| `compare` | held-out scores per layer for the capture's lenses on one chart (AMI, κ or accuracy, on any axis), with a tuned lens's test line and its source's on the same items; it warns when the lenses were held out differently or hold other items | OP-L4's results, lens by lens |
| `layers` | the layers at a glance: a small flat plot of each layer, a point in its node's colour or its own on the colour axis (`/app`'s `color`); on a validated lens, the layer's held-out κ under each plot; a click on a point opens the observatory at its node | the lens's points and flows, and its scores, read below; the click is `/app` OP-1 |
| `validation` | the held-out scores, the comparison with raw space, Validate | OP-L4 |
| `versions` | k per layer: the k profile to click, a row of suggestions, cut a version, save one | OP-L3 (a save queues reports) |
| `tune`, `tuning` | the search's form with its count and estimate; the search behind a tuned lens | OP-L7 |
| `axes` | the axes analysis | OP-L10 |
| `report` | the lens's cards | `/analyze` |
| `results` | a mass-mean lens's scores and its readings: each class's median and middle half along the axis per layer, for its own capture or any other | OP-L5, OP-L6 |

**The points the layers at a glance and the 3-D view draw.** Every item at every layer in the
lens's own space, on its three main directions, each layer turned to line up with the one before:

```bash
curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/trajectory"
```

It returns `layers`, `items` (each with its `probe_id`, `label` and `categories`), `points`
(`[item][layer]`, three numbers each) and `share` (per layer, the share of the embedding's spread
the three directions hold). Each item's node per layer is `assignments` in OP-L3's flows. The
turning means the first two numbers alone can hold little of a layer: the workshop draws each
layer on the two main directions of its own three, and says what share of the spread they keep.

**The number under each plot**, on a validated lens: how well the layer's nodes match an axis on
held-out items, κ at the version's k (`k_per_layer` in OP-L3's list), from OP-L4's validation. The
workshop scores the colour axis when the validation scored it (`axes` names those it scored),
else the first it scored. For a lens with one k at every layer (replace `K` and `AXIS`):

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/validation" | $PY -c "import json,sys; v=json.load(sys.stdin); print(list(v['axes'])); print({int(l): round(ks['K']['heldout']['AXIS']['kappa'], 2) for l, ks in v['layers'].items()})"
```

A tuned lens's own validation reuses items that chose its settings: quote its search's test scores
(OP-L7), as the workshop's line under the plots says.

A lens with nodes opens in the observatory from the bench (`/app` OP-1 with `workspace:
"observatory"`). Build (`/build`) holds the same forms until it retires.

### OP-L12: The network of latent space (no job; worked out when asked)

OP-L9's reading made of the lens's own nodes in place of its experts (DESIGN.md C7). A cluster
pipeline (CP1, ...) is a chain of nodes over three layers or more that a group of items (5% of the
lens, 10 at least) stays in, followed toward the node most of its members go to next; it says
whether both halves of the folds find it again, and reads its members against the expert pipelines
(the share that keeps each, beside all items' share). A cluster hub (CH1, ...) is a node whose
items arrive from several nodes of the layer before (two effective sources at least, the strongest
fifteen kept). A cluster meeting (CM1, ...) is a node that cluster pipelines run into from two
nodes or more, whether or not the hub rule keeps it: the merging counterpart of a split point.
Nothing is stored: it follows the version's nodes, so a new k (OP-L3) has its own network, and
`version` asks for another's.

```bash
curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/network"
```

In the app: the observatory's Pipes and hubs tab lists the cluster pipelines, hubs and meetings
beside the experts'; a cluster pipeline lights its chain and its members (`sel: "pipe:CP1"`,
`/app`). Its card is `network` (`/analyze`).

### Reports

LLM-written cards on the lens, its k profile, its pipes and hubs, its network of latent space,
nodes, experts, routes and split points, every number checked: `/analyze`. Saving a version writes
its first reports on its own.

## Legacy schemas

### OP-S1: List a session's schemas

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && \
curl -s http://localhost:8000/api/probes/sessions/SESSION_ID/clusterings | $PY -m json.tool
```

### OP-S2: Archive a schema

Moves it to `clusterings/_archive/<name>_<time>/`: gone from the lists, and back with a `mv`.

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && \
curl -s -X POST http://localhost:8000/api/probes/sessions/SESSION_ID/clusterings/SCHEMA_NAME/archive | $PY -m json.tool
```

### OP-S3: Delete a schema

Permanent. Refused (409, `schema_has_invested_data`) while it holds reports or written
descriptions; `?force=true` overrides, only when nothing of value lives in it. Lake data is never
deleted without Andrew's OK.

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && \
curl -s -X DELETE "http://localhost:8000/api/probes/sessions/SESSION_ID/clusterings/SCHEMA_NAME" | $PY -m json.tool
```

## Troubleshooting

- **409 on a build:** a lens of that name exists in the session, or is being built (the reply
  names the job). Pick another name.
- **400 on a build:** the name breaks the rule above, or a setting is out of range (the reply says
  which).
- **A job failed:** `GET /api/jobs/JOB_ID` carries `error` and the log's tail (`log_tail`). Jobs run
  in their own processes and outlive a backend restart.
- **No validation, marks or k advisor:** they need OP-L4 first.
- **Legacy schema 404:** OP-S1 lists what exists; archived schemas are left out.

## Important rules

- **Build lenses, not schemas.** A lens build is a job: the reply comes at once, OP-L2 follows it.
- **Versions are cut, not refitted:** a new k is a new draft version of the same fit (OP-L3).
- **Saving freezes a version** and writes its records and atlas entries into the repo, then
  queues its reports (25 calls on the Claude subscription by default; `"analysis_budget": 0`
  for none).
- **Never delete lake data without Andrew's OK**, a legacy schema included.
