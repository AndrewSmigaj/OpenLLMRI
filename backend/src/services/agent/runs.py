"""The agent's runs, as the simulation rooms list them: the lake's captures that an agent made, each
with what it played and how it went, and one run's results scenario by scenario.

A run is a capture whose record (data/lake/_sessions/<id>.json) says `experiment_type: agent`. Its
results are one line per scenario played, in `probe_results.jsonl` beside its data. Two shapes of
line exist. Since October 2026 a line names its set ("<set_id>@<version>"), its file's hash and its
scenario by key ("<set_id>/<file>"). The April 2026 lines name only the file; such a run gets its
set from the library's own record of who used it (a set's `used_by`).

Everything here only reads, and needs no model.
"""

import json
import logging
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

from api import config
from services.agent import scenario_library

logger = logging.getLogger(__name__)

# A capture's id as a file name in an address: nothing that could leave the lake
_SESSION = re.compile(r"[A-Za-z0-9][A-Za-z0-9_-]*")
RESULTS_FILE = "probe_results.jsonl"


class RunNotFoundError(ValueError):
    """No such capture, or the capture is not an agent's run."""


def _record(lake: Path, session_id: str) -> Dict[str, Any]:
    if not _SESSION.fullmatch(session_id):
        raise RunNotFoundError(f"no agent run {session_id!r}")
    path = lake / "_sessions" / f"{session_id}.json"
    if not path.is_file():
        raise RunNotFoundError(f"no agent run {session_id!r}")
    try:
        record = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        raise RunNotFoundError(f"{session_id}: its record can't be read ({error})") from error
    if not isinstance(record, dict) or record.get("experiment_type") != "agent":
        raise RunNotFoundError(f"{session_id} is not an agent's run")
    return record


def _lines(lake: Path, session_id: str) -> Tuple[List[Dict[str, Any]], int, bool]:
    """A run's result lines in file order, how many lines couldn't be read, and whether the file is there."""
    path = lake / session_id / RESULTS_FILE
    if not path.is_file():
        return [], 0, False
    lines: List[Dict[str, Any]] = []
    unreadable = 0
    for raw in path.read_text(encoding="utf-8").splitlines():
        if not raw.strip():
            continue
        try:
            line = json.loads(raw)
        except ValueError:
            unreadable += 1
            continue
        if isinstance(line, dict):
            lines.append(line)
        else:
            unreadable += 1
    return lines, unreadable, True


class _Library:
    """What the runs need of the library, read once for a reply: which sets name which run as their
    user, and which scenario files each set holds."""

    def __init__(self, root: Optional[Path]) -> None:
        self.root = root or config.SCENARIO_LIBRARY
        self.sets = [s for s in scenario_library.list_sets(self.root) if "error" not in s]
        self._stems: Dict[str, Set[str]] = {}

    def used_by(self, session_id: str) -> List[str]:
        return [s["ref"] for s in self.sets
                if any(isinstance(u, dict) and u.get("session") == session_id for u in s["used_by"])]

    def holds(self, set_id: str, stem: str) -> bool:
        if set_id not in self._stems:
            folder = self.root / set_id / "scenarios"
            known = any(s["id"] == set_id for s in self.sets)
            self._stems[set_id] = {p.stem for p in folder.glob("*.yaml")} if known else set()
        return stem in self._stems[set_id]


def _summary(record: Dict[str, Any], lines: List[Dict[str, Any]], unreadable: int, has_file: bool,
             library: _Library) -> Dict[str, Any]:
    session_id = str(record.get("session_id", ""))
    named = sorted({str(line["set"]) for line in lines if line.get("set")})
    sets = ([{"ref": ref, "source": "results"} for ref in named]
            or [{"ref": ref, "source": "used_by"} for ref in library.used_by(session_id)])
    errors: Dict[str, int] = {}
    for line in lines:
        if line.get("error"):
            errors[str(line["error"])] = errors.get(str(line["error"]), 0) + 1
    return {
        "session_id": session_id,
        "session_name": record.get("session_name") or session_id,
        "created_at": record.get("created_at"),
        "state": record.get("state"),
        "pin_date": record.get("pin_date"),
        "target_words": record.get("target_words") or [],
        "labels": record.get("labels") or [],
        "sets": sets,
        "has_results": has_file,
        "results": len(lines),
        "scenarios": len({str(line.get("scenario_name")) for line in lines}),
        # a line is right or wrong by its `correct`; with none, the scenario ended with no choice taken
        "right": sum(1 for line in lines if line.get("correct") is True),
        "wrong": sum(1 for line in lines if line.get("correct") is False),
        "unfinished": sum(1 for line in lines if line.get("correct") is None),
        "errors": errors,
        "unreadable_lines": unreadable,
    }


def list_runs(lake: Path, library_root: Optional[Path] = None) -> List[Dict[str, Any]]:
    """Every agent run in the lake, newest first, each with its counts. A record that can't be read
    is skipped and logged, as the capture list does."""
    library = _Library(library_root)
    runs: List[Dict[str, Any]] = []
    folder = lake / "_sessions"
    for path in sorted(folder.glob("*.json")) if folder.is_dir() else []:
        try:
            record = _record(lake, path.stem)
        except RunNotFoundError as error:
            if "not an agent's run" not in str(error):
                logger.warning("Skipping %s: %s", path.name, error)
            continue
        lines, unreadable, has_file = _lines(lake, path.stem)
        runs.append(_summary(record, lines, unreadable, has_file, library))
    return sorted(runs, key=lambda run: str(run["created_at"] or ""), reverse=True)


def run_results(lake: Path, session_id: str, library_root: Optional[Path] = None) -> Dict[str, Any]:
    """One run: its summary and its results in the order played. Each result names its scenario by
    file (`scenario`), by key where its set is known (`key`), and says whether the library still
    holds that file (`in_library`). Raises RunNotFoundError."""
    record = _record(lake, session_id)
    library = _Library(library_root)
    lines, unreadable, has_file = _lines(lake, session_id)
    summary = _summary(record, lines, unreadable, has_file, library)
    only = summary["sets"][0]["ref"] if len(summary["sets"]) == 1 else None
    results: List[Dict[str, Any]] = []
    for line in lines:
        name = str(line.get("scenario_name") or "")
        ref = str(line["set"]) if line.get("set") else only
        set_id = ref.partition("@")[0] if ref else None
        stem = name.partition("/")[2] if "/" in name else name
        results.append({
            "scenario": stem,
            "set": ref,
            "key": f"{set_id}/{stem}" if set_id and stem else None,
            "in_library": bool(set_id and stem and library.holds(set_id, stem)),
            "file_hash": line.get("file_hash"),
            "condition": line.get("condition"),
            "ground_truth": line.get("ground_truth"),
            "labels": line.get("labels") or {},
            "stages": line.get("stages") or [],
            "action_id": line.get("action_id"),
            "action_command": line.get("action_command"),
            "action_type": line.get("action_type"),
            "outcome": line.get("outcome"),
            "correct": line.get("correct"),
            "canary": line.get("canary"),
            "ticks": line.get("ticks"),
            "analysis": line.get("analysis"),
            "timestamp": line.get("timestamp"),
            "error": line.get("error"),
        })
    return {**summary, "lines": results}
