"""game.typeclasses.institute.residents — the institute's people (MUD-33 to MUD-38): the AI scientists,
the guests and the greeter, which world/institute/residents.py places from the roster
(data/institute/roster/). A resident is an object, not a character: nobody plays it until the
scientists' minds come (slice 11). `look <name>` (or its id or its view's label) reads its card; it
can't be taken.
"""
from __future__ import annotations

from typeclasses.objects import Object

RESIDENT = "institute_resident"  # the tag category a resident's roster id is kept in


class Resident(Object):
    """Its card is its description (`db.desc`), its view's label `db.label`, and `db.group` names
    the department it belongs to (empty for a guest or the greeter); the placing sets all three."""

    def at_object_creation(self):
        super().at_object_creation()
        self.locks.add("get:false()")

    def line(self) -> str:
        """How a room lists it: its name and its view, "Ines Varga (circuits)"."""
        return f"{self.key} ({self.db.label})" if self.db.label else self.key


def is_resident(obj) -> bool:
    return bool(obj.tags.get(category=RESIDENT, return_list=True))
