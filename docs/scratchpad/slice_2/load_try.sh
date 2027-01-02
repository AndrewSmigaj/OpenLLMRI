#!/usr/bin/env bash
# Slice 2: one try at loading the model, on Andrew's word of 2027-01-02, when the machine is calm.
#   bash s2_load_try.sh           waits for a calm machine, then queues for the card's lock and a heavy slot
#   bash s2_load_try.sh --inner   (called by the first form, holding both)
# The inner part stops our backend without the model (by its process id), starts the backend with the
# model, watches the card and Windows' memory while it loads (and stops the load if Windows runs short),
# fires one ten-item capture when the model is ready, and stops the backend it started. It never
# touches another session's program. The backend without the model is started again by hand afterwards.
set -u
ROOT=$(cd "$(dirname "$0")/../../.." && pwd)
PY=$ROOT/.venv/bin/python
S=$ROOT/docs/scratchpad/slice_2
LOG=${LOG:-/tmp/slice2_load_try.log}
MODEL_DIR=$ROOT/data/models/gpt-oss-20b
NEW_WRAP=""
say() { echo "[$(date +%H:%M:%S)] $*" | tee -a "$LOG"; }
holder() { fuser 8000/tcp 2>/dev/null | tr -s ' ' '\n' | grep -E '^[0-9]+$' | head -1; }
card() { nvidia-smi --query-gpu=memory.used --format=csv,noheader,nounits | head -1 | tr -d ' '; }
win() {  # Windows' available MB and drive C:'s queue
  (cd /mnt/c && timeout 30 typeperf.exe "\Memory\Available MBytes" "\PhysicalDisk(0 C:)\Avg. Disk Queue Length" -sc 2 2>/dev/null) \
    | tr -d '\r' | grep '^"[0-9]' | tail -1 | awk -F'","' '{gsub(/"/,"",$2); gsub(/"/,"",$3); print int($2), $3}'
}
calm_wait() {  # $1 = how many tries, about a minute apart; calm twice running
  local calm=0 avail queue load
  for i in $(seq 1 "$1"); do
    read -r avail queue < <(win)
    load=$(cut -d' ' -f1 /proc/loadavg)
    if awk "BEGIN{exit !(\"${queue:-}\" != \"\" && ${queue:-9} < 2.0 && ${avail:-0} > 6000 && $load < 4.0)}" 2>/dev/null; then calm=$((calm+1)); else calm=0; fi
    say "calm check: Windows available ${avail:-?} MB, C: queue ${queue:-?}, WSL load ${load} (calm ${calm} of 2)"
    [ "$calm" -ge 2 ] && return 0
    sleep 50
  done
  return 1
}
stop_new() {
  [ -n "$NEW_WRAP" ] || return 0
  kill "$NEW_WRAP" 2>/dev/null            # mlock passes the signal on to the backend
  for i in $(seq 1 60); do kill -0 "$NEW_WRAP" 2>/dev/null || break; sleep 1; done
  if kill -0 "$NEW_WRAP" 2>/dev/null; then
    for c in $(pgrep -P "$NEW_WRAP"); do kill -9 "$c" 2>/dev/null; done
    sleep 2
  fi
  NEW_WRAP=""
  "$PY" "$S/uncache.py" "$MODEL_DIR" >/dev/null 2>&1
  say "the backend with the model is stopped; card used now $(card) MiB"
}

if [ "${1:-}" != "--inner" ]; then
  : > "$LOG"
  say "waiting for a calm machine before asking for the card (at most 40 minutes)"
  calm_wait 40 || { say "GIVE UP: the machine did not calm down in 40 minutes; nothing stopped, nothing loaded"; exit 2; }
  say "calm; queueing for a heavy slot, then the card's lock"
  # The heavy slot first, then the card, so nothing is held while waiting behind a quiet run of
  # another session (one that takes the card inside its quiet run would otherwise wait on us).
  exec mlock heavy --why "OpenLLMRI: one try at loading the model (slice 2)" -- \
       mlock lock gpu --why "OpenLLMRI: one try at loading the model (slice 2), a few minutes" -- bash "$0" --inner
fi

trap stop_new EXIT
say "the card's lock and the heavy slot are ours"
calm_wait 8 || { say "GIVE UP: the machine is busy again; nothing stopped, nothing loaded"; exit 2; }
avail=$(free -m | awk '/^Mem:/{print $7}')
if [ "$avail" -lt 14000 ]; then say "GIVE UP: WSL has ${avail} MB available, 14000 wanted; nothing stopped, nothing loaded"; exit 3; fi
BEFORE=$(card)
say "before: card used ${BEFORE} MiB, WSL memory available ${avail} MB"

# 1. stop the backend without the model (ours), by its process id
H=$(holder)
if [ -n "$H" ]; then
  if ! tr '\0' ' ' < "/proc/$H/cmdline" | grep -q "uvicorn api.main:app" || [ "$(readlink /proc/$H/cwd)" != "$ROOT/backend/src" ]; then
    say "STOP: port 8000 is held by process $H, which is not our backend; nothing stopped, nothing loaded"; exit 4
  fi
  kill "$H"
  for i in $(seq 1 30); do [ -z "$(holder)" ] && break; sleep 1; done
  [ "$(holder)" = "$H" ] && kill -9 "$H" && sleep 2
fi
if [ -n "$(holder)" ]; then say "STOP: port 8000 is still held"; exit 4; fi
say "the backend without the model is stopped"

# 2. start the backend with the model
cd "$ROOT/backend/src" || exit 4
T0=$(date +%s)
env -u LOAD_MODEL -u JOB_WORKERS mlock lock port-8000 --why "OpenLLMRI backend with the model, one load try (slice 2)" -- \
  "$PY" -m uvicorn api.main:app --host 0.0.0.0 --port 8000 > "${LOG%.log}_backend.log" 2>&1 &
NEW_WRAP=$!

# 3. watch the load: the stage, the card, WSL's and Windows' memory; at most ten minutes
stage="none"; peak=$BEFORE; low=0; winmin=999999
for i in $(seq 1 75); do
  R=$(curl -s --max-time 3 http://localhost:8000/health 2>/dev/null)
  [ -n "$R" ] && stage=$(echo "$R" | "$PY" -c "import json,sys; print(json.load(sys.stdin).get('loading',{}).get('stage','unknown'))" 2>/dev/null)
  used=$(card); [ "$used" -gt "$peak" ] && peak=$used
  "$PY" "$S/uncache.py" "$MODEL_DIR" >/dev/null 2>&1      # let go of the cache of shards already on the card
  read -r wavail wqueue < <(win)
  [ -n "${wavail:-}" ] && [ "$wavail" -lt "$winmin" ] && winmin=$wavail
  say "load: stage ${stage}, card ${used} MiB, WSL available $(free -m | awk '/^Mem:/{print $7}') MB, Windows available ${wavail:-?} MB, C: queue ${wqueue:-?}, $(( $(date +%s) - T0 )) s"
  [ "$stage" = "ready" ] && break
  [ "$stage" = "failed" ] && break
  kill -0 "$NEW_WRAP" 2>/dev/null || { stage="the backend ended"; break; }
  if [ -n "${wavail:-}" ] && [ "$wavail" -lt 1500 ]; then low=$((low+1)); else low=0; fi
  if [ "$low" -ge 2 ]; then stage="stopped: Windows short of memory"; break; fi
  sleep 3
done
T1=$(date +%s)
say "RESULT the model's stage: ${stage} after $((T1 - T0)) s; card before ${BEFORE} MiB, highest seen ${peak} MiB; Windows' lowest available ${winmin} MB"
if [ "$stage" != "ready" ]; then
  say "the backend's last lines:"; tail -25 "${LOG%.log}_backend.log" | cut -c1-300 | tee -a "$LOG"
  exit 5
fi
curl -s --max-time 5 http://localhost:8000/health | tee -a "$LOG"; echo | tee -a "$LOG"
say "card with the model loaded: $(card) MiB"

# 4. one ten-item capture, as the parity capture of 2026-10-06 was made (no generation, the date pinned)
C0=$(date +%s)
curl -s --max-time 900 -X POST http://localhost:8000/api/probes/sentence-experiment -H "Content-Type: application/json" \
  -d '{"sentence_set_name":"tank_polysemy_v3_carrier_smoke","session_name":"parity_before_slice2_vs_d06b9886","generate_output":false,"pin_date":"2026-09-16"}' \
  | cut -c1-600 | tee -a "$LOG"; echo | tee -a "$LOG"
C1=$(date +%s)
used=$(card); [ "$used" -gt "$peak" ] && peak=$used
say "RESULT the ten-item capture took $((C1 - C0)) s; card ${used} MiB (highest seen ${peak} MiB)"
read -r wavail wqueue < <(win)
say "after the capture: Windows available ${wavail:-?} MB, C: queue ${wqueue:-?}"
exit 0
