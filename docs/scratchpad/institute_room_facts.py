"""The sheet of facts a room's description is written from and checked against (the new app,
step 11): for every room of data/institute/layout.yaml its size, the door a visitor comes in by,
every door with the side it is on as seen on coming in, who is always there, what its screen in
the app shows and what its commands do.

The geometry is worked out from the layout's grid; the lines on a room's screen and commands are
written here by hand, from the app and the MUD as built, and are the part to keep true.

    .venv/bin/python docs/scratchpad/institute_room_facts.py     # writes institute_room_facts.md beside it
"""
import sys
from collections import deque
from pathlib import Path
from typing import Dict, List, Tuple

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend" / "src"))

from services.institute import Layout, Room, load_layout  # noqa: E402
from services.roster import load_roster, placement  # noqa: E402

Rect = Tuple[float, float, float, float]  # left, back, right, front, in metres from the back left corner

# The wall a visitor comes in by -> for each wall of the room, the side it is on as seen on coming in
SEEN = {
    "front": {"back": "ahead", "left": "left", "right": "right", "front": "behind"},
    "back": {"front": "ahead", "right": "left", "left": "right", "back": "behind"},
    "left": {"right": "ahead", "back": "left", "front": "right", "left": "behind"},
    "right": {"left": "ahead", "front": "left", "back": "right", "right": "behind"},
}
# The wall come in by -> (the way the visitor faces, the visitor's own right), as (across, toward the front)
FACING = {"front": ((0, -1), (1, 0)), "back": ((0, 1), (-1, 0)), "left": ((1, 0), (0, 1)), "right": ((-1, 0), (0, -1))}

# What a room's screen in the app shows, and what its commands in the MUD do: by hand, as built.
SCREEN = {
    "entrance": "the floor plan of the institute, with a box that says what a chosen room is for, where its doors "
                "lead and who is in it; the greeter's card. In the room this is a wall map of the institute.",
    "simulation": "the scenario sets, each with its scenarios, and the runs already captured. A researcher plays "
                  "a scenario or has the agent play it; a visitor reads the list and can watch.",
    "library": "the shelf, laid out by field and by area: papers and articles written here and by others, each with "
               "a digest written to be read by an agent; a search over titles, authors and notes.",
    "observatory": "one lens read across the model's layers: the layers stacked as floors in a 3-D view, with bands "
                   "between floors where items travel together; flow charts of the nodes and of the experts; a "
                   "node's members, details and cards.",
    "workshop": "the capture's lenses in a list, beside a bench for the chosen one: how it scores held out, its k "
                "at each layer, tuning, its axes, its layers at a glance; forms that build a new lens.",
    "studies": "every study, by department, with its question, its sentence sets or scenarios, its captures, its "
               "lenses and its findings.",
    "department": "the department's boards: its studies, and the newest lenses of those studies with their dates "
                  "and held-out scores; the scientists working here, with their cards.",
    "lab": "the lab's own lens on the lab's own capture, read across the layers as in the observatory. Walking in "
           "opens it in the app.",
    "cold_storage": "a card for every scientist who is not on duty, by department, and for every guest, with a "
                    "search over names and views.",
    "meeting": "nothing yet: the room is not built in the app.",
    None: "no screen: the room is a place in the MUD only.",
}
COMMANDS = {
    "simulation": "anyone: list the scenario sets, watch the agent play. Researchers only: play a scenario (the "
                  "player is taken into a fresh copy of it and comes back to this room on leaving it), start or "
                  "stop an agent's run.",
    "library": "list the shelf's sections; read a piece's digest; search the shelf.",
    "lab": "list the capture's lenses, show one in the app, build one.",
}
# What only a person knows about a room: its purpose in plain words, and what may and may not be said.
NOTES = {
    "entrance_hall": ["The hall is where everyone arrives, by the front door at the centre of the front wall.",
                      "The stairs are out of service and the floor above is closed: say so in a few words."],
    "public_sim_1": ["The three public simulation rooms are alike and sit one behind another along the left of the "
                     "hall; this is the one furthest from the front door.",
                     "Researchers play here; a visitor reads the list and can watch. Name no scenario set."],
    "public_sim_2": ["The middle one of the three public simulation rooms.",
                     "Researchers play here; a visitor reads the list and can watch. Name no scenario set."],
    "public_sim_3": ["The one of the three public simulation rooms nearest the front door.",
                     "Researchers play here; a visitor reads the list and can watch. Name no scenario set."],
    "library": ["The largest room of the building. The shelf is shared by every department.",
                "Give no count of pieces and name no paper."],
    "lounge": ["A place to sit and talk, with people and with the AI scientists. Plain furniture only."],
    "central_corridor": ["A corridor: one or two sentences. The lounge is beside it but has no door onto it."],
    "observatory": ["Name no lens. The room is where a lens is read, not where one is made."],
    "lens_workshop": ["Name no lens. The room is where lenses are made, compared and judged."],
    "studies_room": ["Its board lists every study by department. Give no count and name no study."],
    "meeting_room": ["The room for the AI scientists' meetings, which add to the paradigm and plan work across "
                     "departments. No meetings are held yet, so the text does not say that they meet: it says "
                     "what the room is for and what it has (a table, seats)."],
    "scaffold_studio": ["For studies of scaffolds. A scaffold is text that guides how an agent reasons, such as a "
                        "system prompt, a persona or a planning prompt (docs/DESIGN.md). Never 'steer': steering "
                        "is another thing in this software.",
                        "Its tools are not built: say what the room has, not what is coming."],
    "department_corridor": ["A corridor: one or two sentences. It runs the whole width of the building, with the "
                            "four departments and the cold storage room along its back."],
    "linguistics": ["The department's field, in the library's words: what a language model has learned about "
                    "language, and where that shows inside it (words, senses, grammar, meaning in context).",
                    "Scientists on duty change: say 'the scientists on duty', name nobody."],
    "polysemy_lab": ["The lab holds one word with five meanings, 'tank' (a fish tank, an army tank, a septic "
                     "tank, a scuba tank, a tank top), in sentences that use it each way, and a lens built on "
                     "them. The word may be named; the lens and the capture may not."],
    "linguistics_sim": ["The department's own simulation room, like the public ones but for its own work."],
    "mech_interp": ["The department's field, in the library's words: explaining what a network does by what "
                    "happens inside it (the features it represents, the circuits that compute with them, the "
                    "experiments that test such an explanation).",
                    "Scientists on duty change: say 'the scientists on duty', name nobody."],
    "mech_interp_sim": ["The department's own simulation room, like the public ones but for its own work."],
    "cold_storage": ["The scientists who are not on duty, and the guests, are kept here; anyone's card can be "
                     "read. They cannot be woken yet: do not say when that comes. Give no count and name nobody."],
    "alignment": ["The department's field, in the library's words: whether a model does what is wanted and "
                  "safe, and what its internals show when it does not.",
                  "Scientists on duty change: say 'the scientists on duty', name nobody."],
    "alignment_sim": ["The department's own simulation room, like the public ones but for its own work."],
    "discordant": ["The department has no scientists and no studies yet: its board is empty. Say what is there."],
    "discordant_sim": ["The department's own simulation room, like the public ones but for its own work. Say "
                       "'discordant studies', never 'the department of ...'."],
}


def rect(layout: Layout, room: Room) -> Rect:
    c0, r0, c1, r1 = room.area
    columns, rows = layout.grid.columns, layout.grid.rows
    return sum(columns[:c0]), sum(rows[:r0]), sum(columns[:c1 + 1]), sum(rows[:r1 + 1])


def wall_between(layout: Layout, room: Room, other: Room) -> Tuple[str, Tuple[float, float]]:
    """The wall of `room` that `other` is behind, and the middle of the stretch they share."""
    a, b = rect(layout, room), rect(layout, other)
    across = (max(a[0], b[0]), min(a[2], b[2]))  # the stretch shared from left to right
    deep = (max(a[1], b[1]), min(a[3], b[3]))  # the stretch shared from back to front
    if b[2] == a[0] and deep[0] < deep[1]:
        return "left", (a[0], sum(deep) / 2)
    if b[0] == a[2] and deep[0] < deep[1]:
        return "right", (a[2], sum(deep) / 2)
    if b[3] == a[1] and across[0] < across[1]:
        return "back", (sum(across) / 2, a[1])
    if b[1] == a[3] and across[0] < across[1]:
        return "front", (sum(across) / 2, a[3])
    raise ValueError(f"{room.id} and {other.id} share no wall")


def place(layout: Layout, room: Room, came_in_by: str, wall: str,
          middle: Tuple[float, float]) -> Tuple[str, float, float]:
    """Where a door is as seen on coming in: its side; how far along that side, in metres (a side wall from
    its near end, the far wall and the wall come in by from their left end, facing the far wall); and how
    long that side is."""
    left, back, right, front = rect(layout, room)
    (fx, fy), (rx, ry) = FACING[came_in_by]
    centre = ((left + right) / 2, (back + front) / 2)
    length = (right - left) if fx else (front - back)  # the room's length the way the visitor faces
    width = (front - back) if fx else (right - left)
    ahead = (middle[0] - centre[0]) * fx + (middle[1] - centre[1]) * fy + length / 2
    aside = (middle[0] - centre[0]) * rx + (middle[1] - centre[1]) * ry + width / 2
    side = SEEN[came_in_by][wall]
    return (side, ahead, length) if side in ("left", "right") else (side, aside, width)


SIDES = (("left", "on the left, from the near end to the far end"),
         ("right", "on the right, from the near end to the far end"),
         ("ahead", "straight ahead, in the far wall, from left to right"),
         ("behind", "behind, in the wall come in by, from left to right as when facing the far wall"))


def ways_in(layout: Layout) -> Dict[str, str]:
    """For each room, the room a visitor comes from on the shortest way from the entrance."""
    doors: Dict[str, List[str]] = {}
    for a, b in layout.doors:
        doors.setdefault(a, []).append(b)
        doors.setdefault(b, []).append(a)
    came_from, queue = {layout.entrance: ""}, deque([layout.entrance])
    while queue:
        here = queue.popleft()
        for there in doors.get(here, []):
            if there not in came_from:
                came_from[there] = here
                queue.append(there)
    return came_from


def sheet(layout: Layout) -> str:
    rooms = {r.id: r for r in layout.rooms}
    departments = {d.id: d.name for d in layout.departments}
    came_from = ways_in(layout)
    roster = load_roster()
    where = placement(roster, layout)
    names = {s.id: s.name for s in roster.scientists()}
    lines = ["# The institute's rooms: the facts a description is written from", "",
             "Written by `docs/scratchpad/institute_room_facts.py` from `data/institute/layout.yaml` and the",
             "roster; not edited by hand. Sides are as seen by someone coming in by the door nearest the",
             "entrance hall (in the hall: by the front door). A door is listed by its name in bold, which is",
             "the name of the room it leads to as a visitor types it. A description says a door in those",
             "words, with 'the' before them where that reads right (the library, public simulation room 1,",
             "the door to linguistics), so that the MUD can pick the name out in colour.", ""]
    for room in layout.rooms:
        left, back, right, front = rect(layout, room)
        neighbours = [b if a == room.id else a for a, b in layout.doors if room.id in (a, b)]
        if room.id == layout.entrance:
            came_in_by, way_in = "front", "the front door, in the middle of the front wall (from outside)"
        else:
            previous = rooms[came_from[room.id]]
            came_in_by, _ = wall_between(layout, room, previous)
            way_in = f"the door from **{previous.name.lower()}**"
        ahead = (right - left) if came_in_by in ("left", "right") else (front - back)
        aside = (front - back) if came_in_by in ("left", "right") else (right - left)
        kind = "a corridor" if room.corridor else {None: "a room in the MUD only"}.get(room.opens, f"a room that opens "
                                                                                    f"the app's {room.opens} page")
        lines += [f"## {room.name} (`{room.id}`)", "",
                  f"- **What it is:** {kind}" + (f", of the department {departments[room.department]}"
                                                 if room.department else "") + ".",
                  f"- **Its one line today:** {room.summary}",
                  f"- **Size:** {ahead:g} m from the door come in by to the far wall, {aside:g} m across.",
                  f"- **Comes in by:** {way_in}.",
                  "- **Doors, as seen on coming in** (each with how far along its wall it is):"]
        found: Dict[str, List[Tuple[float, float, str]]] = {}
        for other_id in neighbours:
            other = rooms[other_id]
            wall, middle = wall_between(layout, room, other)
            side, along, of = place(layout, room, came_in_by, wall, middle)
            came = ", the door come in by" if room.id != layout.entrance and other_id == came_from[room.id] else ""
            what = " (a department)" if other.opens == "department" else ""
            found.setdefault(side, []).append((along, of, f"**{other.name.lower()}**{what} at {along:g} m{came}"))
        if room.id == layout.entrance:
            found.setdefault("behind", []).append((aside / 2, aside, f"the front door at {aside / 2:g} m"))
        for side, title in SIDES:
            if side in found:
                doors = sorted(found[side])
                lines.append(f"  - {title} (a wall of {doors[0][1]:g} m): " + "; ".join(d[2] for d in doors))
        if room.stairs:
            lines.append("  - stairs up, by a wall: out of service; the floor above is closed")
        people = [i for i, r in where.items() if r == room.id]
        if roster.greeter is not None and roster.greeter.id in people:
            lines.append(f"- **Always here:** {roster.greeter.name}, the greeter.")
        elif room.opens == "cold_storage":
            lines.append("- **Here:** every scientist who is not on duty, and the guests. Name nobody, give no count.")
        elif people:
            on_duty = ", ".join(names.get(i, i) for i in people)
            lines.append(f"- **Here today:** the scientists on duty ({on_duty}). They change: name nobody.")
        else:
            lines.append("- **Here:** nobody stands here.")
        if room.opens in ("department", "studies"):
            lines.append("- **On the wall:** a board, which lists " + ("every study, by department."
                         if room.opens == "studies" else "the department's studies."))
        lines.append(f"- **Its screen in the app:** {SCREEN[room.opens]}")
        if room.opens in COMMANDS:
            lines.append(f"- **Its commands do this (the text names none of them):** {COMMANDS[room.opens]}")
        lines += [f"- **Note:** {note}" for note in NOTES.get(room.id, [])]
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


if __name__ == "__main__":
    out = Path(__file__).with_suffix(".md")
    out.write_text(sheet(load_layout()), encoding="utf-8")
    print(f"wrote {out}")
