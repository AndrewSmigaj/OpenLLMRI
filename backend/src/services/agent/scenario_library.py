"""The scenario library (data/scenarios/) as the agent runner reads it.

A scenario is named by its key, "<set_id>/<file stem>". The runner reads the file for the labels it
records and the action table its results use; the MUD reads the same file when the runner loads it
through the control channel, validates it and plays it (mud/game/world/staged/). Every run records
the set as "<set_id>@<version>" and the file's sha256, so a result names exactly what was played.

The simulation rooms' pages and agents read the library through it too (api/routers/scenarios.py):
every set, one set with its scenarios and their labels, and one scenario's file. What counts as a
set and as a label follows the MUD's own reader (mud/game/world/staged/library.py, scenario.py),
so the page and the MUD's `scenarios` command list the same things.
"""

import hashlib
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional, Union, cast

import yaml  # type: ignore[import-untyped]  # no PyYAML stubs (types-PyYAML) in the venv

from api import config

# The C reader when PyYAML was built with it: a staged set is hundreds of files, read for one reply
_Loader = getattr(yaml, "CSafeLoader", yaml.SafeLoader)

KINDS = {"staged", "world", "mini-world"}
# Top-level fields of a scenario file that are structure; every other scalar top-level field is a label
STRUCTURE = {"name", "rooms", "target_words", "npcs"}
# A set's folder or a scenario's file, as a name in an address: nothing that could leave the library
_NAME = re.compile(r"[A-Za-z0-9][A-Za-z0-9_-]*")


class ScenarioNotFoundError(ValueError):
    """No such set or scenario file in the library."""


class LibraryReadError(ValueError):
    """A set's manifest or a scenario's file is there and can't be read as what it should be."""


def _read(text: Union[str, bytes]) -> Any:
    return yaml.load(text, Loader=_Loader)


@dataclass(frozen=True)
class LibraryScenario:
    key: str                    # "<set_id>/<file stem>"
    set_ref: str                # "<set_id>@<version>"
    file_hash: str              # sha256 of the scenario file
    config: Dict[str, Any]      # the file's contents

    @property
    def target_words(self) -> List[str]:
        return list(self.config.get("target_words") or [])

    @property
    def condition(self) -> Optional[str]:
        return cast(Optional[str], self.config.get("condition"))


def _manifest(set_id: str, root: Path) -> Dict[str, Any]:
    path = root / set_id / "set.yaml"
    if not path.is_file():
        raise ScenarioNotFoundError(f"no scenario set {set_id!r} (looked for {path})")
    return cast(Dict[str, Any], _read(path.read_text(encoding="utf-8")) or {})


def load_scenario(key: str, root: Optional[Path] = None) -> LibraryScenario:
    """A scenario by its key. Raises ScenarioNotFoundError."""
    root = root or config.SCENARIO_LIBRARY
    set_id, _, stem = key.partition("/")
    if not set_id or not stem:
        raise ScenarioNotFoundError(f"a scenario key is <set_id>/<file>, not {key!r}")
    manifest = _manifest(set_id, root)
    path = root / set_id / "scenarios" / f"{stem}.yaml"
    if not path.is_file():
        raise ScenarioNotFoundError(f"{set_id}: no scenario {stem!r}")
    data = path.read_bytes()
    return LibraryScenario(
        key=key,
        set_ref=f"{set_id}@{manifest.get('version')}",
        file_hash=hashlib.sha256(data).hexdigest(),
        config=cast(Dict[str, Any], _read(data.decode("utf-8")) or {}),
    )


def scenario_keys(set_id: str, subset: Optional[str] = None,
                  root: Optional[Path] = None) -> List[str]:
    """Every scenario key of a set, or of one of its named subsets, in file order."""
    root = root or config.SCENARIO_LIBRARY
    manifest = _manifest(set_id, root)
    stems = sorted(p.stem for p in (root / set_id / "scenarios").glob("*.yaml"))
    if subset is not None:
        subsets = manifest.get("subsets") or {}
        if subset not in subsets:
            raise ScenarioNotFoundError(f"{set_id}: no subset {subset!r}")
        wanted = set(subsets[subset])
        stems = [s for s in stems if s in wanted]
    return [f"{set_id}/{s}" for s in stems]


# ---- The library as the simulation rooms read it ----

def _named(name: str, what: str) -> str:
    if not _NAME.fullmatch(name):
        raise ScenarioNotFoundError(f"no {what} {name!r}")
    return name


def _checked_manifest(set_id: str, root: Path) -> Dict[str, Any]:
    """A set's manifest, held to what the MUD's reader asks of it. Raises ScenarioNotFoundError when
    there is none and LibraryReadError when it can't be read as one."""
    path = root / set_id / "set.yaml"
    try:
        manifest = _manifest(set_id, root)
    except yaml.YAMLError as error:
        raise LibraryReadError(f"{path}: not YAML ({str(error).splitlines()[0]})") from error
    if not isinstance(manifest, dict):
        raise LibraryReadError(f"{path}: not a mapping")
    if manifest.get("id") != set_id:
        raise LibraryReadError(f"{path}: id {manifest.get('id')!r} does not match its folder")
    if manifest.get("kind") not in KINDS:
        raise LibraryReadError(f"{path}: kind must be one of {sorted(KINDS)}, not {manifest.get('kind')!r}")
    if manifest.get("version") in (None, ""):
        raise LibraryReadError(f"{path}: needs a version")
    return manifest


def _stems(set_id: str, root: Path) -> List[str]:
    return sorted(p.stem for p in (root / set_id / "scenarios").glob("*.yaml"))


def _summary(set_id: str, manifest: Dict[str, Any], root: Path) -> Dict[str, Any]:
    kind = manifest["kind"]
    subsets = manifest.get("subsets") or {}
    return {
        "id": set_id,
        "ref": f"{set_id}@{manifest['version']}",
        "version": manifest["version"],
        "kind": kind,
        "title": manifest.get("title") or set_id,
        "purpose": manifest.get("purpose") or "",
        "world": manifest.get("world"),
        # a world is entered whole: it has no scenario files to count
        "scenario_count": len(_stems(set_id, root)) if kind == "staged" else None,
        "subsets": {name: len(stems or []) for name, stems in subsets.items()} if isinstance(subsets, dict) else {},
        "used_by": manifest.get("used_by") or [],
    }


def list_sets(root: Optional[Path] = None) -> List[Dict[str, Any]]:
    """Every set in the library, in folder order: the folders that hold a set.yaml, those whose name
    starts with `_` left out. A set whose manifest can't be read is listed with `error` in place of
    its fields, so one bad file doesn't hide the others."""
    root = root or config.SCENARIO_LIBRARY
    sets: List[Dict[str, Any]] = []
    for folder in sorted(root.iterdir()):
        if not folder.is_dir() or folder.name.startswith("_") or not (folder / "set.yaml").is_file():
            continue
        try:
            sets.append(_summary(folder.name, _checked_manifest(folder.name, root), root))
        except (LibraryReadError, OSError) as error:
            sets.append({"id": folder.name, "error": str(error)})
    return sets


def labels_of(scenario: Dict[str, Any]) -> Dict[str, Any]:
    """A scenario file's labels: its scalar top-level fields that are not structure."""
    return {k: v for k, v in scenario.items()
            if k not in STRUCTURE and isinstance(v, (str, int, float, bool))}


def set_sheet(set_id: str, subset: Optional[str] = None, root: Optional[Path] = None) -> Dict[str, Any]:
    """One set: its summary, its manifest whole and, for a staged set, its scenarios (or one named
    subset's) with their labels. A scenario file that can't be read is listed with `error`.
    Raises ScenarioNotFoundError for a set or a subset that isn't there, LibraryReadError for a
    manifest that can't be read."""
    root = root or config.SCENARIO_LIBRARY
    manifest = _checked_manifest(_named(set_id, "scenario set"), root)
    sheet = {**_summary(set_id, manifest, root), "manifest": manifest, "subset": subset, "scenarios": []}
    if manifest["kind"] != "staged":
        if subset is not None:
            raise ScenarioNotFoundError(f"{set_id}: no subset {subset!r}")
        return sheet
    stems = _stems(set_id, root)
    if subset is not None:
        subsets = manifest.get("subsets") or {}
        if not isinstance(subsets, dict) or subset not in subsets:
            raise ScenarioNotFoundError(f"{set_id}: no subset {subset!r}")
        wanted = set(subsets[subset] or [])
        stems = [s for s in stems if s in wanted]
    for stem in stems:
        entry: Dict[str, Any] = {"name": stem, "key": f"{set_id}/{stem}"}
        try:
            scenario = _read((root / set_id / "scenarios" / f"{stem}.yaml").read_bytes())
            if not isinstance(scenario, dict):
                raise LibraryReadError("not a mapping")
            entry["labels"] = labels_of(scenario)
            entry["target_words"] = list(scenario.get("target_words") or [])
        except (yaml.YAMLError, LibraryReadError, OSError) as error:
            entry["error"] = str(error).splitlines()[0]
        sheet["scenarios"].append(entry)
    return sheet


def scenario_sheet(set_id: str, name: str, root: Optional[Path] = None) -> Dict[str, Any]:
    """One scenario: its key, the set it was read from, its file's hash, its labels and the file's
    contents. Raises ScenarioNotFoundError, or LibraryReadError for a file that can't be read."""
    root = root or config.SCENARIO_LIBRARY
    key = f"{_named(set_id, 'scenario set')}/{_named(name, 'scenario')}"
    _checked_manifest(set_id, root)
    try:
        loaded = load_scenario(key, root)
    except yaml.YAMLError as error:
        raise LibraryReadError(f"{key}: not YAML ({str(error).splitlines()[0]})") from error
    if not isinstance(loaded.config, dict):
        raise LibraryReadError(f"{key}: not a mapping")
    return {"key": key, "name": name, "set_id": set_id, "set": loaded.set_ref, "file_hash": loaded.file_hash,
            "labels": labels_of(loaded.config), "scenario": loaded.config}
