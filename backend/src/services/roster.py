"""The institute's roster (design.md "The AI scientists"; MUD-33 to MUD-39): its AI scientists, its
guests and its greeter, as data in `data/institute/roster/`: one file per department
(`<department id>.yaml`), plus `guests.yaml` and `greeter.yaml`. The MUD places everyone from these
files and the app shows their cards, so a change to the roster changes only the files.

A scientist is a view of its field, not a person: an invented name, a label for the view (the
field's own name, or one Claude made, marked `ours`), the question it asks, what it believes and
counts as evidence, what it doubts, how it reads our work, its tools, the work it draws on and the
views it disagrees with. A scientist whose view is only listed so far has its label and question
alone (`listed`); a full card is `draft` until Andrew keeps it (`kept`).

A roster is sound when (`problems`):
- ids are unique across the greeter, the scientists and the guests;
- every department file is a department of the layout;
- every full card has a name, every field and at least one reference;
- every "disagrees with" names another scientist with a full card;
- a department with full cards puts two or three of them on duty, and a department with none puts
  nobody on duty;
- the greeter stands in a room of the layout, and the layout has a cold storage room for everyone
  who isn't on duty.

Where everyone stands (`placement`), until rotation and waking come with slice 11 (MUD-38, MUD-39):
the greeter in its room; each department's scientists on duty in the department's own room; every
other scientist with a card, and every guest, in the cold storage room. A view only listed so far is
nobody yet, and stands nowhere. The MUD places its residents by the same rule
(mud/game/world/institute/residents.py).
"""

from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, List, Literal, Optional, Union

import yaml  # type: ignore[import-untyped]  # no PyYAML stubs (types-PyYAML) in the venv
from pydantic import BaseModel, ConfigDict, Field, ValidationError

from api.config import PROJECT_ROOT
from services.institute import Layout, load_layout

LabelStatus = Literal["accepted", "ours"]  # the field's own name for the view, or one Claude made
CardStatus = Literal["draft", "kept"]
ON_DUTY = (2, 3)  # how many of a department's scientists are on duty in its room


class Reference(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str
    authors: str = ""
    year: Union[int, str]  # a guest's ancient works carry dates like "c. 375 BC"
    link: str = ""


class Scientist(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str
    name: Optional[str] = None
    label: str
    label_status: LabelStatus
    asks: str
    believes: str = ""
    evidence: str = ""  # what the view counts as evidence
    doubts: str = ""
    reads_our_work: str = ""
    reaches_for: List[str] = Field(default_factory=list)
    draws_on: List[Reference] = Field(default_factory=list)
    disagrees_with: List[str] = Field(default_factory=list)
    status: Literal["listed", "draft", "kept"]

    @property
    def has_card(self) -> bool:
        return self.status != "listed"


class DepartmentRoster(BaseModel):
    model_config = ConfigDict(extra="forbid")
    department: str
    on_duty: List[str] = Field(default_factory=list)
    scientists: List[Scientist]


class Guest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str
    name: str
    lived: str
    label: str
    label_status: LabelStatus
    asks: str
    believes: str
    why_here: str  # what they bring to studying gpt-oss-20b
    draws_on: List[Reference]
    suggested_by: Literal["andrew", "claude"]
    status: CardStatus


class Greeter(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str
    name: Optional[str] = None  # still open
    room: str
    form: str
    does: str
    status: CardStatus


class Roster(BaseModel):
    departments: List[DepartmentRoster] = Field(default_factory=list)
    guests: List[Guest] = Field(default_factory=list)
    greeter: Optional[Greeter] = None

    def scientists(self) -> List[Scientist]:
        return [s for d in self.departments for s in d.scientists]


class RosterError(ValueError):
    """A roster file that can't be read as what its name says it is."""


def roster_root() -> Path:
    return PROJECT_ROOT / "data" / "institute" / "roster"


def _read(path: Path) -> Any:
    return yaml.safe_load(path.read_text(encoding="utf-8")) or {}


def load_roster(root: Optional[Path] = None) -> Roster:
    """Every file of the roster folder, in name order. A department file must name its own
    department (`linguistics.yaml` holds `department: linguistics`)."""
    roster = Roster()
    for path in sorted((root or roster_root()).glob("*.yaml")):
        data = _read(path)
        if path.stem == "greeter":
            roster.greeter = Greeter(**data)
        elif path.stem == "guests":
            roster.guests = [Guest(**g) for g in data.get("guests", [])]
        else:
            department = DepartmentRoster(**data)
            if department.department != path.stem:
                raise RosterError(f"{path.name} holds the department {department.department!r}")
            roster.departments.append(department)
    return roster


def cold_storage(layout: Layout) -> Optional[str]:
    """The id of the layout's cold storage room, if it has one."""
    return next((r.id for r in layout.rooms if r.opens == "cold_storage"), None)


def placement(roster: Roster, layout: Layout) -> Dict[str, str]:
    """Where everyone stands: person id -> room id. Nobody is placed in a room the layout lacks."""
    rooms = {r.id for r in layout.rooms}
    own = {r.department: r.id for r in layout.rooms if r.opens == "department" and r.department}
    storage = cold_storage(layout)
    where: Dict[str, str] = {}
    if roster.greeter is not None and roster.greeter.room in rooms:
        where[roster.greeter.id] = roster.greeter.room
    for department in roster.departments:
        for s in department.scientists:
            room = own.get(department.department) if s.id in department.on_duty else storage
            if s.has_card and room is not None:
                where[s.id] = room
    for g in roster.guests:
        if storage is not None:
            where[g.id] = storage
    return where


def _duplicates(ids: List[str]) -> List[str]:
    return sorted({i for i in ids if ids.count(i) > 1})


def problems(roster: Roster, layout: Layout) -> List[str]:
    """Everything that keeps the roster from being sound (empty when it is)."""
    found: List[str] = []
    scientists = roster.scientists()
    ids = [s.id for s in scientists] + [g.id for g in roster.guests]
    if roster.greeter is not None:
        ids.append(roster.greeter.id)
    found += [f"two people share the id {i!r}" for i in _duplicates(ids)]

    departments = {d.id for d in layout.departments}
    carded = {s.id for s in scientists if s.has_card}
    for department in roster.departments:
        if department.department not in departments:
            found.append(f"{department.department}.yaml: the layout has no department {department.department!r}")
        for s in department.scientists:
            if not s.has_card:
                continue
            missing = [f for f in ("name", "believes", "evidence", "doubts", "reads_our_work", "reaches_for")
                       if not getattr(s, f)]
            if missing:
                found.append(f"{s.id}: its card has no {', '.join(missing)}")
            if not s.draws_on:
                found.append(f"{s.id}: its card draws on no work")
            found += [f"{s.id}: a reference's link isn't a web address: {r.link!r}"
                      for r in s.draws_on if r.link and not r.link.startswith(("https://", "http://"))]
            found += [f"{s.id}: disagrees with {other!r}, who has no card"
                      for other in s.disagrees_with if other == s.id or other not in carded]
        own = {s.id for s in department.scientists if s.has_card}
        if own and not ON_DUTY[0] <= len(department.on_duty) <= ON_DUTY[1]:
            found.append(f"{department.department}: {len(department.on_duty)} on duty, not {ON_DUTY[0]} or {ON_DUTY[1]}")
        found += [f"{department.department}: {i!r} is on duty but isn't one of its scientists with a card"
                  for i in department.on_duty if i not in own]

    found += [f"{g.id}: draws on no work" for g in roster.guests if not g.draws_on]
    if roster.greeter is not None and roster.greeter.room not in {r.id for r in layout.rooms}:
        found.append(f"the greeter stands in no room {roster.greeter.room!r}")
    waiting = [s for d in roster.departments for s in d.scientists if s.has_card and s.id not in d.on_duty]
    if (waiting or roster.guests) and cold_storage(layout) is None:
        found.append("the layout has no cold storage room for those not on duty")
    return found


def roster_report(root: Optional[Path] = None, layout_path: Optional[Path] = None) -> Dict[str, Any]:
    """The roster with its problems, or the error reading its files."""
    try:
        roster = load_roster(root)
        layout = load_layout(layout_path)
    except (OSError, yaml.YAMLError, ValidationError, TypeError, RosterError) as error:
        return {"roster": None, "where": {}, "problems": [], "error": str(error)}
    return {"roster": roster.model_dump(), "where": placement(roster, layout), "problems": problems(roster, layout),
            "error": None}
