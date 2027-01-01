---
name: cluster
description: Build lenses (background jobs; UMAP or PCA, grouped by Ward, spectral or k-means; k per layer, a new k without a refit, validation, tuning, node details, mass-mean axes, lenses of designed values by mass-mean or logistic regression, save), compare approaches on one capture, and look after legacy clustering schemas
---

# Lenses

A lens groups a capture's items at one site (a token position in the residual stream), layer by
layer (DESIGN.md C). Every layer is fitted once: a reduction (UMAP, 6-D unless told otherwise, or
PCA), then a grouping (a Ward tree unless told otherwise, or spectral or k-means groups). k can
differ per layer and can change later without a refit, and the build runs as a background job. A
lens lives in `data/lake/<session>/lenses/<name>/`; saving a version copies its records and its
atlas entries (`nodes.json`) into `data/lenses/<session>/<name>/` in the repo, and queues its
reports (`/analyze`).

**Three approaches, each kept to hand.** A lens with nodes says which items sit together at each
layer, found without the labels; its kind is its reduction and its grouping (OP-L1, "Another kind
of lens"). A mass-mean lens says where each item sits along one designed contrast (OP-L5). A lens
of designed values is told one designed axis and fits a direction for each of its values, by
mass-mean or by logistic regression: its nodes are those values, and each item is answered by a
fit that did not see it (OP-L13). Which of them suits a set is found by trying: the worked example
near the end builds one of each on the same items and compares them. Every operation here takes a
lens with nodes of any kind unless it says otherwise, and a lens's entry in OP-L3's list says what
it answers (`answers`).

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
  reduction:      umap         # or pca (then components: 50, in place of the two lines below)
  dimensions:     6            # UMAP dimensions
  n_neighbors:    15           # UMAP neighbours
  grouping:       ward         # or spectral (grouping_neighbors: 15), or kmeans
  k:              6            # per layer; or k_per_layer, or k_auto (elbow, silhouette; levels with Ward)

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
or `"levels"` (the suggestion each method makes per layer, named in the version; `levels` reads a
merge tree, so it goes with Ward alone).

More UMAP settings (DESIGN.md E3): `"min_dist"` (0.1 by default) and `"metric"` (`euclidean`,
`cosine`, `correlation` or `manhattan`), or each layer's own in `"per_layer":[{"n_neighbors":15,
"dimensions":6,"min_dist":0.1,"metric":"euclidean"}, ...24...]` with `"sources"` saying where each
came from (`form`, `table`, `preview`, `preview held out`). Only a search's settings read as
tuned; settings chosen on held-out previews mark the lens's validation selection-biased.

**Another kind of lens** (DESIGN.md `#lenses`). A lens with nodes is a reduction and a grouping,
each named in the build; left out, they are UMAP and Ward. Any reduction goes with any grouping.

| Field | Values | What the lens can be read for |
|---|---|---|
| `reduction` | `umap`, with `n_neighbors`, `dimensions`, `min_dist`, `metric` | who is near whom; distances between far groups mean little, and another seed lays a layer out differently |
| | `pca`, with `components` (2 to 200; 50 when left out) | the layer along its main directions of variance, each neuron standardized; distances mean the same across the space, and every run gives the same lens |
| `grouping` | `ward` | a merge tree: every k is a cut of it, its clear levels can suggest k, and every run gives the same groups |
| | `spectral`, with `grouping_neighbors` (2 to 200; 15 when left out) | k-means on the first eigenvectors of a nearest-neighbour graph: groups that follow the items' neighbourhoods, whatever their shape |
| | `kmeans` | round groups around their centres, from ten starts at each k |

```bash
curl -s -X POST http://localhost:8000/api/lenses -H "Content-Type: application/json" \
  -d '{"session_id":"SID","name":"NAME","reduction":"pca","components":20,"grouping":"kmeans","k":5,"filters":{"max_items":100},"created_by":"claude-code"}'
```

What differs from a UMAP lens with Ward:
- **One reduction's settings at a time.** A PCA build takes `components` and none of UMAP's four;
  a request that mixes them is refused (422) with the reason, and so is `grouping_neighbors` for a
  grouping other than spectral. A layer keeps at most one component fewer than its items. Each
  layer's own settings go in `per_layer` as `{"reduction":"pca","components":20}`.
- **A grouping without a tree keeps its groups for k from 1 to 20,** worked out at the build, so
  a new k is still a new version with no refit (OP-L3). A k above 20 and `"k_auto":"levels"` are
  refused with the reason; `elbow` and `silhouette` work for every grouping.
- **Seeds.** PCA with Ward has no chance in it: the same lens on every run, and its validation has
  no agreement across seeds to report. Spectral and k-means start from the build's `seed`.
- **Time.** A PCA layer is fitted in a fraction of a UMAP layer's time: under 10 seconds for a
  24-layer lens of 100 items with two job workers, beside 30 to 40. On 499 items: 15 to 20
  seconds for a PCA lens with any grouping; a UMAP lens about one minute with spectral groups and
  two with k-means.

The backend lists both, with every setting's range and starting value, what a search tries for
each reduction (OP-L7) and each grouping's top k:

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/lenses/methods | $PY -c "
import json, sys
m = json.load(sys.stdin)
for r in m['reductions']:
    print(r['id'], '| seeded:', r['seeded'], '| settings:', r['settings'])
    print('    a search tries:', r['search'], '| seconds per fit:', r['seconds_per_fit'])
for g in m['groupings']:
    print(g['id'], '| tree:', g['tree'], '| seeded:', g['seeded'], '| top k:', g['k_max'], '| settings:', g['settings'])"
```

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
category fields, declared hold-out and item counts), and the backend its defaults, reductions,
groupings and ways to set k:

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
A 24-layer UMAP lens takes about a minute; a PCA lens is quicker (OP-L1).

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

**What the list says of each lens.** `kind` (`umap`, `pca`, `mass_mean` or `designed_values`),
`settings` (with its `reduction`, that reduction's settings, its `grouping` and, for spectral,
`grouping_neighbors`; empty for a mass-mean lens, which has a `contrast` and nothing to set, and
for a lens of designed values, which has `fitted_on`: its axis, values and method),
`k_per_layer`, `validation.best` (its best layer's held-out scores) and `answers`, which is what
to ask in place of testing a lens's kind:

| `answers` | True or filled when |
|---|---|
| `nodes`, `flows` | it groups its items at every layer: every lens but a mass-mean axis |
| `places` | another capture can be read through it, item by item (OP-L8): a lens that found its own nodes |
| `versions` | a new k is a new version with no refit: `k_max` is the largest k it takes (its item count with a tree, else 20), and `levels` whether its grouping's tree can suggest k. Null for a mass-mean axis and for a lens of designed values (its nodes are its values) |
| `position` | it reads any capture as a position on one contrast: a mass-mean axis |
| `values` | its nodes are the values of one designed axis: `axis`, `values` (node `C0` is the first, at every layer) and `method`. Null for every other lens |
| `supervised` | it was fitted on the designed values: a mass-mean axis and a lens of designed values. Such a lens has no cards, no marks against raw space and no axes analysis, which ask what a lens finds without the labels |
| `seeded` | another seed could give another lens (UMAP, spectral, k-means), so agreement across seeds says something |

**A new k for a lens without a tree** (spectral or k-means) is cut from the groups it kept, for
any k up to 20, by hand, per layer, or by `elbow` or `silhouette`. It refuses the rest (400) and
says why:

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/versions \
  -H "Content-Type: application/json" -d '{"k":7}'
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/versions \
  -H "Content-Type: application/json" -d '{"k_auto":"levels"}'
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/versions \
  -H "Content-Type: application/json" -d '{"k":21}'
```

The first makes a draft version at once. The second answers, for a k-means lens, "levels are the
clear levels of a merge tree, and a K-means grouping has none: choose elbow or silhouette, or a k
(Ward has a tree)"; the third, "k 21 is above 20: a K-means grouping has no tree to cut, so a lens
keeps its groups for k up to 20 (Ward answers any k)".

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
the same draw it scores. A 24-layer lens takes a few minutes (on 499 items with two job workers:
one to two for a PCA lens, three for a UMAP lens).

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

**For a lens of any kind.** A held-out item takes the node its 15 nearest training items vote
for, in the lens's own space, whatever made the nodes: so the scores of a UMAP lens, a PCA lens
and their groupings compare, on the same folds. Two things differ by kind:
- `seeds` (how many seeds each layer was fitted with: 3) and each k's `seed_ari` (how far the
  groups agree across them) are null for a lens with no seed in it (`answers.seeded` false: PCA
  with Ward). The other measures are all there.
- `raw_pca` names the PCA under the raw-space lines: `exact` since 2026-12-27, the same on every
  run; `approximate` for a validation made before (its numbers stay until it is validated again).
  A search's record, the axes analysis and `.../marks` carry the same word.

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

A search over the settings of the lens's own reduction and k at every layer, keeping the lens's
grouping, chosen by held-out AMI on selection folds and scored on a test portion the search never
sees (whole families per label when the items name them, else a stratified share, marked weaker).
Settings that fail the self-check drop out. The job then builds the tuned lens (`NAME-tuned`
unless `name` is given) with each layer's winning settings and k as v1, and validates it. It draws
`draws` test portions (default 5; disjoint, the first exactly the single portion of earlier
searches): the tuned lens comes from draw 1, and the others repeat the search to give each layer's
test scores a spread (`spread`: mean, lowest, highest). A UMAP lens's default grid is 9 settings
(n_neighbors 5, 15, 50 × dimensions 3, 6, 12): 5 to 8 minutes a draw for 500 items with six
workers, so 25 to 40 at five draws. The time divides by the job workers (`tuning.workers` in `GET
/api/lenses/methods`; `JOB_WORKERS` when the backend starts): with two, the same search is about
17 minutes a draw, 83 at five. A PCA lens's default grid is 4 settings (components 10, 20, 50,
100), and each fit is far quicker. The backend's own estimate is draws × settings × layers × folds
× (a × training items + b) seconds, over the workers, with a and b the reduction's
`seconds_per_fit` in the methods list (UMAP 0.005 and 0.25; PCA 0.0013 and 0.1). Measured on 499
items with two workers, a PCA lens's default search at five draws took about four minutes to
search and under seven with the tuned lens's build and validation: less than half its estimate.
The CPU lane runs
one job at a time, so builds queue behind it.

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/tune \
  -H "Content-Type: application/json" -d '{"target_axis":"label","family_field":"scene","created_by":"claude-code"}'
curl -s http://localhost:8000/api/sessions/SID/lenses/NAME-tuned/search
```

`search.json` holds every candidate's selection scores, each layer's winner and runners-up, the
test scores of the winner and of the lens it started from, and the raw groupings and ceiling on
the test portion; `draws` holds every draw and `spread` each score's range over them. Quote the
test scores with their spread: the tuned lens's own validation reuses items that chose its
settings. Advanced fields: `grid` (lists of the lens's own reduction's settings, at most 60
settings in all: a UMAP lens's `n_neighbors`, `dimensions`, `min_dist` and `metric`, and without
`metric` the search keeps the source lens's own; a PCA lens's `components`), `k_min`/`k_max`,
`test_share`, `n_folds`, `whole_families`, `seed`, `draws`, `name`. Another reduction's settings
in `grid` are refused (400) with the reason, not dropped.

The record also says what kind of lens was searched: `grid` holds the lists tried, each entry of
`configs` and each winner's `settings` name their `reduction`, and `grouping` is the grouping the
tuned lens kept, as an object: `{"grouping": "kmeans", "grouping_neighbors": null}` (a record
made before 2026-12-27 has none: Ward).

The smallest search, to try the route or compare two metrics on a small lens (two settings, one
draw, so no spread): about two minutes on 100 items with two workers, the tuned lens's build
and validation included.

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/tune \
  -H "Content-Type: application/json" \
  -d '{"target_axis":"label","grid":{"n_neighbors":[15],"dimensions":[6],"min_dist":[0.1],"metric":["euclidean","cosine"]},"draws":1,"created_by":"claude-code"}'
```

The same for a PCA lens, over two numbers of components (under a minute on 100 items with two
workers), and what its record says it searched and kept:

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME/tune \
  -H "Content-Type: application/json" \
  -d '{"target_axis":"label","grid":{"components":[10,20]},"draws":1,"created_by":"claude-code"}'
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/sessions/SID/lenses/NAME-tuned/search | $PY -c "
import json, sys
s = json.load(sys.stdin)
print('grid:', s['grid'], '| grouping kept:', s.get('grouping'), '| raw-space PCA:', s['raw_pca'])
for w in s['winners']:
    print('L%d' % w['layer'], w['settings'], 'k', w['k'], '| test kappa', w['test']['kappa'])"
```

A search made before groupings could be chosen has no `grouping` in its record (the line prints
`None`): it kept Ward.

To add draws to a lens tuned before draws existed, re-score it (a job; nothing is built). It
repeats the stored search, refuses unless draw 1 reproduces the stored test portion and winners,
and keeps the earlier record as `search.single.json`:

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME-tuned/rescore \
  -H "Content-Type: application/json" -d '{"draws":5,"created_by":"claude-code"}'
```

### OP-L8: Read a capture through a lens (a job)

Places each item of a capture in the space of a lens with nodes (`answers.places`: UMAP or PCA,
whatever its grouping) at every layer, with its 15 nearest lens items; its node is their vote,
worked out when the reading is served, so a new version (k) re-votes without reading again. The
lens's own items keep their nodes. The usual use is a step the lens wasn't built on: a lens on
friend/foe tick 1 reading tick 0 (`"filters":{"steps":[0]}`, the lens's own capture by default);
`target` reads another capture at the lens's site. A reading also says how far out its items sit:
in the residual stream, each item's distance to its nearest lens items as a percentile of the
lens's own, with a warning when a layer's median passes the 75th (the lens reading outside the
context it was built from). About 40 seconds for 500 items.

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
recovers at each layer, held out on the lens's folds (DESIGN.md C8): the lens's own nodes,
whatever made them (from its validation, at the version's k and at each attribute's best k), raw
Ward and spectral groupings, a linear probe (the ceiling), the attributes' partial directions and
their best principal component. Each score is a held-out kappa; an attribute counts as recovered
beyond the 95th percentile of the technique's scores for five decoys, pooled over layers. A
decoy's values are drawn in the attribute's proportions within each label value, so reading the
label alone earns an attribute nothing; they go per family when the attribute is constant within
families, else per text; the label, and attributes it determines (`decoys.nested`), keep decoys in
overall proportions. A second, stricter line counts an attribute only at or above half the best
kappa the linear probe reaches for it at any layer (`recovered_strict`, `strict_limits`), since
nearly every attribute passes the decoys. Beside it: effective dimensionality, the partial axes'
angles beside the design's own correlations, and their independent directions, both against
permuted design rows. About a minute for 400 items. The lens's own rows are `nodes` in the result
(`at_k`, `best_k`, `thresholds`, `decoys`), counted in `recovered` and `recovered_strict` as
`nodes_at_k` and `nodes_best_k` beside the five techniques; until 2026-12-27 the three names were
`umap`, `umap_at_k` and `umap_best_k`. Without a validation `nodes` is null; without its decoys (a
validation made before they were added: OP-L4 again) the two counts are left out. `raw_pca` names
the PCA under the raw groupings (OP-L4). For a set whose families sit in another field (single
words: `family`), pass it; `whole_families` keeps names of more than two parts whole. OP-L4, OP-L7
and OP-L9 take the same two fields.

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

Fit one layer with given settings and k before building all 24 (DESIGN.md E3), on either reduction
and with any grouping: its points on the layer's three main directions, its nodes at k, and AMI
with every designed axis at every k; with `"held_out":true`, held-out AMI and κ too, on family
folds of the items a tune would select from. No label-based score ever sees the test portion a
later tune holds out, so that tune's test score stays honest. It runs as a job in its own lane
(pinned like a build, so it equals a build's layer): about 10 s at 500 items, about 20 s held out.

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

**Another approach on the same layer.** `settings` holds one reduction's settings and names it
(`reduction`; left out, UMAP), and the grouping goes beside `settings` as in a build (`grouping`,
and `grouping_neighbors` for spectral). A PCA preview with k-means groups, held out, in about a
second on 100 items:

```bash
curl -s -X POST http://localhost:8000/api/lenses/preview -H "Content-Type: application/json" \
  -d '{"session_id":"SID","layer":12,"settings":{"reduction":"pca","components":20},"grouping":"kmeans","k":5,"filters":{"max_items":100},"held_out":true,"created_by":"claude-code"}'
```

A preview shows no k that a lens built from it could not hold: above 20 is refused for a grouping
without a tree (422, with the reason). Its result names what it fitted (`settings`, `grouping`),
so previews of two approaches on one layer compare by their scores at each k (`in_sample`, and
`heldout` when asked).

To build with a previewed layer, put its settings in the build's `per_layer` at that layer, its k
in `k_per_layer`, and `preview` (or `preview held out`) in `sources` there; the other layers keep
`form`. Every layer of a lens has the lens's own reduction and grouping: a layer previewed on
another approach is built as a lens of that approach. A preview's job is cancelled like any job:

```bash
curl -s -X POST http://localhost:8000/api/jobs/JOB_ID/cancel
```

In the app: the lens workshop's New lens form › Preview a layer (its 3-D view coloured by node or
any axis, with exports), and "Use for L…" copies the settings and k into the form's per-layer
table. Build has the same until it retires.

### In the app: the lens workshop

The room at `/rooms/lens_workshop` (`/app` OP-1 opens it on a capture and a lens, with chosen
panels open) is these operations with forms and charts; it does nothing a route here doesn't. On
the left, the capture's lenses by approach (lenses with nodes, each with its kind beside its name;
mass-mean axes; lenses of designed values, each with its method; legacy schemas: OP-L3's list); on
the right, the bench for the chosen lens. Its
panels, by their names in `/app`'s `open` field:

| Panel | What it does | Operation |
|---|---|---|
| `build` | a new lens with nodes per layer: Basic (a reduction with its settings, a grouping with k), Advanced, the table per layer; "Rebuild with…" fills it from a lens | OP-L1 |
| `preview` | one layer before the build, beside the form, with its own switches to try another reduction or grouping on it | OP-L11 |
| `massmean` | a new lens of one mass-mean axis | OP-L5 |
| `values` | a new lens of designed values: an axis of the capture, its values with their items (a chip each, switched off to leave one out), the method, a name that follows them | OP-L13 |
| `compare` | held-out scores per layer for the capture's lenses on one chart (AMI, κ or accuracy, on any axis), with a tuned lens's test line and its source's on the same items; a lens of designed values has a line on the axis it was fitted on only, named "fitted on the values"; it warns when the lenses were held out differently or hold other items | OP-L4's results, lens by lens |
| `layers` | the layers at a glance: a small flat plot of each layer, a point in its node's colour or its own on the colour axis (`/app`'s `color`); on a validated lens, the layer's held-out κ under each plot; a click on a point opens the observatory at its node | the lens's points and flows, and its scores, read below; the click is `/app` OP-1 |
| `validation` | the held-out scores, the comparison with raw space, Validate | OP-L4 |
| `versions` | k per layer: the k profile to click, a row of suggestions, cut a version, save one | OP-L3 (a save queues reports) |
| `tune`, `tuning` | the search's form over the lens's own reduction, with its count and estimate; the search behind a tuned lens | OP-L7 |
| `axes` | the axes analysis | OP-L10 |
| `report` | the lens's cards | `/analyze` |
| `results` | a mass-mean lens's scores and its readings: each class's median and middle half along the axis per layer, for its own capture or any other. For a lens of designed values: its held-out scores per layer, its answers value by value at a layer, and any capture read on one value's direction | OP-L5, OP-L6, OP-L13 |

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

A lens with nodes, or of designed values, opens in the observatory from the bench (`/app` OP-1
with `workspace: "observatory"`). Build (`/build`) holds the same forms until it retires, but for
the form of designed values, which only the workshop has.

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

### OP-L13: A lens of designed values (a direction for each value of one axis; a job)

The lens is told the design. From the items' values on one designed axis (the label, or a field of
their categories) it fits, at every layer, one direction for each value; an item's position on a
direction is how far it sits toward that value, and the lens answers with the value the item sits
highest on. A node is one value (`C0` the first, the same nodes at every layer), so the lens has
flows and opens wherever a lens with nodes opens. Two methods fit the directions:

- `mass_mean`: each value's items against all the other items, the two-value lens's contrast
  (OP-L5) once per value: the value's mean sits at +1, the others' at -1.
- `logistic`: logistic regression on the standardized states, the model behind a validation's
  ceiling (OP-L4); a position is its score for the value.

On 499 items, 24 layers and two job workers a build's job took 8 to 29 seconds for mass-mean (its
fits 2) and 20 for logistic regression on five values (its fits 14); a lens is 1 to 2 MB.

**No item is answered by a fit that saw it.** The items are split into the folds the capture's
other lenses are validated on (OP-L4's rules, the same seed), and each item's positions, its node
and its place in the 3-D view come from the fit on the other folds. So the lens is validated as it
is built, and its flows show what a held-out linear read of each layer gives, not the design
handed back. The directions fitted on all the items are kept for reading everything else.

**1. What there is to fit on:** each designed axis with its values and their items (among the
items the default filters keep), and the two methods with the limits (2 to 20 values, 10 items a
value or more, 4,095 items at most).

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/captures/SID/lens-options | $PY -c "import json, sys; [print(axis, values) for axis, values in json.load(sys.stdin)['designed_axes'].items()]"
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/lenses/methods | $PY -c "import json, sys; print(json.dumps(json.load(sys.stdin)['designed_values'], indent=1))"
```

**2. Build it.** Replace `SID`, `NAME`, `AXIS` (`label`, or a categories field) and `METHOD`
(`mass_mean` or `logistic`). The reply carries the `job_id` (OP-L2 follows it).

```bash
curl -s -X POST http://localhost:8000/api/lenses/designed-values -H "Content-Type: application/json" \
  -d '{"session_id":"SID","name":"NAME","axis":"AXIS","method":"METHOD","created_by":"claude-code"}'
```

Other fields: `values` (a list: some of the axis's values; the lens then holds those values' items
alone, and they are how such a lens chooses its items), `token_position` (1), `filters` (OP-L1's:
`max_items` subsamples a large capture by class), `family_field` and `whole_families` (OP-L4's),
`n_folds` (5, used when the items name no families) and `seed` (42, the capture's other lenses'
folds: change it and the scores no longer sit on their footing).

A request that cannot be built is refused at once (400), in words, and nothing is queued: an axis
or a value the items do not have, fewer than 10 items of a value, more than 20 values, folds that
would hide a value from a fit. One value alone, for example (`VALUE` one of the axis's):

```bash
curl -s -X POST http://localhost:8000/api/lenses/designed-values -H "Content-Type: application/json" \
  -d '{"session_id":"SID","name":"NAME","axis":"AXIS","method":"METHOD","values":["VALUE"],"created_by":"claude-code"}'
```

answers "1 value of 'label'; a lens of designed values takes 2 to 20 (name the ones to take in
`values`)".

**3. What it found.** Its entry in the list (what it was fitted on, and its best layer), then the
held-out κ of every layer on its own axis:

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/sessions/SID/lenses | $PY -c "
import json, sys
l = next(l for l in json.load(sys.stdin) if l['name'] == 'NAME' and not l['legacy'])
print(l['kind'], l['fitted_on'], l['n_items'], 'items'); print(l['validation']['folds']['kind']); print('best:', l['validation']['best'])"
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/sessions/SID/lenses/NAME/validation | $PY -c "
import json, sys
v = json.load(sys.stdin); axis, k = v['fitted_on']['axis'], str(len(v['fitted_on']['values']))
row = [v['layers'][layer][k]['heldout'][axis]['kappa'] for layer in sorted(v['layers'], key=int)]
print(axis, ' '.join('%.2f' % x for x in row)); print('mean over the layers: %.3f' % (sum(row) / len(row)))"
```

Each layer of the validation also holds `confusion` (a row per true value, a column per answer,
in the order of `fitted_on.values`) and `agreement` (the answers' AMI with every designed axis).
The entry is in the shape a lens with nodes has at one k, the number of values, so OP-L3's
`flows` (with `keep`), `expert-flows`, `fingerprint` and `members`, OP-L9, OP-L12, the points
under "In the app" and OP-L6 read it as they read any lens with nodes.

**4. Any capture's positions, at once** (no job): each item's position on every value's direction
at every layer, and the value it sits highest on. The lens's own items are read by the fits that
did not see them (`held_out` true); every other item, and another capture at the lens's site, by
the fit on all of them.

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s "http://localhost:8000/api/sessions/SID/lenses/NAME/readings?target=OTHER_SID" | $PY -c "
import json, sys
r = json.load(sys.stdin); print(r['values'], len(r['items']), 'items,', sum(i['held_out'] for i in r['items']), 'held out')
print('item 0 at the last layer:', [round(x, 2) for x in r['positions'][0][-1]], '->', r['values'][r['answers'][0][-1]])"
```

`positions` is `[item][layer][value]` and `answers` `[item][layer]` (an index into `values`).

**What such a lens is not asked,** each refused (400) with its reason: a new k (OP-L3: its nodes
are its values), Validate (OP-L4: it is validated when it is built), a search (OP-L7: no settings
to tune), a reading by POST (OP-L8: GET its readings), the axes analysis (OP-L10: it asks what a
lens finds without the labels), the marks (OP-L4: the lens reads raw space itself, so there is no
raw grouping to mark it against), and every card (`/analyze`: cards are for lenses whose nodes
were found without the labels). Saving it (OP-L3) copies its records and queues no reports.

**Reading it beside the others.** Its κ is for a lens that was given the labels: what a linear
read of the layer gives, every answer held out. A lens with nodes found its groups without them.
On the same items and folds the two lines compare as numbers, and the gap says how much the nodes
give up by pressing a layer into k groups, not which lens is better. The logistic line is the
ceiling a validation records on those folds (equal at every layer on the tank capture, where the
mass-mean line sits 0.11 under it and the six kinds of lens with nodes, as built, 0.27 to 0.33
under). It also reads an axis the nodes do not follow: there the register reads 0.57 by
mass-mean, and 0.08 to 0.17 from the nodes.

In the app: the workshop's `values` form and such a lens's `results` panel (below), and the
observatory, where a node's card and hover name its value.

### Worked example: three approaches on one capture

Which approach suits a set is found by trying. This builds a small lens of each on one capture,
validates them and puts their held-out scores side by side: two lenses with nodes (PCA with
k-means groups, UMAP with spectral groups), a mass-mean axis, and a lens of designed values on the
label. About two and a half minutes with two job workers, on 100 items; leave `"filters"` out for
the whole capture (about six minutes on 499 items). Replace `SID`; `NAME`, a short stem (the
lenses are `NAME-pca-kmeans`, `NAME-spectral`, `NAME-axis` and `NAME-values`); and `A` and `B`,
two of the capture's labels.

**1. What there is to choose from:** the capture's labels (for `A` and `B`) and its other axes.
The reductions and groupings are in OP-L1's list.

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/captures/SID/lens-options | $PY -c "import json, sys; o = json.load(sys.stdin); print(o['labels']); print(o['category_fields'])"
```

**2. Build the four.** Each reply carries its `job_id` (OP-L2 follows it); they run one after
another. The axis is built on all the items of its two labels, and validated as it is built. The
lens of designed values (OP-L13) takes the same 100 items as the two with nodes, and is validated
as it is built too, on the folds their validations use.

```bash
curl -s -X POST http://localhost:8000/api/lenses -H "Content-Type: application/json" \
  -d '{"session_id":"SID","name":"NAME-pca-kmeans","reduction":"pca","components":20,"grouping":"kmeans","k":5,"filters":{"max_items":100},"created_by":"claude-code"}'
curl -s -X POST http://localhost:8000/api/lenses -H "Content-Type: application/json" \
  -d '{"session_id":"SID","name":"NAME-spectral","grouping":"spectral","grouping_neighbors":15,"k":5,"filters":{"max_items":100},"created_by":"claude-code"}'
curl -s -X POST http://localhost:8000/api/lenses/mass-mean -H "Content-Type: application/json" \
  -d '{"session_id":"SID","name":"NAME-axis","label_a":"A","label_b":"B","token_position":1,"created_by":"claude-code"}'
curl -s -X POST http://localhost:8000/api/lenses/designed-values -H "Content-Type: application/json" \
  -d '{"session_id":"SID","name":"NAME-values","axis":"label","method":"mass_mean","filters":{"max_items":100},"created_by":"claude-code"}'
```

**3. Validate the two with nodes** (OP-L4), once their builds are done:

```bash
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME-pca-kmeans/validate \
  -H "Content-Type: application/json" -d '{"created_by":"claude-code"}'
curl -s -X POST http://localhost:8000/api/sessions/SID/lenses/NAME-spectral/validate \
  -H "Content-Type: application/json" -d '{"created_by":"claude-code"}'
```

**4. Side by side:** every lens of the capture with its kind, its items and its best layer's
held-out scores.

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/sessions/SID/lenses | $PY -c "
import json, sys
for l in json.load(sys.stdin):
    if l['legacy']:
        continue
    s, best = l['settings'], (l['validation'] or {}).get('best') or {}
    told = l['answers']['values']
    kind = 'mass-mean, %s to %s' % (l['contrast']['label_a'], l['contrast']['label_b']) if l['answers']['position'] else '%s on %s, %d values' % (told['method'], told['axis'], len(told['values'])) if told else '%s, %s' % (s['reduction'], s['grouping'])
    print('%-28s %-32s %4d items | best L%s: kappa %s, accuracy %s' % (l['name'], kind, l['n_items'], best.get('layer'), best.get('kappa'), best.get('accuracy')))"
```

**5. Layer by layer,** for the validated lenses with nodes and the lenses of designed values: the
held-out κ of each layer's nodes at the lens's own k, on the first axis its validation scored (for
a lens of designed values, the one axis it was fitted on).

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && $PY -c "
import json, urllib.request
base = 'http://localhost:8000/api/sessions/SID/lenses'
get = lambda path: json.load(urllib.request.urlopen(base + path))
for l in get(''):
    if l['legacy'] or not l['answers']['nodes'] or not l['validation']:
        continue
    v = get('/' + l['name'] + '/validation')
    axis = list(v['axes'])[0]
    row = [((v['layers'][layer].get(str(k)) or {}).get('heldout') or {}).get(axis, {}).get('kappa') for layer, k in zip(sorted(v['layers'], key=int), l['k_per_layer'])]
    print('%-28s %4d items, %s%s' % (l['name'], l['n_items'], v['folds']['kind'], ', fitted on the values' if l['answers']['supervised'] else ''))
    print('   ', axis, ' '.join('  -- ' if x is None else '%5.2f' % x for x in row))"
```

**How to read it.**
- **Lines compare only on the same footing:** the same items, held out the same way (each row
  says both). The capture's larger lenses appear in the list too; a lens of 100 items is not
  ranked against one of 500. The workshop's Compare panel draws step 5 and warns of both
  (`/app` OP-1 with `"open": ["compare"]`).
- **A mass-mean axis answers another question:** its scores are for telling its two labels
  apart along one direction (two classes, so an accuracy of a half is chance); a lens with nodes
  is scored over every value of the axis. The two numbers are not ranked against each other. To
  put a lens with nodes nearer the axis's footing, build it on those two labels alone
  (`"filters":{"labels":["A","B"]}`, k 2).
- **A lens of designed values was given the labels:** its row is what a linear read of each layer
  gives on its own axis, every answer held out, where a lens with nodes found its groups without
  them. On the same items and folds the gap between the two says how much the nodes give up, not
  which lens is better (OP-L13, "Reading it beside the others").
- **A step 5 cell reads `--`** when the lens's k at that layer is outside the 2 to 10 a
  validation scores.
- **One layer on another approach, before a build:** OP-L11's preview takes a reduction and a
  grouping of its own.

Then, on whichever lens the comparison favours: its own k per layer (OP-L3), a search of its
reduction's settings (OP-L7), the axes analysis (OP-L10), node details (OP-L6), a reading of
another capture through it (OP-L8); for the axis, each item's position on it (OP-L5); for the lens
of designed values, any capture's positions on each value's direction (OP-L13).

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
- **422 on a build or a preview:** the request mixes two reductions' settings, sends
  `grouping_neighbors` to a grouping without a graph, or asks a grouping without a tree for a k
  above 20 or for `levels`; `detail` names the field and gives the reason.
- **A job failed:** `GET /api/jobs/JOB_ID` carries `error` and the log's tail (`log_tail`). Jobs run
  in their own processes and outlive a backend restart.
- **No validation, marks or k advisor:** they need OP-L4 first.
- **Legacy schema 404:** OP-S1 lists what exists; archived schemas are left out.

## Important rules

- **Build lenses, not schemas.** A lens build is a job: the reply comes at once, OP-L2 follows it.
- **Versions are cut, not refitted:** a new k is a new draft version of the same fit (OP-L3), for
  every grouping; one without a tree takes k up to 20.
- **Ask a lens what it answers** (`answers` in OP-L3's list), never which kind it is: a job that
  works on one lens with nodes works on all of them.
- **Saving freezes a version** and writes its records and atlas entries into the repo, then
  queues its reports (25 calls on the Claude subscription by default; `"analysis_budget": 0`
  for none).
- **Never delete lake data without Andrew's OK**, a legacy schema included.
