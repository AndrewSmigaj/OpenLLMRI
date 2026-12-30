"""game.typeclasses.institute.rooms — the institute's rooms, which world/institute/build.py makes from
the layout file (data/institute/layout.yaml).

Plain Evennia rooms that tell the app where a character is. Arriving sends
`room_entered [{room, name, room_type, role, …}]` and leaving sends `room_left [{room, room_type}]`;
logging in inside one sends `room_entered` too, with `login: true` (Character.at_post_puppet). `room`
is the room's id in the layout and `room_type` its kind there: `entrance`, `simulation`,
`department` and so on, `corridor`, or `room` for a room in the MUD only. A lab sends `micro_world`,
the app's name for a room that fixes the capture shown. The role is `researcher` for Builder accounts
and `visitor` otherwise.

A room's look (ROOM-41, ROOM-43; data/institute/GUIDE.md): its name, its description, the line on its
commands, then its exits, its people and its things. Every line is folded at 78 characters as seen, as
the cards and the boards are, because the app's terminal breaks a longer line in the middle of a word.
Each part has its colour, put on here: the layout's text is plain.
"""
from __future__ import annotations

import re
from collections import defaultdict

import yaml
from evennia.utils import logger
from evennia.utils.ansi import strip_ansi
from evennia.utils.utils import iter_to_str

from typeclasses.institute.residents import is_resident
from typeclasses.rooms import Room
from world.institute.paths import lab_presets_root

CATEGORY = "institute"  # the tag category a room's layout id is kept in
WIDTH = 78  # a look's lines are folded here
# The colours of a look, by what each part is. Only Evennia's sixteen colour codes: the app's terminal
# draws no others. The room's name is bright cyan (Evennia's own template).
DOOR = "|y"  # a door's name: in the exits' line, and where the description says it
LABEL = "|w"  # the lists' labels
QUIET = "|G"  # the line on the room's commands; its commands keep their own bright white
INDENT = "  "  # a list's later lines


def fold(text: str, indent: str = "", first: str = "") -> str:
    """`text` as lines of at most WIDTH characters as seen (colour codes take no room): the first line
    behind `first`, the later ones behind `indent`."""
    lines, line, seen = [], "", 0
    for word in text.split():
        size = len(strip_ansi(word))
        if line and seen + 1 + size > WIDTH:
            lines.append(line)
            line, seen = indent + word, len(indent) + size
        elif line:
            line, seen = f"{line} {word}", seen + 1 + size
        else:
            line, seen = first + word, len(first) + size
    return "\n".join([*lines, line] if line else lines)


def coloured(words: str, colour: str) -> str:
    """Each word in `colour` on its own, so a name folded over two lines is coloured on both."""
    return " ".join(f"{colour}{word}|n" for word in words.split())


def paint(text: str, names: list[str], colour: str) -> str:
    """`text` with each of `names` coloured wherever it stands as whole words, whatever its case."""
    names = [n for n in names if n.strip()]
    if not names:
        return text
    either = "|".join(r"\s+".join(map(re.escape, n.split())) for n in sorted(names, key=len, reverse=True))
    return re.sub(rf"(?<!\w)(?:{either})(?!\w)", lambda m: coloured(m.group(), colour), text, flags=re.IGNORECASE)


def role_of(character) -> str:
    account = character.account
    return "researcher" if account and account.check_permstring("Builder") else "visitor"


class InstituteRoom(Room):
    """An institute room: entering and leaving it tell the app where the character is. Its id is its
    tag, its kind `db.kind`; the build sets both from the layout."""
    character_cmdset = "commands.institute.cmdset.InstituteCharacterCmdSet"
    hint = ""  # shown under the description: how to use the room's own commands; one line (WIDTH as seen)

    @property
    def room_id(self) -> str | None:
        ids = self.tags.get(category=CATEGORY, return_list=True)
        return ids[0] if ids else None

    @property
    def room_type(self) -> str:
        return self.db.kind or "room"

    def app_context(self, character, login: bool = False) -> dict:
        """The `room_entered` payload for `character`."""
        context = {"room": self.room_id, "name": self.key, "room_type": self.room_type,
                   "role": role_of(character)}
        return {**context, "login": True} if login else context

    def _exits(self, looker, **kwargs) -> list:
        """The exits `looker` sees, in the layout's order (`db.exit_order`: its doors, then the stairs),
        as the map lists them; any other exit after them."""
        order = {key: i for i, key in enumerate(self.db.exit_order or [])}
        exits = self.filter_visible(self.contents_get(content_type="exit"), looker, **kwargs)
        return sorted(exits, key=lambda e: (order.get(e.key, len(order)), e.key))

    def get_display_desc(self, looker, **kwargs):
        """The description, the names of the room's doors picked out where it says them; then the line
        on the room's commands, quieter."""
        desc = super().get_display_desc(looker, **kwargs)
        desc = fold(paint(desc, [e.key for e in self._exits(looker, **kwargs)], DOOR))
        if not self.hint:
            return desc
        return f"{desc}\n{fold(QUIET + self.hint.replace('|n', QUIET) + '|n')}"

    def get_display_characters(self, looker, **kwargs):
        """The players, then the residents with their views (MUD-36): "Here: Ines Varga (circuits), …".
        The cold storage room lists its residents by department, the guests last."""
        players = super().get_display_characters(looker, **kwargs)
        residents = [o for o in self.filter_visible(self.contents_get(content_type="object"), looker, **kwargs)
                     if is_resident(o)]
        if not residents:
            return players
        if self.db.kind == "cold_storage":
            groups = defaultdict(list)
            for r in residents:
                groups[r.db.group or ""].append(r.line())
            order = sorted(g for g in groups if g) + ([""] if "" in groups else [])
            block = f"{LABEL}Waiting here:|n\n" + "\n".join(
                fold(f"{LABEL}{g or 'Guests'}:|n {', '.join(groups[g])}", INDENT * 2, INDENT) for g in order)
        else:
            block = fold(f"{LABEL}Here:|n {iter_to_str([r.line() for r in residents], endsep=', and')}", INDENT)
        return "\n".join(part for part in (fold(players, INDENT), block) if part)

    def get_display_things(self, looker, **kwargs):
        """Evennia's list of things, without the residents (they are listed with the people)."""
        things = [o for o in self.filter_visible(self.contents_get(content_type="object"), looker, **kwargs)
                  if not is_resident(o)]
        grouped = defaultdict(list)
        for thing in things:
            grouped[thing.get_display_name(looker, **kwargs)].append(thing)
        names = []
        for name, group in sorted(grouped.items()):
            singular, plural = group[0].get_numbered_name(len(group), looker, key=name)
            names.append(singular if len(group) == 1 else plural)
        listed = iter_to_str(names, endsep=", and")
        return fold(f"{LABEL}You see:|n {listed}", INDENT) if listed else ""

    def get_display_exits(self, looker, **kwargs):
        """The exits in the layout's order, each name in the doors' colour."""
        names = [coloured(e.get_display_name(looker, **kwargs), DOOR) for e in self._exits(looker, **kwargs)]
        return fold(f"{LABEL}Exits:|n {iter_to_str(names, endsep=', and')}", INDENT) if names else ""

    def at_object_receive(self, moved_obj, source_location, move_type="move", **kwargs):
        super().at_object_receive(moved_obj, source_location, move_type=move_type, **kwargs)
        if moved_obj.account:
            moved_obj.msg(room_entered=[self.app_context(moved_obj)])

    def at_object_leave(self, moved_obj, target_location, move_type="move", **kwargs):
        super().at_object_leave(moved_obj, target_location, move_type=move_type, **kwargs)
        if moved_obj.account:
            moved_obj.msg(room_left=[{"room": self.room_id, "room_type": self.room_type}])


class LabRoom(InstituteRoom):
    """A lab that shows one capture. Entering sends its preset (data/labs/<db.preset>.yaml: the
    session, the clustering and the panels' settings), so the app loads that view. `micro_world` is
    the app's name for a room that fixes the session shown: its top bar locks the capture picker.
    Its `lens` command lists, shows and builds the capture's lenses."""
    room_type = "micro_world"
    character_cmdset = "commands.institute.cmdset.LabCharacterCmdSet"

    def preset(self) -> dict:
        """The lab's preset file, read on every entry so an edit applies without a rebuild."""
        path = lab_presets_root() / f"{self.db.preset}.yaml"
        try:
            return yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        except (OSError, yaml.YAMLError) as err:
            logger.log_err(f"lab {self.key}: can't read its preset {path}: {err}")
            return {}

    def app_context(self, character, login: bool = False) -> dict:
        preset = self.preset()
        return {**super().app_context(character, login),
                "session_id": preset.get("session_id"),
                "clustering_schema": preset.get("clustering_schema"),
                "viz_preset": preset.get("viz_preset")}


class SimulationRoom(InstituteRoom):
    """A simulation room, public or a department's: `scenarios` lists the scenario library's sets,
    `play` plays one, and `agent play` runs the model on them (commands/institute/). A menu on
    purpose, unlike a world's rooms."""
    character_cmdset = "commands.institute.cmdset.SimulationCharacterCmdSet"
    hint = "Every scenario in the library can be played here: type |wscenarios|n to see them."


class LibraryRoom(InstituteRoom):
    """The library: the institute's shared shelf of papers, articles, findings and guides, laid out by
    the areas of each field (data/library/). `sections` lists the map or one section's pieces, `read`
    prints a piece's card and digest, and `find` searches (commands/institute/). They read through the
    backend's library routes, and each tells the reader's app what to show."""
    character_cmdset = "commands.institute.cmdset.LibraryCharacterCmdSet"
    hint = "Type |wsections|n to see the shelf by field and area, |wfind <words>|n to search it."
