"""game.typeclasses.institute.rooms — the institute's rooms, which world/institute/build.py makes from
the layout file (data/institute/layout.yaml).

Plain Evennia rooms that tell the app where a character is. Arriving sends
`room_entered [{room, name, room_type, role, …}]` and leaving sends `room_left [{room, room_type}]`;
logging in inside one sends `room_entered` too, with `login: true` (Character.at_post_puppet). `room`
is the room's id in the layout and `room_type` its kind there: `entrance`, `simulation`,
`department` and so on, `corridor`, or `room` for a room in the MUD only. A lab sends `micro_world`,
the app's name for a room that fixes the capture shown. The role is `researcher` for Builder accounts
and `visitor` otherwise.
"""
from __future__ import annotations

from collections import defaultdict

import yaml
from evennia.utils import logger
from evennia.utils.utils import iter_to_str

from typeclasses.institute.residents import is_resident
from typeclasses.rooms import Room
from world.institute.paths import lab_presets_root

CATEGORY = "institute"  # the tag category a room's layout id is kept in


def role_of(character) -> str:
    account = character.account
    return "researcher" if account and account.check_permstring("Builder") else "visitor"


class InstituteRoom(Room):
    """An institute room: entering and leaving it tell the app where the character is. Its id is its
    tag, its kind `db.kind`; the build sets both from the layout."""
    character_cmdset = "commands.institute.cmdset.InstituteCharacterCmdSet"
    hint = ""  # shown under the description: how to use the room's own commands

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

    def get_display_desc(self, looker, **kwargs):
        desc = super().get_display_desc(looker, **kwargs)
        return f"{desc}\n{self.hint}" if self.hint else desc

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
            block = "|wWaiting here:|n\n" + "\n".join(f"  {g or 'Guests'}: {', '.join(groups[g])}" for g in order)
        else:
            block = f"|wHere:|n {iter_to_str([r.line() for r in residents], endsep=', and')}"
        return "\n".join(part for part in (players, block) if part)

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
        return f"|wYou see:|n {listed}" if listed else ""

    def get_display_exits(self, looker, **kwargs):
        """The exits in the layout's order (`db.exit_order`: its doors, then the stairs), as the map
        lists them; any other exit after them."""
        order = {key: i for i, key in enumerate(self.db.exit_order or [])}
        exits = sorted(self.contents_get(content_type="exit"), key=lambda e: (order.get(e.key, len(order)), e.key))
        names = [e.get_display_name(looker, **kwargs) for e in exits]
        return super().get_display_exits(looker, **{**kwargs, "exit_order": names})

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
    hint = "Every scenario in the library can be played from here: type |wscenarios|n to see them."


class LibraryRoom(InstituteRoom):
    """The library: the institute's shared shelf of papers, articles, findings and guides, laid out by
    the areas of each field (data/library/). `sections` lists the map or one section's pieces, `read`
    prints a piece's card and digest, and `find` searches (commands/institute/). They read through the
    backend's library routes, and each tells the reader's app what to show."""
    character_cmdset = "commands.institute.cmdset.LibraryCharacterCmdSet"
    hint = ("The shelf is laid out by field and area: type |wsections|n to see it, "
            "|wfind <words>|n to search it.")
