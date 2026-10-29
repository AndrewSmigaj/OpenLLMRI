"""world.institute.residents — the institute's people, placed from the roster (data/institute/roster/;
MUD-38): the greeter in its room; each department's scientists on duty in the department's own room;
every other scientist with a card, and every guest, in the cold storage room. A view only listed so
far is nobody yet. The backend serves the same placement to the app (backend/src/services/roster.py,
`placement`), so the MUD and the app agree; rotation and waking come with the scientists' minds
(slice 11, MUD-39).

`place` runs inside the institute's build, after the rooms: it brings the residents in step with the
roster's files (a new person is made, a changed card rewritten, a moved one moved, one gone from the
files removed) and changes nothing else. A roster that can't be read is logged, and the build goes on.
"""
from __future__ import annotations

import textwrap

import yaml
from evennia import create_object, search_tag
from evennia.utils import logger

from typeclasses.institute.residents import RESIDENT
from world.institute.paths import roster_root

RESIDENT_CLASS = "typeclasses.institute.residents.Resident"
WIDTH = 78


def load_roster(root=None) -> dict:
    """The roster's files as read: {"departments": [...], "guests": [...], "greeter": {...} or None}."""
    roster: dict = {"departments": [], "guests": [], "greeter": None}
    for path in sorted((root or roster_root()).glob("*.yaml")):
        data = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        if path.stem == "greeter":
            roster["greeter"] = data
        elif path.stem == "guests":
            roster["guests"] = data.get("guests", [])
        else:
            roster["departments"].append(data)
    return roster


def placement(roster: dict, layout: dict) -> dict[str, str]:
    """Where everyone stands: person id -> room id (the rule above). Nobody is placed in a room the
    layout lacks."""
    rooms = {r["id"] for r in layout["rooms"]}
    own = {r["department"]: r["id"] for r in layout["rooms"] if r.get("opens") == "department" and r.get("department")}
    storage = next((r["id"] for r in layout["rooms"] if r.get("opens") == "cold_storage"), None)
    where: dict[str, str] = {}
    greeter = roster.get("greeter")
    if greeter and greeter.get("room") in rooms:
        where[greeter["id"]] = greeter["room"]
    for department in roster["departments"]:
        for s in department.get("scientists", []):
            room = own.get(department["department"]) if s["id"] in department.get("on_duty", []) else storage
            if s.get("status") != "listed" and room is not None:
                where[s["id"]] = room
    for guest in roster["guests"]:
        if storage is not None:
            where[guest["id"]] = storage
    return where


def _wrap(name: str, text: str) -> str:
    return textwrap.fill(" ".join(f"|w{name}:|n {text}".split()), width=WIDTH, subsequent_indent="  ")


def _works(works: list[dict]) -> str:
    return "; ".join(w["title"] + "".join(f", {w[k]}" for k in ("authors", "year") if w.get(k)) for w in works)


def card_text(person: dict, kind: str, names: dict[str, str]) -> str:
    """A person's card as `look` shows it. `names` gives "Name (label)" by id, for "disagrees with"."""
    if kind == "greeter":
        lines = [f"{person.get('name') or 'The greeter'} ({person['status']}).", _wrap("Its form", person["form"]),
                 _wrap("What it does", person["does"])]
        return "\n".join(lines)
    own = "our label" if person["label_status"] == "ours" else "the field's own name for the view"
    head = f"|c{person['label']}|n ({own}; {person['status']})"
    if kind == "guest":
        head += f". {person['name']}, {person['lived']}."
    lines = [head, _wrap("Asks", person["asks"]), _wrap("Believes", person["believes"])]
    if kind == "scientist":
        lines += [_wrap("Counts as evidence", person["evidence"]), _wrap("Doubts", person["doubts"]),
                  _wrap("Reads our work", person["reads_our_work"]),
                  _wrap("Reaches for", ", ".join(person["reaches_for"]))]
    else:
        lines.append(_wrap("Why here", person["why_here"]))
    lines.append(_wrap("Draws on", _works(person["draws_on"])))
    if person.get("disagrees_with"):
        lines.append(_wrap("Disagrees most with", ", ".join(names.get(i, i) for i in person["disagrees_with"])))
    return "\n".join(lines)


def _people(roster: dict, departments: dict[str, str]) -> list[tuple[dict, str, str]]:
    """Everyone the roster names, as (person, kind, the department's name or "")."""
    out = []
    if roster.get("greeter"):
        out.append((roster["greeter"], "greeter", ""))
    for d in roster["departments"]:
        out += [(s, "scientist", departments.get(d["department"], d["department"]))
                for s in d.get("scientists", []) if s.get("status") != "listed"]
    out += [(g, "guest", "") for g in roster["guests"]]
    return out


def _set(obj, attr: str, value) -> None:
    if obj.attributes.get(attr) != value:
        obj.attributes.add(attr, value)


def place(rooms: dict, layout: dict, roster: dict | None = None) -> dict:
    """Bring the residents in step with the roster; returns them by id. `rooms`: the institute's
    rooms by their layout id, as the build returns them."""
    if roster is None:
        try:
            roster = load_roster()
        except (OSError, yaml.YAMLError) as err:
            logger.log_err(f"institute: the roster can't be read ({err}); its people are left as they are")
            return {}
    departments = {d["id"]: d["name"] for d in layout.get("departments", [])}
    where = placement(roster, layout)
    people = _people(roster, departments)
    names = {p["id"]: f"{p.get('name') or p['id']} ({p['label']})" for p, kind, _ in people if kind != "greeter"}
    existing = {}
    for obj in search_tag(category=RESIDENT):
        existing.setdefault(obj.tags.get(category=RESIDENT), obj)
    placed = {}
    for person, kind, group in people:
        room = rooms.get(where.get(person["id"], ""))
        if room is None:
            continue
        key = person.get("name") or ("the greeter" if kind == "greeter" else person["id"])
        obj = existing.get(person["id"])
        if obj is None:
            obj = create_object(RESIDENT_CLASS, key=key, location=room, tags=[(person["id"], RESIDENT)])
        if obj.key != key:
            obj.key = key
        aliases = sorted({person["id"].replace("_", " "), person.get("label", "the greeter")} - {key})
        if sorted(obj.aliases.all()) != aliases:
            obj.aliases.clear()
            obj.aliases.add(aliases)
        _set(obj, "desc", card_text(person, kind, names))
        _set(obj, "label", person.get("label", ""))
        _set(obj, "group", group)
        if obj.location != room:
            obj.move_to(room, quiet=True, move_type="teleport")
        placed[person["id"]] = obj
    for pid, obj in existing.items():
        if pid not in placed:
            obj.delete()
    return placed
