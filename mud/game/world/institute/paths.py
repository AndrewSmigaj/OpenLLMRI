"""world.institute.paths — where the institute's files are. Each is one copy in the repo, mounted
read-only into the MUD's container (docker-compose.yml), whose environment names the mount; outside
the container the repo's own copy is read.
"""
from __future__ import annotations

import os
from pathlib import Path

REPO = Path(__file__).resolve().parents[4]


def _path(env: str, *in_repo: str) -> Path:
    value = os.environ.get(env)
    return Path(value) if value else REPO.joinpath(*in_repo)


def layout_path() -> Path:
    """The institute's floor plan (ROOM-16): its rooms, doors and departments."""
    return _path("INSTITUTE_LAYOUT", "data", "institute", "layout.yaml")


def lab_presets_root() -> Path:
    """The labs' views in the app: data/labs/<preset>.yaml."""
    return _path("LAB_PRESETS", "data", "labs")


def studies_root() -> Path:
    """The studies, one folder each with its study.yaml: docs/studies/<id>/."""
    return _path("STUDIES", "docs", "studies")


def roster_root() -> Path:
    """The institute's roster (MUD-38): one file per department, the guests and the greeter. It sits
    beside the layout file, so the layout's mount carries it."""
    value = os.environ.get("INSTITUTE_ROSTER")
    return Path(value) if value else layout_path().parent / "roster"
