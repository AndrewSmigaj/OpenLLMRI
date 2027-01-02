"""What a capture records about itself: the recipe in its session file (DESIGN.md DATA-10).

A recipe is one object, `recipe`, in `data/lake/_sessions/<id>.json`, written when the session is
made. It names everything needed to run the capture again and get the same states: the model by
its files, the libraries, the prompt's template and date, the decoding, the places kept, the set
and its file's hash, the code's commit, who asked. A session file from before it has no recipe and
reads as not recorded (`recipe_of` gives None).

The model's files' hash is not a hash of the weights' bytes: that would read the whole model once
more at every capture's start. A weights file is named by its size and by the hash of its table
of tensors (the safetensors header: names, types, shapes, offsets); every other file by its size
and the hash of its contents.

    recipe = build_recipe(
        model=model_record(model_dir, "gpt-oss-20b", "float16"),
        prompt=prompt_record("harmony@a4c9919cbbd4", model_identity=TEMPLATE_IDENTITY, pin_date="2026-09-16"),
        decoding=decoding_record(generate=False, max_new_tokens=256),
        places=[target_place(TARGET_LAST)],
        capture_set=sentence_set_record("tank_polysemy_v3", path))
"""

from __future__ import annotations

import hashlib
import json
import platform
import subprocess
import sys
from datetime import date
from importlib import metadata
from pathlib import Path
from typing import Any, Dict, Iterable, List, Mapping, Optional

RECIPE_VERSION = 1
FIELDS = ("schema_version", "model", "libraries", "prompt", "decoding", "places", "token_sets", "set",
          "carrier", "scaffold", "intervention", "code", "started_by", "job")
LIBRARIES = ("torch", "transformers", "tokenizers", "safetensors", "numpy", "pyarrow")
REPO_ROOT = Path(__file__).resolve().parents[4]  # recipe.py → probes/ → services/ → src/ → backend/ → the repo

# What a sentence capture's prompt says about the model: nothing of ours (an agent run sends its own line).
TEMPLATE_IDENTITY = "the template's own"
# How the target word's token is chosen.
TARGET_LAST = "the word's last occurrence; a word split into several tokens is read at its last token"
TARGET_EVERY = "every occurrence of the word in the turn: the latest game text and what the model wrote"

_WHOLE_HASH_UP_TO = 256 * 1024 * 1024  # a file that is not weights is hashed whole up to this size
_TABLE_UP_TO = 256 * 1024 * 1024       # a table of tensors larger than this is not one


def _sha256_of_file(path: Path) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def tensor_table_sha256(path: Path) -> str:
    """The sha256 of a safetensors file's table of tensors: its first eight bytes give the table's
    length, and the table follows. The weights after it are not read."""
    with open(path, "rb") as f:
        length = int.from_bytes(f.read(8), "little")
        if not 0 < length <= _TABLE_UP_TO:
            raise ValueError(f"{path.name}: not a safetensors file (a table of {length} bytes)")
        return hashlib.sha256(f.read(length)).hexdigest()


def model_record(model_dir: Optional[Path], name: str, dtype: Optional[str]) -> Dict[str, Any]:
    """The model by its files. Without a folder (a stand-in for the model) the files are None."""
    if model_dir is None:
        return {"name": name, "dir": None, "dtype": dtype, "files": None, "files_hash": None}
    files: List[Dict[str, Any]] = []
    for path in sorted(p for p in Path(model_dir).iterdir() if p.is_file()):
        entry: Dict[str, Any] = {"name": path.name, "bytes": path.stat().st_size}
        if path.suffix == ".safetensors":
            entry["tensor_table_sha256"] = tensor_table_sha256(path)
        elif entry["bytes"] <= _WHOLE_HASH_UP_TO:
            entry["sha256"] = _sha256_of_file(path)
        files.append(entry)
    files_hash = hashlib.sha256(json.dumps(files, sort_keys=True).encode()).hexdigest()
    return {"name": name, "dir": Path(model_dir).name, "dtype": dtype, "files": files, "files_hash": files_hash}


def library_versions() -> Dict[str, Optional[str]]:
    """The libraries' versions. A library that is loaded says its own (torch's names its build,
    "2.9.1+cu128"); one that is not is read from its package's record, and nothing is imported."""
    versions: Dict[str, Optional[str]] = {"python": platform.python_version()}
    for name in LIBRARIES:
        loaded = getattr(sys.modules.get(name), "__version__", None)
        try:
            versions[name] = str(loaded) if loaded else metadata.version(name)
        except metadata.PackageNotFoundError:
            versions[name] = None
    return versions


def code_state(root: Path = REPO_ROOT) -> Dict[str, Any]:
    """The commit the code is at, and whether tracked files differed from it. Both None where git
    can't say (not a repository, or no git)."""
    def git(*args: str) -> Optional[str]:
        try:
            done = subprocess.run(["git", "-C", str(root), *args], capture_output=True, text=True, timeout=20)
        except (OSError, subprocess.TimeoutExpired):
            return None
        return done.stdout.strip() if done.returncode == 0 else None

    commit = git("rev-parse", "HEAD")
    changes = git("status", "--porcelain", "--untracked-files=no") if commit else None
    return {"commit": commit, "dirty": None if changes is None else bool(changes)}


def prompt_record(prompt_format: Optional[str], *, model_identity: str, pin_date: Optional[str],
                  developer_message: Optional[str] = None) -> Dict[str, Any]:
    """The prompt's side of a capture: the chat template's hash, the line that says what the model
    is, the date the template showed (the pinned one, or the day of the capture), and the hash of
    an agent run's developer message (its text is in the tick log, once a run)."""
    return {
        "format": prompt_format,
        "model_identity": model_identity,
        "pin_date": pin_date,
        "date_rendered": pin_date or date.today().isoformat(),
        "developer_message_sha256": (hashlib.sha256(developer_message.encode()).hexdigest()
                                     if developer_message is not None else None),
    }


def decoding_record(*, generate: bool, max_new_tokens: int, do_sample: bool = False, temperature: float = 1.0,
                    top_p: float = 1.0, seed: Optional[int] = None, forced_final: bool = False) -> Dict[str, Any]:
    return {"generate": generate, "max_new_tokens": max_new_tokens, "do_sample": do_sample,
            "temperature": temperature, "top_p": top_p, "seed": seed, "forced_final": forced_final}


def target_place(rule: str) -> Dict[str, Any]:
    """The target word's place, with the rule that chose its token (TARGET_LAST or TARGET_EVERY)."""
    return {"name": "target", "kind": "target", "rule": rule}


def text_place(name: str, text: str) -> Dict[str, Any]:
    """A named text of the message, kept at every one of its tokens."""
    return {"name": name, "kind": "text", "text": text}


def sentence_set_record(name: str, path: Path, root: Path = REPO_ROOT) -> Dict[str, Any]:
    """A sentence set by its file: where it is in the repo (or its own name outside it) and its hash."""
    try:
        where = Path(path).resolve().relative_to(Path(root).resolve()).as_posix()
    except ValueError:
        where = Path(path).name
    return {"kind": "sentence_set", "name": name, "file": where, "sha256": _sha256_of_file(Path(path))}


def scenario_sets_record(scenarios: Iterable[Any] = ()) -> Dict[str, Any]:
    """The scenario sets a run plays: each `set@version`, and each scenario's key with its file's
    hash. `scenarios` are the library's own (`key`, `set_ref`, `file_hash`)."""
    return add_scenarios({"kind": "scenario_sets", "sets": [], "scenarios": []}, scenarios)


def add_scenarios(record: Mapping[str, Any], scenarios: Iterable[Any]) -> Dict[str, Any]:
    """The record with more scenarios played (a run taken up again). A scenario is listed once for
    each hash its file had, in the order first played."""
    listed = [dict(s) for s in record["scenarios"]]
    seen = {(s["key"], s["file_hash"]) for s in listed}
    for scenario in scenarios:
        if (scenario.key, scenario.file_hash) not in seen:
            seen.add((scenario.key, scenario.file_hash))
            listed.append({"key": scenario.key, "set": scenario.set_ref, "file_hash": scenario.file_hash})
    sets = sorted({s["set"] for s in listed})
    return {"kind": "scenario_sets", "sets": sets, "scenarios": listed}


def build_recipe(*, model: Dict[str, Any], prompt: Dict[str, Any], decoding: Dict[str, Any],
                 places: List[Dict[str, Any]], token_sets: Optional[Dict[str, List[str]]] = None,
                 capture_set: Optional[Dict[str, Any]] = None, carrier: Optional[str] = None,
                 started_by: Optional[str] = None, job: Optional[str] = None) -> Dict[str, Any]:
    """A capture's recipe. The libraries and the code's commit are read here, when the session is made."""
    return {
        "schema_version": RECIPE_VERSION,
        "model": model,
        "libraries": library_versions(),
        "prompt": prompt,
        "decoding": decoding,
        "places": places,
        "token_sets": token_sets,
        "set": capture_set,
        "carrier": carrier,
        "scaffold": "none",       # slices 8 and 11 fill these two
        "intervention": "none",
        "code": code_state(),
        "started_by": started_by,
        "job": job,
    }


def recipe_of(session_file: Mapping[str, Any]) -> Optional[Dict[str, Any]]:
    """A session file's recipe, or None for a capture from before recipes (not recorded)."""
    found = session_file.get("recipe")
    return found if isinstance(found, dict) else None
