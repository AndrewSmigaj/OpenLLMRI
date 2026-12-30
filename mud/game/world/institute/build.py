"""world.institute.build — the institute, built from its layout file (data/institute/layout.yaml;
ROOM-16): a room for each room in the file, an exit each way for each door, a board in each
department's own room, and the out-of-service stairs; then its people, placed from the roster
(world/institute/residents.py).

Running it again brings the MUD in step with the file and changes nothing else. Rooms are found by
their id (a tag), so a renamed room is renamed and keeps what is in it; a door taken out of the file
loses its exits; a room taken out of the file is left as it is, with the log saying so. Nothing a
room holds is deleted. A room's description is the layout's `description` (ROOM-41; how one is written:
data/institute/GUIDE.md), or its summary and notes while it has none. The entrance is the server's start room (settings.START_LOCATION), so new
characters and guests arrive there.

Run at every server start (server/conf/at_server_startstop.py), on a new database's first start
(server/conf/at_initial_setup.py) and by `make institute`.
"""
from __future__ import annotations

import yaml
from django.conf import settings
from evennia import create_object, search_object, search_tag
from evennia.utils import logger

from typeclasses.institute.rooms import CATEGORY
from world.institute.paths import layout_path
from world.institute.residents import place

ROOM = "typeclasses.institute.rooms.InstituteRoom"
KINDS = {"lab": "typeclasses.institute.rooms.LabRoom",  # the room classes by the kind of room
         "simulation": "typeclasses.institute.rooms.SimulationRoom",
         "library": "typeclasses.institute.rooms.LibraryRoom"}
EXIT = "typeclasses.exits.Exit"
BOARD = "typeclasses.institute.objects.StudyBoard"
STAIRS = "institute_stairs"  # the tag category of a room's stairs


class LayoutError(ValueError):
    """The layout file can't be built from."""


def load_layout(path=None) -> dict:
    """The layout file, with what the build relies on checked. The backend's tests keep the rest of
    the file whole (backend/src/services/institute.py)."""
    path = path or layout_path()
    try:
        layout = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    except (OSError, yaml.YAMLError) as err:
        raise LayoutError(f"can't read the institute's layout {path}: {err}") from err
    check(layout)
    return layout


def check(layout: dict) -> None:
    rooms = [r["id"] for r in layout.get("rooms", [])]
    twice = sorted({r for r in rooms if rooms.count(r) > 1})
    if twice:
        raise LayoutError(f"the layout names a room twice: {', '.join(twice)}")
    if layout.get("entrance") not in rooms:
        raise LayoutError(f"the layout's entrance {layout.get('entrance')!r} isn't one of its rooms")
    for a, b in layout.get("doors", []):
        if a not in rooms or b not in rooms:
            raise LayoutError(f"the door {a} - {b} leads to a room the layout doesn't have")


def neighbours(layout: dict) -> dict[str, list[str]]:
    """Each room's doors, as the rooms they open onto, in the file's order."""
    found: dict[str, list[str]] = {r["id"]: [] for r in layout["rooms"]}
    for a, b in layout["doors"]:
        found[a].append(b)
        found[b].append(a)
    return found


def exit_names(target: str, doors: list[str], names: dict[str, str]) -> tuple[str, list[str]]:
    """An exit's key and aliases: the name of the room it leads to, the room's id with spaces, and each
    word of the name (three letters or more) that no other exit of the room shares."""
    key = names[target].lower()
    aliases = [target.replace("_", " ")] if target.replace("_", " ") != key else []
    taken = {word for other in doors if other != target for word in names[other].lower().split()}
    words = key.split()
    aliases += [w for w in dict.fromkeys(words) if len(words) > 1 and len(w) >= 3 and w not in taken
                and w not in aliases]
    return key, aliases


def description(spec: dict) -> str:
    """What `look` says of the room: its description, as one line of plain text (the room folds and
    colours it when it is shown); or, while it has none, its summary, its notes and what its stairs say.
    A description speaks of the stairs itself, so their sentence is not added to it."""
    if (spec.get("description") or "").strip():
        return " ".join(spec["description"].split())
    return " ".join([spec["summary"], *spec.get("notes", []), *([spec["stairs"]] if spec.get("stairs") else [])])


def kind(spec: dict) -> str:
    return spec.get("opens") or ("corridor" if spec.get("corridor") else "room")


def room_by_id(room_id: str):
    """The institute room with this id in the layout, or None."""
    found = search_tag(room_id, category=CATEGORY)
    return found[0] if found else None


def _set(obj, attr: str, value) -> None:
    if obj.attributes.get(attr) != value:
        obj.attributes.add(attr, value)


def _carry_over(layout: dict) -> None:
    """A database built before the layout file (until 2026-10-27) had a hub and a simulator: the hub
    becomes the entrance, and the simulator the first public simulation room, keeping what is in them.
    Their old exits go when the doors are built."""
    ids = {r["id"] for r in layout["rooms"]}
    public = next((r["id"] for r in layout["rooms"] if r.get("opens") == "simulation" and not r.get("department")), None)
    for old, new in (("hub", layout["entrance"]), ("simulator", public)):
        room = room_by_id(old)
        if room is not None and old not in ids and new and room_by_id(new) is None:
            room.tags.remove(old, category=CATEGORY)
            room.tags.add(new, category=CATEGORY)
            logger.log_info(f"institute: the old {old} room is now {new}")


def _room(spec: dict, start=None):
    room = room_by_id(spec["id"])
    if room is None and start is not None:
        room = start
        room.tags.add(spec["id"], category=CATEGORY)
    elif room is None:
        room = create_object(ROOM, key=spec["name"], tags=[(spec["id"], CATEGORY)])
    typeclass = KINDS.get(spec.get("opens"), ROOM)
    if not room.is_typeclass(typeclass, exact=True):
        room.swap_typeclass(typeclass, clean_attributes=False)
    if room.key != spec["name"]:
        room.key = spec["name"]
    _set(room, "desc", description(spec))
    _set(room, "kind", kind(spec))
    _set(room, "preset", spec.get("preset"))
    return room


def _doors(room, room_id: str, rooms: dict, doors: list[str], names: dict[str, str], institute: set) -> None:
    """The room's exits to other institute rooms (`institute`) are its doors in the file: one each,
    named after the room it leads to. Exits that lead out of the institute are left alone."""
    for exit_ in list(room.exits):
        if exit_.tags.has("stairs", category=STAIRS) or exit_.destination not in institute:
            continue
        if not any(exit_.destination == rooms[d] for d in doors):
            logger.log_info(f"institute: no door from {room_id} to {exit_.destination.key} now")
            exit_.delete()
    for target in doors:
        key, aliases = exit_names(target, doors, names)
        exit_ = next((e for e in room.exits if e.destination == rooms[target]), None)
        if exit_ is None:
            create_object(EXIT, key=key, aliases=aliases, location=room, destination=rooms[target])
            continue
        if exit_.key != key:
            exit_.key = key
        if sorted(exit_.aliases.all()) != sorted(aliases):
            exit_.aliases.clear()
            exit_.aliases.add(aliases)


def _stairs(room, text: str | None) -> None:
    """Out-of-service stairs (MUD-30): an exit that says the floor above is closed. Evennia lists an
    exit only with a destination, so until a floor above exists the stairs lead back to their room,
    and their way is locked."""
    stairs = next((e for e in room.exits if e.tags.has("stairs", category=STAIRS)), None)
    if not text:
        if stairs is not None:
            stairs.delete()
        return
    if stairs is None:
        stairs = create_object(EXIT, key="stairs", aliases=["up"], location=room, destination=room,
                               tags=[("stairs", STAIRS)])
        stairs.locks.add("traverse:false()")
    _set(stairs, "desc", text)
    _set(stairs, "err_traverse", text)


def _board(room, spec: dict, departments: dict[str, str]) -> None:
    """A department's own room has its board of the department's studies, and the studies room one of
    every study; no other room has one."""
    board = next((o for o in room.contents if o.is_typeclass(BOARD, exact=True)), None)
    if spec.get("opens") not in ("department", "studies"):
        if board is not None:
            board.delete()
        return
    if board is None:
        board = create_object(BOARD, key="board", location=room)
    department = spec["department"] if spec["opens"] == "department" else None
    _set(board, "department", department)
    _set(board, "department_name", departments.get(department, department) if department else spec["name"])
    _set(board, "departments", departments)


def build(start=None, layout: dict | None = None) -> dict:
    """Bring the institute in step with the layout (a dict as the file holds it; by default the file).
    `start`: the room to make the entrance when there is none yet, by default the server's start room.
    Returns the rooms by their id."""
    layout = layout if layout is not None else load_layout()
    check(layout)
    _carry_over(layout)
    if room_by_id(layout["entrance"]) is None and start is None:
        start = search_object(settings.START_LOCATION)[0]
    rooms = {spec["id"]: _room(spec, start if spec["id"] == layout["entrance"] else None)
             for spec in layout["rooms"]}
    names = {spec["id"]: spec["name"] for spec in layout["rooms"]}
    departments = {d["id"]: d["name"] for d in layout.get("departments", [])}
    doors = neighbours(layout)
    institute = set(search_tag(category=CATEGORY))
    for spec in layout["rooms"]:
        room = rooms[spec["id"]]
        _doors(room, spec["id"], rooms, doors[spec["id"]], names, institute)
        _stairs(room, spec.get("stairs"))
        _board(room, spec, departments)
        _set(room, "exit_order", [exit_names(d, doors[spec["id"]], names)[0] for d in doors[spec["id"]]]
             + (["stairs"] if spec.get("stairs") else []))
    for room in institute - set(rooms.values()):
        logger.log_warn(f"institute: {room.key} ({room.dbref}) isn't in the layout; left as it is")
        _doors(room, "?", rooms, [], names, institute)
    place(rooms, layout)
    return rooms
