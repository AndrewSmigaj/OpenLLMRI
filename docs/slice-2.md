# Run log: slice 2, capture and jobs

Related: docs/plans/slice-2.md (the plan), docs/architecture/plan.md "Slice 2, capture and jobs:
the plan" (the roadmap), docs/design/design.md "Data and records", docs/demo-labelling.md (the
graphics card's notes and the vocabulary capture, set aside), docs/scratchpad/slice_2/ (the
checks' scripts), docs/testing/reports/slice-2.md (this plan's report, written at its last step)

## Read this first

The plan is `docs/plans/slice-2.md`. Andrew approved it on 2027-01-02, in chat, in answer to
card L103: one try at loading the model, made when the machine is not busy, and then the build.
If the model loads, each part's check with the real model runs when that part is built, and
not all of them in one sitting at the end; if it does not, the plan stands as written, with
one sitting later.

His other answers of that day: the MUD's address in the app is built with hosting, later, so
it is not in this slice (L101) [MUD-19]; the leftovers go as the plan lists them, the README's
six pictures of the old pages included (L102) [DATA-13].

**Open for this plan** (the plan's "What it opens"): in the backend the capture and agent
routers, `api/schemas.py`, `api/dependencies.py`, `api/main.py`, `services/jobs/`,
`services/probes/`, `services/agent/`, `core/parquet_writer.py`, the lens code that names a
site, and their tests; in the app the jobs menu, the app's events, the lens workshop's build
form, the observatory's member list, the client's capture types, and their tests; one line of
`.claude/settings.json` (the reminder's sentence); skills and documents.

**Closed:** the MUD; the Makefiles, workflow files, `.gitignore` and other config;
`docs/DESIGN.md`; every existing capture and lens in the lake (nothing there is deleted or
rewritten: lake data is Andrew's to remove).

**The model.** It is loaded only for this plan's checks, on the word L103 gives. Each load
waits for a calm machine (Windows' free memory and drive C:'s queue, and WSL's load), holds
the graphics card's lock and a heavy slot through `mlock`, watches Windows' memory while it
loads and stops if Windows runs short, and ends with the backend back without the model
(`LOAD_MODEL=0 JOB_WORKERS=2`). The vocabulary capture is not part of this: it waits for
Andrew's own word.

**The parity reference** is `session_d06b9886` (ten items, 2026-10-06, no generation, the date
pinned to 2026-09-16). It is on the list of old data recommended to go
(`docs/RECOMMENDATIONS.md`); it is needed until this plan's report is written.

**Agents:** none.

**How each step goes.** The check decision is written here before any code. A test for a
change is written first and seen to fail where the plan says so. A fixture for a new record
shape is copied from a real record. The backend is restarted whole after a change to it. The
app's files are not edited while a walk or a suite runs. What shows on a screen is pictured
before and after. Each step ends with its check, a commit, and this log ticked.

## State

- **2027-01-02:** approved. The load try was made once and the model did not load: the try's
  own guard stopped it after 41 seconds, with Windows down to 274 MB of free memory (the entry
  of 10:08). So the plan stands as written: built without the model, its checks with the model
  in one sitting on Andrew's word. Step 0 is done: the design is in the plan, with one card
  for Andrew (L104). Step 2, the writer, is built; so is step 1's first part (the recipe and
  the passes' token ids).

## In flight

Step 3 next (the lane that runs inside the backend, the sentence capture as a job), with its
check decision first. Step 1's first part is built (the recipe, the passes' token ids); its
second part waits for Andrew's answer to L104: the token rows' `pass_index`, the vector rows'
`abs_position`, and vector records keeping their turn, scenario and capture type.

## Checklist

- [x] The load try: made once on 2027-01-02; the model did not load (stopped by the try's own
  guard: Windows ran short of memory). A second try waits for Andrew's word
- [x] 0. Reading and design (the "Designed" section of the plan); card L104 put to Andrew
- [ ] 1. What a capture records [DATA-10]
- [x] 2. The writer: parts while writing, one file when done
- [ ] 3. The GPU lane, and the sentence capture as a job [DATA-8]
- [ ] 4. Agent runs and generation as jobs; what an agent item keeps as its text [DATA-8, DATA-9]
- [ ] 5. More positions [DATA-7]
- [ ] 6. The app
- [ ] 7. The leftovers [DATA-13]
- [ ] 8. Skills and documents
- [ ] 9. The checks with the model that are left, and the vocabulary capture's offer
- [ ] 10. Where the signal is [LENS-30]
- [ ] 11. The report and the records

## Entries

### 2027-01-02 09:54: approved; the load try's check decision

**Check decision for the load try: measurement.** What is recorded: the stage the model
reaches and the seconds to it; the card's memory before, at its highest and after; Windows'
lowest free memory during the load. If the model is ready, one ten-item capture is made as the
parity capture of 2026-10-06 was (the set `tank_polysemy_v3_carrier_smoke`, no generation, the
date pinned to 2026-09-16) and compared bit for bit with `session_d06b9886` by
`docs/scratchpad/slice_2/parity.py`. That comparison is the baseline for every later parity
check of this plan: it says whether today's machine still gives the October states exactly,
before any code of this slice exists.

**The comparison script was shown to work first** (no model needed): `session_d06b9886` against
the 500-item `session_a644abd9`, ten items matched by their text; 40 of 40 token fields equal;
240 of 240 residual streams, 240 of 240 embeddings and 240 of 240 routing vectors equal bit for
bit. So the ten-item capture was made with the 500-item capture's date, 2026-09-16, the day
that capture was made.

**Particulars of mine, for the report:**
- the try adds one ten-item capture to the lake (`parity_before_slice2_vs_d06b9886`, about
  3 MB); it is kept as this plan's baseline;
- the load is stopped if Windows' free memory is under 1,500 MB twice running. The model's
  files are 13.8 GB, and reading them fills WSL's file cache at Windows' cost (what happened on
  2027-01-01 with a search that read them); the script lets go of that cache while the model
  loads and after;
- the script waits for a calm machine before it asks for the card, and checks again once it has
  the card, so the card is not held while waiting.

### 2027-01-02 09:56: step 0, reading and design: the check decision

**Check decision: none** (reading and a written design; nothing runs differently after it). The
plan had the sitting's script drafted here and run without the model up to its first refusal.
With the checks now spread over the steps (if the model loads), each check's script is written
with its own step, in `docs/scratchpad/slice_2/`; the first of them, the bit-for-bit
comparison, exists and was shown to work (the entry above). The design is written into the
plan as its section "Designed"; anything in it that changes what the plan says is put to Andrew
before it is built.

### 2027-01-02 10:08: the load try: the model did not load; Windows ran short of memory

**What was done.** One try, by `docs/scratchpad/slice_2/load_try.sh` (its own lines are kept in
`docs/scratchpad/slice_2/load_try_2027-01-02.txt`). A first queueing was taken back before it
ran anything: it held the card's lock while waiting behind another session's measurement, and
that measurement might have wanted the card; the script now takes the heavy slot first and the
card's lock inside it. The machine was calm twice before the card was asked for and twice
again once it was held (Windows' free memory 7.9 to 8.4 GB, drive C:'s queue under 0.01, WSL's
load about 1).

**What was measured.**

| | |
|---|---|
| the card before the load | 2,613 MiB of 16,303 (the Windows desktop) |
| the card during the load | 14,802 MiB at the first reading with the loader running (18 s), 14,995 MiB at its highest |
| Windows' free memory | 7,689 MB just before the loader ran; 3,039 MB at 18 s; 1,506 at 29 s; 274 at 35 s; 1,141 at 41 s |
| drive C:'s queue | up to 24.7 (it was under 1.1 before) |
| WSL's own available memory | never under 18.7 GB of 24 |
| the loader when stopped | 252 of its 411 weight entries placed, 41 s in; no error from it or from the card |
| the stop | the guard's rule (Windows' free memory under 1,500 MB twice running) fired at 41 s; the backend took 66 s more to end |
| afterwards | 8.2 GB of the model's files sat in WSL's file cache; letting them go raised Windows' free memory from 5.0 to 9.3 GB |

The ten-item capture was not made (no model), so the lake is as it was. The backend is back
without the model.

**What it says.**
- What ran short was Windows' memory, and the measured link is the model's files: as WSL reads
  them, they sit in WSL's file cache, WSL grows by that much on the Windows side, and Windows
  had 7.7 GB to give. The whole files are 13.8 GB; 8.2 GB were in when the try was stopped. The
  script's letting go of the cache during the load did nothing, since a file's pages can't be
  dropped while the loader has them mapped.
- **Not settled: the card.** It took about 12.4 GB more and gave no error, but the load did not
  finish, so whether the whole model fits beside the desktop's 2.6 GB is still untested. One
  thing read in the code (not tested): the model is loaded with `device_map="auto"`
  (`adapters/gptoss_adapter.py`), which puts on the CPU whatever it judges the card can't hold,
  without an error. A next try should read where each part of the model was put, and count the
  load as good only if all of it is on the card.
- The machine was short for about a minute and a half (the 41 s and the backend's slow end).
  The guard held Windows above nothing: its two-readings rule let free memory reach 274 MB.
  A next try stops at the first reading under 2,000 MB.

**What a next try needs (an estimate, not measured):** about 14 GB of free memory on the
Windows side before the load, against the 7.7 GB of today; closing the Windows programs that
hold the most is Andrew's to do, and so is a second try's word (the one try he gave is used).
A memory ceiling on the loading program would also hold WSL's growth down, but setting one
needs root here (no user session of systemd: checked), which is his call.

**So:** by his answer to L103, the plan stands as written. Steps 1 to 8 are built and checked
without the model; step 9 is the sitting with the model, on his word, when Windows has the
room. The bit-for-bit baseline against `session_d06b9886` is made at that sitting's start, on
the code as it then is, as the plan first had it.

### 2027-01-02 10:17: step 0 done: the design, and three places the plan's list left out

The plan's section "Designed" is written, from the code read at the source: the recipe's
fields; `sequences.parquet` (one row a pass, keyed by `pass_index`, since `sequence_id` is
taken); places (today's `token_position` kept as it is, with each state's absolute position
added and a place named by a short string); the writer; the lane; the jobs' requests and
replies; what an agent item keeps as its text; the sitting's script.

**Its first call was run without the model:** `POST /api/probes/sentence-experiment` answered
503 with the reason, and no session file was made (17 before, 17 after).

**What the design found that the plan did not say:**
- three places the steps need that "What it opens" left out: `backend/src/schemas/` (the four
  record files, step 1), `services/experiments/token_filters.py` (one function, step 4),
  `api/app_events.py` (a few lines, step 6). Put to Andrew as card L104; nothing in them is
  built until he answers. Steps 2 and 3 do not touch them, so they go first.
- a running capture's four files will appear when it ends (today they grow at each flush).
  Step 2 checks every reader of a running capture's files.
- the model's files' hash in the recipe covers names, sizes, the small files' contents and each
  weights file's table of tensors, not the weights' bytes (reading 13.8 GB at each capture's
  start is what ran Windows short today).
- picking a word's last occurrence has to go by the pass and the token's position once an
  agent item's text is the observation (two ticks can show the same text).

Not tested in this step: nothing of the design runs yet.

### 2027-01-02 10:19: step 2, the writer: the check decision

Step 2 goes ahead of step 1 (the In flight line says why).

**Check decision: unit and measurement,** as the plan has it.
- Unit, in `backend/tests/test_parquet_parts.py`, written first and seen to fail on the writer
  as it is: a flush writes a part and leaves the file alone; rows written in parts and gathered
  equal the same rows written whole (a column that is empty in one part and filled in another,
  and vectors, included); a cut-off capture's parts make the one file; a session taken up again
  joins its old file and its new parts, in order; a column added midway; part numbers go on
  after a cut-off; a gather cut off between its two renames does not double the rows; nothing
  written makes no file.
- Measurement, by `docs/scratchpad/slice_2/writer_bench.py` under a heavy slot: seconds and peak
  memory, the writer as it was against the new one, on made-up rows of the residual stream's
  width at 2,400, 12,000 and 36,000 rows (one position of 100, 500 and 1,500 items).
- Every reader of a running capture's files is looked for, as the design says.

Not a check of this step: a real capture through the new writer (the stand-in capture of step
3, and the sitting).

### 2027-01-02 10:31: step 2 done: the writer writes parts and gathers them

**Built** (`core/parquet_writer.py`, `services/probes/integrated_capture_service.py`):
- a flush writes one part, `<file>.parts/part-00000.parquet` and upward, under another name and
  then renamed; the file is never read back;
- `close` (and `gather_parts`, for a capture that was cut off) streams the file that is there and
  then the parts into one new file, 2,048 rows at a time, with the columns of all of them, and
  removes the parts. The order (new file written, parts set aside, new file put in place, parts
  removed) means a gather cut off anywhere is finished by the next one without a row doubled;
- a capture's four writers now flush together, between items, the token rows last
  (`CAPTURE_FILES`, `gather_capture`). An item exists for a reader once its token row does.

**A thing found while building, and mended:** with parts, each writer flushing at its own
thousand rows would have left a cut-off capture with vectors for hundreds of items and no
token row at all (the token rows reach a thousand last). Shown on eleven made-up items:
each writer by itself leaves the three vector files with two parts of five items and the
token file with none; flushed together, all four hold the same two parts.

**Checks.**
- Unit: `backend/tests/test_parquet_parts.py`, 11 tests. They could not be collected on the
  writer as it was (no parts), and the writer as it was left the file, and no parts, after two
  flushes. The direct test of the writer in `test_split_words.py` now closes it.
- The backend's suite: 472 passed and one expected failure (461 before, and these 11).
  `ruff` clean on what changed; `mypy` reports three unused ignores in `services/roster.py`,
  `studies.py` and `library.py`, files this step does not touch.
- Measurement (`docs/scratchpad/slice_2/writer_bench.py`, made-up rows 2,880 values wide,
  flushed every thousand rows; each run a process of its own):

| rows | writer | seconds | peak memory (MB) | file (MB) |
|---|---|---|---|---|
| 2,400 | as it was | 1.0 | 379 | 13.1 |
| 2,400 | new | 0.9 | 331 | 13.3 |
| 12,000 | as it was | 20.5 | 1,164 | 65.4 |
| 12,000 | new | 3.7 | 535 | 66.2 |
| 36,000 | as it was | 174.0 | 3,148 | 203.8 |
| 36,000 | new | 13.0 | 565 | 198.7 |

  The two files of 2,400 rows hold the same table. The old writer's time grows with the square
  of the rows and its memory with the file; the new one's time grows with the rows and its
  memory stays near half a gigabyte.
- Readers of a running capture's files: none found that depends on them. An agent run is
  followed through its tick log and results file; the session's details route
  (`api/routers/probes.py`) already answers without the items when `tokens.parquet` is not
  there, so a running capture shows its items when it ends.
- The backend was restarted whole on the new code: it lists the 17 captures and the tank
  capture's 41 lenses.

**Not tested in this step, and why:** a real capture through the new writer (no model: the
stand-in capture of step 3, then the sitting); time and memory on a real capture's rows (the
sitting); a power cut during a gather (its three cut-off points are tested by setting up the
files each would leave).

**Particulars of mine, for the report:** the parts' folder name (`<file>.parts/`); gathering
in batches of 2,048 rows; a capture's files flushing together once the fullest of them has a
thousand rows, which makes a part about 41 items for a one-position capture; the vector
files flushed before the token file.

### 2027-01-02 10:38: step 1, what a capture records: the check decision (its first part)

No answer to L104 yet (the form was read: nothing under that card). So this part builds what
the step needs outside the three places: the recipe (`services/probes/recipe.py`, written into
the session file when a session is made) and the file of each pass's token ids
(`services/probes/sequences.py`, `sequences.parquet`, written through the capture's writers).
Left for after his answer: the token rows' `pass_index`, the vector rows' `abs_position`, and
vector records keeping their turn, scenario and capture type when read back. Step 1 is not
ticked until those are in.

**Check decision: unit**, written before the code and seen to fail.
- `backend/tests/test_capture_recipe.py`: a sentence session's and an agent session's file
  keep every field the real ones have (fixtures copied from `session_d06b9886` and
  `session_b629b6c5`, in `backend/tests/fixtures/captures/`) and gain a recipe with every field
  of the design; a real file without one reads as not recorded; the model's record changes
  when a weights file's table of tensors or a small file changes, and never reads the weights;
  the set's hash is the file's; the code's commit and whether the tree had changes.
- `backend/tests/test_capture_sequences.py`: with the stand-in for the model that
  `test_split_words.py` already has: a pass's token ids written and read back equal; one row a
  pass and none for a pass that kept nothing; the numbers go on when a session is taken up
  again; a pass's row is on disk whenever one of its items is; an agent's pass says its run
  and tick.
- Then the backend's suite, lint and types, and `/verify` before the commit.

Not a check of this part: a real capture's recipe and passes (the sitting: "its recipe is
whole", and one pass run again from its stored token ids).

### 2027-01-02 10:56: step 1's first part done: the recipe, and the token ids of every pass

**Built.**
- `services/probes/recipe.py`: the recipe, with every field of the design. A sentence capture's
  is made by its route (the set's file is found once, loaded, and hashed); an agent run's by
  the start route, and the scenarios it plays join the recipe's sets when the loop starts, a
  resumed run's too. A session file without one reads as not recorded (`recipe_of`).
- `services/probes/sequences.py` and the capture service: `sequences.parquet`, one row for each
  pass that keeps states, written with the pass's first item and flushed before the token
  rows, so an item on disk always has its pass's token ids on disk. Pass numbers go on when a
  session is taken up again, after a finished capture and after one that was cut off.
- An agent's pass is told its run (`<scenario>#<n>`) by the loop, which counts on from the runs
  its tick log holds: the same number every reader of the tick log works out.
- `core/parquet_writer.py`: `rows_on_disk`, a file's rows gathered or still in parts.

**Checks.** The two new test files could not be collected before the code; the loop's two new
tests failed before it (2 failed, 8 passed). Now: `test_capture_recipe.py` 9,
`test_capture_sequences.py` 7, `test_agent_loop.py` 10, `test_parquet_parts.py` 12; the sentence
route's own test now loads a real set file and checks its recipe and its passes. The backend's
suite: 493 passed and one expected failure (472 before this part). `ruff` and `mypy` clean.

**Not tested here, and why:** a real capture's recipe and passes, and one pass run again from
its stored token ids (the sitting); the model's record made during a real capture. It was
made once by hand on the real folder: 0.03 s for its thirteen files (each weights file's table
of tensors, the other ten files whole, 28 MB in all), and the chat template file's hash begins
`a4c9919cbbd4`, the hash the session files already name as the prompt's format.

**Particulars of mine, for the report:**
- a weights file is named by its size and its table of tensors' hash; every other file by its
  size and its whole hash (files up to 256 MB); the model's folder by its name, not its path;
- the code's `dirty` looks at tracked files only;
- `started_by` and `job` are empty until a capture is a job (steps 3 and 4);
- a scenario is listed in the recipe once for each hash its file had; a key the library does
  not hold is left out (its result line says so);
- a run taken up again with another developer message: the recipe keeps the first one's
  hash, and each run's own text is in the tick log;
- a run's number counts runs that logged a tick; if a run's first tick were captured and the
  MUD then failed before the tick was logged, a later run of that scenario would take the same
  number (not tried);
- the generate route's one-off passes have no run and no step;
- `places_json` is always a JSON object, empty when the pass has no place of its own.

**Seen, not touched:** when a run is taken up again, the session's labels become the new
list's conditions only (the earlier ones are dropped from the session file). Older than this
slice.

