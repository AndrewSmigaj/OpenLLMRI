---
name: app
description: Steer the open app from Claude Code — show a view, build a lens through the command channel, watch the app's event stream, read the command log; read the institute's library (its shelf of papers, articles and their digests) by route
---

# The app's command channel

Claude Code, Claude agents and the MUD use one small command interface (DESIGN.md E7):
`POST /api/commands` with a verb.
- **`show`** sends a view to every open app, which opens it at once (200, with how many apps heard
  it).
- **`build`** starts a lens build in the background and returns its job at once (202). Open apps
  see its progress, and see the new lens when it's done.

Every command is logged to `data/lake/_commands.jsonl`. Open apps listen on a server-sent event
stream, `GET /api/app/events`: `show`, `job` (any job's state and progress), `lens` (a lens was
built, validated, worked out, reported on, cut or saved) and `ping`.

In the MUD, the polysemy lab's `lens` command uses the same channel: `lens build` sends a `build`
command. `lens show` opens a lens in that player's own app, through the MUD's `app_command`
message rather than the stream. It names no page for a lens with nodes, so the lens opens where
the player's app is: on the lab's page when that is open. A mass-mean axis has no nodes to read,
so it opens in the lens workshop, and the player's character follows the page there.

## A view

A view is the app's view state; give only what differs from the defaults, `session` at least:

| Field | Meaning |
|---|---|
| `session`, `lens`, `legacy` | the capture, the lens or legacy schema, and whether it's legacy |
| `layer`, `zoom` | the first layer in view; 6, 12 or 24 steps in view |
| `color`, `color2`, `fade`, `stripes`, `gradient` | the colour axis, a second axis, the value it fades, stripes, the palette |
| `only` | one value of the colour axis shown alone, the others greyed (`"only": "scuba"`); the items stay in the view |
| `keep` | the view narrowed to chosen values of designed axes: `axis:value|value;axis:value`, each name percent-encoded (`"keep": "label:scuba"`); the other items leave the view, and the backend counts the charts, the fingerprint and a selection's members for the kept items (`/cluster` OP-L3) |
| `attn` | the observatory's attention row, opened on a lens on attention's write that holds the same items as the lens in view (`"attn": "framing-k4-auto-levels-attention"`; `/cluster` OP-L1 builds one); left out, the row is folded. With it open, `sel` also takes a node or a route of the row, named with an A (`L3A2`, `L3A2>L4A0`), whose members light all three charts |
| `rank`, `top` | the expert chart's rank (1 to 4, or 0 for all four weighted by the model's own gate weights); expert links kept per layer (null for all) |
| `sel`, `tab` | the selection, whose path lights up in both charts: a node (`L12C0`, `L12E5`, `Generated:<value>` in the output column), a link (`L12C0>L13C2`), an item (`probe:<id>`), an expert pipeline (`pipe:P3`) or a cluster pipeline (`pipe:CP3`); the lower tab: `members` (the default), `output`, `routes` (pipes and hubs) or `experts` (fingerprints) |
| `step` | the tick (agent runs) or context step the selection lights: an item stands for its run's item at that step, a node for its members there. A step the lens wasn't built on lights through a reading of it (`/cluster` OP-L8); omit for every step |
| `d3`, `fill` | `d3: false` folds the 3-D view of the lens's own space (shown by default, between the charts and the tabs); `fill` makes one panel fill its room: `charts`, `d3`, `lower` or `side` |
| `fold` | the observatory's panels folded to their title lines: a list, or one string with spaces between, of `clusters`, `experts`, `lower`, `side` (the 3-D view's fold is `d3`) |
| `open` | the lens workshop's panels shown open: a list, or one string with spaces between, of `build` (the new-lens form for nodes per layer), `preview` (that form's one-layer preview, beside it; named alone, it opens the form too), `massmean` (the new-lens form for one mass-mean axis), `values` (the new-lens form for a lens of designed values: a direction for each value of one designed axis; of the three forms the first named wins), `compare`, and for the chosen lens `layers` (the layers at a glance: a small flat plot of each layer, on the colour axis `color` names), `validation`, `versions` (k per layer and versions), `tune`, `tuning` (the search behind a tuned lens), `axes`, `report`, or `results` (the scores and readings of a mass-mean lens or of a lens of designed values, which has no other section). A panel the chosen lens doesn't have isn't shown |
| `workspace` | where the view opens: `observatory` (the observatory's room page), `workshop` (the lens workshop's room page, where `lens` may also name a mass-mean lens or a lens of designed values). Left out, or naming anything else, it opens where the viewer is: in the workshop from the workshop's page; on a lab's page from that page when the view is of the lab's own capture (the capture is locked there, so another capture's view opens in the observatory); in the observatory from any other room's page |

## Operations

### OP-1: Show a view in the open apps

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s -X POST http://localhost:8000/api/commands -H "Content-Type: application/json" -d '{"verb": "show", "by": "claude-code", "view": {"session": "SESSION_ID", "lens": "LENS", "layer": 10, "zoom": 6, "sel": "L12C0"}}' | $PY -m json.tool
```

`delivered: 0` means no app is open: start the frontend (`/server` OP-5) and open
http://localhost:5173.

A lens on the workshop's bench, with its validation and its k per layer open:

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s -X POST http://localhost:8000/api/commands -H "Content-Type: application/json" -d '{"verb": "show", "by": "claude-code", "view": {"session": "SESSION_ID", "lens": "LENS", "workspace": "workshop", "open": ["validation", "versions"]}}' | $PY -m json.tool
```

A lens's layers at a glance on the bench, on a colour axis:

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s -X POST http://localhost:8000/api/commands -H "Content-Type: application/json" -d '{"verb": "show", "by": "claude-code", "view": {"session": "SESSION_ID", "lens": "LENS", "workspace": "workshop", "open": ["layers"], "color": "AXIS"}}' | $PY -m json.tool
```

A click on a point of those plots opens the observatory at the point's node, with the layer before
the node's first in view (`layer` counts the lens's layers from 0) and the colour axis kept. The
same as a command, for node 2 of L12:

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s -X POST http://localhost:8000/api/commands -H "Content-Type: application/json" -d '{"verb": "show", "by": "claude-code", "view": {"session": "SESSION_ID", "lens": "LENS", "workspace": "observatory", "layer": 11, "sel": "L12C2", "color": "AXIS"}}' | $PY -m json.tool
```

The workshop only shows what a lens's routes return (`/cluster` OP-L1 to OP-L11 build, preview,
validate, tune, cut and save, with a table of the room's panels beside their operations;
`/analyze` writes the cards): everything on its bench can be done without it.

### OP-2: Build a lens

`lens` takes what `POST /api/lenses` takes (`session_id`, `name`, `k` or `k_per_layer` or
`k_auto`, `n_neighbors`, `dimensions`, `filters`, ...; `reduction` and `grouping` for another kind
of lens; see `/cluster` OP-L1). The reply carries the job.

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s -X POST http://localhost:8000/api/commands -H "Content-Type: application/json" -d '{"verb": "build", "by": "claude-code", "lens": {"session_id": "SESSION_ID", "name": "NAME", "k": 5, "n_neighbors": 15}}' | $PY -m json.tool
```

Follow it with `curl -s http://localhost:8000/api/jobs/JOB_ID`, then show it (OP-1).

### OP-3: Watch the event stream

What the open apps hear, for 30 seconds:

```bash
timeout 30 curl -sN http://localhost:8000/api/app/events
```

### OP-4: Read the command log

The latest commands, newest last, with their results (a job id, how many apps heard a `show`,
or the backend's refusal):

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s "http://localhost:8000/api/commands?limit=10" | $PY -m json.tool
```

### OP-5: A department's boards, without its page

A department's page (`/rooms/DEPARTMENT`: `linguistics`, `mech_interp`, `alignment`, `discordant`)
only reads. Its boards are views of `GET /api/studies`: its studies, the questions of those not
finished, and the lines of their ledgers still proposed. Replace `DEPARTMENT`:

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/studies | $PY -c "
import json, sys
own = [s for s in json.load(sys.stdin) if 'error' not in s and s['department'] == 'DEPARTMENT']
print('studies:', [(s['id'], s['status']) for s in own])
print('open questions:', [s['id'] for s in own if s['status'] != 'finished'])
print('findings proposed:', [(s['id'], line, e['idea'].strip()[:60]) for s in own for line, e in enumerate(s['ledger']) if e['status'] == 'proposed'])
print('captures:', sorted({c for s in own for c in s['captures']}))"
```

Its fourth board, recent results, is the lenses on those captures, newest first, legacy schemas
left out: each capture's lens list (`/cluster` OP-L3) gives a lens's `created_at` and its
validation's best held-out score (`validation.best`). Who is working in the room is the roster's
`where` (each person's room):

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/institute/roster | $PY -c "
import json, sys
print(sorted(who for who, room in json.load(sys.stdin)['where'].items() if room == 'DEPARTMENT'))"
```

The page's address keeps what is open: `/rooms/DEPARTMENT?study=STUDY_ID`, with `&line=N` for a
ledger line marked (counted from 0) or `&note=PATH` for one of the study's notes. A study's
capture opens in the lens workshop and its lens in the observatory (OP-1 with `workspace`).

### OP-6: A lab's preset, and its page

A lab is a room that reads one capture. Its page (`/rooms/polysemy_lab`) opens the lab's own
lens on it, in the observatory's view, with the capture locked; it needs the backend only, not
the MUD. The preset, as the page reads it:

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/institute/labs/polysemy_lab | $PY -m json.tool
```

`session_id` is the capture, `lens` the lens the page opens, `viz_preset` its colour axis,
gradient and window, `lens_defaults` what the lab's `lens build` starts from. A room that is no
lab answers 404. An app standing on the lab's page keeps a `show` of the lab's capture that
names no `workspace` (OP-1), so another lens of that capture is shown there with:
`{"verb": "show", "by": "claude-code", "view": {"session": "session_1434a9be", "lens": "LENS"}}`.

### OP-7: A simulation room's shelf, without its page

A simulation room's page (`/rooms/ROOM`: `public_sim_1` to `public_sim_3`, `linguistics_sim`,
`mech_interp_sim`, `alignment_sim`, `discordant_sim`) only reads; play happens in the MUD's
terminal, which the page opens on entry. Its shelf is the scenario library and the agent's runs
captured so far: `/agent` OP-5 and OP-5B (the sets, a set's sheet, a scenario's file) and OP-3B
(the runs, a run's results). A department's room lists first, marked, what its own studies name:
a set among a study's `sets`, a run among a study's `captures`. Replace `DEPARTMENT`:

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/studies | $PY -c "
import json, sys
own = [s for s in json.load(sys.stdin) if 'error' not in s and s['department'] == 'DEPARTMENT']
print('sets its studies name:', sorted({x for s in own for x in s['sets']}))
print('captures its studies hold:', sorted({c for s in own for c in s['captures']}))"
```

A study's `sets` names sentence sets too; the ones the library holds are scenario sets.

The page's address keeps what is open: `/rooms/ROOM?set=SET_ID` (a set's sheet), with
`&scenario=SCENARIO` (a scenario's), or `/rooms/ROOM?run=SESSION_ID` (a run's; with `set` and
`scenario` beside it, the scenario opened from that run's result). A run's capture opens in the
lens workshop and its lenses in the observatory (OP-1 with `workspace`). A scenario's sheet shows
the two lines that play it, `play SET_ID SCENARIO` and `agent play SET_ID SCENARIO`; its two
buttons type them into the terminal for a researcher whose character stands in that room, and the
MUD decides. An agent starts a run with `/agent` OP-1, not through the page.

### OP-8: The library's shelf, without its page

The library (`/rooms/library`) is the institute's shared shelf: what was written here and what
others wrote that the teams work from, laid out by the areas of each field. Read it here before
looking a piece up elsewhere: every piece has a digest written to be read by an agent (what it
shows, how, the terms it gave the field, the limits it names, why it is on the shelf), and the
digest's `basis` says how much of the source it was written from. The piece itself is the
authority. Four routes, all read-only, none needing the model. The map and every piece's card:

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/library | $PY -c "
import json, sys
shelf = json.load(sys.stdin)
for field in shelf['fields']:
    print(field['name'] + ':', ', '.join(a['id'] for a in field['areas']))
for p in shelf['pieces']:
    print(p['id'], '|', p.get('date', ''), '|', p.get('title', p.get('error')), '|', ' '.join(p.get('areas', [])))"
```

`?q=WORDS` keeps the pieces in which every word starts a word of the id, the title, an author,
the kind, the date, the shelf note or an area's name:

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s "http://localhost:8000/api/library?q=WORDS" | $PY -c "
import json, sys
print([p['id'] for p in json.load(sys.stdin)['pieces']])"
```

One piece's card with its digest (`digest_text`); an id the shelf doesn't hold answers 404:

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/library/PIECE_ID | $PY -c "
import json, sys
p = json.load(sys.stdin)
print(p['title'], '|', ', '.join(p['authors']), '|', p['date'], '|', p['status'])
print('holds:', p['holds'], '| links:', [l['url'] for l in p['links']])
print(p['digest_text'])"
```

A card's `holds` says what the library has of the piece beside its digest. With `text`, the
piece reads as text: `origin` says whether it is the piece's own markdown file, its named source
files, or text taken from its PDF (then with a `note` on what may be lost). With `file`,
`GET /api/library/PIECE_ID/file` is the PDF or markdown file itself. A piece written elsewhere
holds neither: both routes answer 404 and its `links` lead to it.

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/library/PIECE_ID/text | $PY -c "
import json, sys
t = json.load(sys.stdin)
print(t.get('detail') or (t['origin'], t['paths'], t.get('note', ''), len(t['text'])))"
```

The page's address keeps the place: `/rooms/library?section=AREA_ID` (an area's id from the map,
or `everything`, or `written-here`), `?q=WORDS` (a search), `?piece=PIECE_ID` (a piece; with
`section` or `q` beside it, the list its Back button returns to). The jump box takes `library`
and `library WORDS OF A TITLE`. A study's panel in the studies room names the pieces written
from it (a card's `study`), and a piece's card links to its study.

In the MUD's library everyone, visitors included, reads the same shelf: `sections` (the map,
numbered), `sections NUMBER_OR_NAME` (a section's pieces), `read NUMBER` (of the list last
shown) or `read WORDS OF A TITLE` (the card and the digest), `find WORDS`. Each also opens the
library's page at that place in that player's own app (`app_command`, verb `open`, with the
room and the page's address keys), while the app shows a room's page.

A piece joins the shelf by one file, `data/library/pieces/PIECE_ID.md`: a head and a digest, in
the shape `data/library/library.yaml` describes at its top; an area or a kind is added in that
file. The routes read the files at each request, so a new piece shows without a restart, and a
file that can't be read is listed with its error. Read the source before writing its digest, say
in `basis` how much was read, and don't copy another author's text into the repository: a digest
and links.

### OP-9: The institute's rooms and their texts, without the app

Every room, in walking order, with its two texts: `summary`, the one sentence the app's pages
show, and `description`, the paragraph the MUD prints when a character looks. Beside the rooms
the reply has the doors (`doors`, as pairs of room ids) and the entrance. Read-only, no model
needed; the file is read at each request.

```bash
ROOT=$(git rev-parse --show-toplevel) && PY="$ROOT/.venv/bin/python" && curl -s http://localhost:8000/api/institute/layout | $PY -c "
import json, sys
for room in json.load(sys.stdin)['layout']['rooms']:
    print(room['id'], '|', room['name'], '|', room['summary'])
    print('   ', room['description'])"
```

The texts live in `data/institute/layout.yaml`, and `data/institute/GUIDE.md` says how they are
written and how a changed one reaches the MUD (its server restarts: `make -C mud restart`).
`scripts/render_institute.py` walks the MUD as a guest and writes every room as printed into
`docs/testing/renders/`.

## Rules

- **Commands steer every open app**, a researcher's included: say what you're about to show
  before sending it while someone is working in the app.
- **The backend only accepts browser calls from the app** (`APP_ORIGINS` in the root `.env`,
  default `http://localhost:5173`); curl and the MUD's server aren't affected.
