# Slice 2, capture and jobs: the plan

Related: docs/architecture/plan.md (the roadmap: "Then", the register of known problems, "Jobs"),
docs/design/design.md ("Data and records"), docs/scratchpad/slice_2_plan.md (the October draft this
plan replaces), docs/demo-labelling.md (the vocabulary capture, set aside; the graphics card's
queue), `.claude/skills/probe`, `agent`, `server`, `app`, `cluster`

**Status: approved on 2027-01-02; the build has begun (run log `docs/slice-2.md`).** Andrew
answered its cards that day: the MUD's address is built with hosting, later (L101); the leftovers
go, the six pictures included (L102); and, after asking which programs hold the graphics card
(L100; what was found is under "The graphics card" below), the go-ahead (L103): one try at
loading the model, then the build. The try was made and the model did not load, so the plan
stands as written: built without the model, its checks with the model in one sitting on his word.
The design is written below ("Designed"); it asks for three more places to be opened (card L104).

## Context

Slice 2 is the first of the slices after the new app [ORDER-7]. Its parts were decided on
2026-10-11 (the answers recorded as L19.1 to L19.5): every capture records how it was made
[DATA-10]; captures, agent runs and generation run as background jobs, one at a time, inside the
backend where the model is loaded [DATA-8]; sentence sets capture more positions [DATA-7]; an agent
run's items keep the tick's observation as their text [DATA-9]; the MUD's address is entered in the
app [MUD-19] (moved to hosting by his answer of 2027-01-02, L101); the leftovers go [DATA-13]. The builder (slice 3) comes after it, because it captures
each new set as a job [ORDER-8].

The October draft was written before the new app, before the model-free backend and before the
jobs' lanes grew. Its facts were read again at the source on 2027-01-02:

- **A sentence capture still holds the whole server.** The route runs its loop on the server's own
  loop and answers only when the capture ends (`api/routers/probes.py:238-362`); nothing else is
  answered meanwhile. Agent runs already hand their model calls to a thread
  (`services/agent/actions.py:88-100`), so the server answers during a run.
- **Nothing stops a sentence capture from starting beside an agent run.** Both use one set of
  hooks (`services/probes/capture_orchestrator.py:36-52`); a finish or an abort on either removes
  them for both. Agent runs refuse a second run (`api/routers/agent.py:92-98`); that is the only
  guard.
- **What a capture does not record.** A sentence capture's session file has no pinned date, no
  decoding settings, no extra site and no hash of its set's file
  (`services/probes/session_manager.py:105-121`). Neither kind records the token ids it ran on, the
  model-identity line, the code's commit or who started it. A lens on an extra site records a
  number, not what the site is (`schemas/residual_stream.py:28`).
- **An aborted session never says so on disk** (`session_manager.py:300-307`), and one session
  file that is not JSON, met first, fails the whole capture list (`probes.py:102-118`).
- **The writer reads each file back and writes it again at every flush**
  (`core/parquet_writer.py:71-91`), every 1,000 rows. A capture stores 24 rows an item in each of
  its two large files, so 3,000 words means about 72 rewrites of each file. From the 861-word
  capture's 119 MB a file, that is roughly 15 GB read and 15 GB written again for each of the two
  (my arithmetic, not measured). The vocabulary set would be the first capture to feel it.
- **Every reader takes a capture's files by their single names** (`services/lenses/data.py`,
  `options.py`, `view.py`, `api/routers/probes.py`), and nothing reads a capture in progress.
- **The jobs' scheduler starts every job as a worker process** (`services/jobs/scheduler.py`); its
  lanes are `cpu`, `llm` and `preview`; a comment in `kinds.py` names this slice for the GPU lane.
- **The MUD's address is fixed at start** in both the backend (`api/config.py:15`) and the app
  (`hooks/useEvennia.ts:24`).
- **The app starts no capture.** Captures are started by Claude through the skills and by the
  MUD's `agent play`; the app's one capture function has no caller.
- **The parity references are still in the lake:** `session_a644abd9` (500 items) and
  `session_d06b9886` (its ten-item parity capture of 2026-10-06).

**The graphics card.** The model takes 14.3 GB of the card's 16, and since 2026-12-26 other
programs have held about 3 GB of it, so the model has not been loaded, and the vocabulary capture
is set aside until Andrew says. This plan is shaped around that: **everything is built and tested
without the model**, against a stand-in for it, and the checks that need the real model are
gathered into **one sitting, run only on Andrew's word**. If he says so then, the vocabulary
capture runs in that sitting as the first real capture job, recorded and written the new way.

**Looked at again on 2027-01-02 (Andrew's question on L100).** No session holds the card: nobody
held or waited for its lock, and no Linux program was on it. The Windows desktop held 2,734 MiB of
the card's 16,303 (the program that draws the desktop and NVIDIA's overlay claim the most, then
browser windows and other desktop programs). And the paragraph above overstates what is known: the
model's load was never tried on 2026-12-26. The run gave up on arithmetic of mine (the card's size
less 14.3 GB), the model had loaded many times before with the desktop open, and Windows can move
the desktop's share off the card when another program asks for the room. So "cannot be loaded" is
an estimate. Card L103 asks for one try at loading it. **If the model loads,** nothing in the
steps changes but when the checks with the model run: each of the sitting's checks runs when its
part is built (the model loaded for the check and taken off again, on the word L103 gives), and
step 9 becomes the last of them and the vocabulary capture's offer. **If it does not,** the plan
stands as written. The notes are in `docs/demo-labelling.md` (the entry of 2027-01-02).

**The try (2027-01-02).** The model did not load. Windows had 7.7 GB of free memory before the
load; it fell to 274 MB within 35 seconds as WSL read the model's files (they sit in WSL's file
cache, and WSL grows by that much on the Windows side). The try's guard stopped the load at 41
seconds, with 252 of the loader's 411 weight entries in. The card took about 12.4 GB beside the
desktop's 2.6 and gave no error; whether the whole model fits is still untested. So the plan
stands as written. The sitting of step 9 needs about 14 GB of free memory on the Windows side (an
estimate), and it counts a load as good only when every part of the model is on the card: the
loader puts on the CPU what it judges the card can't hold, without an error. The measurements are
in the run log (`docs/slice-2.md`, the entry of 10:08).

## What changes for someone using the software

1. A capture is started and answered at once with its job; the app and every route keep answering
   while it runs; its progress shows with the other jobs; it can be cancelled, and a stopped one
   can be taken up where it stopped.
2. Only one thing uses the model at a time: a capture asked for during an agent run waits its
   turn.
3. Every capture says how it was made, and holds the exact tokens of every pass, so a pass can be
   run again and compared.
4. A sentence capture can keep named places in the message, every position (asked for on
   purpose, with its size said first), and places in the generated text. A lens says which place
   it reads, by name.
5. An agent run's item shows what the agent saw on that tick; the whole conversation is one click
   away. The item list of the largest run shrinks from about 40 MB.
6. A capture that failed, was cancelled or was cut off says so, in the list and on disk.
7. The listed leftovers are gone.

The app gains no capture form: that comes with the builder [ORDER-8].

## Steps

Part A needs no model. Each step ends with its check, a commit and the run log ticked.

| # | Step | Ends with |
|---|---|---|
| 0 | Reading and design | the exact fields of the recipe and of the token-id file; how a place is named and how a lens names the place it reads; the jobs' requests and replies. Written into this plan as a section "Designed"; shown to Andrew first if it changes what this plan says |
| 1 | What a capture records [DATA-10] | the recipe in every new session file (model and its files' hash, library versions, template hash, model-identity line, pinned date, decoding, seed, places, token sets, the set's file and hash, carrier, scaffold and intervention as "none", the code's commit, who started it, the job); `sequences.parquet` with one row a pass (its run, step, token ids, prompt length); every record pointing at its pass; records read back keep their turn, scenario and capture type |
| 2 | The writer | each flush writes a part; when a capture ends the parts are streamed into the one file readers know, and removed; a capture cut off keeps its whole parts |
| 3 | The GPU lane and the sentence capture as a job [DATA-8] | a `gpu` lane with one slot, run on one thread inside the backend; `capture_sentences` as a job (the route answers 202 with the job and the session's id); cancel between items; taking a stopped capture up again; a session file that always says how its capture ended; a broken session file skipped; the CPU lane starts nothing while the model loads |
| 4 | Agent runs and generation as jobs [DATA-8, DATA-9] | `agent_run` and `generate` on the lane; the start, stop and resume routes keep their requests and replies, so the MUD is not opened; new agent items keep the observation as their text; the item list carries the system prompt once a run; a route that gives one pass's conversation back as text |
| 5 | More positions [DATA-7] | named places in the message; every position, opt-in, after a reply that says the size and the free disk; places in the generated text and the answer's first token; a lens chooses its place by name, and older captures read as before |
| 6 | The app | capture jobs in the jobs menu with the lens jobs; the capture list follows a finished capture; the lens workshop's build form lists a capture's places; the observatory's member list shows the observation with the conversation behind one click. Pictures before and after |
| 7 | The leftovers [DATA-13] | the list below, approved whole on 2027-01-02 (L102), the six pictures included |
| 8 | Skills and documents | `/probe`, `/agent`, `/server`, `/app` and `/cluster` with each command run as written; PROBES.md, PIPELINE.md, CLAUDE.md, the README; the design, the roadmap, the requirements; the pages |

Part B needs the model, and runs **only when Andrew says**.

| # | Step | Ends with |
|---|---|---|
| 9 | The sitting | one load of the model; the checks listed under "Verification"; if Andrew says so, the vocabulary capture as the first real job; the backend put back without the model |
| 10 | Where the signal is [LENS-30] | the tank calibration set captured at every position (about 4 GB, said before it starts); a mass-mean axis fitted at each position and layer, scored held out; a map of positions by layers from a committed script; a findings note. No new view in the app |
| 11 | The report and the records | `docs/testing/reports/slice-2.md`; the register's lines; the pages |

## Designed (step 0, 2027-01-02)

Written from the code as it is (the capture service, the writer, the session store, the jobs'
scheduler, store and worker, both routers, the agent loop and its actions, the lens code that
reads a capture). Every name here is mine and can change.

### What changes in this plan (for Andrew's yes: card L104)

The steps stand. Three places the steps need were left out of "What it opens":

| Place | Which step needs it | What changes there |
|---|---|---|
| `backend/src/schemas/` (the four record files: tokens, routing, embedding, residual stream) | 1 | two new columns on the records, and the three vector records keeping their turn, scenario and capture type when read back (the plan's step 1 says both; its list named `api/schemas.py` only) |
| `backend/src/services/experiments/token_filters.py` (one function, `pick_last_occurrence`) | 4 | it groups an agent run's items by their text. Once an item's text is the tick's observation, two ticks with the same observation would be taken for one; it has to group by the pass |
| `backend/src/api/app_events.py` (one list and three lines) | 6 | a `capture` event when a capture job ends, beside today's `lens` event, so the app and an agent watching the stream hear of it |

Nothing in them is built until he says so. Steps 2 and 3 and the recipe's own file do not touch
them.

### 1. The recipe

One object, `recipe`, in the session file (`data/lake/_sessions/<id>.json`), written when the
session is made, by `services/probes/recipe.py`, for sentence and agent captures alike. A
session file without it reads as "not recorded".

| Field | Holds |
|---|---|
| `schema_version` | 1 |
| `model` | `name`; `dir`; `dtype` (float16); `files`: each file of the model's folder with its size, the small files with their sha256 and each weights file with the sha256 of its table of tensors (names, types, shapes, offsets); `files_hash`: one sha256 over that list |
| `libraries` | the versions of python, torch, transformers, tokenizers, safetensors, numpy, pyarrow |
| `prompt` | `format` (the chat template's hash, as today); `model_identity` (the line an agent run sends; "the template's own" for a sentence capture); `pin_date`; `date_rendered` (the date the template showed: the pinned one, or the day of the capture); `developer_message_sha256` (agent runs; the text is in the tick log once a run, as today) |
| `decoding` | `generate`, `max_new_tokens`, `do_sample`, `temperature`, `top_p`, `seed`, `forced_final` |
| `places` | every place the capture keeps, in the order kept: `name`, `kind` (target, context, text, generated word, answer, every position), its `text` when it has one, and for the target its rule (the word's last occurrence, a split word at its last token; every occurrence in the turn for an agent run) |
| `token_sets` | the request's sets of tokens whose next-token scores are kept, or null |
| `set` | a sentence set: its name, file and sha256; a scenario set: each `set@version` played and each scenario file's hash |
| `carrier` | the set's own `metadata.carrier`, or null |
| `scaffold`, `intervention` | "none" (slices 8 and 11 fill them) |
| `code` | the commit, and whether the tree had changes |
| `started_by`, `job` | who asked (the request's `created_by`), and the job's id |

**The model's files' hash is not a hash of the weights' bytes.** Hashing 13.8 GB at every
capture's start reads the model's files once more, which takes about a minute and is what ran
Windows out of memory on 2027-01-02. The recipe identifies the files by name, size, the small
files' contents and each weights file's table of tensors. A full hash can be added to the recipe
by a command of its own, run once; it is not in this slice.

### 2. The token ids of every pass: `sequences.parquet`

One row for each pass through the model that a capture keeps states from, written by
`services/probes/sequences.py` through the same writer as the other files.

| Column | Holds |
|---|---|
| `pass_index` | int, from 0, in capture order; goes on when a session is taken up again |
| `run` | an agent run: `<scenario>#<n>`; a sentence run: its sequence id; else null |
| `step` | an agent run: the tick; a sentence capture: the item's place in its set |
| `token_ids` | the whole sequence the pass ran on (the prompt, and what was generated when the pass covers it) |
| `prompt_tokens` | how many of them are the prompt |
| `places_json` | the places found in this pass that belong to the pass and not to one item: each name with its absolute positions |
| `created_at` | when the pass ran |

The key is called `pass_index` because `sequence_id` is already a column of `tokens.parquet` (a
sentence run's id).

**Every record points at its pass.** `tokens.parquet` gains `pass_index`. The three vector files
gain `abs_position`: the state's absolute position in its pass's tokens (lost today for
everything but the target). Both are null on the seventeen captures there are; nothing is
written into those.

### 3. Places: how one is named, and how a lens names the one it reads

`token_position` keeps today's meaning, so every lens, every reader and the bit-for-bit
comparison with older captures stay as they are: 1 is the target word, 0 the context word, and
2 upward are the other positions kept, in the order kept. What is new is that each kept state
also says where it sat (`abs_position`), and the recipe and each pass say what each place is
called.

A place is named by a short string (`services/probes/sites.py` reads it):

| Name | Means | Needs |
|---|---|---|
| `target` | the target word (today's site; the default) | any capture |
| `context` | the context word | a capture that kept one |
| `<name>`, `<name>[i]` | a named text in the message: its last token, or its token i | a capture that kept that text (the request's `places: [{name, text}]`; `capture_static_substring` stays and is the place `static`) |
| `target-2`, `target+1` | so many tokens before or after the target | an every-position capture |
| `end`, `end-1` | the message's last token (the end marker), or so many before it | an every-position capture, or a named text there |
| `answer` | the first token of the answer | a capture that generated and kept it |
| `generated:<word>` | a word's last occurrence in the generated text | a capture that generated and kept it |
| `extra[i]` | an older capture's kept position `2 + i`, whose name was not recorded | an older capture |

A lens's site gains `place` (a name from the table) beside `source` and `token_position`. A
build that names a place reads each item at that place: by `abs_position` on a capture of this
slice, by `token_position` on an older one (`target`, `context`, `extra[i]`). An item that lacks
the place is left out, and the build says how many. The lens list and the lens's own page say
the place in words, with the text it sits on ("the carrier's last token, `?`"). A lens built
before this slice has no `place` and reads as it does today.

- **Named texts** are kept whole, as today's one extra text is, the target included when it sits
  inside the text; so an older carrier capture and a new one hold the same rows.
- **Every position** is opt-in (`every_position: true`), for sentence captures: every position
  from the message's first token to the prompt's last, each written once. Asked without
  `confirm_size: true`, the route starts nothing and answers with the rows and bytes it would
  write (tokens counted with the real tokenizer) and the free disk.
- **After generation starts** (`keep_answer: true`, `generated_words: [...]`): the capture's pass
  runs over the prompt and the generated tokens together, as an agent run's pass already does,
  and the states kept there are marked `generation`. Without them the pass stays on the prompt
  alone, as today, so a capture that asks for neither is unchanged bit for bit.

### 4. The writer

`BatchWriter.flush` writes one part, `<file>.parts/part-00000.parquet` and upward (written under
a temporary name and renamed, so a part is whole or absent), and never reads the file back.
`close` streams the file that is there (a session taken up again) and then the parts, in order,
into one new file with the columns of all of them, a row group at a time, renames it over the
file, and removes the parts. A capture that was cut off keeps its parts; the same streaming,
called on the session's folder, makes the one file from them (taking a session up again and the
session list's "cut off" state both use it).

**One thing changes for a capture that is running:** its four files appear when it ends, where
today they grow at every flush. An agent run is followed through its tick log and its results
file, which are written as now. Step 2 checks every reader of a running capture's files
(`api/routers/probes.py` reads `tokens.parquet` for a session's details) and, where one is
found, has it read the parts too.

### 5. The lane that runs inside the backend

- `LANES` gains `gpu: 1`. A job kind gains `where`: `worker` (a process of its own, as every kind
  is today) or `backend`. The scheduler keeps its one list and its one tick; a queued job of a
  `backend` kind is handed to `services/jobs/lane.py`, which runs it on a thread of the backend
  with the loaded capture service, one at a time.
- A running job is stopped by its cancel flag, read between items or ticks; nothing is killed.
  The job records its own end (done, failed, cancelled), as a worker does.
- A backend restart ends the thread. At the next start the scheduler finds the job marked
  running with nothing running it, marks it interrupted, and the kind's own clean-up writes the
  same into the session file.
- The CPU lane starts nothing while the model is loading (the scheduler is given a function
  that says so; it does not import the API).
- A capture asked for while the backend has no model is refused at once (503, checked again
  today: the route answers 503 and makes no session).

**Session files always say how the capture ended.** States on disk: `active` (queued or
running), `completed`, `failed`, `cancelled`, `interrupted`; with `job`, `ended_at`, the counts
and the error. `abort_session`, which today changes memory only, writes the file. A session
file that can't be read is skipped by the list and named in the log.

### 6. The jobs' requests and replies

| Route | Request | Reply |
|---|---|---|
| `POST /api/probes/sentence-experiment` | today's fields, plus `places`, `every_position`, `confirm_size`, `keep_answer`, `generated_words`, `created_by` | **202** `{job_id, session_id, session_name, total_probes, labels}`; the counts and the dropped items are the job's result. 404 for a set that is not there, 503 without the model, as today; 200 with the size and the free disk for an every-position capture not yet confirmed |
| `POST /api/probes/{session_id}/resume` (new) | `created_by` | 202 `{job_id, session_id}`: the same recipe, the items already written skipped. 409 when the session is active or completed |
| `POST /api/agent/start` | as today | as today, plus `job_id`. 409 while an agent run is queued or running, as today |
| `POST /api/agent/stop` | as today | as today: the job is cancelled, and the route waits up to ten seconds for it to end |
| `POST /api/agent/resume` | as today | as today, plus `job_id` |
| `POST /api/agent/generate` | as today | as today: the route waits for its `generate` job |
| `GET /api/probes/{session_id}/passes/{pass_index}` (new) | | `{run, step, prompt_tokens, text, generated_text}`: the pass's tokens as text, special tokens shown. It loads the tokenizer alone, so it answers without the model |

Job kinds: `capture_sentences` (`services/probes/sentence_capture.py`, the route's loop moved
out of the router), `agent_run` (`services/agent/run_job.py`: the agent loop, which reads the
cancel flag each tick), `generate`. The MUD's two calls keep their shape.

### 7. What an agent item keeps as its text

A new run's item has the tick's observation as its `input_text`; the conversation is the pass's
token ids, once a tick, and the route above gives it back as text. The item list sends the
system prompt once a run. The last occurrence of the word is picked within a pass, by the
token's absolute position (today: within a text, by the character's). The four older runs keep
the conversation as their items' text and are read as today.

### 8. The sitting's script

With the model's checks back in one sitting, the script is `docs/scratchpad/slice_2/load_try.sh`
grown by each step that builds a route: it holds a heavy slot and the card's lock, checks
Windows' free memory before the load and at every reading, and counts a load only when every
part of the model is on the card. Its first call was run without the model today and was
refused (503), as it should be.

## Choices of mine in this plan (for Andrew's look)

1. **Parts while writing, one file when done.** The draft had every reader learn to read parts.
   Streaming the parts into the single file when the capture ends leaves every reader and all
   seventeen captures as they are, and costs one more pass over the data.
2. **A kind says where it runs.** The scheduler keeps one list of jobs and one set of lanes; a kind
   marked as running in the backend is run on the lane's thread instead of as a worker process.
   No second scheduler.
3. **A second agent run is still refused** while one is queued or running (409, as today); a
   sentence capture queues behind a run. One agent account plays in the MUD.
4. **A capture asked for while the backend has no model is refused at once** (503, as today)
   rather than queued with nothing to run it.
5. **An every-position capture is read by a place counted from an anchor:** so many tokens before
   or after the target word, or before the message's end. Sentences differ in length, so a bare
   position number would name different things in each.
6. **Old captures are not rewritten.** They have no recipe and no token ids, and say so ("not
   recorded"); the four older agent runs keep the conversation as their items' text.
7. **The map of where the signal is stays a figure and a note,** not a view in the app.
8. **The app's package upgrades leave this slice.** The register places them with its leftovers;
   each needs the whole app's walks, so they are proposed as a small plan of their own after
   this one.

## The leftovers, with a verdict for each (L102)

The first six were approved on 2026-10-11 (L19.5) and are checked again here; the seventh is new.

| Item | On purpose? | Still needed? | Replaced by |
|---|---|---|---|
| `GET /api/experiments/health` and `api/routers/insights.py` | yes: it reports on a service retired in October | no; nothing calls it | `/health` |
| Seven client functions nothing calls (`getSessionStatus`, `pollSessionUntilComplete`, `getTrajectoryEmbedding`, `archiveClustering`, `deleteClustering`, `runSentenceExperiment`, `listClusterings`) and the `ExecutionResponse` schema | yes; checked again today, each named only where it is defined | no | capture jobs are followed through the jobs' routes |
| One sentence of the session-start reminder, on temporal captures (`.claude/settings.json`, line 61) | yes: that route retired on 2026-10-08 | no | the rest of the reminder stays |
| The test lens `lab-k4-n15` on the tank capture | yes | no | removed by Andrew's own line, with the eighteen throwaway lenses (lake data is his to remove) |
| The README's "basin" wording in two picture captions | yes: the design retired the word | — | "metastable states"; the paper's own pictures and text are not touched |
| 13 pictures in `docs/images/` that nothing in the repo names | yes | not by the repo; a post outside it may link to one | — |
| **New:** the six README pictures of the old pages (`app-layers-tank`, `app-layers-lit-path`, `app-build-validation`, `app-build-axes`, `app-build-preview`, `app-colour-fingerprint`) | yes: the README shows the rooms since 2027-01-01 | no | the seven pictures of the rooms |

## What it opens

- **The backend:** the capture and agent routers, `api/schemas.py`, `api/dependencies.py`,
  `api/main.py`, `services/jobs/`, `services/probes/`, `services/agent/`, `core/parquet_writer.py`,
  the lens code that names a site, and their tests. A full restart after each change, without the
  model.
- **The app:** the jobs menu, the app's events, the lens workshop's build form, the observatory's
  member list, the client's capture types, and their tests.
- **One line of `.claude/settings.json`** (the reminder's sentence): approved on 2027-01-02 (L102).
- **Skills and documents,** open as always.
- **Not opened:** the MUD (its two calls keep their shape; its tests run as a check), the
  Makefiles, workflow files, `.gitignore`, `docs/DESIGN.md`, every existing capture and lens in
  the lake. The sitting writes new captures and changes none.

## Check decisions

| Step | Check decision |
|---|---|
| 0 | none (reading and a written design; the sitting's script is run without the model to its first refusal) |
| 1 | unit (the recipe of a sentence session and of an agent session, against fixtures copied from real session files; a pass's token ids written and read back equal; a record read back keeps its turn, scenario and capture type, shown to fail first) |
| 2 | unit (a capture written in parts equals the same rows written whole; a cut-off capture's parts make the one file; a session taken up again joins its old file and new parts; a column added midway) and measurement (time and peak memory, old writer against new, on made-up rows at three sizes) |
| 3 | unit, with a stand-in for the model (jobs run, cancel between items and resume without repeating an item; two GPU jobs never overlap, shown to fail once with the guard off; a restart leaves the job interrupted and the session file saying so; a broken session file does not fail the list, shown to fail first; no router calls the model outside the lane) |
| 4 | unit (the agent loop as a job with scripted actions; stop cancels it; a second start answers 409; a new item's text is the observation; the item list names the system prompt once a run; an old run's list still reads) and the MUD's integration tests |
| 5 | unit, with the real tokenizer (each named place found at its tokens; an every-position capture keeps as many positions as the message has tokens; generated places point into the output; the size said equals the rows written; a lens built on a named place says its name) |
| 6 | e2e (the workshop's and the observatory's walks, with lines for the places list and the conversation click) and capture (for the owner): pictures before and after at 1600 and 1280 |
| 7 | unit (the app's and the backend's suites stay green; a search for each removed name finds nothing) |
| 8 | none for prose; each skill command is run once as written against the backend without the model, as far as it goes without one |
| 9 | measurement (the sitting's list under "Verification") |
| 10 | measurement (the map's scores against the tank lens's known held-out score at the target word) |
| 11 | none (records) |

## Where the new files go

```
docs/plans/slice-2.md                         this plan
docs/slice-2.md                               the run log
docs/testing/reports/slice-2.md               the report
docs/scratchpad/slice_2/                      the sitting's script and checks; the map's script
docs/research/where_the_signal_is.md          step 10's findings note
backend/src/services/probes/recipe.py         what a capture records about itself
backend/src/services/probes/sequences.py      the token ids of every pass
backend/src/services/probes/sites.py          named places, every position, places after generation
backend/src/services/probes/sentence_capture.py   the sentence capture's work, out of the router
backend/src/services/agent/run_job.py         the agent run's work as a job
backend/src/services/jobs/lane.py             the lane that runs inside the backend
backend/tests/test_capture_recipe.py, test_capture_sequences.py, test_parquet_parts.py,
  test_gpu_lane.py, test_sentence_capture_job.py, test_agent_run_job.py, test_capture_sites.py
backend/tests/fixtures/captures/              fixtures copied from real session files and records
frontend/src/...                              no new component expected; tests beside what changes
```

## How sure

| Claim | What it rests on | How sure | What would raise it |
|---|---|---|---|
| The lane can run every GPU job inside the backend | the scheduler, the store and the kinds read whole today; the agent loop already reaches the model through one seam (`ModelActions`); the sentence route's work is one plain loop | 85% | step 3's tests with the stand-in |
| A capture stops holding the server | the route runs on the server's loop today; on the lane's thread the loop is free. Building records between passes still shares Python's time with requests | 85% | timed at the sitting: other routes answering within a second during a capture |
| A pass can be run again exactly | the ten-item parity capture of 2026-10-06 matched `a644abd9` bit for bit with a pinned date (its record; not run again today) | 88% | the sitting's parity and replay checks |
| Parts, then one file, leave every reader as it is | a search today finds four files that read a capture's files, all by the single names; nothing reads a capture in progress | 90% | step 2's equality test and the whole backend suite |
| The writer's rewriting costs what I say at 3,000 words | arithmetic from one capture's sizes and the batch of 1,000 rows; not measured | 75% | step 2's measurement |
| Every position can be kept | the draft's reading in October that the hooks copy every position to memory; today I checked only that those lines are still there | 80% | step 0 reads the hooks line by line; ten items at the sitting |
| A place counted from an anchor is the right way to read an every-position capture | my design; nothing built on it yet | 70% | step 0's design, then step 10's map |
| The MUD stays closed | its commands call only start and stop (`mud/game/commands/institute/commands.py:233, 247`), and its test pins the request | 90% | the MUD's integration tests at the plan's end |
| The agent item list shrinks as said | October's measurement (28 of 40 MB), not taken again; old runs keep their text, so for them only the system prompt's share goes | 80% | measured in step 4 on `b629b6c5` |
| Holding CPU jobs while the model loads mends the slow load | October's timings; the cause is my reading | 65% | timed at the sitting with a CPU job waiting |
| The design stays maintainable: one scheduler, capture work out of the routers, no study's words in shared code | the choices above | 80% | a cold read of the diff by me when Part A is done |

The weakest links are the last but one and the place counted from an anchor. Neither blocks the
rest: if holding the CPU lane does not help, the line goes back to the register; if the anchor
design does not hold in step 0, it comes to Andrew before step 5 is built.

## Verification

**When Part A is done (no model):** the backend's suite; the app's types, lint, suite and build;
`/verify`; the MUD's integration tests; the lens workshop's and the observatory's walks whole at
1600 by 900 and 1280 by 800; the near-quote scan and the pages' check.

**The sitting (step 9), on Andrew's word,** with the graphics card's lock held:
1. the ten-item set captured as a job equals `session_d06b9886` bit for bit, and its recipe is
   whole;
2. one pass run again from its stored token ids gives the same states bit for bit;
3. during a 500-item capture, the capture list and a lens's flows answer within a second;
4. a capture cancelled midway says so, is taken up again, and ends with every item once;
5. a capture asked for during an agent run waits and then runs;
6. ten items at every position write the size that was said; places after generation point into
   the generated text;
7. one scenario played as a job, started with the `/agent` skill's own line;
8. the model's load timed with a CPU job waiting;
9. if Andrew says so: the vocabulary capture, with the checks its run log already has.

About half an hour of the card, and about twenty minutes more for the vocabulary capture (from
524 words in 3 minutes 9 seconds; not measured for 3,000).

**Then** step 10's capture and map, and the report.

## What this plan will not test, known now

- Anything with the real model before the sitting.
- `agent play` typed in the MUD by a researcher: a researcher's account is never logged in for a
  check. The route it calls is run with the skill's line, and the MUD's own tests pin the call.
- A capture of hours, and a backend killed during a real capture (both are tried with the
  stand-in).
- Windows smaller than 1280 by 800 [APP-39].
- A MUD on another machine.

## Decisions this plan touches

- **ORDER-7, ORDER-8:** this slice and its place before the builder.
- **DATA-7, DATA-8, DATA-9, DATA-10, DATA-13** (L19.1 to L19.5, 2026-10-11): built as decided. The
  choices listed above are mine and wait for Andrew's look.
- **MUD-19** (L19.3): built with hosting, later, by Andrew's answer of 2027-01-02 (L101)
  [MUD-20]; not in this plan.
- **LENS-30:** its second part (the other positions that carry a split's signal) is step 10.
- **ARCH-2, ARCH-13:** jobs as worker processes and the backend without the model stay; the GPU
  lane is the one kind of job that runs inside the backend.
- **The vocabulary capture, set aside by Andrew on 2026-12-26:** not loaded and not queued by this
  plan; offered at the sitting.
- **Lake data is Andrew's to remove:** nothing in the lake is deleted or rewritten.
- **Agents are the main users:** every new thing is reached by a route and written into a skill.

## Not in this plan

- A capture form in the app, and sets built in the app (slice 3).
- The app's package upgrades (a small plan of their own, proposed above).
- Time on sentence runs (slice 5); interventions and scaffolds (slice 8).
- A MUD hosted for others [MUD-20], and with it the MUD's address entered in the app [MUD-19].
- A view in the app for the map of where the signal is (a suggestion, after step 10).
