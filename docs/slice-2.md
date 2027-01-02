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
  for Andrew (L104). No code is written yet.

## In flight

Step 2, the writer, ahead of step 1: step 1's records wait for Andrew's answer to L104 (three
places the steps need that the plan's list left out). Then step 3, which does not touch them
either.

## Checklist

- [x] The load try: made once on 2027-01-02; the model did not load (stopped by the try's own
  guard: Windows ran short of memory). A second try waits for Andrew's word
- [x] 0. Reading and design (the "Designed" section of the plan); card L104 put to Andrew
- [ ] 1. What a capture records [DATA-10]
- [ ] 2. The writer: parts while writing, one file when done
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
