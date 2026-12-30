"""Tier-2 integration: the institute's people, placed from the roster (data/institute/roster/; MUD-38).

The build places the greeter in its room, each department's scientists on duty in the department's
own room, and everyone else with a card, and the guests, in the cold storage room; a view only
listed is nobody yet. Building again follows the files. `look` reads a card, a resident can't be
taken, and rooms list residents with their views.
"""
import os
import tempfile
from pathlib import Path
from unittest import mock

import yaml
from evennia import create_object
from evennia.utils.test_resources import EvenniaTest

from typeclasses.institute.residents import RESIDENT


def _card(sid, name, label, **extra):
    return {"id": sid, "name": name, "label": label, "label_status": "accepted", "asks": f"What does {label} ask?",
            "believes": f"{label} believes.", "evidence": "e", "doubts": "d", "reads_our_work": "r",
            "reaches_for": ["a tool"], "draws_on": [{"title": f"A {label} paper", "authors": "Someone et al.",
                                                     "year": 2024}], "disagrees_with": [], "status": "draft", **extra}


ROSTER = {
    "mech_interp": {"department": "mech_interp", "on_duty": ["circuits", "geometry"], "scientists": [
        _card("circuits", "Ines Varga", "circuits", disagrees_with=["geometry"]),
        _card("geometry", "Saoirse Kavanagh", "representation geometry", label_status="ours"),
        _card("linear", "Lior Ben-Ami", "linear representations"),
        {"id": "later", "label": "a view still listed", "label_status": "accepted", "asks": "?", "status": "listed"},
    ]},
    "guests": {"guests": [{"id": "plato", "name": "Plato", "lived": "c. 428 to 348 BC", "label": "theory of Forms",
                           "label_status": "accepted", "asks": "Forms or shadows?", "believes": "Forms.",
                           "why_here": "Shadows.", "draws_on": [{"title": "Republic", "year": "c. 375 BC"}],
                           "suggested_by": "andrew", "status": "draft"}]},
    "greeter": {"id": "greeter", "name": None, "room": "entrance_hall", "form": "Fine scaffolding, lit from inside.",
                "does": "Meets everyone.", "status": "draft"},
}


class TestResidents(EvenniaTest):
    """Built from the repo's layout file, with a small roster written to a folder of its own."""

    def setUp(self):
        super().setUp()
        self.folder = tempfile.TemporaryDirectory()
        self.root = Path(self.folder.name)
        self.env = mock.patch.dict(os.environ, {"INSTITUTE_ROSTER": str(self.root)})
        self.env.start()
        self.write(ROSTER)
        from world.institute.build import build
        self.start = create_object("typeclasses.rooms.Room", key="Limbo")
        self.build = lambda: build(start=self.start)
        self.rooms = self.build()

    def tearDown(self):
        self.env.stop()
        self.folder.cleanup()
        super().tearDown()

    def write(self, roster):
        for path in self.root.glob("*.yaml"):
            path.unlink()
        for stem, data in roster.items():
            (self.root / f"{stem}.yaml").write_text(yaml.safe_dump(data), encoding="utf-8")

    def residents(self):
        """Every resident, as {roster id: (key, the layout id of its room)}."""
        from evennia import search_tag
        from typeclasses.institute.rooms import CATEGORY
        return {o.tags.get(category=RESIDENT): (o.key, o.location.tags.get(category=CATEGORY))
                for o in search_tag(category=RESIDENT)}

    def test_everyone_stands_on_duty_in_their_department_or_waits_in_cold_storage(self):
        self.assertEqual(self.residents(), {
            "greeter": ("the greeter", "entrance_hall"),
            "circuits": ("Ines Varga", "mech_interp"),
            "geometry": ("Saoirse Kavanagh", "mech_interp"),
            "linear": ("Lior Ben-Ami", "cold_storage"),
            "plato": ("Plato", "cold_storage"),
        })  # the listed view is nobody yet

    def test_building_again_changes_nothing(self):
        before = {o.tags.get(category=RESIDENT): (o.dbref, o.location.dbref, o.db.desc)
                  for o in self.rooms["cold_storage"].contents + self.rooms["mech_interp"].contents if o.db.label}
        self.build()
        after = {o.tags.get(category=RESIDENT): (o.dbref, o.location.dbref, o.db.desc)
                 for o in self.rooms["cold_storage"].contents + self.rooms["mech_interp"].contents if o.db.label}
        self.assertEqual(before, after)

    def test_the_files_decide_who_is_where_and_who_is_there_at_all(self):
        changed = yaml.safe_load(yaml.safe_dump(ROSTER))
        changed["mech_interp"]["on_duty"] = ["circuits", "linear"]  # linear on duty, geometry back to storage
        changed["mech_interp"]["scientists"][0]["name"] = "Ines Varga-Lind"
        del changed["guests"]
        self.write(changed)
        self.build()
        found = self.residents()
        self.assertEqual(found["linear"], ("Lior Ben-Ami", "mech_interp"))
        self.assertEqual(found["geometry"], ("Saoirse Kavanagh", "cold_storage"))
        self.assertEqual(found["circuits"][0], "Ines Varga-Lind")
        self.assertNotIn("plato", found)

    def test_look_reads_a_card_and_a_resident_cannot_be_taken(self):
        self.char1.move_to(self.rooms["mech_interp"], quiet=True)
        with mock.patch.object(self.char1, "msg") as m:
            self.char1.execute_cmd("look circuits")
        text = "\n".join(str(c.args[0] if c.args else c.kwargs.get("text")) for c in m.call_args_list)
        self.assertIn("What does circuits ask?", text)  # the card's question
        self.assertIn("Disagrees most with", text)
        self.assertIn("Saoirse Kavanagh (representation geometry)", text)
        from evennia import search_tag
        varga = search_tag("circuits", category=RESIDENT)[0]
        self.char1.execute_cmd("get Ines Varga")
        self.assertEqual(varga.location, self.rooms["mech_interp"])

    def test_rooms_list_their_residents_with_their_views(self):
        from evennia.utils.ansi import strip_ansi

        def seen(text):  # as it is read: no colour codes, the folded lines joined
            return " ".join(strip_ansi(text).split())

        department = self.rooms["mech_interp"].get_display_characters(self.char1)
        self.assertIn("Here:", seen(department))
        self.assertIn("Ines Varga (circuits)", seen(department))
        self.assertNotIn("Ines Varga", self.rooms["mech_interp"].get_display_things(self.char1))
        storage = self.rooms["cold_storage"].get_display_characters(self.char1)
        self.assertIn("Waiting here:", seen(storage))
        self.assertIn("General mechanistic interpretability: Lior Ben-Ami (linear representations)", seen(storage))
        self.assertIn("Guests: Plato (theory of Forms)", seen(storage))
        self.assertLessEqual(max(len(line) for line in strip_ansi(storage).split("\n")), 78)

    def test_a_roster_that_cannot_be_read_leaves_the_build_standing(self):
        (self.root / "guests.yaml").write_text("guests: [\n", encoding="utf-8")
        rooms = self.build()
        self.assertIn("cold_storage", rooms)
        self.assertIn("plato", self.residents())  # left as it was
