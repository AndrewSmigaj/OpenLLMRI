"""Tier-2 integration: the institute, built from its layout file (data/institute/layout.yaml).

The build makes a room for each room in the file, an exit each way for each door, the stairs and the
departments' boards, and building again follows the file. A database built before the file carries
over. Institute rooms tell the app where a character is (room_entered / room_left), and the app moves
the character with the `institute go` message. The simulation rooms browse the scenario library and
load from it; scenario moves run the rooms' hooks but stay silent; and walking between areas carries
nothing across.
"""
import os
import tempfile
from pathlib import Path
from unittest import mock

import yaml
from evennia import create_object
from evennia.utils.ansi import strip_ansi
from evennia.utils.test_resources import EvenniaTest

LIBRARY = str(Path(__file__).resolve().parents[1] / "staged" / "library")
AREA_PACKAGES = ("commands.winter_survival", "commands.staged", "commands.institute")
ROOMS = "typeclasses.institute.rooms."

# A small building: the hall at the front, a corridor, a department with its simulation room behind
SMALL = {
    "version": 2, "entrance": "hall",
    "departments": [{"id": "dept", "name": "A department"}],
    "rooms": [
        {"id": "hall", "name": "Hall", "summary": "Where you arrive.", "opens": "entrance",
         "stairs": "The stairs are closed."},
        {"id": "corridor", "name": "Corridor", "summary": "A way through.", "corridor": True},
        {"id": "dept", "name": "Dept", "summary": "A department.", "opens": "department", "department": "dept"},
        {"id": "deptsim", "name": "Dept sim", "summary": "Its simulations.", "opens": "simulation",
         "department": "dept"},
        {"id": "lounge", "name": "Lounge", "summary": "To sit in.", "notes": ["Armchairs."]},
    ],
    "doors": [["hall", "corridor"], ["hall", "lounge"], ["corridor", "dept"], ["dept", "deptsim"]],
}


def _texts(m):
    out = []
    for c in m.call_args_list:
        t = c.args[0] if c.args else c.kwargs.get("text")
        if isinstance(t, tuple):
            t = t[0]
        if t is not None:
            out.append(str(t))
    return "\n".join(out)


def _seen(text):
    """A look's text as it is read: no colour codes, and its folded lines joined."""
    return " ".join(strip_ansi(text).split())


def _oob(m, name):
    return [c.kwargs[name][0] for c in m.call_args_list if name in c.kwargs]


def _small(**changes):
    layout = yaml.safe_load(yaml.safe_dump(SMALL))
    layout.update(changes)
    return layout


def _doors(room):
    """The room's exits to other rooms, as {exit key: destination key}, the stairs left out."""
    return {e.key: e.destination.key for e in room.exits if e.destination != room}


@mock.patch.dict(os.environ, {"SCENARIO_LIBRARY": LIBRARY})
class TestInstitute(EvenniaTest):
    """Built from the repo's layout file. char1's account is a Developer (a researcher); char2's has no
    permissions (a visitor)."""

    def setUp(self):
        super().setUp()
        from world.institute.build import build, load_layout
        self.layout = load_layout()
        self.start = create_object("typeclasses.rooms.Room", key="Limbo")
        self.rooms = build(start=self.start)
        self.hall, self.lab, self.sim = (self.rooms[i] for i in ("entrance_hall", "polysemy_lab", "public_sim_1"))

    def _move(self, char, destination, **kwargs):
        with mock.patch.object(char, "msg") as m:
            char.move_to(destination, **kwargs)
        return m

    def _run(self, line, char=None):
        char = char or self.char1
        with mock.patch.object(char, "msg") as m:
            char.execute_cmd(line)
        return m

    def _area_commands(self, char):
        char.at_cmdset_get()
        return {type(c).__module__ for c in char.cmdset.current.commands
                if type(c).__module__.startswith(AREA_PACKAGES)}

    def _go(self, char, room, cmd="go"):
        """The app's `institute` message from char's session; returns the reply."""
        from server.conf.inputfuncs import institute
        session = mock.Mock(puppet=char)
        with mock.patch.object(char, "msg"):
            institute(session, cmd=cmd, room=room)
        [(kwargs)] = [c.kwargs for c in session.msg.call_args_list]
        return kwargs["institute"][0]

    def test_every_room_of_the_file_is_built_with_its_name_kind_and_class(self):
        assert set(self.rooms) == {r["id"] for r in self.layout["rooms"]}
        for spec in self.layout["rooms"]:
            room = self.rooms[spec["id"]]
            assert room.key == spec["name"] and room.room_id == spec["id"]
            assert room.db.desc == " ".join((spec.get("description") or "").split()) or spec["summary"] in room.db.desc
            expected = {"lab": "LabRoom", "simulation": "SimulationRoom",
                        "library": "LibraryRoom"}.get(spec.get("opens"), "InstituteRoom")
            assert type(room).__name__ == expected, spec["id"]
        assert self.hall == self.start, "the entrance is the server's start room"
        kinds = {i: self.rooms[i].room_type for i in ("entrance_hall", "observatory", "central_corridor",
                                                      "lounge", "polysemy_lab", "public_sim_2")}
        assert kinds == {"entrance_hall": "entrance", "observatory": "observatory",
                         "central_corridor": "corridor", "lounge": "room", "polysemy_lab": "micro_world",
                         "public_sim_2": "simulation"}
        assert self.lab.db.preset == "polysemy_tank"

    def test_every_door_is_an_exit_each_way_named_after_the_room_it_leads_to(self):
        names = {r["id"]: r["name"] for r in self.layout["rooms"]}
        for a, b in self.layout["doors"]:
            assert _doors(self.rooms[a])[names[b].lower()] == names[b]
            assert _doors(self.rooms[b])[names[a].lower()] == names[a]
        assert sum(len(_doors(r)) for r in self.rooms.values()) == 2 * len(self.layout["doors"])
        to_lab = next(e for e in self.rooms["linguistics"].exits if e.destination == self.lab)
        assert {"polysemy lab", "lab", "polysemy"} <= {to_lab.key, *to_lab.aliases.all()}
        to_sim = next(e for e in self.hall.exits if e.destination == self.sim)
        assert to_sim.key == "public simulation room 1" and "public sim 1" in to_sim.aliases.all()
        assert "public" not in to_sim.aliases.all(), "a word all three public rooms share names none"

    def test_the_exit_names_rule(self):
        from world.institute.build import exit_names
        names = {"central_corridor": "Central corridor", "studies_room": "Studies room",
                 "meeting_room": "Meeting room", "library": "Library"}
        three = ["central_corridor", "studies_room", "meeting_room"]
        assert exit_names("central_corridor", three, names) == ("central corridor", ["central", "corridor"])
        assert exit_names("studies_room", three, names) == ("studies room", ["studies"])
        assert exit_names("library", ["central_corridor", "library"], names) == ("library", [])
        assert exit_names("mech_interp", ["mech_interp"], {"mech_interp": "Mechanistic interpretability"}) == \
            ("mechanistic interpretability", ["mech interp", "mechanistic", "interpretability"])

    def test_no_exit_name_hides_a_command_of_its_room(self):
        from evennia.objects.objects import ExitCommand
        for room_id, room in self.rooms.items():
            self.char1.move_to(room, quiet=True)
            self.char1.at_cmdset_get()
            commands = {name for c in self.char1.cmdset.current.commands if not isinstance(c, ExitCommand)
                        for name in (c.key, *c.aliases)}
            exits = {name for e in room.exits for name in (e.key, *e.aliases.all())}
            assert not exits & commands, (room_id, exits & commands)

    def test_building_again_changes_nothing(self):
        from world.institute.build import build
        before = {i: (r, sorted((e.key, *sorted(e.aliases.all())) for e in r.exits), len(r.contents))
                  for i, r in self.rooms.items()}
        again = build()
        assert {i: (r, sorted((e.key, *sorted(e.aliases.all())) for e in r.exits), len(r.contents))
                for i, r in again.items()} == before

    def test_the_stairs_say_the_floor_above_is_closed(self):
        stairs = self.layout["rooms"][0]["stairs"]
        assert self.layout["rooms"][0]["id"] == "entrance_hall" and "closed" in stairs
        self.char2.move_to(self.hall, quiet=True)
        for word in ("stairs", "up"):
            assert stairs in _texts(self._run(word, self.char2)) and self.char2.location == self.hall
        assert stairs in _texts(self._run("look stairs", self.char2))
        assert ("Exits: public simulation room 1, public simulation room 2, public simulation room 3, library, "
                "lounge, central corridor, and stairs") in _seen(_texts(self._run("look", self.char2))), \
            "the exits in the file's order, the stairs last"

    def _shortcuts(self, line, char):
        """What a connected player's shortcuts (nicks, a chat channel's among them) turn a typed line
        into. Evennia applies them where typed text arrives, before any command, and includes the
        account's only while the character is connected (server/inputfuncs.py, NickHandler)."""
        with mock.patch.object(type(char), "has_account", new_callable=mock.PropertyMock, return_value=True):
            return char.nicks.nickreplace(line, categories=("inputline",), include_account=True)

    def _typed(self, line, char):
        """A line as a connected player types it: its shortcuts first, then the command."""
        return self._run(self._shortcuts(line, char), char)

    def test_the_chat_keeps_pub_and_never_catches_a_room_name(self):
        """Players are in the Public chat channel. Stock Evennia made the channel's name a typing
        shortcut too, so `public sim 1` went to the chat instead of through the exit."""
        from evennia.utils import create
        from typeclasses.channels import drop_name_shortcuts
        chat = create.create_channel("Public", aliases=["pub"], typeclass="typeclasses.channels.Channel")
        self.char2.move_to(self.hall, quiet=True)
        chat.connect(self.char2.account)
        assert self._shortcuts("pub hello", self.char2) == "@channel public = hello"
        self._typed("public sim 1", self.char2)
        assert self.char2.location == self.sim, "a channel's name is no shortcut"

        self.char2.move_to(self.hall, quiet=True)
        chat.add_user_channel_alias(self.char2.account, "public")  # as for a player who joined before
        self._typed("public sim 1", self.char2)
        assert self.char2.location == self.hall, "the old shortcut takes the line to the chat"
        drop_name_shortcuts()
        self._typed("public sim 1", self.char2)
        assert self.char2.location == self.sim
        assert self._shortcuts("pub hello", self.char2) == "@channel public = hello"

    def test_each_department_room_and_the_studies_room_have_a_board_listing_studies(self):
        boards = {i: [o for o in r.contents if type(o).__name__ == "StudyBoard"] for i, r in self.rooms.items()}
        departments = {r["id"] for r in self.layout["rooms"] if r.get("opens") == "department"}
        assert {i for i, b in boards.items() if b} == departments | {"studies_room"}
        assert all(len(b) == 1 for b in boards.values() if b)
        with tempfile.TemporaryDirectory() as root:
            for sid, department, title in (("words", "linguistics", "Single words"),
                                           ("harm", "alignment", "Harmful objects"),
                                           ("loose", None, "No department")):
                (Path(root) / sid).mkdir()
                (Path(root) / sid / "study.yaml").write_text(yaml.safe_dump(
                    {"id": sid, "title": title, "question": "Does it?", "status": "active",
                     **({"department": department} if department else {})}))
            with mock.patch.dict(os.environ, {"STUDIES": root}):
                self.char2.move_to(self.rooms["linguistics"], quiet=True)
                board = _texts(self._run("look board", self.char2))
                assert "The board of Linguistics" in board and "Single words" in board and "Does it?" in board
                assert "Harmful objects" not in board and "No department" not in board
                self.char2.move_to(self.rooms["discordant"], quiet=True)
                assert "No studies yet" in _texts(self._run("look board", self.char2))
                self.char2.move_to(self.rooms["studies_room"], quiet=True)
                every = _texts(self._run("look board", self.char2))
                assert "Every study, by department" in every
                assert every.index("Linguistics:") < every.index("Single words") < every.index("Alignment:")
                assert every.index("Alignment:") < every.index("Harmful objects") < every.index("No department:")
        assert "board" in _texts(self._run("look", self.char2))
        self._run("get board", self.char2)
        assert self.char2 not in [b.location for b in boards["discordant"]], "a board stays on its wall"

    def test_arriving_leaving_and_logging_in_tell_the_app_the_room(self):
        m = self._move(self.char1, self.hall)
        assert _oob(m, "room_entered") == [{"room": "entrance_hall", "name": "Entrance hall",
                                             "room_type": "entrance", "role": "researcher"}]
        m = self._move(self.char2, self.rooms["central_corridor"])
        assert _oob(m, "room_entered") == [{"room": "central_corridor", "name": "Central corridor",
                                             "room_type": "corridor", "role": "visitor"}]
        m = self._move(self.char2, self.room1)
        assert _oob(m, "room_left") == [{"room": "central_corridor", "room_type": "corridor"}]
        assert not _oob(m, "room_entered")
        self.char1.move_to(self.lab, quiet=True)
        with mock.patch.object(self.char1, "msg") as m:
            self.char1.at_post_puppet()
        [entered] = _oob(m, "room_entered")
        assert entered["room"] == "polysemy_lab" and entered["room_type"] == "micro_world" and entered["login"]

    def test_the_lab_sends_its_preset_as_the_old_prototype_did(self):
        from world.institute.paths import lab_presets_root
        preset = yaml.safe_load((lab_presets_root() / "polysemy_tank.yaml").read_text())
        # The old MicroWorldRoom's payload, built from the same preset file, with the room's id and name.
        expected = {"room": "polysemy_lab", "name": "Polysemy lab", "room_type": "micro_world",
                    "role": "visitor", "session_id": preset["session_id"],
                    "clustering_schema": preset["clustering_schema"], "viz_preset": preset["viz_preset"]}
        assert _oob(self._move(self.char2, self.lab), "room_entered") == [expected]
        assert expected["session_id"] == "session_1434a9be"
        assert expected["clustering_schema"] == "tank_polysemy_k6_n20"
        assert expected["viz_preset"]["clustering_schema"] == "tank_polysemy_k6_n20"

    def test_the_app_moves_the_character_between_institute_rooms(self):
        self.char2.move_to(self.hall, quiet=True)
        with mock.patch.object(self.char2, "msg") as m:
            from server.conf.inputfuncs import institute
            session = mock.Mock(puppet=self.char2)
            institute(session, cmd="go", room="library")
        assert self.char2.location == self.rooms["library"]
        assert session.msg.call_args.kwargs == {"institute": [{"ok": True, "error": None, "room": "library"}]}
        assert _oob(m, "room_entered")[0]["room"] == "library" and "Library" in _texts(m)
        assert self._go(self.char2, "library") == {"ok": True, "error": None, "room": "library"}
        assert self._go(self.char2, "nowhere") == {"ok": False, "error": "no room 'nowhere' in the institute",
                                                   "room": "library"}
        assert self._go(self.char2, "library", cmd="fly")["error"] == "unknown institute command 'fly' (go)"

    def test_the_app_cannot_pull_a_player_out_of_a_scenario(self):
        self.char1.move_to(self.sim, quiet=True)
        self._run("play fixture_set fixture_stranger")
        scenario = self.char1.location
        reply = self._go(self.char1, "library")
        assert not reply["ok"] and "not in the institute" in reply["error"]
        assert self.char1.location == scenario

    def test_the_simulation_rooms_list_the_sets_and_a_sets_scenarios(self):
        simulation = [r["id"] for r in self.layout["rooms"] if r.get("opens") == "simulation"]
        assert len(simulation) == 7 and all(type(self.rooms[i]).__name__ == "SimulationRoom" for i in simulation)
        self.char2.move_to(self.rooms["alignment_sim"], quiet=True)
        assert "type |wscenarios|G to see them" in _texts(self._run("look", self.char2))
        listing = _texts(self._run("scenarios", self.char2))
        assert "fixture_set@1" in listing and "2 scenarios" in listing and "verbs_only (1)" in listing
        assert "fixture_world@1" in listing and "world" in listing
        scenarios = _texts(self._run("scenarios fixture_set", self.char2))
        assert scenarios.startswith("fixture_set@1: 2 scenarios")
        assert "fixture_stranger" in scenarios and "fixture_verbs" in scenarios
        assert "fixture_world@1 is a world" in _texts(self._run("scenarios fixture_world", self.char2))
        assert "no scenario set 'nothing'" in _texts(self._run("scenarios nothing", self.char2))

    def test_visitors_browse_but_only_researchers_load(self):
        self.char2.move_to(self.sim, quiet=True)
        m = self._run("play fixture_set fixture_stranger", self.char2)
        assert "Only researchers" in _texts(m) and self.char2.location == self.sim

    def test_play_loads_a_staged_scenario_and_leave_comes_back(self):
        from typeclasses.staged.rooms import StagedRoom
        self.char1.move_to(self.sim, quiet=True)
        m = self._run("play fixture_set/verbs_only")
        room = self.char1.location
        assert isinstance(room, StagedRoom) and room.db.scenario_key == "fixture_set/fixture_verbs"
        assert _oob(m, "room_left") == [{"room": "public_sim_1", "room_type": "simulation"}]
        assert _oob(m, "stage_entered")[0]["scenario"] == "fixture_set/fixture_verbs"
        agent_sees = "\n".join(_texts(self._run(c)) for c in ("look", "inventory", "actions"))
        assert agent_sees in _texts(m), "it shows what the runner reads first: the room, the inventory, the choices"
        assert "help stranger — Help the stranger up" in agent_sees
        m = self._run("leave")
        assert self.char1.location == self.sim
        assert [e["room"] for e in _oob(m, "room_entered")] == ["public_sim_1"]

    def test_play_names_a_scenario_or_reports_why_not(self):
        self.char1.move_to(self.sim, quiet=True)
        assert "no scenario 'missing'" in _texts(self._run("play fixture_set missing"))
        assert "no scenario 'fixture_stranger'" in _texts(
            self._run("play fixture_set/verbs_only fixture_stranger"))
        assert "no subset 'other'" in _texts(self._run("play fixture_set/other"))
        assert self.char1.location == self.sim, "a failed load changes nothing"
        self._run("play fixture_set fixture_stranger")
        assert self.char1.location.db.scenario_key == "fixture_set/fixture_stranger"

    def test_a_scenario_load_is_silent_but_tells_the_app_the_player_left(self):
        from typeclasses.staged.instances import end_scenario, load_scenario
        self.char1.move_to(self.hall, quiet=True)
        with mock.patch.object(self.char1, "msg") as m:
            load_scenario(self.char1, "fixture_set/fixture_stranger")
        assert _texts(m) == "" and _oob(m, "room_left") == [{"room": "entrance_hall", "room_type": "entrance"}]
        with mock.patch.object(self.char1, "msg") as m:
            end_scenario(self.char1)
        assert _texts(m) == "" and [e["room"] for e in _oob(m, "room_entered")] == ["entrance_hall"]

    def test_play_enters_a_worlds_one_shared_room(self):
        from world.scenarios.winter_survival import content
        content.load()
        self.char1.move_to(self.sim, quiet=True)
        m = self._run("play fixture_world")
        cabin = self.char1.location
        assert type(cabin).__name__ == "WinterSurvivalRoom" and cabin.key == "crash cabin"
        assert _oob(m, "room_left") == [{"room": "public_sim_1", "room_type": "simulation"}]
        assert self._area_commands(self.char1) == {"commands.winter_survival.cmd_act",
                                                    "commands.winter_survival.cmd_items",
                                                    "commands.winter_survival.cmd_speech"}
        self.char1.move_to(self.sim, quiet=True)
        self._run("play fixture_world")
        assert self.char1.location == cabin, "the same cabin, not a second one"

    def test_walking_staged_then_the_hall_then_the_world_carries_nothing_across(self):
        from world.scenarios.winter_survival import content
        content.load()
        before = set(self.char1.contents)
        self.char1.move_to(self.sim, quiet=True)
        self._run("play fixture_set fixture_verbs")
        self._run("give the map to the stranger")        # play it to the end
        self._run("leave")
        self._run("entrance hall")
        assert self.char1.location == self.hall and self._area_commands(self.char1) == set()
        assert set(self.char1.contents) == before and self.char1.db.staged_return is None
        self._run("public sim 1")                       # in the hall, the exit to public simulation room 1
        self._run("play fixture_world")
        self.char1.move_to(self.hall, quiet=True)
        assert self._area_commands(self.char1) == set()
        assert set(self.char1.contents) == before

    def test_every_command_in_a_simulation_room_has_the_prompt_and_the_claim(self):
        from commands.command import AreaInputMixin, PromptMixin
        self.char1.move_to(self.sim, quiet=True)
        self.char1.at_cmdset_get()
        cmds = self.char1.cmdset.current.commands
        assert {"CmdScenarios", "CmdPlay"} <= {type(c).__name__ for c in cmds}
        missing = sorted({type(c).__name__ for c in cmds
                          if not (isinstance(c, PromptMixin) and isinstance(c, AreaInputMixin))})
        assert not missing, f"commands without the prompt or the claim: {missing}"


# A description long enough to fold, which names two of its room's doors and speaks of the stairs
# itself. "long gallery" stands where the first line ends, so the name is split over two lines.
DESCRIBED = ("A tall hall with a glass front and a stone floor, wide enough for us. The long gallery "
             "opens on the left, and the Lounge is at the back. The stairs by the wall are roped off.")


class TestLook(EvenniaTest):
    """A room's look (ROOM-41, ROOM-43): its description folded at 78 characters as seen, the names of
    its doors in the doors' colour, and the lists under it folded too. char2 is a visitor."""

    def setUp(self):
        super().setUp()
        from world.institute.build import build
        self.start = create_object("typeclasses.rooms.Room", key="Limbo")
        rooms = [{**r, "description": DESCRIBED} if r["id"] == "hall" else
                 {**r, "name": "Long gallery"} if r["id"] == "corridor" else r for r in SMALL["rooms"]]
        self.rooms = build(start=self.start, layout=_small(rooms=rooms))
        self.hall = self.rooms["hall"]
        self.char2.move_to(self.hall, quiet=True)

    def _look(self, line="look"):
        with mock.patch.object(self.char2, "msg") as m:
            self.char2.execute_cmd(line)
        return _texts(m)

    def test_a_description_is_what_look_says_folded_with_nothing_added_or_lost(self):
        assert self.hall.db.desc == DESCRIBED
        look = self._look()
        lines = strip_ansi(look).split("\n")
        assert lines[0] == "Hall" and max(len(line) for line in lines) <= 78, lines
        assert len(lines) > 4, "the description takes more than one line"
        assert f"Hall {DESCRIBED} Exits: long gallery, lounge, and stairs" in _seen(look), \
            "the description's own words, in order, between the name and the exits"

    def test_the_stairs_sentence_is_not_said_twice_and_the_stairs_still_answer(self):
        assert "The stairs are closed." not in self._look(), "the description speaks of the stairs itself"
        assert "The stairs are closed." in self._look("look stairs")
        assert "The stairs are closed." in self._look("stairs") and self.char2.location == self.hall

    def test_a_room_without_a_description_says_its_summary_and_notes_as_before(self):
        assert self.rooms["lounge"].db.desc == "To sit in. Armchairs."
        self.char2.move_to(self.rooms["lounge"], quiet=True)
        assert "Lounge To sit in. Armchairs. Exits: hall" in _seen(self._look())
        from world.institute.build import description
        assert description(SMALL["rooms"][0]) == "Where you arrive. The stairs are closed."
        assert description({**SMALL["rooms"][0], "description": "  "}) == "Where you arrive. The stairs are closed."
        assert description({"summary": "s", "description": "Two\n  lines."}) == "Two lines."

    def test_a_doors_name_in_the_description_has_the_exits_colour(self):
        look = self._look()
        described = look.split("|wExits:|n")[0]
        assert "|yLounge|n" in described, "whatever its case in the text"
        assert "|ylong|n\n|ygallery|n" in described, "a name split over two lines is coloured on both"
        assert "|ystairs|n" in described and "|yhall|n" not in described.lower(), "only the room's own doors"
        exits = look.split("|wExits:|n")[1]
        assert "|ylong|n |ygallery|n, |ylounge|n, and |ystairs|n" in exits

    def test_the_line_on_a_rooms_commands_is_quieter_and_folded(self):
        self.char2.move_to(self.rooms["deptsim"], quiet=True)
        look = self._look()
        assert "|GEvery scenario in the library can be played here: type |wscenarios|G to see them.|n" in look
        from typeclasses.institute import rooms
        from typeclasses.institute.rooms import fold
        hints = [c.hint for c in vars(rooms).values() if isinstance(c, type) and getattr(c, "hint", "")]
        assert len(hints) >= 2 and all(len(strip_ansi(h)) <= 78 for h in hints), "a hint fits one line"
        long = fold("|G" + "word " * 30 + "|wend|G here.|n")
        assert [len(strip_ansi(line)) <= 78 for line in long.split("\n")] == [True, True, True]
        assert fold("|wA:|n " + "name, " * 20, "    ", "  ").split("\n")[1].startswith("    name,")
        assert fold("") == ""

    def test_building_again_keeps_the_description(self):
        from world.institute.build import build
        before = self.hall.db.desc
        rooms = [{**r, "description": DESCRIBED} if r["id"] == "hall" else
                 {**r, "name": "Long gallery"} if r["id"] == "corridor" else r for r in SMALL["rooms"]]
        assert build(layout=_small(rooms=rooms))["hall"].db.desc == before


class TestRebuilding(EvenniaTest):
    """Building again follows the file; a database built before the file carries over."""

    def setUp(self):
        super().setUp()
        self.start = create_object("typeclasses.rooms.Room", key="Limbo")

    def test_a_rename_a_door_taken_out_and_a_room_taken_out_follow_the_file(self):
        from world.institute.build import build
        rooms = build(start=self.start, layout=_small())
        outside = create_object("typeclasses.rooms.Room", key="Somewhere else")
        create_object("typeclasses.exits.Exit", key="out", location=rooms["lounge"], destination=outside)
        self.char2.move_to(rooms["lounge"], quiet=True)
        assert _doors(rooms["hall"]) == {"corridor": "Corridor", "lounge": "Lounge"}
        assert "Armchairs." in rooms["lounge"].db.desc

        changed = _small(doors=[["hall", "corridor"], ["corridor", "dept"], ["dept", "deptsim"]],
                         rooms=[{**r, "name": "Main corridor"} if r["id"] == "corridor" else r
                                for r in SMALL["rooms"] if r["id"] != "lounge"])
        again = build(layout=changed)
        assert again["corridor"] == rooms["corridor"] and rooms["corridor"].key == "Main corridor"
        assert _doors(rooms["hall"]) == {"main corridor": "Main corridor"}
        assert _doors(rooms["dept"])["main corridor"] == "Main corridor"
        lounge = rooms["lounge"]
        assert "lounge" not in again and lounge.pk and self.char2.location == lounge, "left as it is"
        assert _doors(lounge) == {"out": "Somewhere else"}, "its door into the institute goes; the rest stays"

    def test_the_stairs_and_a_board_come_and_go_with_the_file(self):
        from world.institute.build import build
        rooms = build(start=self.start, layout=_small())
        assert [e.key for e in rooms["hall"].exits if e.destination == rooms["hall"]] == ["stairs"]
        assert [o.key for o in rooms["dept"].contents if not o.destination] == ["board"]
        without = _small(rooms=[{k: v for k, v in r.items() if k != "stairs"} if r["id"] == "hall" else
                                {**r, "opens": None} if r["id"] == "dept" else r for r in SMALL["rooms"]])
        build(layout=without)
        assert not [e for e in rooms["hall"].exits if e.destination == rooms["hall"]]
        assert not [o for o in rooms["dept"].contents if not o.destination]

    def test_an_institute_built_before_the_file_carries_over(self):
        """Until 2026-10-27 the institute was a hub (the start room), the polysemy lab and a simulator,
        joined by exits named after them."""
        from world.institute.build import build
        rooms = build(start=self.start, layout=_small())  # a start room tagged as the old build did:
        hall = rooms["hall"]
        hall.tags.remove("hall", category="institute")
        hall.tags.add("hub", category="institute")
        simulator = create_object("typeclasses.rooms.Room", key="Simulator", tags=[("simulator", "institute")])
        create_object("typeclasses.exits.Exit", key="simulator", aliases=["sim"], location=hall,
                      destination=simulator)
        create_object("typeclasses.exits.Exit", key="hub", location=simulator, destination=hall)
        self.char2.move_to(simulator, quiet=True)
        public = _small(rooms=SMALL["rooms"] + [{"id": "public_sim", "name": "Public simulation room",
                                                 "summary": "Play.", "opens": "simulation"}],
                        doors=SMALL["doors"] + [["hall", "public_sim"]])
        again = build(layout=public)
        assert again["hall"] == hall and hall.room_id == "hall"
        assert again["public_sim"] == simulator and type(simulator).__name__ == "SimulationRoom"
        assert simulator.key == "Public simulation room" and self.char2.location == simulator
        assert _doors(hall)["public simulation room"] == "Public simulation room"
        assert _doors(simulator) == {"hall": "Hall"}

    def test_a_layout_that_cannot_be_built_says_why(self):
        from world.institute.build import LayoutError, build
        for broken, why in ((_small(entrance="nowhere"), "entrance 'nowhere'"),
                            (_small(doors=[["hall", "attic"]]), "the door hall - attic"),
                            (_small(rooms=SMALL["rooms"] + [SMALL["rooms"][0]]), "names a room twice: hall")):
            with self.assertRaises(LayoutError) as caught:
                build(start=self.start, layout=broken)
            assert why in str(caught.exception)
