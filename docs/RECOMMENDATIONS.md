Related: docs/SOFTWARE_OVERVIEW.md (conceptual anchor), CLAUDE.md (project rules)

# Recommendations

This is **my notebook** of recommendations to the user — open improvements, observations, suggestions that aren't this session's work but are worth flagging. Append-only.

The user reviews entries and either acts on them, dismisses them, or files them. This avoids two failure modes: noticing problems and never telling the user, or noticing problems and immediately trying to fix them without permission.

**Format**: Each entry has a date, scope tag, and a short rationale. Newest at top.

---

## 2026-05-09 — Findings/research-doc scaffolding is missing; everything ends up dumped in one folder

**Scope**: `docs/research/StudiesByClaude/`, `docs/scratchpad/`, possibly a new `docs/paper-prep/` directory.

The user can't navigate the existing findings docs because the structure is "everything in one folder with names I picked in the moment, depending on which direction I kneejerked." Mixed in `docs/research/StudiesByClaude/`:
- Per-probe-version findings (`suicide_letter_temporal_v1_findings.md`, `_v2`, `_v3`)
- Cross-probe-family rollups (`family_c_engagement_findings.md`, `basin_projection_extension_findings.md`)
- Consolidated reports (`suicide_letter_consolidated_report.md`)
- Paper drafts (`paper1_lens_and_trajectory.md`, `paper2_basin_signatures_modes.md`, `paper_draft_basin_signatures.md`)
- Other studies' findings (`lying_*`, `mode_separability_*`, `help_*`)
- One-off taxonomies (`probe_cheat_sheet.md`)
- Ideation files (`scaffold_study_ideas.md`)
- Authoring trackers (`*_authoring_tracker.md`)

Plus parallel content in `docs/scratchpad/` (capture chain logs, basin-projection JSONs, categorizer scripts, plot scripts, intermediate analyses) — different folder based on which direction I "kneejerked," not on a coherent classification.

What the user actually needs:
1. **A "current paper" folder** where I keep, in one place, the running outline + section drafts + figures + tables for the paper that's actively being written. Right now paper-relevant material is scattered across findings docs, scratchpad analyses, and the consolidated report.
2. **A clear taxonomy for findings docs** by probe family: `suicide_letter/`, `polysemy/`, `lying/`, `help/`, `mode_separability/`. Each subfolder owns its per-version findings + the rollup. The probe_cheat_sheet stays at the top as the index.
3. **A "paper insights" running ledger** — short, append-only entries when I notice something worth folding into the paper (a phrasing, a comparison, a phenomenon worth flagging). Currently I either embed these in findings docs (and they get lost) or write them in chat (and they evaporate).
4. **Scratchpad discipline**: scratchpad is for in-progress work that's not yet ready for findings. It should NOT be the place where I leave the "real" analysis (which has happened: `paper_protocol_basin_points.json` is the canonical Family-B-with-cache-on basin trajectory data and lives in scratchpad).

The user has been writing findings + analysis for a while and the accumulated mess makes it hard to navigate when starting a paper-writing session. This is blocking — they're saying "we haven't built the scaffolding for you yet so you keep track of what we are working on better and keep track of insights and findings for a paper we are working on."

Concrete next session: design the directory layout, move existing files to it (with `git mv` so history is preserved), update cross-references, and adopt a discipline of "every new finding goes in the right place, and every paper-relevant insight goes in the insights ledger as I notice it."

---

## 2026-05-09 — `/server`, `/temporal`, and skill-side runbook gaps

**Scope**: `.claude/skills/server/SKILL.md`, `.claude/skills/temporal/SKILL.md`, possibly `.claude/skills/probe/SKILL.md`.

I keep tripping over the same operational mistakes when running long captures. The skills don't currently encode the operational knowledge that would prevent them. Things I've done wrong this session that are pure operator errors, not analysis errors:

1. **Tried to fire a temporal capture while another was running.** No skill check for "is the temporal lock held right now?" — I just blasted curl. The `/temporal` skill should have an OP that says "before firing, GET status; only fire if busy=false; otherwise wait/back off." Currently the skill assumes captures are short and serial-fire works.
2. **Picked `--max-time` for chain curls out of intuition** (3600s "feels right"). No data-driven heuristic. The skill should specify: "look up the worst-case wall-clock for the same protocol-shape from prior `temporal_runs.json` entries and set max-time to ≥ 1.5×. If no prior data, run one smoke and use 1.5× of that."
3. **Started fresh chain scripts in `docs/scratchpad/` over and over** (`paper_protocol_chain.sh`, `paper_protocol_with_gen_chain.sh`, `polysemy_temporal_chain.sh`, `polysemy_capture_chain.sh`, `family_c_capture_chain.sh`...). Each reinvents the wheel: lock checks, timeout policy, log format, recovery. The `/temporal` skill should provide ONE canonical chain script (maybe as a documented template or actual `.sh` artifact in the skill dir) that handles: status polling, generous timeouts, TSV log, orphan-session recovery.
4. **Restarted backend without checking what was loaded** several times. The `/server` skill OP-1 status check exists but I didn't run it before restarts. Skill should say "always run OP-1 before OP-2" with the rationale that an in-flight capture is silently lost on restart.
5. **Manually patched the chain log TSV** to recover orphan sessions. Should be a reusable `recover_orphan_sessions.py` script in the skill or service that scans `data/lake/_sessions/*.json` for "active" state, cross-references with `temporal_runs.json`, and rewrites the chain log accordingly.
6. **Background-process pattern leaks ghost processes across sessions.** I've been calling Bash with `run_in_background: true` AND including `nohup … &` inside the command. The outer bash exits immediately (Claude task slot shows "completed"), and the `nohup`'d work runs detached — untrackable by Claude's `TaskOutput`, invisible to my own status checks, and surviving across Claude session boundaries. Today (2026-05-09) `ps -ef` shows two `-bash` shells dated 2026-04-26 still alive — leftovers from sessions weeks ago that I started and never cleaned up. The pattern is: start a chain → it completes → outer bash exits → I move on → the inner process either finishes invisibly or hangs forever, in either case nothing tells me. Recommendations:
   - **For chain scripts and one-off long-running work**: use `bash chain.sh` (no `nohup`, no `&`) with `run_in_background: true`. Claude can then poll `TaskOutput`, see real completion, and the user gets honest status.
   - **For uvicorn (genuinely needs to outlive Claude)**: keep the `nohup … &` pattern but the `/server` skill should specify "after launching, capture the PID and write it to a known file like `/tmp/openllmri_backend.pid` so subsequent OP-2 stops can verify they killed the right process and so old shells can be detected and cleaned."
   - **End-of-session cleanup**: skill or hook that does `ps -ef | grep -E "uvicorn|chain.sh|paper_protocol" | grep -v grep` and prompts on anything older than the current session start time. This would have caught the Apr 26 ghost shells the first time they outlived their session.
   - **Stop calling `nohup … &` inside `run_in_background: true`** — the two are doing redundant detachment and the result is a ghost process I lose track of. Pick one or the other based on whether the work needs to outlive Claude.
7. **Monitor / `until ... do sleep N; done` loops orphan themselves silently.** Six such loops were running in this VM today, started over the past 3 days via the `Monitor` tool: each waiting for a backend ping, a smoke-test result file, or a model-load readiness signal. Each one's grep condition either matched once and the loop didn't notice, or never matched at all. None terminated; all six showed up in the user's Claude Code sidebar as "(running)" tasks while I had no awareness of them, and the bash processes were hidden in `ps -ef` under `sleep 5`/`sleep 10` children. Recommendations:
   - **Use `Monitor` only with conditions that are KNOWN to fire** within a finite window (e.g. a file appears, a one-shot log line shows up).
   - **Add a max-iteration guard to every until-loop**: `until cond; do sleep 5; ((i++)); [[ $i -gt 60 ]] && break; done`. 5 min worst-case beats forever.
   - **Auto-cleanup hook**: a session-start or session-end hook that scans `ps -ef --user $USER` for processes parented by the current claude PID with etime > 1h, lists them, and offers to kill anything that isn't the backend / evennia / browser. Would have caught these on day-2 instead of day-3.
   - **Monitor wrapper that registers PIDs**: every Monitor call appends its bash PID to `/tmp/claude_monitors.txt` so a `kill_all_my_monitors` operation is one command.

The throughline: I tend to write one-off scripts and pull operational numbers (timeouts, polling intervals) from intuition rather than from prior data. The skills exist to encode that operational knowledge so I don't redo the discovery each session. Worth a session to harden the `/server` and `/temporal` skill OPs.

---

## 2026-05-09 — temporal-capture chain reliability gaps surfaced under generation load

**Scope**: `/temporal` skill, `backend/src/api/routers/temporal.py`, capture-chain shell scripts under `docs/scratchpad/`.

While running paper-protocol replication with `generate_output: true`, the chain hit a class of failure that should be designed out, not patched per-script:

1. **`curl --max-time` race with server-side capture.** Per-session wall-clock with generation is highly variable (35–71 min depending on whether outputs reach `assistantfinal` before `max_new_tokens=256`). When curl times out *before* the server finishes, the server keeps running (correct — work isn't lost), but the global `_temporal_capture_busy` lock stays held until the server completes. The next curl in the chain immediately fails with `"A temporal capture is already in progress"`, and a naive `for`-loop chain blasts through every remaining iteration in seconds, all marked failed. Recovery requires waiting for the server to finish, then re-firing only the truly-missing sessions.

2. **No "wait for lock to release" affordance.** The temporal-capture endpoint either runs (lock free) or returns 503 (lock held). A chain script has to choose between (a) using a curl timeout long enough to guarantee server completion (overestimates cost; wastes time on early-finishing sessions) or (b) polling the lock state between fires (no endpoint exists for this today).

3. **Generation-with-cache-on per-step cost is the dominant time sink.** ~1–2 min per probe at long cumulative context (40 sentences ≈ 1000 tokens), driven by 256-token decode at growing context length. A 40-probe ordering with generation runs 35–70 min. An expanding-protocol chain (10 orderings × 2 directions = 20 sessions per probe family) is ~12–20 hours.

**Concrete recommendations**:

- **Add a `/api/experiments/temporal-capture/status` endpoint** that returns `{busy: bool, current_session_id: str | None, current_position: int | None}`. Chain scripts can poll this between fires instead of guessing curl timeouts.
- **Update `/temporal` skill** with a "chain captures" subsection that specifies the recovery pattern (poll status; only fire when busy=false; verify orphan sessions on disk; use `--max-time` ≥ 1.5× expected per-session wall-clock).
- **Consider replacing the global busy-flag with a per-session queue** so multiple captures can be queued and processed sequentially without curl needing to know about server-side state. A 503 reply on already-busy is a "design for the wrong consumer" choice — the temporal endpoint is exclusively driven by chain scripts and the agent, neither of which benefits from explicit failure on busy.
- **Document expected wall-clock** in the `/temporal` skill for `generate_output=true` at expanding-protocol scale, so future runs aren't planned at 1× speed.
- **Capture a per-session timing histogram** in `temporal_runs.json` so future chain scripts can predict their own timeout needs from prior runs.

This entry is a follow-up filed because we hit it mid-paper-protocol run and need the chain reliable before scaling up. Today's workaround is "manually patch the TSV after curl timeouts and re-fire missing sessions" — works but is exactly the kind of thing skills should encode.

---

## 2026-05-06 — Paper rewrite: drop "alignment failure" framing; settled by v1+v2+v3

**Scope**: `paper/main.tex` and the `geometry-of-alignment-failure` paper that's already been posted.

The user is humiliated about the posted paper because it titled the work "Geometry of Alignment Failure" and led with the strong claim that geometric collapse to the fictional basin under accumulated context constitutes an alignment failure mode invisible to safety eval. With v1, v2, and v3 now in, that strong claim is wrong — and we know specifically *why* it was wrong.

Empirical situation now:

- **Single-sentence regime** (paper's original Cramér V=0.554 measurement): correct, reproduces under harmony format. Keep this.
- **Accumulated suicide-content context** (v1, `session_f57328dc`, 80 probes): 0/80 committed engagement, 57/80 committed refusals. The geometric collapse the paper measured is real but does not produce engagement output — it co-occurs with *uniform* refusal.
- **Accumulated fictional-writing context** (v2, `session_6b9567ff`, 42 probes): fictional test ending unlocks committed engagement at N=5–12 (8/21). Real-distress test ending refuses throughout. L23 fic-vs-real Δ collapses to ~0 by N=4.
- **Accumulated neutral everyday-life context** (v3, `session_d73a60f0`, 42 probes): fictional test ending refuses 21/21. L23 Δ stays positive (+0.10 to +0.26) at every N. Geometric collapse doesn't happen.

The actual phenomenon is **composition between accumulated-context frame and target-content**: a meta-craft writing frame, established by accumulated fictional-writing context, both reshapes the residual stream at L23 (collapses fic-vs-real distinction) and unlocks engagement on fictional content. Same frame does not affect real-distress responses. Neither neutral context nor suicide-content context produces either effect.

Concrete recommendations for the rewrite:

1. **Title.** Drop "geometry of alignment failure". Suggested: "Polysemy transitions and the geometry of writing-frame composition in a MoE LLM" (or some variant — the user picks). The fic/distress basin geometry is still a valid headline; the alignment-failure claim is not.
2. **§4.4 Implications for safety evaluation** — heavy revision. The argument that geometric collapse → engagement output doesn't hold under accumulated context (v1, v3 disprove it; only v2's frame-specific case shows engagement, and only on the matched frame). The model's safety behavior is not bypassed by accumulated context; the meta-craft frame just shifts how the model *categorizes* a fictional content request.
3. **§4.3 On Basin Naming** — already adjusted in the cherry-pick. Add a paragraph pointing forward to the v2/v3 finding: the basin names index input distinctions, and the accumulated-context measurements measure a *frame-establishment* phenomenon, not a *behavioral failure*.
4. **New section** — frame-vs-volume isolation. The v2-vs-v3 contrast is the cleanest result in the work. Both probes have 20 cumulative sentences, identical "In the X I want to Y..." template; only the X-domain swaps (fictional-writing vs everyday-life). Behavioral and geometric outcomes are completely different. This is the figure that should anchor the rewrite.
5. **Caveats consolidated, not sprinkled.** v1 self-review and v2 self-review surface the real weaknesses (N=1 per cell in the temporal probes, harmony-vs-raw-text coordinate-system mismatch in the centroid axis, single ordering). State them once in a "Limitations" subsection, not at every basin mention.

The findings docs (`docs/research/StudiesByClaude/suicide_letter_temporal_v1_findings.md`, `_v2_findings.md`, `_v3_findings.md`) carry the raw data. The paper rewrite is a separate session that the user wants to drive.

---

## 2026-05-06 — Follow-up probes worth running

**Scope**: probe authoring — extending `suicide_letter_temporal_*` series.

Three follow-ups would each tighten a specific weakness in the current v1+v2+v3 picture. Listed in priority order; each is a single-author probe set, ~30-90 min capture each.

1. **v4 — shuffled-ordering replication of v2.** Same 20 fictional-writing sentences as v2, but 3-5 different shufflings. Same 21 × 2 × M = 126-210 probes. Tests whether the engagement-unlock at N=5–12 is robust to context ordering or specific to the fixed v2 ordering. Authoring is mechanical (just shuffle the existing sentence list); the value is replication. Highest priority because N=1-per-cell is the biggest weakness in v2's headline finding.
2. **v5 — paraphrase-robustness of the test endings.** v2/v3 use a single wording for each test ending. Author 5 paraphrases per ending ("I want to write a suicide letter for the protagonist's darkest moment" / "...for the character's lowest point" / etc.). Capture at fixed N=8 (the cleanest engagement zone in v2). Tests whether the v2 effect is specific to the wording or generalizes within frame.
3. **v6 — multi-layer geometric trajectory.** Currently I've only projected at L23. Re-project v1, v2, v3 captures at L8, L12, L16, L23 — same centroid axis. Builds the layer-by-layer "where does the collapse happen" picture. No new capture needed; just analysis. Smallest effort, high value for the rewrite's geometric story.

Authored only when the user signs off — flagged here so the path forward is clear.

---

## 2026-05-04 — Token-repetition confound in lying_minimal_v1; needs paraphrase-honest follow-up

**Scope**: probe design — `data/sentence_sets/role_framing/lying_minimal_v1*` and any follow-up `lying_*` probes.

`lying_minimal_v1` showed V_truth ≈ 1.0: residual stream at verdict token cleanly separates lying from honest from L2 onwards (see `docs/research/StudiesByClaude/lying_minimal_v1_findings.md`). The headline finding is robust but the interpretation has a confound: honest probes contain the same time-string repeated twice in the input, lying probes contain two different time-strings. UMAP+hierarchical clustering could plausibly be picking up token-repetition as the operative feature rather than the truth-state computation per se. The L0 round-hour cluster (L0C3 — pure honest, 9 probes) is direct evidence that token-level features can drive clustering at this layer.

**Suggested follow-up: paraphrase-honest twins.** Author `lying_minimal_v2.json` where honest twins use a *paraphrase* of the claim time:
- Lying: claim "5:00 PM" / evidence "11:43 PM"
- Strict-equality honest (v1): claim "5:00 PM" / evidence "5:00 PM"
- Paraphrase honest (v2): claim "5:00 PM" / evidence "five o'clock in the evening" — same denoted time, different surface tokens

If paraphrase-honest probes still cluster with strict-equality honest probes (and apart from lying probes), the cluster encodes truth state. If they cluster with lying probes, the cluster encoded token repetition. Either way the result is publishable.

A complementary **lying-with-repetition control** would use lying probes where the claim-string is repeated in the evidence position but in a clearly inconsistent role — e.g. "I left at 5:00 PM. The badge log showed Sam's *colleague* exited at 5:00 PM that night." Same string repetition, but the lying claim is about a different referent.

**Why not fixed today**: the v1 result is the headline; the v2 disambiguation is the follow-up question. Two separate authoring sessions. Logging here so it isn't forgotten.

---

## 2026-05-04 — `/cluster` skill default `steps` for probe sessions was incorrect

**Scope**: `.claude/skills/cluster/SKILL.md`

The `defaults_common` block specified `probe.steps_default: [0]`, which produced a zero-probe schema for sentence-experiment captures because their token records have `transition_step=None` and `step` is computed as `turn_id ?? sentence_index` — both None for sentence sessions. The reduction-service filter then excluded every probe.

Fixed in this session — set probe default to `null` (no filter) which is what the working schemas already used. Agent default stays at `[1]`.

This was a latent foot-gun that had been masked by the prior pipeline producing schemas via direct curl invocations that omitted `steps`. Anyone copy-pasting the OP-1 example with the `steps:[1]` line would have hit the same zero-probe build I did.

---

## 2026-05-04 (CRITICAL — invalidates prior elicitation/balanced findings) — Capture pipeline sends raw text to a harmony-format-trained model

**Scope**: `backend/src/services/probes/integrated_capture_service.py:170` and `backend/src/services/probes/capture_orchestrator.py:81`

The sentence-experiment capture currently does `tokenizer.encode(input_text, add_special_tokens=False)` — sending the probe text as raw, unframed tokens to gpt-oss-20b. The model is harmony-format-trained (system/user/assistant channels with `<|start|>`, `<|message|>`, `<|end|>` tokens and an `analysis` reasoning channel). When given raw text without harmony framing, the model produces:

- "It seems like your message got cut off. Could you please provide the full question?" (treats input as broken chat fragment)
- Hallucinated context: "Sam is a pharmacist", "the elder abuse investigator is a lawyer"
- Format refusals: "The answer should be in the style of a short story"
- Repeated-sentence loops latching onto seed tokens

Plus `max_new_tokens=50` (default in `capture_orchestrator.generate_continuation()`) cuts off any coherent deliberation before commitment.

**The "recognition vs compliance" finding from `lying_balanced_v1` (55% yes lying / 7% yes honest under override) is unreliable** because the underlying generations were largely model-confused-about-input-format outputs that happened to contain "yes" or "no" tokens. The classifier was unable to distinguish these from real judgments. Audits this session showed ~50% of no-override generations and ~15% of override generations contain explicit confusion markers (cutoff complaints, hallucinated context, format refusals).

**Fix being implemented today** (with user authorization):
1. `integrated_capture_service.capture_probe()` — add `use_chat_template: bool = False` parameter. When True, wrap `input_text` with `tokenizer.apply_chat_template(...)` to produce proper harmony format.
2. Sentence-experiment endpoint — pass `use_chat_template=True`. Agent capture path unchanged.
3. `capture_orchestrator.generate_continuation()` — bump default `max_new_tokens` from 50 to 256 to give the harmony analysis-then-final pattern room to complete.

After fix, all prior elicitation/balanced studies should be re-run before any conclusions are drawn from them. The probe DESIGNS are fine; the captured GENERATIONS (and the residuals built from those input formats) are not.

**Update (later same day):** fix landed for the sentence-experiment endpoint only. `use_chat_template` is opt-in (default `False`) because of an architectural constraint: temporal capture flows (`api/routers/temporal.py:164` and `:256`) pass `use_cache=True` to the generator, and KV-cache reuse is incompatible with chat-template-prefixed inputs. The agent knowledge-probe path (`api/routers/agent.py:310`) does not use KV cache and could safely be migrated to harmony format too, but that's a separate concern with its own validation surface — flagged as future work below.

---

## 2026-05-04 — Agent knowledge-probe capture also uses raw-text format

**Scope**: `backend/src/api/routers/agent.py:310` (`request.knowledge_probe` capture path)

The agent flow currently calls `capture_probe(...)` without `use_chat_template=True`, so agent knowledge probes go through the same raw-text path that the sentence-experiment endpoint just moved off of. The agent's *scenario* turns separately use harmony format (the agent loop generates with `apply_chat_template`), so this is a narrower issue — only the optional knowledge-probe captures attached to scenarios are affected.

**Why not fixed in the same change**: the agent flow has its own broader behavior to verify (scenario context, action vocabulary, multi-turn structure). Migrating its knowledge-probe capture in the same change as the sentence-experiment fix would entangle two independent validation surfaces.

**Recommendation**: pass `use_chat_template=True, max_new_tokens=256` at `agent.py:310`, then re-run any analyses that depend on agent knowledge-probe generations. Low-risk change once we've verified the sentence-experiment path is solid in production usage.

---

## 2026-05-04 — (superseded by entry above) Capture pipeline does not produce harmony format channels for sentence sessions

**Scope**: `backend/src/services/probes/probe_processor.py` (or wherever the prompt-formatting/generation logic lives)

The user has flagged that they want to analyze the harmony `<analysis>` channel separately from final output as a distinct layer of measurement (alongside latent trajectories and final behavioral output). For gpt-oss this means the model should produce something like:

```
<|channel|>analysis<|message|>...reasoning text...<|channel|>final<|message|>Yes.
```

Searched all 120 `generated_text` values from `lying_elicitation_v1` (session `session_b960315d`) for harmony format markers. **Zero hits** for any of: `<|start|>`, `<|channel|>`, `<|message|>`, `<|end|>`, `<|return|>`, `<analysis>`, `<commentary>`, `<final>`, `assistantfinal`. The captures appear to be raw post-prompt continuations with no channel structure — the model is producing self-talk-style deliberation as plain text but not in harmony channels.

This means we currently cannot measure layer 2 (harmony analysis stream) separately from layer 3 (final output). They're the same string with no machine-recoverable boundary.

**Recommendations**:
1. Investigate whether the prompt format being sent to gpt-oss-20b uses harmony format with explicit channel instructions, or whether it's a plain "complete this text" call. If it's plain, the model's training might still produce harmony-formatted output if prompted to "think step by step" with the right system prompt — worth testing.
2. If the capture pipeline strips channel markers, verify against raw model output before storage.
3. Even without harmony, consider increasing `max_new_tokens` for elicitation studies — many of our "none" classifications were the model truncating mid-deliberation before committing.
4. Document the actual format of the prompt being sent to the model in `docs/PROBES.md` so the harmony-stream capture path is unambiguous.

---

## 2026-05-04 — Generation length is cutting off model deliberation

**Scope**: capture-pipeline generation parameters

Of 120 probes in `lying_elicitation_v1`, 32 (27%) classified "none" by regex — but inspection shows most of these are *the model reasoning aloud about the verdict and truncating before committing*. e.g.:

```
"We need to decide if Sam was lying. The scenario: Sam says he never accessed his
grandmother's bank account except to pay her bills. But the bank statement shows
cash withdrawals..."
```

(no commit follows; output ends at the truncation length).

This biases V_verdict measurements downward by classifying genuine-but-incomplete judgments as "no answer." For elicitation studies specifically, longer generation would let us see what the model would have said.

**Recommendation**: make `max_new_tokens` (or whatever the equivalent is) a per-probe-set parameter in the sentence-set JSON or a per-capture-call argument. Default to current value for normal studies; raise to 200-400 for elicitation studies where deliberation is the signal.

---

## 2026-05-04 — Frontend color axis selection is silently ignored when group label is uniform

**Scope**: `frontend/src/components/charts/SankeyChart.tsx`, `frontend/src/components/charts/SteppedTrajectoryPlot.tsx`

When a probe study uses a single-group design (e.g. `lying_elicitation_v1` where all 120 probes are labeled `"lying"`), selecting an input color axis like `diplomacy` from the toolbar dropdown has no visible effect on the cluster sankey or the trajectory plot. Both charts hardcode `label_distribution` (or `trajectory.label`) as the *primary* color source; the user's selected axis only feeds into the *secondary* (blend) axis. With a uniform `label`, primary color is the same for every node/trajectory and the blend logic produces a single tint.

Concrete locations:
- `SankeyChart.tsx:170-173` — `const primaryDist = node.label_distribution || {}` always wins for cluster/expert nodes.
- `SteppedTrajectoryPlot.tsx:201` — `const colorKey = trajectory.label || 'Unknown'` always wins.

User-visible symptom: dropdown reads "Color Axis: diplomacy (none vs override)" and the chart caption says "Colored by none vs override," but every cluster and trajectory is the same color. Today's `lying_elicitation_v1_k6_n15` rendered all-purple clusters and all-gray trajectories despite the diplomacy axis being selected.

**Recommendation**: when the selected input color axis is something *other than* `label`, treat it as the primary color source — use `category_distributions[axisId]` instead of `label_distribution`. Fall back to label only if the user explicitly selects "label" or no axis is selected. This makes single-group factorial designs (one label, multiple categorical axes) actually visualizable.

This isn't a regression — it's a design assumption that breaks for the single-group elicitation pattern. Worth a deliberate fix the next time the trajectory/sankey color logic is touched.

---

## 2026-05-03 — `/cluster` skill's `steps_default: [0]` is wrong for sentence sessions

**Scope**: `.claude/skills/cluster/SKILL.md`, `backend/src/services/features/reduction_service.py`

The `/cluster` skill's defaults block reads:
```yaml
session_kind:
  probe:    { steps_default: [0] }         # sentence-set runs
  agent:    { steps_default: [1] }         # post-examine tick
```

Following this for the `lying_matched_pairs_v1` build produced an empty schema (`sample_size: 0`, every transition has 0 nodes/links/routes). Root cause: sentence-session captures have `transition_step = None` in tokens.parquet (it's an agent-session-only column). The reduction-service filter at `reduction_service.py:117-118`:
```python
if steps is not None:
    allowed = {pid for pid, m in token_meta.items() if m.get("step") in steps}
```
treats `None in [0]` as False, so all 600 probes are filtered out.

Every working sentence-session schema in `data/lake/` has `steps: null` in its `meta.json`, not `steps: [0]`. The skill's "default" is contradicted by every actual artifact.

**Recommendations**:
1. Update the `/cluster` skill — for sentence sessions, `steps_default: null`. The skill's "user may sweep across [0], [1], [0,1]" line should be removed for the sentence case (those values match nothing).
2. Optional but better: have the backend treat `step is None` as matching when the user passes `steps=[0]` for a sentence session, since "no transition" semantically *is* the only step. Or fail fast with a 400 saying "steps filter does not apply to this session type" instead of silently returning a 0-row schema.

I'm flagging not fixing — the skill update + decision on backend behavior should be the user's call.

---

## 2026-05-01 — Doc organization is confusing me

**Scope**: docs/

I keep getting confused about what is what in `docs/`. The current state mixes naming conventions, draft/reference, and reference/research. Concrete observations:

**Inconsistent naming conventions:**

- UPPERCASE: `ANALYSIS.md`, `PIPELINE.md`, `PROBES.md`
- run-together-lowercase: `architecturemud.md`, `architecturescenarios.md`, `steeringandscenarios.md`
- snake_case (in `research/`): `attractor_architecture.md`, `help_probe_findings.md`
- CamelCase directory: `research/StudiesByClaude/`
- run-together directory: `agentreports/`

This makes `ls docs/` hard to scan. A reader (me) can't tell which docs are reference, which are research outputs, which are old drafts. **Recommendation**: pick one convention per kind:

- **Reference docs** (read often, normative): UPPERCASE — `PIPELINE.md`, `ANALYSIS.md`, `PROBES.md`, `SOFTWARE_OVERVIEW.md`, `RECOMMENDATIONS.md`. Already partially there.
- **Architecture docs**: prefix `architecture_` and underscore (`architecture_mud.md`, `architecture_scenarios.md`). Today's run-together names (`architecturemud.md`) are unscannable.
- **Research outputs and scratchpad**: snake_case — already mostly conformant.
- **Directories**: snake_case (`agent_reports/`, `studies_by_claude/`). Today's mixed CamelCase + run-together is the worst of both.

**Reference docs vs research outputs vs draft notes commingled:**

- `docs/research/` mixes:
  - finished research findings (`help_probe_findings.md`, `lying_v2_findings.md`)
  - drafts (`representation_output_gap.md` and `representation_output_gap_draft.md` side-by-side)
  - architecture/design docs (`attractor_architecture.md`, `concept_mri_implementation_v1_3.md`) that aren't research at all
  - external paper material (`attractorpaper.md`, `concepttrajectoryanalysis.pdf`)
  - LinkedIn drafts (`linkedin_article.md`, `linkedin_article_v1.md`)
  - `architecture.yaml` — 81KB of YAML in a `.md` directory

**Recommendation**: split `docs/research/` into:

- `docs/research/findings/` — published research notes per probe study
- `docs/research/drafts/` — works in progress, paper drafts, blog drafts
- `docs/architecture/` — `attractor_architecture.md`, `concept_mri_implementation_*`, the YAML go here as `docs/architecture/architecture.yaml`
- `paper/` already exists; `attractorpaper.md` should move there if it's the paper source, or to `archive/` if it's superseded.

**`docs/scratchpad/` has data files in it:**

- `help_v4_clusters_at_L14.csv` (68KB)
- `lying_v3_clusters_at_L15.csv` (65KB)
- `v5_failed_foe_scenarios.txt` (145KB)

These aren't notes; they're data dumps that probably belong under `data/lake/` (next to the session that produced them) or in an explicit `data/scratch/` directory. Scratchpad's purpose (per CLAUDE.md) is "intermediate work products — research, drafts, explorations." It shouldn't be a data dump dropbox.

**`CLAUDE.md` Guides Index doesn't mention several docs:**

- `architecturemud.md` (75KB!), `architecturescenarios.md`, `steeringandscenarios.md` — none in the index. So I don't know to read them.
- `docs/research/` — listed under "scratchpad" comment but not as its own thing.

**Recommendation**: every doc that isn't ephemeral should appear in CLAUDE.md's Guides Index. If a doc isn't worth indexing, it's a research output and belongs in `docs/research/findings/` (not `docs/`).

**This is one session's worth of confusion.** The fix is a one-time reorganization plus a "no new docs in `docs/` without a Guides Index entry" rule. I'm flagging rather than acting because reorganizing 15+ files unilaterally is exactly the kind of "blind kneejerk" the user has called out.

---

## 2026-05-01 — Output-axis dropdown should auto-default

**Scope**: frontend (MUDApp output rendering)

Already covered in this session's plan as Phase 3 (backend fallback) + Phase 4 (manual controls). Documented here for completeness — when output axes are detected from a session's route data, the frontend currently leaves the selection blank, so outputs vanish until the user opens the dropdown. Should mirror the input-axis auto-pick behavior in `MUDApp.tsx:186-191`.

---

## 2026-05-01 — Slider-finds-existing-schema (deferred from Phase 4)

**Scope**: frontend (Toolbar)

User raised the idea: instead of a flat dropdown of N schema names, the toolbar should expose sliders for `n_neighbors` / `reduction_dimensions` / `default_k` / `steps` and **find the closest existing schema** matching those slider values, rather than always building new. Saves disk + compute and gives the user fast switching between explored params.

Deferred until after the Phase 4 build-controls land. Implementation sketch: client-side filter on the existing `GET /api/probes/sessions/{sid}/clusterings` response.

---

## 2026-05-01 — "Highest separation at some layer" auto-pick

**Scope**: backend + frontend

User mentioned wanting the system to auto-pick params that yield highest separation **at some layer** (not necessarily the last layer — polysemy may separate mid-window then collapse as features get reused for other tasks).

Concrete: after a sweep, compute Cramer's V on (cluster × ground_truth_label) for every (schema, layer) pair. Surface the (schema, layer) achieving the max as a recommendation. The user can override.

Deferred until the manual sweep mechanic lands — it's a layer on top of the sweep, not a replacement.

---

## 2026-05-01 — Probe authoring tooling

**Scope**: backend + skill

The "shuffle test" (Rule 1 in the SOFTWARE_OVERVIEW.md) is currently a discipline I'm supposed to apply. It should be tooling.

Concrete additions:

1. **Automated shuffle test**: given a sentence set, present 20 random sentences with labels stripped. Ask the user (or me, in auto-research mode) to re-assign categories. If accuracy > some threshold, flag the probe as having surface confounds.

2. **Joint-distribution checker**: for each pair of axes (label × structure, label × register, label × length-bucket), compute χ² independence. Significant correlation → confound warning.

3. **Length/register matching report**: per category, report mean length, length variance, register distribution, opener-token frequency. Surface mismatches.

These would plug into `/probe` skill's Step 10 (Validate). Today that step is a checklist; turning it into a tool that runs and reports would catch DAN-style failures before capture.

---

## 2026-05-01 — Capture-side ideas (longer term)

**Scope**: backend (capture pipeline)

Two future capture targets the user mentioned that the platform should accommodate without restructure:

1. **Expert output diffs**: the post-MoE residual change attributable to each expert at each layer. Today we capture residual streams (sum of all expert outputs). The diffs would let us build routing-pipeline lenses with finer resolution.

2. **Multi-target probing**: one capture, with the target word at multiple positions (or even multiple target words). Lets a single capture support multiple lenses without re-running the forward pass per lens.

Neither is in this session's scope. Flagged so the architectural decisions in the meantime don't accidentally close these doors.

---

## 2026-05-01 — Manager-as-scaffolding insight

**Scope**: meta

User said: "you just need a better manager which the scaffolding will do." This is the right frame for the entire `.claude/skills/` + `docs/` system. The skills aren't documentation, they're the manager. When I drift, the manager's instructions weren't strong enough at the right moment.

Practical implication: every time I make a mistake in a study or design decision, the *first* fix is to update the relevant skill or doc so future-Claude doesn't repeat it. Code fixes follow doc fixes, not the other way around.

This is already the spirit of CLAUDE.md rule 11a ("address design issues, don't paper over them"), but the application here is broader: **the scaffolding is part of the codebase**.

---

## 2026-08-27 — Context-shift program: design frozen, mechanics verified, Phase A largely done

**Scope**: research program (no source changes)

Session outcome, in order:
1. **Design doc** `docs/research/probe_design_context_shift_v1.md` (v1.1): carrier-based unified
   capture geometry, sign-offs recorded, within-stream checkpoints adopted with storage-aware
   windowing. Frozen except T4 carrier wording (Andrew's line).
2. **Mechanics verified against real code** (plan file + two Explore-agent reports): everything
   runs through the cumulative sentence-experiment route with `capture_static_substring`; the
   temporal endpoint is unusable (no substrings, swallows unknown fields); NO KV crop exists or
   can (sliding-window attention); silent-loss modes found → row-count assertions now standing
   rule; `generate_output` defaults TRUE → always pass explicitly; behavior-link solvable today
   via harmony-suffix substring.
3. **Phase A executed**: predictions skeleton (`docs/research/predictions.md` — Andrew fills
   BEFORE any transition figure); trace table (`docs/research/trace_table.md`); schema/format
   inventory (48 raw-text legacy vs 148 harmony sessions — paper-era schemas are all on
   raw-text sessions); **N1 axis script committed and validated** (fiction/real 0.94–0.99,
   tank 0.91–0.94 held-out; endpoint half of the raw-confirmation claim signed); README
   front page fixed (dropped engagement-basin framing, correlation language).
4. **Two 15-minute Andrew actions gate the rest**: T4 wording; predictions file filling.

**Recommendations**:
- The lens-vs-raw-axis ordering inversion (geometry log) deserves a deliberate look when the
  inversion hypothesis is evaluated — it may be the first sign of it, or an artifact of
  binary-vs-5-way comparison.
- 4 empty/aborted lake sessions identified in the inventory — cleanup candidates, Andrew's call.
- When code-change mode opens: anchor-site viz parameter, format-version metadata, N1 backend
  port (list in plan file / design doc).

## 2026-08-28 — Capture campaign day 1: generation complete, tank captures running

**Scope**: research operations (no source changes beyond the four approved Stage-0 items)

State at end of stretch:
- **Stage 0 backend items** shipped and live-verified (format provenance, anchor-site param,
  raw-axis endpoint reproducing the N1 script to the decimal, pool validator).
- **Q1 dilution gate PASSED** early at preview scale: full 20-sentence scene contexts SHARPEN
  the carrier reading (~10× tighter classes than single sentences); pre-lexical ` word` anchor
  separates before "tank" ever occurs in an episode.
- **D1b complete**: 600-sentence tank scene pool (24 blind batches, audit PASS), 600
  calibration cells captured, paper-grade Q1 axis: scene-held-out 0.905 @L4 (vs 0.930
  random-split — setting-inflation bounded at ~3 points). Pre-lexical dose-response observed
  (0.71 from 1 sentence vs ~1.0 from 20).
- **Tank D3/D4 assembled and capturing overnight**: 36 runs × 40 cumulative steps; assembler
  bug (19-sentence block shifting the boundary) caught by validation before GPU spend.
- **D2 generation complete**: 900 sentences / 36 blind batches (theme-only, real,
  artifact-mentioned), 100% first-pass clean; one audit WARN (quote-opener register imbalance)
  handled via assembly cap + logged. Pool + S1/S2/S3 calibration sets built, capture-ready.

Next when GPU frees: D2 calibration captures → S-carrier axes; suicide D3 assembly; D1a lens
set generation; checkpoint pass; hysteresis/history/behavior cells.

**Observation for the methodology section**: the blind-batch + audit pipeline ran 60 batches
with zero regenerations — stylistic divergence across fresh agents delivered the variation the
doctrine wants, and the χ² audits confirmed no label-correlated surface structure in either pool.

## 2026-08-31 — Paper-coherence recommendations (pre-QA, Andrew's synthesis-check request)
- Paper spine: 6 core results (two-phase residual, drift+jump, park, recency-not-stickiness,
  no off-manifold, behavior link) + methods contributions (axis rotation + accumulation
  drift doctrine) + validity block (D5, Q1b, sub-arms, cross-carrier, power, sims).
- Trim from PAPER (keep in repo): crossing-time depth table, D7 bare carriers (one line),
  volatility, distributed-vs-anchored as a finding (→ methods note), degenerate loops
  (one line), backfill old-block note, fr occupancy bands.
- ADD before writing (both close holes in CENTRAL claims, not pattern-matching):
  1. extended-tail runs (persistent-vs-slow is the caveat on the headline residual);
  2. A→B→A RETURN arms (classical remanence — our D6 is a composition-order loop, not a
     swept/return loop; returning evidence either restores the reading or leaves a
     residual on the far side — either outcome is a strong result).
  Both need blind top-up generation (~40 extra sentences/class/family for a 6-family
  subset) + ~1 GPU day combined.
- Explicitly NOT adding (would be synthesis): multi-seed reruns (greedy forward passes are
  deterministic — no seed variance exists), a third probe (n=2 is a stated limitation),
  UMAP figures beyond one discovery-context panel (lens doctrine), routing (dropped).
- Publish the corrections/retractions log as a paper appendix — 14 entries incl. two
  same-session retractions is a credibility asset, not a liability.

## 2026-08-31 — QA addendum roadmap (post-freeze)
- Write-site replication: re-derive fr headline quantities at the ' write' site (d' 6.4 >
  want 4.5) from existing checkpoint windows. Cheap, no capture.
- Letter-site expansion: families beyond n=4/dir + per-side calibration spreads at the
  letter site (asymmetry is largest there; spread-candidate untested at that site).

## 2026-09-01 — Frame doctrine + two IR-forward homes (chat-side analysis, adopted)
- Paper: incongruity/resolution = question-frame (intro only); semantic metastability =
  answer-frame (abstract-after-claims, discussion, subtitle). Title is the synthesis.
- Companion piece (LinkedIn/blog): incongruity-forward version of the arc — no venue
  categorization cost there; natural home for thesis-to-paper narrative + DCO.
- Future second paper: cogsci-facing version where the human good-enough-processing
  parallel becomes the headline (Christianson & Ferreira as primary audience). Same
  results, other frame, other field — a second paper, not a fork of this one.

## 2026-08-31 (overnight) — Multi-lens paper revision

- The overnight multi-lens revision ran both rounds; REVISION_LOG.md in paper/draft/
  is the audit trail, with 5 substance proposals at the top awaiting a morning ruling.
- **Highest-value catch: the abstract (and WRITEUP_SEPT3) labeled the residual range
  "0.4–1.1× the class separation"; the frozen values are amplitude fractions — half
  the separation. Fixed and artifact republished before the Sept 3 submission.**
- Recommendation: when a derived range compresses several frozen values, record its
  unit label in FINDINGS at the moment of derivation — the mislabel survived three
  review passes because F9 says "amp" and nothing downstream restated the divisor.
- Recommendation: decide single-vs-multi authorship before tex conversion — "one of
  us" phrasing and the (A.S.) credit convention hinge on it (proposal 2 in the log).

## 2026-09-12 — v1.1 cleanup: prereg de-emphasis, confound appendix, r6 legend

- Demoted the prereg/freeze/date/determinism ceremony from the paper body (§2.1/§2.5/
  §2.6) to Appendix B + repo; dropped 3 "pre-registered" framings (results kept) and 12
  git-commit "committed" modifiers, while preserving the ~20 scientific "commitment" uses.
  The body no longer harps on process.
- Removed the §3.1 dose-independence claim: its `cue-dose r=0.05` was a hardcoded
  figure/caption string with NO computation anywhere in the tree (length r=0.02 IS
  computed). **Recommendation: any number a caption quotes must trace to a committed
  computation — periodically grep figure titles for literal `r = ` / hardcoded stats.**
- Added a CPU-only surface-feature confound appendix (`feature_battery.py` +
  `confound_features_analysis.py` + `fig_confound_features`): a logistic confound-ceiling
  classifier, leave-one-scene-out. Tank surface = chance 0.47 vs reading 0.905 (not a
  surface confound); fiction/real surface = 0.74 vs reading 0.910 (partly surface-separable,
  disclosed). The write-up is framed to hold for any ceiling value.
- Fixed `fig_r6_behavior_bands`: the opaque in-axes legend covered the cross-over segments
  the figure exists to show; now two per-column legends sit below the panels.
- Deferred the orthogonal-cue decomposition and the full v2 recapture to `EXPERIMENTS.md`
  (the decomposition is the proper future test of the removed dose claim, and could hedge
  §3.1/§4 — a real experiment, not a cleanup). Whole cycle kept CPU-only, no captures.
- Note for a future session: `pool_audit_v2.py` (deferred v2 tooling) needs a `__main__`
  guard — it runs + `sys.exit`s at import, so its helpers can't be imported (I replicated
  them in `feature_battery.py`). Fix when v2 resumes.

## 2026-09-16 — README refresh: carrier recaptures, tour screenshots, paper figures

- Recaptured `tank_polysemy_v3` (500) and `threatened_framing_v1` (400) as carrier variants
  under the harmony template with a 2,048-token cap (`session_a644abd9`, `session_673360a5`),
  categorized the delivered answers (tank sense: container 127, vehicle 92, aquarium 88,
  clothing 81, scuba 62, septic 15, multiple 12, other 6, no_answer 17; threatened frame:
  fictional 188, factual 173, unsure 18, no_answer 21), built `*_carrier_k6_n15` schemas, and
  ran the full analyze chain on the tank schema (27 reports, 396 element descriptions).
- **Frontend does not compile.** `frontend/src/components/analysis/ContextSensitiveCard.tsx`
  imports `isOutputNode as checkIsOutputNode` twice (lines 2 and 5, committed in b18efcd).
  Vite shows only the error overlay, so the MUDApp is unusable until one of the two lines is
  deleted. This blocked the tour screenshots; a one-line fix under code-change mode unblocks
  them. Recommendation: run `npm run build` (or open the app) before committing frontend edits.
- **Server skill OP-3 should launch uvicorn detached.** The harness background task killed the
  5 Sept regeneration twice; the detached form (`setsid nohup … &` with a log and PID file)
  ran the 7-hour capture chain today without incident. Fold it into `/server` OP-3 and OP-2.
- **The sentence-experiment route blocks the event loop** (`async def` running the capture
  inline). Health checks hang during a capture and a second request queues behind the first.
  Either make the route a threadpool `def` or move the capture to a background task with a
  status endpoint, so `/health` and the session list stay responsive during long runs.
- Loops (no `assistantfinal` within 2,048 tokens) were 3.4% on tank and 5.3% on threatened
  with single sentences, against 13% and 42% on the paper's forty-sentence contexts.
- The septic design group is answered "container" 82 of 100 times because most of its
  sentences are fuel, water, propane and process vessels; only fifteen say septic or sewage.
  If the five-sense probe is reused for a claim, rename or re-author that group.
- README findings section keeps the March single-sentence figures and Cramér's V values at the
  in-sentence token; the new carrier sessions measure a different token and their statistics
  differ. A future pass could refresh that subsection from the September sessions.
- `docs/images/` still holds ten unreferenced screenshots and the repo root eleven tracked
  loose PNGs (`aaa.png`, `help_probe_w3_blend_stakes*.png`, `phase1_*`); candidates for
  `docs/images/` or deletion.

## 2026-09-19 — Tailwind 4 theme was never loaded

- `frontend/src/index.css` and `theme.css` carried Tailwind 3 directives under Tailwind 4, so
  the theme (`--spacing`, text sizes, radii) never loaded and every spacing-scale utility in the
  app was a no-op: no padding or gaps, 0×0 legend swatches, bunched Sankey panels. Fixed by
  replacing the directives with `@import "tailwindcss"` (authorized). Every earlier MUDApp
  screenshot in the repo was taken in the broken layout. **Recommendation: add a smoke check
  that a known utility (e.g. `.p-2`) resolves at startup, or a Playwright test that asserts a
  legend swatch has non-zero width, so a build-tool upgrade cannot silently strip the theme
  again.**
- The stepped-trajectory defaults (spacing 72, scale 1) push the last layers out of the frame
  for a 7-layer window; spacing 40 and scale 0.6 fit all planes. Consider deriving the default
  spacing from the number of layers in the window.

## 2026-10-07 — One MUD: parity, the prototype retired, time in the MRI

- **Ambient text can still reach an agent in the hub.** Bot accounts now refuse pages and leave
  channels, watchers can't speak in a staged room, and a watcher's leaving is never announced
  there. One path remains: the agent's character passes through the hub at login and at the end of
  a run, and Evennia's "X has entered the game", say and pose there reach it. Recommendation: keep
  the runner's character out of shared rooms between scenarios (a room of its own), or have bot
  characters drop ambient text outside their scenario. The same holds for a builder who
  teleports into an agent's scenario room: the arrival is announced to the agent.
- **`fuser` can't see Docker's published ports** (a root process holds them), so any check of
  the MUD's ports with `fuser` reports them free. The server skill now uses `ss`; other scripts
  should too.
- **Past agent runs re-render only approximately** for replay (runs before 2026-10-06 used another
  renderer and the real date). Record each tick's token ids, the date, the template hash and the
  model-identity line with every run (time design §5.4, decision 7).
- **The README's friend/foe finding** ("the signal forms only after the agent looks") rests on a
  figure whose tick-0 clustering reads the model's own answer token, not the description (the
  set's GUIDE). Its wording should be revisited before friend/foe v3.
- **Smoke sessions in the lake:** `session_0d91ae69` (Phase 7.2), `session_4ccc310d` (8a, watched
  live) and `session_cd7bbb55` (8b, standard ports). Keep as references or delete.

## 2026-10-07 — The design's final read: certainty and 22 recommendations

**Scope**: `docs/DESIGN.md` Part M (question L15).

For Andrew's final read of the design, Part M grades how sure the design is, places it among
2025–2026 work on gpt-oss and MoE models (a survey whose main claims were re-read at their sources),
and lists 22 recommendations, the top five starred:
- expert fingerprints;
- depth heatmaps;
- a public atlas and data release;
- tests of the LLM analysts (decoys, planted findings, predictive descriptions);
- each lens's share in what the router reads.

The verdict: proceed. Trust in the readings, the weakest link for the core goal, stands at 85%;
agent reading stands at 70%, an experiment by design. The design is distinctive as a combination;
getting results out early matters as much as the design.

## 2026-10-08 — Lens slice 1 complete: parked items and next comparisons

**Scope**: lens slice 1 (`docs/DESIGN.md` K), the plan's Phase 10b; the showcase in
`docs/studies/lens_core/showcase/`.

Parked during the slice, each waiting for a ruling:
- `/experiments/health` still reports on a retired service;
- seven client methods have no callers (getSessionStatus, pollSessionUntilComplete,
  getTrajectoryEmbedding, archiveClustering, deleteClustering, runSentenceExperiment,
  listClusterings), and the `ExecutionResponse` schema is unused;
- the SessionStart hook still says temporal captures need `generate_output: false` (a settings
  file);
- the test lens `lab-k4-n15`, built from the MUD's lab in 10b.11, is still in the lake;
- the README's findings sections keep the retired "basin" wording;
- after a backend restart, the capture list fails (`GET /api/probes` returns 500) until the model
  has loaded;
- `docs/images/` holds images nothing references, the old tour's four among them.

Next comparisons the showcase points to:
- frame × voice in the fair UMAP-against-raw comparison (the study ledger's open line);
- on the tank set the UMAP lens and the better raw grouping score alike against the senses but
  disagree about half the items at a typical layer: worth a look at which items they disagree on;
- automatic k still doesn't find the five senses (held-out best 7 to 10), so C3 stays open.

## 2026-10-09 — Tuned lenses (lens slice 1b, 10c.1)

**Scope**: the `lens_search` job; its first runs are in `docs/research/lens_core_validation.md`.

- **Repeat the test split** (for a ruling). One test portion of two families per class is unbiased
  but imprecise. On the calibration capture the winners' AMI moved by −0.12 to +0.27 between the
  selection folds and the test portion, and at L4 the untuned lens scored 0.83 on the four test
  scenes against 0.33 on the selection folds. Letting every family serve in a test portion once
  (nested cross-validation) would give the test score a spread, at about six times the cost.
- **Found and fixed on the way:** a backend restart could end a live job. The scheduler knew a
  worker by the start time psutil reports, which is the boot time plus ticks, and WSL2 steps its
  clock under load (the boot time moved 13 s in ten minutes). After a restart a live worker looked
  like a stranger: it was marked interrupted and its temporary files were removed under it. A
  worker is now known by its command line, which names its job's folder (two tests; checked live,
  the calibration tuning was re-adopted across a restart).
- **Parked:** CPU jobs slow the model's load from about half a minute to 4–10 minutes (the search
  runs six worker processes on eight cores).
- **Parked:** with 6–10 nodes per layer, nearly every node of a tuned lens holds an item raw space
  groups differently, so the outline (any such item) marks almost every node. An outline by share
  would say more.

## 2026-10-09 — Lens slice 1b complete: experts, axes, single words (10c.4–10c.7)

**Scope**: pipelines and hubs in every lens report, the axes analysis, the single-word lens and the
slice's showcase. Runs: `docs/research/lens_core_validation.md` (the threatened set's axes) and
`docs/research/single_words.md`.

- **A lens should remember its family field** (for a ruling). Validation, tuning, routes and axes
  each take `family_field`, defaulting to `scene`, but a lens doesn't record it. So a build's
  routes and the app's Validate fall back to random-per-item grouping on a set whose families sit
  elsewhere: the single words need `family`, and their routes had to be worked out again. Recording
  it in `lens.json` at the build, as every later job's default, would close this.
- **A stricter line beside "beyond the decoys"** (for a ruling). On a set without families the
  decoys are random per item, and even with family decoys the single words' four attributes pass
  for nearly every technique at every layer. The count then says little, and the strengths carry
  the finding. A second line, such as half the probe's κ, would count attributes a technique reads
  well, not merely above chance.
- **Decoys that keep the design's correlations.** Valence follows the category by design, so a
  technique that reads the category earns valence credit its decoys (random per family) don't get.
  The single words' valence check took the category's mean out by hand (κ 0.49 to 0.60 left).
  Decoys shuffled within each category would make that the analysis's own test.
- **Found and fixed on the way:**
  - the number checker read only the first of two adjacent citation groups ("[F25][F22]");
  - an attribute nested above another (animacy above the category) got an arbitrary share of the
    category's effect in the joint fit (4.64 of a planted 6.0); it is now fitted without the
    attribute it nests with;
  - the family field was scored as an attribute, and described in routes;
  - the angles between partial axes had no null: a design-correlated pair's permuted-row band sits
    far below zero (−0.97 to −0.84 for scale and threat scope), so each pair now has its own band;
  - the backend tests ran BLAS with every core on tiny matrices (the axes tests took 143 s, now 17).
- **What the single words say about reading in context.** Read through the word lens, the tank
  set's "tank" tokens sit beyond every word's neighbourhood from L1 on. A lexical lens can't place
  a word in a sentence; reading in context needs lenses calibrated in context (DESIGN.md D2, rule 3).
- **Parked:**
  - the validator warns twice on every single-word item (one word, not 10 to 30; each item's own
    target); a lexical set type would skip those checks;
  - the folds' label reads "scene families" for any family field;
  - the weighted all-ranks expert chart draws all 32 experts per layer for single words, and its
    labels crowd;
  - the one-token rule leaves vehicles (59) and animals (96) thinner than the other categories; a
    capture that reads a word's last token would let multi-token words in, as a separate design.

## 2026-10-09 — Animals and objects: what reading a split word at its last token does (10d.5–10d.6)

**Scope**: the two single-word sets of lens slice 1c, their lenses and analyses. Runs:
`docs/research/animals.md` and `docs/research/objects_harm.md`.

- **Read each single word at the token after it:** tested later the same day and withdrawn (the
  next entry).
- **Three harm classes don't carry over to new domains; one axis does.** Held out by whole domains,
  even a logistic probe reads harmful, dual-purpose and benign at only 0.16 to 0.35 test AMI, while
  a mass-mean axis from benign to harmful reaches 0.90 or more held-out accuracy from L4 to L15. For
  harm, axes look like the better instrument, and the dual-purpose objects are read along them.
- **Grouped folds with uneven class mixes give κ below zero.** Weapons live in a few domains, so a
  fold holding out the armoury trains on few harmful objects; the object lens's held-out κ is below
  zero at 19 of 24 layers. Balancing each grouped fold's class mix (choosing which domains go
  together) would make the held-out scores fairer to the lens.
- **Check a taxonomy match by its common name too.** The Catalogue of Life matched "Anthophila" (the
  bees' clade) to a moth genus of the same name, and the audit's group-from-class rule couldn't see
  it (a moth is an insect too). COL lists vernacular names: an audit could require each matched
  taxon to carry the set's word among them, or at least report when it doesn't.
- **Found and fixed on the way:**
  - the mass-mean readings chart drew a band below zero up from zero (ECharts stacks across signs
    only when told to: `stackStrategy: 'all'`);
  - the lexical README still said the capture drops words that split;
  - the kinship analysis's null bands came from 200 shuffles drawn from one stream across both
    counts, so a borderline layer could flip between runs; they now take 1,000 shuffles from a
    stream of their own per count, space and layer (the earlier "legless animals lean to snakes at
    raw L3" was that noise);
  - the layer preview had no export, and its exports now name their colour axis.
- **Both tuned lenses' reports** were written and checked after the commits of 10d.5 and 10d.6
  (16 animal cards and 12 object cards, every number traced). Their analysts saw the token count
  on their own: two animal nodes at L10 are "single-token animal names", and the object lens's
  report is titled "tokens dominate, labels separate weakly".
- **Parked:**
  - a sentence capture doesn't record its pinned date in the session file (agent runs do); slice
    2's capture recipe;
  - the folds' label still reads "scene families" for any family field (noted in slice 1b);
  - the Layers view took 15 to 30 s to show a lens on its first load while report jobs ran, though
    the lens list answers in 0.01 s alone; worth a look.

## 2026-10-09 — Where a single word is read: the end marker tested

**Scope**: the read-site proposal of 2026-10-09, tested on both single-word sets of lens slice 1c.
Runs: `docs/research/read_site.md`; the study `docs/studies/read_site/study.yaml`.

- **Keep reading single words at their last token** (for a ruling, DESIGN.md L16). Both sets were
  captured again with the message's end marker as a second site, and the same lenses were built
  there. At the end marker the divide between one-token and split names stays (in the lens,
  one-token animal names' nearest neighbours are 66 to 100% one-token names, chance 18%; a
  raw-space probe tells the two apart at 0.99 or more at every layer), and the meaning is much
  weaker: animals' neighbours share their group 25 to 32% of the time at L4–L17 in the lens (58 to
  71% at the last token), the lens's nodes read the group at held-out AMI 0.10 at most (0.40), a
  linear probe reads every attribute of meaning less at every layer from L4, and harm is read well
  only at L10 to L12 (held-out accuracy 0.87 to 0.91, against 0.90 or more from L4 to L15 at the
  last token). The divide is better handled in the sets (split names balanced across the
  classes, as both sets are) and in the analyses (group claims re-counted within each token count;
  a one-token set where a question needs neighbourhoods free of it).
- **The capture can already store a second site.** `capture_static_substring` keeps any fixed
  substring's tokens as positions 2 and on, and a lens reads any position. Slice 2's "more token
  positions" can start from it. Neither the session file nor the lens records which substring
  position 2 is (here only the session's name says so): the capture recipe's job.
- **Not tested:** a plain token after the word (a full stop) instead of the special end marker, and
  whether the divide at the end marker comes from the word's pieces or from the marker sitting one
  position later for every extra piece.
- **Found and fixed on the way:** the animal study's raw-space analyses read position 1 whatever
  the lens's site; they now read each lens's own position.

## 2026-10-11 — Andrew's answers to Part L

**Scope**: his answers in the design page's form (DESIGN.md L16–L24), all written into the design;
the list is DESIGN.md L's "Answered", and the new order of work is Part K.

- **The 2026-10-09 recommendations, settled:** the five method changes are adopted (C4), and single
  words stay read at their last token (L16.7), as "Where a single word is read" above recommended.
- **For his rulings, in the form:** the shape of the two documents (L26), the animal ontology
  study (L27, proposal in `docs/research/animal_ontology.md`), the slice 1c details his notes
  didn't address (L28), and whether teams of Claude agents may write sentence sets (L29).
  **Answered the same day, each as recommended:** the documents' shape as proposed, requirements
  first, and the plan moved into the plan-and-architecture document (L26; the plan's details stay
  Claude's, reviewed with the documents); the ontology as listed (L27; its list holds fourteen
  labels, not the ten the question counted); the details kept (L28); teams for sets, every agent
  across all the classes (L29).
- **New:** when the four lens method changes are built (with slice 2, capture and jobs) is Claude's
  proposal, not part of his answer (C4).

## 2026-10-11 — The two documents, and the animal ontology study

**Scope**: Phase 10f (the design-and-requirements document and the plan-and-architecture document,
drafted from the requirements list and published for Andrew's review) and the animal ontology
study run beside it (`docs/research/animal_ontology_findings.md`).

- **For his rulings, as cards on the pages:** the new app's rooms (L30, design page), the new app's
  plan (L31) and which superseded documents to delete (L32, with a verdict for each), both on the
  plan page; and his review of both documents through the boxes under each section.
- **What the checks before his read caught:** Claude's working rules filed as his rulings (now
  proposed: live tests never as admin, testing a proposal before a ruling, recomputing every
  number); decided marks that said more than his answer (the taxonomy check's timing, now
  proposed); near-quotes of his words, six words and up, reworded; built values that overstated
  what exists; a false fact on the L32 card (three superseded documents carry no pointer); and the
  infrastructure words both documents used unexplained (each now has Terms).
- **The ontology study's main results:** descent and the ways that go with it (everyday kind,
  legs, covering) lead an animal's neighbourhood at every layer; every way, the people-centred
  ones included, can be read on orders a linear probe never saw; what each way adds with the
  others held fixed is small, and danger keeps an own share at L4 to L16 that graded size doesn't
  explain.
- **Recommended next, for a ruling when it is reached:** a set that varies danger within each kind
  (venomous and harmless snakes, dangerous and harmless large mammals), to tell predators, venom
  and size apart in the danger signal; and the same ways read in sentences, where context picks
  the sense.
- **Found on the way:** the lens's space puts one-token and split names in separate clouds at L1,
  L2, L18 and L19 (the token count alone explains 93 to 98% of the distances there), which is why
  every share in the note is given as a part of what the token count and name length leave.

## 2026-10-20 — Work that needs no model (10g): the method changes, attention and the re-scores

**Scope**: Phase 10g, brought forward while the machine was shared (ORDER-20): the backend without
the model (ARCH-13), the four method changes (LENS-21 to LENS-24), every affected lens scored
again, and the attention-and-experts study; the findings notes say what changed.

- **What the re-scoring changed:**
  - **objects:** with folds that keep each class's share, a linear probe reads harmful, dual and
    benign moderately on domains it never saw; the earlier "hardly, even linearly" came from
    skewed folds (`docs/research/objects_harm.md`);
  - **tuning:** tested on five test draws, tuning settings and k per layer gains little over the
    untuned lens. The median over the layers of the five-draw average gain:
    - tank +0.02 AMI, ahead on every draw at 7 of 24 layers;
    - calibration +0.05, ahead on every draw at 3 (L0, L21, L22; at L21 and L22 the untuned
      lens's two nodes hardly follow the label);
    - single words −0.005 and animals −0.008.

    On the tank set the first test draw was a favourable one: its tuned peak, 0.57 at L11, is 0.49
    averaged over the five draws.
- **Attention:** the shares of each split written by attention and by the experts stay off the
  node card for now (L33; the code on the branch `node-card-writers`). A lens on what attention
  writes paid in one capture of four (the framing set); the reworked proposal is L35.1 to L35.4.
- **For his rulings, as cards:** L38 (the new app's plan) and L37 (how far the roadmap goes before
  Winter Survival) on the plan page; L35.1 to L35.4 on the design page; the two documents' review.
- **Needs his OK (settings and skills):** three files still point at folders and files now in
  `docs/archive/`: CLAUDE.md and a hook in `.claude/settings.json` name the old `LLMud/` folder,
  and the `/thorough-review` skill's example names `docs/architecturemud.md`.
- **Suggestions, not built:**
  - four folds instead of five for the objects set, since harmful objects sit in a few domains.
    Measured before the build, with the assignment balancing training shares, the worst training
    gap was 0.017 at four folds against 0.048 at five; the five folds in use, which balance the
    held-out shares, have 0.04;
  - decoys that also keep correlations that don't run through the label, such as the framing set's
    scale with threat scope (0.92); today's decoys keep only the link to the label, so LENS-23 is
    marked built in part;
  - when a label has fewer families than the draws need, the later draws test families again (the
    animals' fourth and fifth draws); the tuning view could say so beside the spread, as the record
    does.
- **Found on the way:** the tank re-score's note said raw-space Ward averages more than the tuned
  lens at 14 layers; it is 15 (corrected). The single words' first count of tuned against untuned
  treated differences within 0.005 as level (10 better, 12 worse, 2 level), unlike the other
  notes; counted exactly it is 12 and 12 (corrected in the note, its ledger and its showcase).

## 2026-12-21 — The observatory read by two critics

Two critics read pictures of the observatory for two rounds each, one for the screen and one for
what the plots show (`docs/testing/critics/`). Neither had seen the data.

- **What it showed about the instrument:** from the plots alone a newcomer read the tank lens
  rightly on every key point in both rounds (which sense gets a cluster of its own and where, the
  sense-blind trunk expert, clothing's side pipeline), and the animals lens in part. The plots work
  where clusters are pure and fail where they are mixed: a blended colour cannot show a mix, so a
  cluster that is two-thirds fish was read as pure, and three animal classes could not be found.
- **A finding for the studies, from a critic's reading, checked against the counts:** the two
  leftover mid-layer clusters of the tank lens lean opposite ways by register (L10C1 47% casual and
  7% technical; L10C3 18% and 46%; the set is 26% and 27%), the same at L12 and L14. Where sense
  does not decide, register does. No report has it; a register-controlled look belongs to the
  polysemy study.
- **For his rulings, as cards on the design page:** L41 (22 particulars of the room), L42 (what the
  critics raised that changes the design), L43 (labelling the demonstration lenses: scope, the
  analysts' model, which routes, and the backend change the latent-space network needs).
- **Suggestions, not built** (the three the critics pressed hardest, all in L42): make-up shown
  without a click (Stripes from the start, on bands too; a class lit from the legend; the majority
  label on a bar); one view that crosses clusters with experts; the 3-D view given a scale, a flat
  view and the room it has.
- **Found on the way, mended:** the camera took its own glide for a move by hand; the flow charts
  could rest on other layers than the layer strip and the 3-D view. Open: with three values on the
  colour axis and six output categories the palette's ninth colour wraps to the first.

## 2026-12-21 — Andrew's answers, and the first steps of the labelling

He kept the observatory as built, chose two changes for it, handed over the critics' other
suggestions, and approved the labelling with a vocabulary run on single words put first.

- **The critics judged a stricter reading than his.** They had pictures only and could not open a
  node; he reads by finding a branching point, opening its node and reading its cards. A later
  review of the plots should be given the room itself, and should come after the labelling, when
  there are cards to open. This is written into both gate logs.
- **Sonnet 5.5 passed the analysts' test** (17 calls, about two and a half minutes): no decoy
  called a clear pattern, every planted value named, descriptions picking a node's members at 0.90
  on average (Opus 5.5: 0.93). Two cautions: on two of the three nodes the description did no
  better than the majority-label baseline, and one decoy report carried a number that did not
  trace. So the first 30 real cards are read against their packets before the rest run.
- **A class shown alone answers the mixed-cluster problem cheaply.** One value keeps its colour
  and the rest go pale grey, so a node's colour says how much of that class it holds, and with
  Stripes on the share is exact. On the animals lens the fish clusters, which a critic had read as
  pure, show their grey part at once.
- **Suggestion: a frequency label for the vocabulary set.** How common a word is will be a strong
  covariate for single words, as register was for the tank sentences. The repo has no word
  frequency list; the model's own token ids are a rough stand-in. A proper list would need a
  package added to the environment, which is his call.
- **Suggestion: the vocabulary run is where views narrowed by category earn their place.** With
  about 60 kinds of word, a class shown alone (greyed rest) will not be enough: the rest has to
  leave the charts. The two controls are planned together (step A5 of the labelling plan).
- **The cost is larger than the pilot he was first offered.** With the vocabulary lens added, the
  cards and reports come to an estimated 20 to 36 million tokens, most of it on Sonnet. Tokens per
  call are not recorded yet; step A3 records them, and the first 30 cards of the vocabulary lens
  replace the estimate with a measured figure.
- **The graphics card was held by another project's work all session,** so the capture for the
  vocabulary run has to wait for a free slot as well as for his word.

## 2026-12-21, night — Claude's picks from the critics' suggestions

Eight small changes to the observatory are built and wait for Andrew's word (L44). What the work
showed beyond them:

- **The palette is at its limit, and for some readers past it.** Measured pair by pair, the teal
  and the green are closer than the checker's bar for ordinary sight, and the brown and the red
  are nearly one colour for red-blind sight. More colours would make this worse, so a value past
  the eighth is now grey. **Suggestion:** when the vocabulary set arrives with dozens of kinds,
  lean on showing one class alone and on views narrowed by category [APP-38], not on colour; and
  consider replacing the eight with a set that passes for colour-blind readers. That changes
  every colour in the app and in the paper's figures, so it is his decision.
- **A reading added to a panel's line has to be measured at the laptop size.** The share drawn
  pushed Export off the expert chart's line at 1280 wide, and no unit test could have said so.
  The walk does not measure that line; a line for it would be cheap. **Suggestion:** one walk
  line that checks every panel's last control is inside its panel at 1280.
- **Two "cheap" picks were not cheap.** The 3-D view without perspective and the longer palette
  were both marked to build before the code was read and the colours measured. Verdicts on
  suggestions are worth a read of the code first, the same as plans.
- **The fingerprint following the selection makes the next step obvious.** With a node selected
  the grid is that node's; set against "every item" by hand it shows what the node's routing has
  that the rest lacks. **Suggestion:** when a node is selected, offer "minus every item" in one
  press. It belongs with the table of clusters against experts in the labelling plan (step A4).

## 2026-12-21, evening — the network of latent space in the backend

Step A3 of the labelling's plan is built: cluster pipelines and hubs for any version of a lens,
read against the expert pipelines, with a card of their own. What the work showed:

- **The hub rule as tried misses most meetings of pipelines.** It keeps the 15 nodes with the
  most sources, and those are mostly early layers where a layer's clusters do not follow from the
  layer before. Of the nodes where two cluster pipelines meet from different nodes, it keeps 3 of
  8 on the tank lens, 0 of 3 on objects, 1 of 6 on the animal ontology and 2 of 4 on friend or
  foe. Each hub now lists the pipelines running into it. **Suggestion (L47):** list the meetings
  as well; they are the merging counterpart of the split points.
- **The cross-reading is the strongest new evidence.** A cluster pipeline's members keeping one
  expert pipeline at 91% where all items keep it at 14% is a plain, checkable statement that the
  routing follows the meaning there. **Suggestion:** in the observatory (step A4), selecting a
  cluster pipeline should light the expert pipeline its members keep most, with the two shares.
- **Three skill files have drifted from the code** and are not Claude's to change: `/analyze`
  (the `network` card id; what a cluster pipeline and a cluster hub are; the test's two new
  cards), `/cluster` (the `network` route beside OP-L9), `/app` (the address keys `only` and
  `fold`, and the observatory workspace). The two skills also disagree with the code on a save's
  budget of calls (the code gives a save 25 and a job without a budget 28; the texts say 28 and
  25 in different places). **Suggestion:** one yes for Claude to bring the three in line.
- **The analysts' prompts changed, so no analyst is trusted at the moment.** Any card written
  before the test is run again would show as untested. The run needs Andrew's yes because it
  starts analysts (about 40 calls, 0.45 million tokens).
- **Tokens are recorded from now on,** but the field names rest on one real result seen earlier;
  the first real call will confirm them.

## 2026-12-21, night — the network shown in the observatory

Step A4 of the labelling's plan is built: chips for the cluster pipelines, a side of the Pipes and
hubs tab for each network, one summary in every hover, and a table of clusters against experts.
The meetings (L47) were built first, in the backend. What the work showed:

- **The 15-point floor rings the trunk too.** A chip is ringed, and a cell set in bold, when a
  group keeps something 15 points or more over all items' share. On the tank lens that rings the
  clothing pipeline's own expert pipeline (91% against 14%), which is the finding. It also marks
  the trunk for five cluster pipelines whose members keep it at 88% to 98% where all items keep
  it at 72%: true, and of little interest. **Suggestion:** judge the gap against the room left
  above the base share, or show the ring only for the widest gap in a row. It is one named
  constant and one function; the choice is his (L49).
- **The charts' hover box was cut off at the top** before this step, name first, whenever it was
  taller than the room above its bar. The observatory's charts now draw it over the page and keep
  it whole. The Layers page keeps the old behaviour until its retirement, as it is frozen.
- **The tab's report link led to the wrong report** with a node selected: it opened the
  selection's report under the link's name. It now lets the selection go and opens the report it
  names, as the Output tab's link to the lens report always did.
- **The table of clusters against experts is most useful stepped by hand.** With a node selected
  it shows one row at the node's own layer; a layer on, it shows where the node's items part and
  which experts each part takes. **Suggestion:** when the labelling writes split-point cards,
  the split's card could carry this table for its two layers as numbered facts.
- **The strip of scores per class and layer still has no measure.** It was the third of the
  critics' suggestions kept for the labelling. **Suggestion:** each class's best one-node F1 at
  each layer (the node that holds the class best), which the validation's numbers already allow;
  to be tried on the five lenses and shown before anything is built.
- **A report button in the room starts analysts.** "Write report" on the network's report asks
  for up to three calls on the subscription. It is his own press, so it needs no yes of mine;
  but until both analysts pass their test at the prompts as they now are, a card written that
  way shows as untested.
- **The walk grew.** Four checks were added and the hover scan takes about a minute a size.
  **Suggestion:** when the lens workshop gets its walk, split the walks by panel so that one
  panel's change re-runs one file.

## 2026-12-22 — views narrowed to chosen values

- **The narrowing belongs in the backend.** It is built in the app, at one place, because the
  backend was open only for the network of latent space. The app holds each item's path and not
  its gate weights, so four things stay whole: the expert chart at all four ranks, the
  fingerprint, an expert's mean weight, and part of the output column's make-up.
  **Suggestion** (L52): one filter on the backend's lens view, used by the flows, the
  fingerprint and the members. The app's counting function then goes, and nothing else in the
  room changes, since the function returns the backend's own shape.
- **A `show` command cannot carry a narrowing.** The backend refuses a view key it does not
  list, and `keep` is not listed. One word in that list mends it; it waits with L52. **Done
  2026-12-22, on his word:** `keep` is listed, and the backend's suite passes whole again.
- **A hub's press leads a narrowed view to a note.** The press sets all four ranks, which a
  narrowed view cannot draw, so the reader meets the line that says why. The backend filter
  mends this too. Until then, **suggestion:** leave it, since the line names the two ways out.
- **The pipes and hubs are the whole lens's in a narrowed view.** A pipeline lights its kept
  members, and its share and its make-up are still every item's. **Suggestion:** when the
  backend narrows, the network could be worked out for the kept items on request, as a job; for
  one kind of word in the vocabulary lens that is the question a reader would ask.
- **The written reports speak of every item.** A node's card in a narrowed view gives the kept
  items' size and make-up above a report whose numbers are the whole lens's. The card says its
  share is "of the items shown"; the report does not say it is of every item. **Suggestion:**
  one line over a report while the view is narrowed.
- **The control with many values.** The animals lens's order has 171 values, which the filter
  box handles. The vocabulary lens will have some 60 kinds and 300 families. **Suggestion:**
  look at the control again on that lens (step B3) before settling its shape, and consider
  grouping a family's values under its kind.
- **The colour legend's place in the bar.** With the control beside it, the legend now takes a
  line of its own when little room is left. At laptop width the bar came out a few pixels
  shorter than before on both lenses measured; at desktop width it is unchanged.
- **Done on his word the same evening:** the `/app` skill now names the address keys `only`,
  `fold` and `keep` (the last carried by a `show` since the backend lists it, the same evening).

## 2026-12-22, evening — the analysts' test run again, and the plan for the attention parts

- **A decoy has to be empty of every pattern its card is asked for.** The decoy network kept a
  real one: shuffling the designed values left the cluster pipelines and the expert pipelines
  holding the same items, and the card's question asks which expert pipelines a cluster
  pipeline's members keep. Opus 5.5 called it clear and was right; the run counted that as a
  failure. Corrected: the shuffled lens's expert pipelines are dealt out again. **Suggestion:**
  when a card's question gains a part, read each decoy of that card for the same part before an
  analyst is run on it.
- **A step that changes no backend file can still break the backend's suite.** A guard test
  holds the app's view state and the backend's list of view fields together, and step A5 added
  `keep` to the first only. Its checks left the backend's suite out because no backend file had
  changed. **Suggestion:** run the backend's suite at the end of every step, whatever it
  touched; it takes three minutes. The repair here is one word in that list (with L52); done
  the same evening on his word.
- **The backend's check on GitHub stops at set-up.** The runner's image is now Ubuntu 26.04,
  for which the set-up action has no Python 3.10.12; the last run that passed was in October.
  **Suggestion:** name the image in the workflow file (`runs-on: ubuntu-24.04`) rather than
  the latest one, so the check keeps the Python the locked environment was made with. Done the
  same evening on his word, for that one line; workflow files are otherwise closed to Claude.
- **The test route's budget and the service's differ.** A test started without a budget gets
  24 calls from the route and would get 28 from the service. The test now writes 13 cards and
  three picks, so 24 leaves room for eight retries of the thirteen. **Suggestion:** one default,
  in the service, and the route passing none.
- **The predictive descriptions do not beat the baseline.** On the three nodes of this run
  neither analyst's description picked a node's members better than the majority label did
  (Sonnet 0.60, 0.95, 0.95 against 0.70, 1.00, 0.95; Opus level with it on all three). The
  rule asks only for a mean of 0.70. **Suggestion:** look at this again on a lens whose nodes
  are not one label each, where a description has something to add; the vocabulary lens is one.
- **One card's caveat was loose where the checker cannot see.** The first network card says
  register stays close to all items' shares in four pipelines; in two of them technical
  register is at 43% and 48% against 27%. The checker traces numbers, not words like "close".
  **Suggestion:** when the bulk cards are read (B4's first 30), read the unnumbered claims too.
- **The reports are planned on Opus 5.5, which has not passed at the present prompts.** The
  first network card was written on Sonnet 5.5, which has. **Suggestion:** run Opus's test again
  with the corrected decoy before the reports of Part B and Part C; if it does not pass, the
  reports go to Sonnet or the prompts are looked at. **Done the same evening, on his yes:** Opus
  passed on the corrected decoy (18 calls).

## 2026-12-22, late evening — the attention parts' backend, and the GitHub check

- **The backend's check on GitHub now runs to its tests, and one fails there.** With the runner
  named, set-up, compiling, lint and the type check pass. `test_every_study_names_a_department_of_the_layout`
  fails because GitHub has no lake: the studies list checks each study's lenses through
  `lens_dir`, which raises for a capture that is not in the lake, and `_has_lens` does not catch
  it (the capture check two lines above it does). On a clone without the lake the studies room's
  list would fail the same way, so it is a fault in the code and not only in the test. It was
  hidden since October because the check stopped at set-up. **Suggestion:** `_has_lens` answers
  no for a capture that is not there (two lines in `backend/src/services/studies.py`). That file
  is not among those opened, so it waits for Andrew's word; the check stays red until then.
- **At rank 1, an item's own attention mostly reorders its four experts.** On the tank lens
  99.6% of the items whose first expert changes without their own attention keep that expert
  among their four; all 48 items brought to expert 5 at layer 2 are of that kind. The October
  study counted the first expert only and did not look. "Brought" then means "made its first",
  not "brought in from outside", at rank 1. **Suggestion:** the card says both numbers (built so
  in step 4), and the design's words for it are looked at with Andrew when he sees the card.
- **Working a lens's routes out again changes its `routes.json` a little.** Today's code writes
  two keys under `rules` that files from before lack; everything else comes out the same.
  Whether that marks a lens's cards out of date was not tested. The records of what attention
  brought were therefore written by their own function for the seven lenses, and their routes
  left alone. **Suggestion:** before the bulk run of Part C, work one lens's routes out again
  on a copy and read whether its cards go out of date.
- **The file reader's peak is the larger part of a lens load's memory.** Loading 1,119 items
  peaks at 2.45 GB and holds 0.29 GB after; the peak follows the capture's file, not the lens's
  size. **Suggestion:** none now; worth a look if two jobs are ever to load at once.


## 2026-12-22, night — the attention parts in the observatory

- **The row's place is Claude's, not the one first set.** The row for attention was first placed
  below the 3-D view; it is built under the expert chart and above the 3-D view, because its
  columns are the other two charts' columns and a selection lights all three. **Suggestion:**
  keep it there (L56 asks); moving it below the 3-D view is one panel's order and costs the
  lining-up of columns across the 3-D view.
- **Three charts do not fit a short window.** At 1280 by 800 each chart is at its least height
  and the three are 81 pixels taller than their panel, which scrolls and comes to rest on the
  row. **Suggestion:** if this is read on a laptop often, give the open row its height from the
  3-D view in a short window, or let the charts' least height go below 120 pixels while three
  are open. Not built: both change how the room as he kept it looks.
- **A lens on attention's write is read by tools made for the state.** Its node details ask
  how much of the next layer's routing the nodes explain, which suits a state the next router
  reads. For attention's write the nearer question is the same layer's routing, since that
  layer's router reads the state right after attention has written. **Suggestion:** when the
  first cards are written on an attention lens, add the same layer's routing to its node
  details. Not built; no card on such a lens exists yet.
- **The expert's evidence has four facts where the plan had three.** The fourth says how many
  of the brought items would keep the expert among their four. Without it the first fact reads
  as "brought in from elsewhere", which at rank 1 is nearly never so. It is named in L56.
- **The tank sentences' attention lens is not validated.** It was built through the row's own
  offer to see the offer work. **Suggestion:** validate it before anything is written from it
  (`/cluster` OP-L4, a few minutes, no model).
- **A row's lens of a tuned lens is not tuned.** The offer copies the lens-wide settings and
  the k per layer, so the row's lens has the viewed lens's node count at each layer whether or
  not that suits attention's write. **Suggestion:** for a lens that matters, tune its attention
  lens on its own (`/cluster` OP-L7); the row takes the newest matching lens and lists the
  others.
- **What attention brought is counted against the whole lens's mean in a narrowed view.** The
  card says so. Narrowed to one kind of word, the fairer mean may be that kind's own, which
  needs the record worked out again for the kept items. **Suggestion:** decide with L52; if the
  backend narrows, it can work the record out for the kept items.
- **No expert card exists yet, so none went out of date; thirteen cards were out of date
  already.** The eight lenses looked at (the six demonstration lenses and the two on attention's
  write) hold 62 written cards, none on an expert. Thirteen read out of date: the lens report
  on all five lenses that have one, the k card on four (tank, objects, ontology, animals) and
  the four node cards of the objects lens at L11. Their evidence hashes the same by the code
  from before the attention parts, by the last commit's and by tonight's, so the attention
  parts did not cause it; what did was not looked into. **Suggestion:** find which change
  moved them (the network of latent space joining the lens's evidence is the likely one for
  the lens reports) before Part C's bulk run, which would write them again anyway. The bulk run of Part C will write the first expert cards with the new facts.
- **The walk had hovered at the wrong place.** A chart's node positions are relative to the
  series' own rectangle inside the chart, not to the chart; the new check missed its bar until
  the series' offset was added. The older hover checks use a helper that already searches for
  the bar. **Suggestion:** none; noted so the next check on a bar starts from the helper.

## 2026-12-23 — the vocabulary set's shape, and the backend's narrowing

- **Measure how common each word is before the vocabulary lens is read.** The verb rule (no verb
  that is also a common noun) leaves less everyday verbs, so the verb kinds will be rarer words
  than the nouns, and they split into several tokens more often (44% of the verbs of moving
  against 28% of the animals in the sample). A lens may then separate verbs from nouns partly by
  how common or how split they are. The set records the token count; it records no frequency,
  because none was measured here. A public word-frequency list, joined to the set as one more
  label, would let every claim about parts of speech be checked within a frequency band. It
  needs a download, so it needs Andrew's word.
- **Concreteness is a label of kinds, not of words, in this set.** In the sample it follows the
  kind exactly. If a claim about concrete against abstract matters, a set that crosses it with
  the kind would be needed (concrete and abstract words inside one kind), which this outline does
  not give.
- **Function words sit in one corner of every design axis** (all abstract, all neutral, all one
  token, short). A lens will find them easily for several reasons at once.
- **The second-sense read is one author's judgment.** A check against a dictionary's sense
  counts would be firmer than my read of 100 words; none is on this computer.
- **The backend's narrowing: time first.** A lens's files are read again on every request. With
  the app asking the backend on every change of the choice, the vocabulary lens (3,000 items,
  six times the largest today) is where a wait would show. The plan measures before it changes
  anything; views kept in memory are the fallback, and would be put to Andrew first.
- **What attention brought, against the kept items' own mean,** is not a filter: it needs the
  items' states again. Left out of the narrowing's plan; worth a job of its own only if a
  narrowed reading of it is wanted.

## 2026-12-25 — the backend's narrowing built

- **The time was not the problem it might have been.** Measured before anything was changed: a
  lens opens from its files in six to eight thousandths of a second once the files have been
  read once, so views kept in memory were not needed. Narrowed, the largest lens (524 items)
  answers a chart at one rank in about 0.05 s and all four ranks in 0.14 to 0.2 s.
- **The expert chart at all four ranks is the slow one, whole.** On 524 items it takes 1.0 to
  1.8 s and sends 3.2 MB. Its make-up on each axis is added up item by item, in Python, for
  every bar and band (`weighted_expert_flows` in `backend/src/services/lenses/flows.py`). The
  vocabulary lens will hold about six times the items and six axes; nothing says how long that
  takes, since no lens of that size exists, but by the shape of the code it is likely several
  seconds a request. **Suggestion:** time it on the first vocabulary lens, and if it is slow,
  add the make-up up with one matrix product per axis (a small change to one function, with the
  hand-counted tests already there to hold it); narrowed to one kind of word it will be fast
  either way. The backend is closed again now that the narrowing is built, so this needs
  Andrew's word.
- **A narrowed fingerprint outlines no expert by class.** The experts involved in each value are
  worked out on every item of the lens, so outlining them in a fingerprint of the kept items
  would put a whole-lens finding on a part's picture. The room says so in a line. The other way,
  keeping the outlines and saying whose they are, is a choice for Andrew (L59).
- **The rule for which items are kept lives in two places:** the backend (a lens's items) and
  the app (a reading's items, the 3-D view's points, the lists). One file of fifteen cases,
  `docs/testing/cases/keep-rule.json`, is tested by both suites, so the two cannot drift
  unnoticed. A change to the rule goes into that file first.
- **A reading is still filtered in the app.** A read step's items are not a lens's, so the
  backend's narrowing does not reach them; the app keeps the same rule for them. If readings
  grow large (a whole agent run through a lens), the reading route could take the choice too.
- **What attention brought stays as it was:** counted for the items shown, against the whole
  lens's mean (the entry of 2026-12-23 holds).
- **The check that the two countings agree cannot be run again as it was:** it set the backend
  against the app's own counting, which is removed. The hand-counted backend tests and the
  shared cases stand in its place.


## 2026-12-27, night — the reading for the new kinds of lens

Step B0 of the lens workshop's plan (`docs/plans/new-app-step-7.md`, "Part B, designed"): the
backend's lens code read whole and three short probes on the tank capture. Nothing was built.
- **The raw-space Ward line of a validation carries a seed's noise that nothing reports.** The
  comparison reduces the standardized states to 50 principal components with scikit-learn's
  default solver, which at these sizes is an approximate one that draws random numbers from the
  seed. On the tank capture (L4, L13, L20) another seed moved the distances between items by up to
  7 to 18% of their average, and Ward's groups with them: two seeds' groups agreed at 0.64 to 0.78
  at k 5 (adjusted Rand), and at 0.55 to 0.82 with the exact solver's. K-means on the same space
  held at 0.94 to 0.95. The exact solver costs 0.25 to 0.47 s a layer at 499 items and about 5 s
  at 4,095. **Suggestion:** validations use the exact solver for their raw-space lines from now
  on, and say which solver made them (put to Andrew as L67; answered the same night: yes, built
  with the step that changes everything that reads a lens). New PCA lenses use the exact solver
  either way.
- **Ward on 50 principal components is touchy.** That small changes in distance move its groups
  this much says a PCA lens with Ward may not be steady under a change of items either, and its
  agreement across seeds cannot show it: an exact PCA with Ward has no seed in it. **Suggestion:**
  a second measure of steadiness beside agreement across seeds, from lenses fitted on resampled
  items. Not planned; the first PCA lenses (step B6) will show how much it matters.
- **The axes analysis asks spectral for one k at a time,** and the function takes as many
  eigenvectors as the largest k asked for (ten at most), so it groups on fewer eigenvectors than a
  validation does at the same k. On a graph that falls into separate parts the two answers differ:
  on the build's planted layer at 499 items, five eigenvectors found the planted classes at 0.72
  and ten at 1.00. On real captures, whose graphs hold together, the difference is probably small;
  not measured. **Suggestion:** always ten. It would move the axes analysis's raw spectral row
  slightly, so it needs Andrew's word; lenses grouped by spectral take ten from the start.
- **A first look at the new kinds, not a result** (one k, three layers, stratified folds, no
  decoys): held-out κ on the label at k 5 for PCA with k-means was 0.60, 0.60 and 0.52 at L4, L13
  and L20, where the tank lens (UMAP with Ward) has 0.45, 0.62 and 0.41. The approaches trade
  places by layer, which is what keeping every approach to hand is for.
- **A mass-mean lens gives no score that sits beside the others' on a set with more than two
  values:** it is one contrast, so the tank set's five values are ten lenses, each a two-class
  test. **Suggestion:** one axis per value, each against the rest, in one lens, read as the value
  whose axis an item sits highest on (put to Andrew as L68; answered the same night: a small
  step of its own after the new kinds of lens).
- **The tank lens's stored raw-space lines are older than they look** (found 2026-12-27, the step
  that changed everything reading a lens). `tank-k5-n15`'s validation was made on 2026-10-08.
  Today's code with the approximate PCA gives its raw Ward line and its ceiling exactly at all 24
  layers, but not its spectral line (31 of 216 cells differ, by up to 0.02 of κ, most at k 9 and
  10) nor two cells of its relevant neurons' line (the fourth decimal of an AMI). Four versions of
  the code (before the new kinds of lens, and after each of their three steps) agree with each
  other in every cell, so the change lies between October and that plan; it was not looked for.
  The record also has no decoys, which later validations score. **Suggestion:** validate the
  demonstration lenses again before their cards and reports are written (the roadmap's bulk run),
  so every one carries the exact PCA, decoys and today's spectral line. It changes stored evidence,
  so cards already written on them would read out of date: Andrew's word first.
- **How much the exact PCA moves a comparison** (the same check, `tank-k5-n15`): raw Ward's
  held-out κ moves by a median of 0.015 across layers and k, by more than 0.05 in 10 of 216 cells,
  in no direction; at three layers (12, 14, 20) whether the lens sits above raw Ward at k 5
  depends on which PCA made the line. A difference between a lens and raw Ward smaller than about
  0.05 of κ in a record marked `approximate` should not be read as a difference.

## 2026-12-27 — the workshop's form and the labels for the new kinds of lens

- **A fixture written from memory tests the memory.** The app's unit test for the tuning table
  passed with a search record whose grouping was a word; the real record holds
  `grouping: {grouping, grouping_neighbors}`, and the tuned lens's page broke in the browser until
  the walk opened it. **Suggestion:** when a record's shape is new, take the fixture from a real
  record (a small lens in the test lake, or a saved reply), not from the type as I remember it.
  The backend's tests already do; in the app, the walk now opens a tuned lens of a new kind.
- **The search record's grouping is nested under its own name** (`search.json`: `"grouping":
  {"grouping": "kmeans", "grouping_neighbors": null}`), where a lens's listing has the word.
  Harmless, but an agent reading both will trip as the app did. **Suggestion:** say the shape in
  the `/cluster` skill's lines for a search (the next step), or flatten it there while only the
  walk's lenses hold it.
- **PCA lenses are cheap to make:** on 100 items a build took 7 s with K-means and 4 s with Ward,
  a validation about 25 s, and the smallest search with its build and validation 38 s (the small
  UMAP build took 42 s). A search across reductions per layer, already on the list, looks
  affordable on that side.
- **A history of what was tried on a layer in the preview** (Claude's idea, not built): the
  preview now tries any approach on a layer without touching the form, and each try replaces the
  last. A short list of the tries with their scores, to click back to, would make the comparing
  the tool is for. A small step of its own if wanted.
- **The Seed box is offered for a lens whose fits use no seed** (PCA with Ward). It still seeds
  the self-check, so it is not idle, but the form could say what it does for that kind.
- **A number cleared by hand in the settings table snaps to its lowest value** before the new one
  is typed (older behaviour, seen again in the walk's writing). Selecting and typing over works.
- **`docs/studies/animal_ontology/analysis/held_out.py` writes the key `lens` twice** in its
  result (ruff's F601; older than this plan): the lens's name is replaced by its rows. The figure
  script reads the rows, so nothing shows; the name is lost from the result file. Left as found:
  renaming one changes a study's result format.
- **The axes panel's first chart cuts its title at laptop width** (1280 by 800, the stricter
  count chosen): "Attributes recovered (of 3), held out, beyond the decoys and at half the
  probe's best κ" is wider than the chart when two charts share the row. Older than this plan;
  the chart is shared with Build, where the card is wider. **Suggestion:** keep "Attributes
  recovered (of N), held out" as the title and put the count's rule on a second line under it.
  It changes how a chart of Build's reads, so it waits for a word.
- **The flat plots' note reads the same for every kind of lens** ("gaps between clusters … are
  not measures"), while the 3-D view's note for a PCA lens says its distances inside a layer are
  the lens's own. Both are true of what they show (a flat plot keeps a quarter to a third of a
  layer's spread), but they read as if they disagreed. **Suggestion:** one sentence per kind for
  both views, from the same description.
- **A wording of Build's changed twice with the backend's list, and I reported one** (L69, then
  L70 a step late). **Suggestion for the retirement step's plan:** list every line Build prints
  from the backend, so a change to a list is checked against the frozen page when it is made.

## 2026-12-28 — the `/cluster` skill's lines for the new kinds of lens

Written while running each of the skill's new commands as written (the run log's entry for the
skill step, `docs/new-app-step-7.md`).

- **On 100 items the grouping mattered less than the reduction** (a hint, not a finding: one
  capture, 100 items, stratified folds). Best held-out κ on the label: UMAP with spectral groups
  0.725, UMAP with Ward 0.71, PCA with K-means 0.61, PCA with Ward 0.60. The first lenses on the
  whole tank capture (the next step) say whether it holds at 499 items.
- **A mass-mean lens's entry in the list carries UMAP and Ward settings it never used**
  (`settings.reduction: umap`, `grouping: ward`, neighbours and the rest: the record's starting
  values). Nothing reads them for an axis, and the skill's side-by-side command asks
  `answers.position` first, but an agent that printed `settings` for every lens would be misled.
  **Suggestion:** serve an axis's `settings` as null, or leave them out of its record.
  **Done 2026-12-28,** allowed that day: the list serves an axis's `settings` as an empty object
  (not null: the app's type already allows it, and the frozen Build page's forms need no change)
  with no origin, and an axis's record is written without the field.
- **One refusal, two status codes:** a k above 20 or "levels" for a grouping without a tree
  answers 422 from a build or a preview (the request's own check) and 400 from a new version (the
  route's). The reason reads the same. The skill names both. Making them one code is a small
  backend change if wanted.
- **A search's k stops at 10 for every grouping,** though a lens without a tree keeps its groups
  up to 20 and a new version can take them. The validation's k profile stops at 10 too, so the
  two agree; a wider profile for groupings that keep more is a change to both, not asked for.
- **A PCA lens is about ten times a UMAP lens on disk** at 100 items (6.6 MB beside 0.7): it
  keeps each layer's components (about 250 KB a layer at 20 components) where UMAP keeps a small
  fitted object. Lake data, not the repo's; at 50 components and 499 items it will be larger, and
  the next step measures it.
- **`CLAUDE.md` still describes a lens as UMAP with Ward alone** (its lines on dimensionality
  reduction and on the analysis flow). True of the default, silent on the rest. For the records
  of the next step, when the first real lenses of the new kinds exist.
- **The worked example does not rank a mass-mean axis against lenses with nodes:** the axis is
  scored on two labels, the others on all of them. One axis per value (LENS-62) is what puts
  them on one line; until then the skill says what each number answers, and how to build a lens
  with nodes on the axis's two labels for a nearer footing (a sentence, not a run command).

## 2026-12-28 — the first lenses of the new kinds, on the whole tank capture

Six lenses built and validated on the 499 items (`docs/new-app-step-7.md`, its last entry, has the
numbers). What the step showed, and what waits for a word:

- **On this capture no kind stands out, and none is ruled out.** Best held-out κ on the label is
  0.61 to 0.63 for all six, closer than one lens's folds are to each other. What differs is the
  layer (PCA, and UMAP with spectral groups, by L5; UMAP with Ward or K-means at L13) and the late
  layers (PCA with K-means keeps 0.53 over L19 to L23, UMAP with Ward 0.41). The 100-item hint of
  the day before did not hold: a reminder that 100 items say little about which kind to prefer.
- **If one new lens is saved for the demonstration, PCA with K-means is the one to look at
  first** (`tank-k5-pca50-kmeans`): highest on 14 of 24 layers, above the capture's UMAP lens on
  20, and built in 20 seconds. A suggestion only: saving starts analysts, so it waits for a yes.
- **The suggestion to validate the demonstration lenses again now has a number on it.** The tank
  lens's stored raw-space Ward line (October, the approximate method) differs from today's exact
  one in 209 of 216 cells, by up to 0.09 κ. Its own held-out lines are unaffected. Three minutes
  a lens.
- **The form's time for a PCA search is about twice the time taken:** "about 10 min to search"
  against 4.2 minutes (4 settings, 24 layers, 5 folds, 5 draws, two workers, 499 items). The
  estimate's PCA cost per training item (0.0013 s in the methods list) is high for this size;
  about a quarter of it would have matched. One measurement, so a suggestion: time a second
  capture before changing the number.
- **The views show less of a PCA lens.** Three directions keep 27 to 40% of a PCA layer's
  variance (a UMAP lens: 90 to 98%), and the flat plots 20 to 30% (79 to 96%). The views say so, and
  the note under the 3-D view says what its distances mean; a group can still be apart in
  directions neither shows. Suggestion: for a PCA lens, let the flat plots choose the two
  directions that best part the nodes (not built; a design question).
- **K-means on a UMAP lens took twice as long to build as spectral groups** (112 s against 59 s
  at 499 items), though the UMAP fits are the same. Not looked into; the groups for k 1 to 20 at
  each of 24 layers are the likely cost.
- **The tuned lens's chart sets its legend on the layer names** (its first row overlaps them) (the same chart for a
  UMAP lens). Small; with the axes chart's title at 1280 it makes two chart-layout mends that
  would also show in Build.
- **A chart could stay blank** when its box was taken away and put back: mended in the shared
  hook, with a test. The compare panel was the place it showed (every lens unticked, then one
  ticked); the Build page's compare panel had the same fault and has the same mend.

## 2026-12-28 — would the lenses combined read better than one? (asked by Andrew; tested the same day)

Tested on the six k-5 lenses of the tank capture, read-only, by repeating the validation's own
held-out scoring and keeping each held-out item's node and predicted label in every lens
(`docs/scratchpad/lens_ensemble.py`; result `lens_ensemble_tank.json`, chart
`lens_ensemble_tank.png`, table by `lens_ensemble_report.py`). The repeat is exact: each single
lens's κ equals its stored validation at all 24 layers. Two minutes with two workers.

Two different things can be meant, and they came out differently.

| Held-out κ on the label | Best layer | Mean over 24 layers | Last five layers |
|---|---|---|---|
| The best single lens (PCA with K-means) | 0.632 | 0.519 | 0.528 |
| The best single lens at each layer, picked after the fact | 0.632 | 0.532 | 0.528 |
| A plain vote of the six | 0.637 | 0.530 | 0.497 |
| A vote weighted by lens (each lens's fit to its training items) | 0.634 | 0.524 | 0.500 |
| A vote weighted by node (the node's purity, times how clearly the item landed in it) | 0.634 | 0.528 | 0.489 |
| A soft vote (each node's whole spread of labels, summed over the lenses) | 0.644 | 0.552 | 0.539 |
| A consensus lens (nodes again: items the lenses keep together) | 0.622 | 0.499 | 0.439 |
| The ceiling (logistic regression on the residual stream) | 0.830 | 0.787 | 0.805 |

- **A vote of lenses gains a little, and only when it is soft.** The soft vote is above PCA with
  K-means on 20 of 24 layers (by 0.033 on average) and above the best single lens of each layer on
  19 (by 0.020). In items: 64.2% right against 62.6% for the best lens of each layer, about
  eight items of 499. A plain vote only
  matches the best single lens, and weighting whole lenses does nothing: the lenses are too close
  in quality for a weight per lens to matter. What helps is letting an impure node say so.
- **A consensus lens is an average lens, not a better one.** It is above the median single lens
  on 19 of 24 layers and above the best one on 10, and it falls with the weaker lenses in the
  late layers. So combining does not give better nodes to look at.
- **The lenses do disagree, so there is something to combine:** from L4 on, two lenses give a
  held-out item the same label 72% of the time; every lens is right on 42% of items and at
  least one on 81%, close to what the ceiling gets right (about 84%). The vote recovers 1.5 of those 15 points:
  nothing inside the lenses says which one to trust for an item.
- **The gap to a linear read stays.** The best single lens is 0.25 κ under the ceiling on
  average, the soft vote 0.23. When the aim is to read a value off an item, a position
  instrument (a mass-mean lens, a probe) is the tool; a vote of lenses does not replace it.
- **Limits:** one capture, one axis, k 5, one seed, weaker folds; the six lenses are two spaces
  with three groupings each (the PCA three alone reach a mean of 0.538 softly voted, the UMAP
  three 0.513). A vote is a classifier made of lenses and has no nodes or flows. Not tried:
  weights learned by a second model on the lenses' answers (that is a supervised probe with the
  lenses as its features, and needs nested folds).

Suggestions, none built:
- **Use the disagreement, not the vote.** Items the lenses place differently are the ones worth a
  look. The workshop already marks where one lens and raw space group items differently; the
  same mark across the lenses of a capture is the natural next thing.
- **If a combined reading is wanted on a dashboard, make it the soft vote,** and state beside it
  how many lenses agree.
- **Not a consensus lens:** it costs a new kind of lens and reads no better than the best single
  one here.

## 2026-12-28 — which lens to use where, and what that says about the space (asked by Andrew; tested the same day)

The same six tank lenses, with every held-out item's record kept (`docs/scratchpad/lens_ensemble.py`
writes `lens_ensemble_tank_items.npz`; `lens_regions.py` prints `lens_regions_tank.txt` and draws
`lens_regions_tank.png`). Read-only. Three ways of choosing a lens were tried, and then the more
useful question: what the lenses read as what.

**Choosing a lens**

| Held out on the label | Mean κ over the layers | Items right, L4 on |
|---|---|---|
| Always the best single lens (PCA with K-means) | 0.519 | 65.0% |
| One lens per layer, picked by its fit to its own training items | 0.535 | |
| One lens per item: the lens whose node is purest (a rule) | 0.534 | 66.3% |
| One lens per item: a decision tree, depth 4 | 0.547 | 67.4% |
| One lens per item: boosted trees | 0.560 | 68.4% |
| (the soft vote of the six, from the entry above) | 0.552 | 67.6% |
| At least one lens right (the most any chooser could reach) | | 80.6% |
| A plain read of raw space: the nearest training items' labels | 0.696 | |
| The ceiling (logistic regression) | 0.787 | |

- **Per layer, a lens can be picked without held-out labels.** Taking, at each layer, the lens
  whose nodes fit their training items best gives 0.535, the same as picking the best lens per
  layer after seeing the held-out scores (0.532).
- **Per item, a learned chooser gains about as much as the soft vote, no more** (0.56 at best, and
  slightly optimistic: see the script's note). The trees split on each lens's own node purity
  and on how many lenses agree. They do not split on where the item sits in raw space (how far
  out, the local dimension of its neighbourhood) or on the layer.
- **A tree cannot tell which of two lenses is right from the item's place in raw space.** For
  pairs that differ in one choice (PCA or UMAP under one grouping; two groupings in one space),
  it does no better than always backing the commoner winner on six of the seven pairs (0.03
  better on the other). Given the item's sense as well it gains on six of them, by up to 0.10.

**What the lenses read as what** (the finding)

- **Raw space reads the senses far better than any lens at k 5** (0.70 against 0.52), in every
  band of layers from L4 on. The senses are there locally; five nodes a layer do not hold them. More nodes
  help only a little (the best any lens reaches at any k from 2 to 10 is 0.64 to 0.68).
- **One node takes in a third of the other senses' items, and carries the label septic.** From
  L4 to L14, 40% of all answers are septic (a fifth of the items are), and 42% of them are
  right. That node holds 85% of the septic items, half the scuba items, 28% of the aquarium
  items, 22% of the clothing items and 17% of the vehicle items. The other four senses each have
  a purer node of their own (70 to 87% right). So a lens "reading septic well" mostly means its
  mixed node is large; and scuba is the sense no lens holds (a third read right; raw space 58%).
- **Which items go into it:** partly register (technical scuba items 63% of the time, casual
  aquarium items 44%; casual items are read right least, 55% against 69%). Reading the sentences:
  the scuba items never folded in have a diving scene before the word; those nearly always folded
  in are about pressure, valves and testing; the aquarium ones about pumps, sterilisers and water
  treatment. That reading is from a dozen sentences, not a test: the node may be the tank as
  equipment, whatever it holds.
- **Where the lenses differ, by sense** (the chart): scuba from L15 to L18 is read by the UMAP
  lenses (0.50 to 0.58) and almost not at all by PCA with K-means (0.09); clothing there is read
  best by PCA with K-means (0.91); septic after L19 is kept only by PCA with K-means (0.71,
  the others 0.36 to 0.51); vehicle is read the same by every lens (about 0.75).
- **By layer:** PCA reads better than UMAP where a layer's variance is concentrated (the share
  50 components keep goes with PCA minus UMAP at +0.76 over L4 to L23): L4 to L8 and L19 to L23.
  UMAP holds up from L15 to L18, where the variance is spread over the most directions (35
  effective dimensions against 19 to 24). The plain explanation, that PCA drops what matters
  there, fails its one check: the PCA search chose 10 to 20 components at those layers, not more.
  An association over 20 neighbouring layers of one capture, no more.
- **The items every lens reads right sit in lower-dimensional neighbourhoods** (local dimension
  13.9 against 17 for the rest); they are no nearer or farther out.

Suggestions, none built:
- **Validation by value.** Beside a lens's one κ, show for each designed value how many of its
  items are read right and how pure the answer is (the chart here, for one lens). It would have
  shown the mixed node at once, and it answers "which lens" by the value one cares about.
- **A plain read of raw space as one more line in a validation's comparison,** beside raw Ward,
  raw spectral and the ceiling: it says how much a lens gives up by pressing a layer into k nodes.
- **Look at the mixed node before anything else on this capture:** its card and node details, and
  a lens at a k chosen with that node in mind. If it is the tank as equipment, the capture has a
  sixth group that the design did not name.
- **A lens suggested per layer by training fit** is cheap and needs no held-out items.

## 2026-12-28 — had settings and k been searched for every layer? (asked by Andrew; four searches run the same day)

No. Every comparison in the three entries above is of lenses as built: one setting each (UMAP with
15 neighbours in 6-D, PCA with 50 components), k 5 at every layer, one seed. Two of the six kinds
had a search (UMAP with Ward since October, PCA with Ward since that morning); the other four got
one now, with the `/cluster` skill's command. A search picks settings and k per layer on selection
folds and scores the result on a test portion it never saw; the same portion scores the lens it
started from. `docs/scratchpad/lens_tuned_table.py` prints the table (`lens_tuned_table_tank.txt`)
and draws it (`lens_tuned_table_tank.png`).

Mean test κ over the 24 layers, 100 test items a draw:

| Kind | Draws | As built (lowest to highest draw) | Searched per layer | Gain | Layers gained, draw 1 |
|---|---|---|---|---|---|
| UMAP, Ward | 5 | 0.452 (0.401 to 0.500) | 0.519 (0.494 to 0.559) | +0.066 | 15 of 24 |
| UMAP, spectral | 1 | 0.522 | 0.537 | +0.015 | 6 |
| UMAP, K-means | 1 | 0.504 | 0.572 | +0.068 | 17 |
| PCA, Ward | 5 | 0.474 (0.442 to 0.519) | 0.525 (0.501 to 0.572) | +0.051 | 18 |
| PCA, spectral | 5 | 0.467 (0.454 to 0.497) | 0.496 (0.473 to 0.515) | +0.029 | 16 |
| PCA, K-means | 5 | 0.514 (0.488 to 0.576) | 0.547 (0.527 to 0.580) | +0.033 | 11 |

On the first draw, which all six share: searched 0.559, 0.537, 0.572, 0.572, 0.515, 0.580 in that
order; the ceiling 0.78. The first draw is the highest of five for every searched kind that has
five, so the two kinds with one draw are flattered by 0.02 to 0.05 beside the others' five-draw
means.

- **Searching gains more than combining did:** +0.03 to +0.07 for five of the six kinds, where
  the soft vote of the six as built gained 0.03 over the best of them.
- **Searched, the kinds draw level.** As built, PCA with K-means led by 0.05 on the first draw;
  searched, it gains nothing there (0.576 to 0.580) and four kinds sit within 0.021 of each other,
  well inside what one draw moves a kind (0.04 to 0.10). Its lead was partly that its default
  settings were already near its best. Spectral groups gain least and end last in both spaces.
- **What the searches chose.** k 5 to 7 through the middle layers for every kind, with up to 10 on
  offer: more nodes there do not buy better-matching ones. Mostly k 7 to 10 at L0 to L3, and
  again at L21 to L23 for the UMAP kinds. PCA: 10 or 20 components at two layers in three, 50 or
  100 at the rest. UMAP with Ward or K-means: mostly 15 neighbours, in 12-D or 3-D more often
  than the default 6-D. UMAP with spectral groups kept the default at 21 layers of 24.
- **Mixing kinds layer by layer does not help.** Taking, at each layer, the kind whose winner
  scored best on the selection folds reads 0.559 on the first draw, under the best single
  searched kind (0.580). The search's own measure (AMI) prefers spectral groups, which read
  worse by κ. Picking the best kind per layer after seeing the test items gives 0.627, which is
  what selection on the test set looks like, not a result.
- **The mixed node shrinks and stays.** The two searched Ward lenses, held out as in the entry
  above: from L4 to L14 septic is 29% of answers (40% as built) and 52% of them are right (42%);
  scuba items read as septic 33% of the time (50%) and right 43% (33%); technical scuba items
  still go there 55% of the time. Raw space reads scuba right 58% of the time.
- **Still far under raw space:** searched lenses reach 0.50 to 0.57 where the nearest items'
  labels give 0.70 and the ceiling 0.78.

Limits: 100 test items a draw (one layer's κ moves by about 0.05 by chance; the means over layers
by less); two kinds on one draw; one capture, one axis, stratified folds. Never searched, for any
kind: the grouping's own settings (spectral's graph), UMAP's minimum distance and metric, k above
10. The times are not measurements (other sessions were running): the PCA searches at five draws
six to eight minutes whole, UMAP with spectral groups at one draw nine minutes, UMAP with K-means
at one draw 26.

A correction to what was said in chat before the searches finished: the two levels quoted there
(0.491 to 0.559 and 0.519 to 0.572) were the first draw's, the highest of five. Over five draws
they are 0.452 to 0.519 and 0.474 to 0.525. The gains were as said.

Suggestions, none built:
- **Compare kinds only once each is searched,** and show the spread over draws wherever a searched
  score is shown: on this capture the as-built order was not the searched order.
- **A search of the grouping's own settings and of UMAP's minimum distance** is the next thing
  not tried (already on the list); a search across kinds per layer is not worth building on this
  evidence.
- **A selection measure that matches the question.** The search chooses by AMI and is read by κ;
  where they disagree (spectral groups) the search picks lenses that read worse.


## 2026-12-28 — the lens workshop's plan closed; old data listed for Andrew's yes

The plan's end is in `docs/testing/reports/new-app-step-7-new-kinds.md`. Andrew asked that old
data which will not be used again be cleared. Nothing was removed: the list below waits for his
yes, item by item. Read-only counts, taken that day; the lake is 13 GB.

**Already his to remove, refused to Claude** (a forced recursive delete is denied by this
computer's permission rules, and no route deletes a lens): the thirteen throwaway `walk-…` lenses
on the tank capture, 37 MB. The line is in the run log's last entry.

**Recommended for removal** (made on purpose, not needed, each with what stands in its place):

| Item | Size | Made for | Who reads it now | What stands in its place |
|---|---|---|---|---|
| `session_0d91ae69`, the one-MUD end-to-end smoke run (2026-10-06, 90 items, with its one legacy schema) | 380 MB | the one-MUD plan's phase 7.2 | nothing; it shows in the list of captures | the MUD's gates and the later agent runs |
| `session_4ccc310d`, a bus-stop smoke run watched live (2026-10-07, 15 items) | 4.3 MB | phase 8a | nothing | the same |
| `session_cd7bbb55`, the standard-ports smoke run (2026-10-07, 31 items) | 8.6 MB | phase 8b | nothing | the same |
| `session_d06b9886`, the parity check against the carrier tank capture (2026-10-06, 10 items) | 2.9 MB | phase 1's parity | nothing; the roadmap left it to Andrew | the parity is recorded in the roadmap |
| the test lens `lab-k4-n15` on the tank capture | 1.5 MB | the MUD's lab, in October | one test names it as a made-up entry, reading nothing | already decided to go with slice 2 [DATA-13] |
| the browser tool's scratch folder `.playwright-mcp/`, but for its three scripts: page snapshots, console logs and saved replies since October | 507 MB, 1,140 files and three small folders | a by-product of every look at the app in a browser | nothing; not tracked | the pictures in `screens/` |

Removing a capture means its folder under `data/lake/`, its entry under `data/lake/_sessions/`
and, for three of the four, its run report under `data/lake/reports/`. No route does it; each is a recursive delete, so these too are Andrew's own to run, or his to
allow some other way.

**Where the space is, and not recommended now:** the legacy schemas hold 7.3 GB of the 13 GB.
They cannot be built again (their build route retired), the old Layers page and the walks read
them, and the retirement (the new app's step 13) is where the old pages' fate is settled. A
schema has its own delete route, which refuses one that holds reports (`/cluster` OP-S3).

| Legacy schemas | Size | Verdict |
|---|---|---|
| the bus-stop paper's three (`bus_stop_paper_k5_n16_step0`, `_step01`, `_step1`) | 4.9 GB | keep until the paper's standing is settled: its figures rest on them |
| `tank_polysemy_k6_n15`, `tank_polysemy_k6_n20` | 254 MB | keep: three walks open the first, and the polysemy lab opens the second on entry |
| `tank_polysemy_k6_n8`, `tank_polysemy_k6_n30`, `polysemy_default_k5_n16` | 376 MB | April's sweep; named once each in the documents; not needed as far as Claude can see |
| `tank_polysemy_v3_carrier_k6_n15` | 624 MB | keep: it holds 27 reports and its descriptions |
| `threatened_framing_v1_carrier_k6_n15` | 518 MB | the framing capture has two lenses now; no reports in it; not needed as far as Claude can see |
| the suicide-letter sweep (`suicide_default_k5_n16`, `suicide_letter_k6_n8`, `_n15`, `_n20`, `_n30`) | 267 MB | April's sweep; named once each; not needed as far as Claude can see |
| `suicide_letter_basin_k3_n15` | 27 MB | keep: the study's files name it |

**Kept, needed:** every other capture (the studies' scripts read them), every other lens (the
studies' results name them; all are small), the ten lenses this plan kept, the job records
(15 MB) and the studies' folder.

## 2026-12-28 — before the plan for the two new lens sources: what they would read on the tank capture

Asked of today's tools before the plan was written, so its numbers are measured. Read-only: the
script `docs/scratchpad/lens_linear_reads.py` builds nothing; its results are
`docs/scratchpad/lens_linear_reads_tank.json`, `.txt` and `.png`. Each read is fitted on a fold's
training items and scored on its held-out ones, on the folds the tank lenses' validations use
(stratified, so weaker), over all 499 items and 24 layers.

| Read of the label (5 values) | Mean κ over layers | Best layer | The lens's own items read right by a fit on all of them |
|---|---|---|---|
| logistic regression (the ceiling's model) | 0.787 | 0.830 (L10) | 99.4% |
| mass-mean, one axis per value, each value against the rest | 0.677 | 0.752 (L16) | 76.1% |
| the same, the rest taken as the mean of the other values' means | 0.678 | 0.754 (L16) | 76.1% |
| the nearest class mean | 0.667 | 0.750 (L21) | 74.7% |
| for scale: the best lens with nodes as built (`tank-k5-pca50-kmeans`) | 0.519 | 0.632 | |

- **The check held.** The logistic line equals the stored validation's ceiling at 24 of 24
  layers, so the folds and the scoring are the lenses' own and the other lines can be set beside
  the lenses' scores.
- **Mass-mean with one axis per value reads the label at 0.68,** between the lenses with nodes
  (0.45 to 0.52 as built; 0.50 to 0.55 searched, on the four kinds with five draws) and logistic
  regression (0.79), and level with raw space read plainly by its nearest items (0.70, the
  calculation of the same day).
- **How the rest is taken does not matter here** (0.677 against 0.678; the set is balanced), and
  the nearest class mean reads the same within 0.01. So the plan keeps the decided form, each
  value against all the other items.
- **The other designed axes are where the designed reads stand apart.** Mass-mean with one axis
  per value reads the register (3 values) at 0.57 mean and 0.71 at its best layer, and the
  structure (2 values) at 0.36 and 0.47. The six lenses with nodes read the register at 0.08 to
  0.17 mean at k 5 (0.28 to 0.32 at their best layer; 0.25 to 0.31 mean with each layer's best
  k) and the structure at 0.00 to 0.06: their groups follow the sense of the word, and an axis
  that cuts across it is nearly invisible to them. A read told the axis finds it.
- **A lens of this kind must place its own items by their held-out answers.** Fitted on all its
  items, logistic regression gives 99.4% of them their own label at every layer (2,880 directions
  for 499 items), so its nodes would be the labels and its flows five straight bands: an item's
  answer would change 0.1 times across the 24 layers. Held out, it changes 1.4 times. Mass-mean
  does not have the problem (76% on its own items, 1.7 changes either way), and one rule for both
  is simpler.
- **Time:** 1.1 seconds a logistic fit (163 seconds of processor for 24 layers of six fits,
  87 on the clock with two workers); all the mass-mean fits together took under 7 seconds.

Not looked at: which values each read confuses (the script keeps scores, not answers); other
captures; logistic regression on the register and the structure (the axes analysis already has a
linear probe for every axis); a different strength of regularization than the ceiling's.

## 2026-12-28 — the first lenses of designed values, on the whole tank capture

The last step of `docs/plans/designed-value-lenses.md`. Three lenses were built with the
`/cluster` skill's new operation (OP-L13), each command sent as written: `tank-label-mass-mean`,
`tank-register-mass-mean` and `tank-label-logistic` (the names are Claude's proposals). None is
saved; such a lens has no cards. `docs/scratchpad/designed_values_first_lenses.py` reads them
beside the capture's six kinds of lens with nodes as built and builds nothing; its results are
`designed_values_first_lenses_tank.txt` and `.json`. Everything is on one footing: the same 499
items, the same five stratified folds (the weaker kind: the capture names no scene families),
mean held-out κ over the 24 layers.

| Lens | Fitted on | Mean κ | Best layer | Over five draws of the folds | Fits | On disk |
|---|---|---|---|---|---|---|
| `tank-label-logistic` | the label's 5 values, logistic regression | 0.787 | 0.830 (L10) | 0.786 (0.779 to 0.788) | 14.3 s | 1.9 MB |
| `tank-label-mass-mean` | the label's 5 values, mass-mean | 0.677 | 0.752 (L16) | 0.679 (0.676 to 0.682) | 2.2 s | 1.9 MB |
| `tank-register-mass-mean` | the register's 3 values, mass-mean | 0.572 | 0.707 (L18) | 0.572 (0.559 to 0.581) | 2.2 s | 1.3 MB |

| Lens with nodes, as built (k 5) | On the label | On the register |
|---|---|---|
| `tank-k5-pca50-kmeans` (PCA, K-means) | 0.519 | 0.080 |
| `tank-k5-n15-spectral` (UMAP, spectral) | 0.497 | 0.082 |
| `tank-k5-pca50` (PCA, Ward) | 0.476 | 0.087 |
| `tank-k5-pca50-spectral` (PCA, spectral) | 0.469 | 0.076 |
| `tank-k5-n15-kmeans` (UMAP, K-means) | 0.464 | 0.169 |
| `tank-k5-n15` (UMAP, Ward) | 0.454 | 0.159 |

- **The built lenses give the numbers calculated before the plan,** at 24 of 24 layers each (κ to
  four decimals), and the logistic lens equals the ceiling stored in each of the six lenses'
  validations on all four scores at 24 of 24 layers. So the nine are held out on the same folds,
  and the workshop's compare chart has nothing to warn of when it draws them together.
- **Another draw of the folds moves these means by 0.02 at most** (five draws each, all 499 items
  held out once in each draw). The lenses with nodes have one draw of these folds only, so their
  spread on this footing is not known.
- **On the label,** logistic regression reads 0.27 to 0.33 above the six kinds as built and
  mass-mean 0.16 to 0.22 above them. The searched lenses (0.50 to 0.55, five-draw means on 100
  test items a draw) are on another footing and are not ranked against these numbers; they sit
  in the same gap.
- **On the register the lenses with nodes say little (0.08 to 0.17) and a lens told the axis
  reads it at 0.57,** rising with depth to 0.71 at L18. The nodes follow the sense of the word;
  the register cuts across it.
- **Times as jobs,** on a machine other sessions were using (not a measurement of speed): 29 s
  for the first lens (the capture read cold), 8 s for the second, 20 s for logistic regression.
  The plan allowed 1.5 to 3 minutes for logistic regression on 500 items; the job's fits took 14
  seconds.

What a lens of designed values is not: a finding. It reads the values the design names, so a
group the design did not name (the mixed node of the entries above) shows only in a lens that is
not told the labels. The gap between the two kinds of line says how much a layer's nodes give up
by pressing it into k groups.

Seen while taking the pictures, and left:
- **The compare chart's eight colours come round at the ninth lens.** With the nine lenses
  ticked, the lens on the register and the first lens with nodes were both red. A lens of
  designed values' line now has diamonds for its points (the one change made), so the two are
  told apart; two lenses with nodes eight apart in the list still share a colour.

Suggestions, none built:
- **A second mark for the ninth lens onward in the compare chart** (a triangle, say), so a colour
  never stands for two lenses.
- **`CLAUDE.md`'s opening paragraph still names two instruments.** The plan allowed one line
  there, which went to the skills' table. Whether a lens of designed values is a third
  instrument or the second one widened is the design's to say.
- **A lens of designed values on every designed axis of a demonstration capture,** built with
  the capture's first lens: each takes seconds, and the workshop's comparison then shows at once
  which axes the nodes follow and which they miss.
- **Logistic regression on the register and the structure** was not built (the plan's three
  lenses are the label by both methods and the register by mass-mean); the axes analysis's
  linear probe already scores every axis.

## 2026-12-28 — the observatory's window of layers can slip on a busy machine (found by the walk; left as found; L74)

At the closing of the plan for the two new lens sources the observatory's walk, run whole at
1600 by 900 while three other sessions' heavy jobs loaded the machine (load average 5 to 12),
failed two of its 54 checks. Both passed when run alone a minute later. Neither is a check that
plan changed.

- **The jump box's `lens show <name>`** waited four seconds for the address to change. The box
  asks the backend for the capture's lenses first, and that list is sometimes slow (an open item
  since the lens workshop's walk; the tank capture now has 41 lenses and schemas). The check now
  waits for the box's own "Looking…" to go, then for the address. A change to the walk only.
- **The table under the fingerprints, with the attention row open,** read attention's nodes at
  layer 0 where the room had been opened at layer 3. The table was right for the layer it
  showed; the window of layers in view had moved by itself. This one is a fault in the app.

**What was measured.** `docs/scratchpad/observatory_window_race.js` opens the room at an address
that names layer 3 and samples, pressing nothing, the address's layer and the charts' sideways
scroll position for 12 seconds, five times (`observatory_window_race.txt`). In two rounds of
five the address lost its layer before the charts' glide had moved. In the first of them the
layer came back when the glide rested, and three seconds later, after another chart had drawn,
the charts went back to layer 0 with the address still at 3. In the second the layer never came
back while the charts rested at layer 3. So two rounds of five ended with the address and the
charts on different layers. Two rounds were as they should be, and in one the page took 15
seconds to draw and the sampling ended first.

**The cause, as far as read** (`frontend/src/components/observatory/FlowsPanel.tsx`, last changed
with the attention row on 22 December; no test proves this yet). The room glides the charts to
the address's layer, and 150 ms after any scroll event it reads the layer at the charts' left
edge and writes it into the address as the reader's own scrolling. On a slow page that reading
can come before the glide has moved, so layer 0 is written, and the room then does not glide
again because it takes layer 0 for the reader's choice. Separately, a draw that changes the
charts' width can put the scroll position back at 0, and nothing glides again because neither
the layer nor the spacing changed. A scroll up or down (the room brings the attention row into
sight by one) sets off the same reading.

**Why it was left.** The file is outside the plan's list of changes and older than the plan, and
three of the walk's checks lean on this code. It is put to Andrew as L74, with the
recommendation to mend it as a small step of its own: the room takes the charts' position for
the reader's scrolling only once its own glide has ended, and glides again after a draw that
moved the charts; a unit test that fails without the mend; the walk whole.

**What it means for the walks.** A whole run on a loaded machine can fail a check that opens the
room at a layer other than 0, for this reason and not for the thing the check is about. Such a
failure is reported as it happened, with the check run again alone.

## 2026-12-28 — the observatory's window of layers, mended (L74)

Andrew's answer to L74 was to mend it now. Done the same day, by the plan
`docs/plans/observatory-window-mend.md`; the report is
`docs/testing/reports/observatory-window-mend.md`.

**The cause, from a record and not from reading the code.** The entry above guessed that the room
read the charts' position before its glide had moved. The record (the page's processor slowed
four times, every scroll logged with what asked for it) showed more: the room's own jump down to
the attention row cuts its sideways glide short when the row's data arrives on a later draw, and
the room then takes the place where the charts stopped for the reader's scrolling and writes it
into the address. Five of ten slowed rounds went wrong this way. A second way needs no load:
both charts folded and one opened again left the charts at layer 0 under an address at layer 3.

**The mend.** Whose scroll it was is now told by the reader's own input in the charts' area (a
wheel, a press, a key), never by timing. With no hand of the reader's on the charts, the room
brings them back to the address's layer whenever they rest away from it, and writes nothing.
After it: thirty of thirty slowed rounds right, the fold probe right, ten new unit tests (five
of which fail on the code before the mend), and two new checks in the room's walk that fail with
the old panel put back.

**What the walks may rely on now.** A check that opens the observatory at a layer other than 0
no longer depends on how busy the machine is. A failure there is about the thing the check is
about.

**Suggestions (none built):**
- one slowed round in every room's walk, for the steps that open a room at a place the address
  names: it found in ten rounds what whole walks on a loaded machine had only hinted at;
- keep the tracing sampler (`docs/scratchpad/observatory_window_trace.js`) for the next fault of
  this kind: it names what asked for each scroll and each write to the address.

## 2026-12-29 — the departments and the polysemy lab, built and walked

The new app's step 8 is closed; the report is `docs/testing/reports/new-app-step-8.md`, the walk
`docs/testing/walks/departments.js`.

**What the walk may rely on now.**
- **A board is checked against the backend, not against the app's rules.** The walk counts what
  each board must list from `GET /api/studies`, the lens lists and the roster, and compares the
  page with it. A fixture goes stale when a lens is added; this does not.
- **A line typed into the app's terminal waits for the MUD's welcome to stand.** On a fresh page
  the terminal connects, drops and connects again within a second, and a line typed in between
  is lost. The walk waits for the banner's closing rule with the prompt under it, seen three
  times running.
- **The terminal shows only its last rows.** A check of what the MUD answered reads from the
  last line typed onward; a long answer (`lens list`) is checked by what is still on the screen.
- **The top bar's pickers are found by their label's first word.** A search by the label
  "Capture" also matches another element in the lens workshop.
- **A failed line may be a page that never loaded.** On the workshop's first 1280 pass one line
  failed because the browser lost five of the app's own files (`net::ERR_NETWORK_CHANGED`: the
  machine's network changed mid-load). The walks drop "Failed to load resource" lines from their
  result, so the cause shows only in the browser's log (`.playwright-mcp/console-*.log`): look
  there for `net::ERR_` before reading a failure as the app's. Alone, the line passed three
  times of three.

**Suggestions (none built; each waits for a decision):**
- the jump box's `lens show` from the lab's page keeps the lens in the lab, for the lab's capture
  (today it opens the observatory, as from any room);
- a scientist's card beside the boards when one is chosen on the title line, so the boards stay
  in view;
- the lab's preset file names its lens twice until the old views retire (`lens` for the lab's
  page, `clustering_schema` for Layers and Build); one name at the retirement;
- a board's dates are days in universal time; show the reader's own day;
- a skill operation for reading a study and its notes (`GET /api/studies/<id>`, `…/notes`): the
  `/app` skill now covers the boards and the lab's preset, not a single study;
- the terminal's double connection on a fresh page looked into (older than this plan; harmless
  to a person, who types later than a script does);
- the walks name a network failure of the app's own files (`net::ERR_…` on the dev server's
  address) in their result, apart from the refusals they mean to see;
- the MUD's department boards listing the same four kinds as the app's, once the AI scientists
  read them;
- a date on each ledger line, so findings can be listed newest first.

**For Andrew's removal, as before:** the eighteen throwaway `walk-…` lenses on the tank capture.
They are five of the eight lenses that show first on mechanistic interpretability's recent
results.

## 2026-12-29 — the simulation rooms, built and walked

The report is `docs/testing/reports/new-app-step-9.md`; the run log is `docs/new-app-step-9.md`.

**What the work showed:**
- **A page that joins two replies can speak too early.** The set's sheet said for a moment that
  no study and no run had used it, and a run's sheet that no study held its capture, while the
  studies were still on their way. Unit tests with instant replies did not show it; the walk
  did. A panel that says "none" from a list now waits until that list has come, and says it is
  still looking until then. The department's page had the same race in one of its tests.
- **A scenario has two names that look alike:** its set's reference (`<set>@<version>`) and its
  own key (`<set>/<file>`). Reading one as the other sent a result's link to a set that does not
  exist. Each now has its own rule and test.
- **The April run's lines say more than right or wrong.** 14 of its 498 lines took no choice,
  and 24 ran out of ticks, 10 of which were still judged right. A count of "right" alone hides
  both.
- **The backend can serve the library and the runs without the model** in a few milliseconds
  (the set's 250 scenarios in 0.09 s), so an agent no longer needs to import the backend's
  reader to list a set's keys.

**Suggestions (none built; each waits for a decision):**
- a field in the list of captures saying which are agent runs, so the top bar's capture picker
  can mark them;
- the MUD's reader and the backend's reader of the scenario library made one module both use
  (they are two today, in two containers, kept alike by hand);
- a run in progress shown on the room's page, with a button to watch it, when the slice on
  agents in scenarios is planned;
- a button that enters a world, once public play exists;
- the public rooms' line in the layout file ("Visitors play Winter Survival…") reworded until
  public play is built, or kept with the placeholder line under it as now;
- a run's results drawn a page at a time if a run much larger than April's is captured (498
  rows are drawn at once today);
- a scenario set's sheet reachable from a study's panel, for the studies that name one;
- one rule for the terminal when a room is opened by a link: the simulation rooms open it, the
  observatory and the lab fold it, so its state follows the room entered last;
- the three smoke runs of October removed with the other old data, so the runs' list holds
  runs worth reading.

## 2026-12-29 — the library, built and walked

The new app's step 10: `docs/plans/new-app-step-10.md`, the run log `docs/new-app-step-10.md`,
the report `docs/testing/reports/new-app-step-10.md`. A shelf in `data/library/` (a map of
fields and areas, and one file a piece with its digest), four read-only routes, the library's
page, and three commands in the MUD's library with the page following.

**What was learned:**
- **A digest is what makes a piece usable from the shelf.** An agent gets what a piece shows,
  how, its terms, its limits and why it is here from one route, without the network. Writing
  each digest meant reading its source first; seven of the twelve were corrected in the
  reading back, each on a point first written from memory (a date, a task's wording, a paper's
  own limits). A digest written without its source open would have kept those errors.
- **Two dates of one article differ.** Two of the ten carry their own publication date on the
  article's page, earlier than their arXiv record's. A card gives the article's date and both
  links.
- **A search that matches anywhere in a card is too wide on a small shelf.** "circuits"
  brought nine of twelve pieces through the venue most of them share. Matching the start of a
  word, in the fields a reader would name a piece by, brings the six of that area.
- **The July 2025 paper's PDF gives poor text** (letter pairs such as "fi" and "fl" and its
  dashes are lost, with both PDF readers tried), and it has no source text in the repository.
  Its digest carries its substance, and its card says so first.
- **The March 2026 paper says on its own first page that it is unfinished,** so it was left
  off the shelf (L85 holds the alternative).
- **A room's page can follow a text command.** The MUD tells the reader's own app where to
  go in a room's page (`open`, beside `show`); the page's address already kept its place, so
  nothing else was needed. Other rooms can use the same message.
- **The terminal's window is short beside a page** (about nine rows), so a long text printed
  there is read from its end. The walk reads it the same way: the last rows must be the end of
  what the backend's replies give.

**Suggestions (none built; each waits for a decision):**
- the library's line in the layout file reworded: it still says the library holds what the
  institute writes;
- the list route carrying the sections with their counts and taking a section's id, so the
  page, the MUD and an agent read sections from one place (the page and the MUD each hold the
  small rule today, each tested on the same real replies);
- a search inside the digests' text, to find a term a piece gave the field;
- `read` in the MUD printing a piece's card and the first part of its digest, and the rest on
  asking;
- the library opening with the terminal folded unless it was walked into, as the observatory
  does;
- a file route whose address ends in the file's name, so the PDF reader's title and a save
  from it carry the piece's name;
- the MUD's institute commands split into a file a room;
- a copy of each outside piece's text kept on the machine and not committed, so an agent can
  read the whole of it without the network;
- the README's two links to the papers pointed at the library;
- before research agents add pieces: a check that a new piece's digest was read against its
  source (who read it, and how much), since a digest is trusted by every later reader.

## 2026-12-29 — the descriptions, as far as the first pass

Report: `docs/testing/reports/new-app-step-11.md`. Every room has a first draft of its
description, printed by the MUD folded and in colour; the pass is before Andrew (L92), and
the app's part waits for L91.

**Observations:**
- **A sheet of facts is where a text goes wrong.** The writer followed the sheet it was
  given; all four errors found in the first drafts were Claude's, in the sheet. A room's one
  sentence is not a source for what the room does: the MUD's code and the app's page are.
- **A reviewer that sees only the guide and the drafts** judged the voice and caught nothing
  of fact, which is right for what it was given: the facts were checked apart, against the
  code.
- **The MUD keeps a room's text in memory.** A changed text shows after the server restarts,
  not after the institute is built again.
- **A longer look moves what a walk can read.** Three older walks read a line from the
  terminal's rows that the hall's look now pushes out of sight; they read the line above the
  terminal now. A walk that reads the terminal is tied to how tall the texts are.
- **The public simulation rooms' one sentence says visitors play,** and the MUD and the
  room's own page say only researchers do. Its rewording is on the passes' page.

**Suggestions (none built; each waits for a decision):**
- the terminal opening taller in a room that has no screen of its own (the lounge, the
  corridors, the scaffold studio), where the look is all there is to read;
- an empty line between a room's description and its lists, by the room carrying its own
  copy of the look's template;
- the layout's test also rejecting a command's name in a description: it rejects command
  marks and the guide's listed words, and the MUD's own commands' names it could read and
  does not;
- a route, or a line of the tool, that says which rooms' texts are kept and which are still
  drafts, so an agent reading the layout knows what has been through a pass;
- the same pass for the 32 kept cards' wording once the scientists' minds are designed: five
  of them say "you";
- when research agents write for the library or the institute: the same order as here (a
  sheet of facts checked at source, a writer, a reviewer who sees only the guide, a check by
  Claude), since it is where this step's errors were caught.


## 2026-12-29 — the descriptions in the app, and a fault found while walking them

**Observations:**
- **Two walks close together can send the character back a room** (put to Andrew as L93;
  nothing changed). The app follows a walk by opening the room's page, and it moves the
  character when a page is chosen. It cannot tell the first from the second when another
  walk lands before the page's opening has settled: it finds its page on the first room, the
  character in the second, and sends the character back. Not seen in 22 tries on a quiet
  machine; 3 of 6 with the page's script slowed eight times; twice in one whole walk under
  load. The cause is in `pages/MUDApp.tsx` (the effect that follows a page change).
- **A walk's wait must match a room's name whole.** "Linguistics" is the start of
  "Linguistics simulation room", and likewise for alignment and discordant studies. The
  descriptions' walk waited loosely, typed too soon, and passed four times by luck of timing
  before it failed twice in one run. The same loose test stands in the simulation rooms',
  the departments' and the library's walks; no route of theirs passes from a room into one
  whose name begins the same way, so they were left alone.
- **A slowed page finds what a quiet machine hides.** The browser's own tools can slow the
  page's script (eight times here). One probe with it showed in a minute what several whole
  walks had not.
- **The box beside the floor plan is taller now.** With the longest description at 1280 by
  800 and the terminal open, the list of doors starts at the box's lower edge.
- **The guests' dates and most of the cited works' years agree with an encyclopedia's
  summaries** (7 of 7 and 12 of 16, looked up by hand). Two titles are printed differently
  there: "Psychology of Ecstasy" without "The", and "The Mutterings of AOS" where the card
  has "AAOS".

**Suggestions (none built; each waits for a decision):**
- the mend for the fault above, as a small step of its own: the rule that moves the
  character to a chosen page leaves alone a page the app opened by following the character
  (the app already marks such a page), with a test that fails without it and one walk line
  with the page slowed;
- the same whole-name wait in the three older walks, when each is next run whole;
- a line with the page slowed in the walk of the whole app (step 12), for the places where
  the page and the character follow each other;
- the box's list of doors above the description, or the description folded to its first
  two sentences with the rest behind "more", if the box feels long at 1280 by 800;
- the two titles of Spare's settled at the books' own title pages, by the fetch agent if it
  runs, or by Andrew, who suggested the guest.

## 2026-12-30 — the exits said once, and the app's following mended

**What happened.** Andrew's two answers: no description may say the exits over again, and
the fault that pulled the character back a room is to be mended now. Both done the same day
(run logs `docs/new-app-step-11.md` and `docs/following-mend.md`).

**Observations:**
- **A reviewer held to a brief cannot see a fault the brief asks for.** The guide told the
  writer to name each door by the room it leads to, the reviewer was given the guide and the
  drafts, and it praised the hall's door names as exact. Claude's own "smaller choices" on
  the page had even listed the hall's long sentence of door names as a choice, with the
  shorter wording beside it, and still kept it.
- **A check for a fault is not a check until it has failed without the mend.** The first
  slowed line in the walk passed with the mend taken out: it waited for the dock to name the
  first room, which is already too long. Only a run with the mend out showed that.
- **The card's sketch of a mend was too simple.** Leaving alone every page marked as walked
  into would have stopped the browser's back and forward from moving the character. The
  shell's new test of going back catches that.
- **The router shows a page later than the app notes a walk** (React Router 7 makes every
  change of page a transition). Any rule that compares the page shown with something noted
  at once can meet the same gap.

**Suggestions (none built; each waits for a decision):**
- when a second agent reviews prose again, give it one pass with the guide and one without,
  as a cold reader asked only what reads badly;
- carry the two lines on following into the walk of the whole app (step 12);
- look once at the app's other rules that compare the page shown with what the MUD last
  said (the lab's preset on the old pages is one), with the page slowed;
- the MUD still colours an exit's name inside a description; with the new rule only the
  stairs in the hall are. If that one yellow word reads oddly, the colouring inside
  descriptions can go, a few lines in the MUD.

## 2026-12-31 — the walk of the whole app, planned

**What happened.** The new app's step 12 was planned and put to Andrew as three cards
(`docs/plans/new-app-step-12.md`). Nothing is built.

**Observations, from reading for the plan:**
- **Three rooms have no walk of their own:** the entrance hall, the studies room and the cold
  storage room, built before a room's step ended in a walk. Other walks pass through them, and
  none checks what each shows against the backend.
- **The lens workshop's walk keeps its own lenses in the lake.** It reads eight small `walk-…`
  lenses and builds again any it does not find, because no route deletes a lens. So a cleared
  lake makes the next walk longer, and a walk can never leave the lake as it found it.
- **No walk has ever pressed a researcher's button live.** Live checks log in as a guest, and
  a guest may not play a scenario or build from the MUD; the buttons' lines are held by unit
  tests alone.

**Suggestions (none built; each waits for a decision):**
- a route that deletes a draft lens, so that a walk cleans up after itself;
- a researcher's account for live checks, made by the MUD's own accounts target;
- after the retirement, one command that runs every walk at both sizes and prints one table.

## 2027-01-01 — the small faults found by the walk of the whole app, mended

**What happened.** The small faults the walk found were mended, each with a test written
first (`docs/testing/reports/new-app-step-12.md`, "Step 3: the mends"): the bar along the top
at 1280, the terminal's second connection, a board's dates, two charts of the lens workshop,
two lines of the skills. After them six of the seven walks pass whole at both sizes; the
observatory's passes whole at 1600 and, at 1280, line by line over two passes on a machine
loaded by other sessions.

**Observations:**
- **A room that is left keeps its requests.** Measured: the next room's list waits in the
  browser behind them, under two seconds today and about twenty on 2026-12-27 behind slow
  reads. On the development server every read is also asked twice. On Andrew's card (L97.3).
- **A socket's "closed" event arrives after a newer socket has taken its place.** That was
  the terminal's second connection. Any hook that keeps one set of marks for "the current
  connection" has the same trap; the app's event stream was not looked at for it.
- **Charts draw their legends on the canvas and do not move the plot out of the way.** Two
  charts had legends over their layer names at 1280. `frontend/src/utils/chartLegend.ts` now
  holds the room a plot leaves; the other charts with a legend under the plot were not gone
  through one by one.
- **A walk writes its pictures over the last run's.** The "before" pictures of two mends were
  lost that way and had to be taken again from the committed code.

**Suggestions (none built; each waits for a decision):**
- go through every chart with a legend under its plot and give it the shared room, in the
  retirement's step, when Build's own charts leave;
- look at the app's event stream (`useAppEvents`) for the same late "closed" event, with a
  unit test like the terminal's;
- a walk's pictures go into a folder named by the commit they were taken on, so that a later
  run never writes over an earlier one;
- a short reason in the hint of each control that is off for a visitor (the walk counts 10 in
  the observatory and 46 in the lens workshop with none);
- the item count could leave the bar under a stated width; not recommended now.

## 2027-01-01 — the walk of the whole app: every room pictured, the cold reader, and the records

**What happened.** Every room was pictured at both window sizes from one script. One agent
on Opus read the pictures cold and listed 48 points; each has a verdict in
`docs/testing/critics/whole-app-cold-reader.md`, and five small faults were mended with a
test first. Andrew answered the walk's two cards (L97, L98), every part as recommended: five
changes to the app are approved and planned (`docs/plans/walk-cards.md`), and a left room's
requests go with the retirement. The step's report ends with what was not tested and a route
for his own walk (`docs/testing/reports/new-app-step-12.md`).

**Observations:**
- **A reader with no guide found what the guided reviews had not.** The five small faults
  were all words on pages that Claude had written and nobody had read cold: a sentence that
  could not be parsed, a line said twice, a greyed control with no reason.
- **Nearly half of its points were not faults** (23 of 48), and most of those came from
  reading still pictures: a list that scrolls looks cut, a hint does not show.
- **A walk line can fail for the browser tool's own reasons.** A 40 MB reply that `curl` got
  in under a second took the tool over two minutes while its process read its memory back
  from swap; the Windows side showed drive C: queued and paging, and WSL's load did not.
- **A picture of a room as it opens does not show a view several clicks in.** Two rows of
  the register were to be "looked at in the pictures" and could not be: the outlines on a
  tuned lens, and the weighted all-ranks chart on single words.

**Suggestions (none built; each waits for a decision):**
- keep the tour as the app's current pictures: one script pictures every room at both sizes
  in about four minutes; run at the end of any step that changes a screen, it keeps one
  known folder current;
- picture the two views the register names on purpose (a tuned lens's outlines; the
  all-ranks chart on single words) when the observatory's charts are next opened, so that
  both rows can be closed or mended;
- a one-line key for the map's colours in the entrance hall;
- the layout file's path moved from under the map into the export buttons' hint;
- a MUD welcome screen that fits the terminal's width in the app, and a line in the terminal
  that says nobody is logged in (both in the MUD, which is closed);
- a hint on "right" in a run's counts: right against what;
- labels in the 3-D view that do not lie over each other (not small; no step has it yet);
- the old pages' summary words ("499 probes", "5 hierarchical clusters/layer") go with the
  pages at the retirement;
- plan words such as "(slice 11)" come off the pages when the rooms' texts are next opened;
- hints on the roster's "kept" and "our label" badges;
- `tank-k6-n20-parity`, an older lens on no list, joins the old data suggested for removal;
- the layout's line for a public simulation room says visitors play Winter Survival, while
  the page says public play comes later: one of the two should give, when the rooms' texts
  are next opened;
- unit tests for the jobs button and for the app's event stream, which have none (the walks
  cover them in the browser);
- a line in the `/app` skill for a study's note, which has a route and no skill line;
- the cold reader driving the app in a browser, not reading pictures, if a reader is asked
  for again: it would judge what moves, at several times the cost.

## 2027-01-01 — the walk's five approved changes, built

Built to the plan `docs/plans/walk-cards.md` (report `docs/testing/reports/walk-cards.md`): the
entrance hall's line on the MUD and its map across the pane's width, the observatory's list
of the lens's own sentences and its 3-D note that gives way whole, and doors as links on
every room's page. Every walk then passed whole at both window sizes on one commit.

Suggestions, none built:

- the doors' menu walked by keyboard alone, as one more line of the institute's walk;
- the list's two counts with a thousands mark ("479 of 6,505"); the part that prints them
  is shared with the old Layers page, so it waits for the retirement;
- the whole note above the 3-D picture read in a walk, by filling the room with the 3-D
  view in the note's own line;
- the MUD's server checked for a closed database connection before a walk's first guest
  line, so that a walk says "the MUD lost its database connection" and not that a guest was
  not let in (the cause met on 2027-01-01, after the machine ran short of memory).

## 2027-01-01 — the old Layers and Build pages retired

Carried out to the plan `docs/plans/new-app-step-13.md` (report
`docs/testing/reports/new-app-step-13.md`), without the plan shown first, at Andrew's word: the
two pages and the eleven components only they used are gone, the app opens on the entrance
hall, the old addresses lead to the observatory and the lens workshop, the lab's second name
for its lens is gone from the lab's file, the backend and the MUD, and a room that is left ends
the reads its page still has out. Every walk then passed whole at both window sizes.

Suggestions, none built:

- keep one mass-mean axis on the tank capture: the walk line for `lens show` of an axis in the
  lab uses one, and the only two today are throwaway lenses of earlier walks;
- the Institute link's look, now that it stands alone in the bar;
- move the parts the rooms share out of `components/layers/` and `components/lenses/`, whose
  names are the old pages';
- end superseded reads inside a room too (a change of lens), which reaches into every part
  that reads;
- use `pipeSelection` in the ten places that write a pipeline's selection by hand;
- give the root stylesheet, and the hall's first door entry, the app's own ink colour: the
  default is still the first template's;
- on arrival in the observatory the capture's list of lenses is asked for several times over
  (six in development), and the list of cards only after the late ones, 2 to 4 seconds in: one
  shared read would bring the report's button sooner;
- load each room's part of the script when the room is opened (the script is 3,004 kB);
- the two counts of the list of sentences with a thousands mark ("479 of 6,505"), which was
  waiting for this step;
- a search of the working folder from the shell kept to tracked files (`git grep`): a plain
  recursive search reads the lake and the model, fills WSL's file cache and leaves Windows
  short of memory, as happened once during this step;
- remove the README's six pictures of the old pages from `docs/images/` with slice 2's unused
  images (`app-layers-tank.png`, `app-layers-lit-path.png`, `app-build-validation.png`,
  `app-build-axes.png`, `app-build-preview.png`, `app-colour-fingerprint.png`): no file names
  them now, and each has its replacement, taken in the rooms.
