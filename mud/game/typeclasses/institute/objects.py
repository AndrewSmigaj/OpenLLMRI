"""game.typeclasses.institute.objects — what the institute's rooms hold besides people: a department's
board (ROOM-15, ROOM-18), which lists the department's studies, and the studies room's board, which
lists every study by department (STUDY-2).
"""
from __future__ import annotations

import textwrap

import yaml
from evennia.utils import logger

from typeclasses.objects import Object
from world.institute.paths import studies_root


def department_studies(department: str | None) -> list[dict]:
    """The studies whose study.yaml names `department` (every study when it is None), in folder order,
    read now so a new study shows at once. A file that can't be read is logged and left out."""
    found = []
    for path in sorted(studies_root().glob("*/study.yaml")):
        try:
            study = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        except (OSError, yaml.YAMLError) as err:
            logger.log_err(f"board: can't read {path}: {err}")
            continue
        if department is None or study.get("department") == department:
            found.append(study)
    return found


def _study_lines(study: dict, indent: str) -> list[str]:
    lines = [f"{indent}|w{study.get('title', study.get('id', '?'))}|n ({study.get('status', 'active')})"]
    question = " ".join(str(study.get("question", "")).split())
    if question:
        lines.append(textwrap.fill(question, width=78, initial_indent=indent + "  ", subsequent_indent=indent + "  "))
    return lines


def board_text(department: str | None, name: str, departments: dict[str, str] | None = None) -> str:
    """A department's board (its studies), or with `department` None the studies room's (every study,
    under its department's name from `departments`, those with none last)."""
    studies = department_studies(department)
    if not studies:
        return f"The board of {name}. No studies yet."
    if department is not None:
        lines = [f"The board of {name}. Its studies:"]
        for study in studies:
            lines += _study_lines(study, "  ")
        return "\n".join(lines)
    names = departments or {}
    order = list(names) + sorted({s.get("department") or "" for s in studies} - set(names))
    lines = [f"The board of the {name.lower()}. Every study, by department:"]
    for group in order:
        members = [s for s in studies if (s.get("department") or "") == group]
        if members:
            lines.append(f"  {names.get(group) or group or 'No department'}:")
            for study in members:
                lines += _study_lines(study, "    ")
    return "\n".join(lines)


class StudyBoard(Object):
    """A board: `look board` lists studies (docs/studies/*/study.yaml), with each one's title, status
    and question. A department's board lists the department's studies (`db.department`, its name
    `db.department_name`); the studies room's board (`db.department` None) lists every study under its
    department's name (`db.departments`). The build sets them."""

    def at_object_creation(self):
        super().at_object_creation()
        self.locks.add("get:false()")

    def get_display_desc(self, looker, **kwargs):
        return board_text(self.db.department, self.db.department_name or self.db.department or "board",
                          self.db.departments)
