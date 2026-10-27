"""game.typeclasses.institute.objects — what the institute's rooms hold besides people: a department's
board (ROOM-15, ROOM-18), which lists the department's studies.
"""
from __future__ import annotations

import textwrap

import yaml
from evennia.utils import logger

from typeclasses.objects import Object
from world.institute.paths import studies_root


def department_studies(department: str) -> list[dict]:
    """The studies whose study.yaml names `department`, in folder order, read now so a new study shows
    at once. A file that can't be read is logged and left out."""
    found = []
    for path in sorted(studies_root().glob("*/study.yaml")):
        try:
            study = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        except (OSError, yaml.YAMLError) as err:
            logger.log_err(f"board: can't read {path}: {err}")
            continue
        if study.get("department") == department:
            found.append(study)
    return found


def board_text(department: str, name: str) -> str:
    studies = department_studies(department)
    if not studies:
        return f"The board of {name}. No studies yet."
    lines = [f"The board of {name}. Its studies:"]
    for study in studies:
        lines.append(f"  |w{study.get('title', study.get('id', '?'))}|n ({study.get('status', 'active')})")
        question = " ".join(str(study.get("question", "")).split())
        if question:
            lines.append(textwrap.fill(question, width=78, initial_indent="    ", subsequent_indent="    "))
    return "\n".join(lines)


class StudyBoard(Object):
    """A department's board: `look board` lists its studies (docs/studies/*/study.yaml with its
    department), with each one's title, status and question. Its department is `db.department`, the
    department's name `db.department_name`; the build sets both."""

    def at_object_creation(self):
        super().at_object_creation()
        self.locks.add("get:false()")

    def get_display_desc(self, looker, **kwargs):
        return board_text(self.db.department, self.db.department_name or self.db.department)
