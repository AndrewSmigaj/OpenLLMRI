"""Tier-2 integration: the library's commands (ROOM-5, ROOM-40). `sections` prints the map with its
counts, or one section's pieces; `read` prints a piece's card and digest, by its number in the list
last shown or by words of its title; `find` searches. Everyone may use them, and only the library
has them. Each tells the reader's app what to show (the app's `open` command). They read through the
backend, which is stood in for here (ask_backend) by replies copied from its routes:
library_replies.json holds GET /api/library, the pieces GET /api/library?q=… answered for seven
searches, five pieces from GET /api/library/<id>, and a shelf with a file that can't be read, made
as the backend's own tests make one and read by the backend's own router."""
import json
from pathlib import Path
from unittest import mock
from urllib.parse import unquote

from evennia import create_object
from evennia.utils.test_resources import EvenniaTest

REPLIES = json.loads(Path(__file__).with_name("library_replies.json").read_text(encoding="utf-8"))
LIBRARY, SEARCHES, PIECES, TORN = (REPLIES[key] for key in ("library", "searches", "pieces", "torn"))
COMMANDS = {"sections", "read", "find"}
DOWN = "can't reach the backend at http://host.docker.internal:8000 (timed out)"  # as _request words it


def answer(path, shelf):
    """What the backend's library routes answer, from the replies copied from them."""
    if path == "/api/library":
        return shelf
    if path.startswith("/api/library?q="):
        fits = SEARCHES[unquote(path.partition("=")[2])]
        return {**shelf, "pieces": [p for p in shelf["pieces"] if p["id"] in fits]}
    return PIECES[path.rpartition("/")[2]]


def _texts(m):
    out = []
    for c in m.call_args_list:
        t = c.args[0] if c.args else c.kwargs.get("text")
        if isinstance(t, tuple):
            t = t[0]
        if t is not None:
            out.append(str(t))
    return "\n".join(out)


def _opened(m):
    return [c.kwargs["app_command"][0] for c in m.call_args_list if "app_command" in c.kwargs]


def at(**place):
    """The app's command that opens the library's page at a place in it."""
    return {"verb": "open", "room": "library", "at": place}


class TestLibrary(EvenniaTest):
    """char2's account has no permissions: a visitor reads the whole library."""

    def setUp(self):
        super().setUp()
        from world.institute.build import build
        self.rooms = build(start=create_object("typeclasses.rooms.Room", key="Limbo"))
        self.library = self.rooms["library"]
        self.char2.move_to(self.library, quiet=True)
        self.calls = []

    def _backend(self, shelf=LIBRARY, down=None, refused=None):
        """Answer each path from the copied replies; `down` fails every call, and `refused` the
        paths it names, with that reason."""
        def ask(path, payload, on_reply, on_error):
            self.calls.append(path)
            assert payload is None, "the library is only read"
            reason = down or (refused or {}).get(path)
            if reason:
                on_error(reason)
            else:
                on_reply(answer(path, shelf))
        return mock.patch("commands.institute.commands.ask_backend", ask)

    def _run(self, line):
        with mock.patch.object(self.char2, "msg") as m:
            self.char2.execute_cmd(line)
        return m

    def test_the_library_is_the_only_room_with_these_commands(self):
        assert type(self.library).__name__ == "LibraryRoom" and self.library.room_type == "library"
        assert "Type |wsections|G to see the shelf" in _texts(self._run("look"))
        with_them = set()
        for room_id, room in self.rooms.items():
            self.char2.move_to(room, quiet=True)
            self.char2.at_cmdset_get()
            keys = {c.key for c in self.char2.cmdset.current.commands}
            assert COMMANDS <= keys or not COMMANDS & keys, (room_id, COMMANDS & keys)
            if COMMANDS <= keys:
                with_them.add(room_id)
        assert with_them == {"library"}

    def test_sections_prints_the_map_with_its_counts(self):
        with self._backend():
            m = self._run("sections")
        assert _texts(m).splitlines() == [
            "|wThe library|n: 12 pieces, laid out by field and area.",
            "   1. Everything (12)",
            "   2. Written here (2)",
            "|wMechanistic interpretability|n",
            "   3. Circuits (6)",
            "   4. Superposition and features (4)",
            "   5. Causal interventions (4)",
            "   6. Representations and their geometry (3)",
            "   7. How mechanisms form (3)",
            "|wLinguistics|n",
            "   8. Words and their meanings (2)",
            "|wAlignment|n",
            "   9. Safety-relevant behaviour, seen inside (3)",
            "Type |wsections <number or name>|n for a section's pieces, |wfind <words>|n to search, "
            "|wread <words of a title>|n to read a piece.",
        ]
        assert _opened(m) == [at()] and self.calls == ["/api/library"]

    def test_a_section_by_number_and_by_name_prints_its_pieces_and_tells_the_app(self):
        with self._backend():
            numbered, named, short = self._run("sections 3"), self._run("sections circuits"), self._run("section super")
            here, everything = self._run("sections written here"), self._run("sections everything")
            two, none, zero = self._run("sections s"), self._run("sections basket"), self._run("sections 0")
            beyond = self._run("sections 10")
        lines = _texts(numbered).splitlines()
        assert lines[:3] == [
            "|wCircuits|n (Mechanistic interpretability): 6 pieces",
            "Reading the algorithm a network runs from its parts: which features it computes, and how weights "
            "and attention heads connect them.",
            "   1. |wOn the Biology of a Large Language Model|n  Jack Lindsey, Wes Gurnee, Emmanuel Ameisen "
            "and 24 others · article · 2025"]
        titles = {p["id"]: p["title"] for p in LIBRARY["pieces"]}
        newest_first = ["biology-of-a-large-language-model", "grokking-progress-measures",
                        "indirect-object-identification", "induction-heads", "transformer-circuits-framework",
                        "zoom-in-circuits"]
        assert [line.split("|w")[1].split("|n")[0] for line in lines[2:8]] == [titles[i] for i in newest_first]
        assert lines[7].endswith("Chris Olah, Nick Cammarata, Ludwig Schubert and 3 others · article · 2020")
        assert lines[8:] == ["Type |wread <number>|n to read one."]
        assert _opened(numbered) == [at(section="circuits")]
        assert _texts(named) == _texts(numbered) and _opened(named) == [at(section="circuits")]
        assert _texts(short).startswith("|wSuperposition and features|n (Mechanistic interpretability): 4 pieces")
        assert _opened(short) == [at(section="superposition_features")]
        assert _texts(here).splitlines()[0] == "|wWritten here|n: 2 pieces"
        assert "· paper · 2026" in _texts(here).splitlines()[1] and "· paper · 2025" in _texts(here).splitlines()[2]
        assert _opened(here) == [at(section="written-here")]
        assert _texts(everything).splitlines()[0] == "|wEverything|n: 12 pieces" and _opened(everything) == [at(section="everything")]
        assert _texts(two) == "Which section? 4. Superposition and features, 9. Safety-relevant behaviour, seen inside"
        for missing, typed in ((none, "basket"), (zero, "0"), (beyond, "10")):
            assert _texts(missing) == f'The library has no section "{typed}": |wsections|n shows them.'
        assert not _opened(two) + _opened(none) + _opened(zero) + _opened(beyond)
        assert set(self.calls) == {"/api/library"}

    def test_read_by_number_and_by_words_prints_the_card_and_the_digest_and_tells_the_app(self):
        with self._backend():
            early = self._run("read 1")
            self._run("sections circuits")
            article, beyond = self._run("read 6"), self._run("read 7")
            by_word = self._run("read zoom")
            by_id, by_id_words = self._run("read induction-heads"), self._run("read induction heads")
            self._run("sections written here")
            preprint, earlier = self._run("read 1"), self._run("read 2")
            unnamed = self._run("read")
        assert "No list is shown yet" in _texts(early) and not _opened(early)
        assert _texts(beyond) == "The list last shown has no piece 7: it holds 6."
        assert "Read which piece?" in _texts(unnamed)
        piece, text = PIECES["zoom-in-circuits"], _texts(article)
        assert text.splitlines()[:4] == [
            "|wZoom In: An Introduction to Circuits|n",
            "Chris Olah, Nick Cammarata, Ludwig Schubert, Gabriel Goh, Michael Petrov, Shan Carter",
            "article · 10 March 2020 · published in Distill, in the Circuits thread",
            "On the map: Circuits"]
        assert piece["note"] in text
        assert f"|wDigest|n, written by Claude on 29 December 2026 from {piece['digest']['basis']}." in text
        for heading in ("What it shows", "How", "Terms it gave the field", "Limits it names", "Why it is on this shelf"):
            assert f"\n|w{heading}|n\n" in text
        assert "1. |wFeatures.|n Features are the fundamental unit of neural networks." in text
        assert "##" not in text and "**" not in text
        digest = piece["digest_text"].strip().splitlines()
        assert digest[2] in text and digest[-1] in text  # its first and last lines of prose, as written
        assert "At its source:\n  Distill: https://distill.pub/2020/circuits/zoom-in/\n" in text
        assert text.endswith("The library holds this digest and the way to the piece: the piece itself is at its source.")
        assert _opened(article) == [at(section="circuits", piece="zoom-in-circuits")]  # within the list it came from
        assert _texts(by_word) == text and _opened(by_word) == [at(piece="zoom-in-circuits")]
        for found in (by_id, by_id_words):  # two pieces fit the words; the id decides
            assert _texts(found).startswith("|wIn-context Learning and Induction Heads|n")
            assert _opened(found) == [at(piece="induction-heads")]
        text = _texts(preprint)
        assert text.splitlines()[2] == "paper · 8 September 2026 · preprint, version 1.1 · written here"
        assert "Written from the study context_shift, which the studies room holds." in text
        assert "At its source:" not in text
        assert text.endswith("The library holds the piece itself. It isn't printed here: read it on the library's page "
                             "in your app, or as text from the route |w/api/library/unresolved-context-shift/text|n.")
        assert _opened(preprint) == [at(section="written-here", piece="unresolved-context-shift")]
        text = _texts(earlier)
        assert text.splitlines()[2] == "paper · July 2025 · finished paper · written here"
        assert text.splitlines()[3].startswith("|yBefore reading:|n Earlier work, on GPT-2")
        assert self.calls.count("/api/library/zoom-in-circuits") == 2 and "/api/library?q=zoom" in self.calls
        assert "/api/library?q=induction%20heads" in self.calls

    def test_words_that_fit_two_pieces_ask_which(self):
        with self._backend():
            asked = self._run("read monosemanticity")
            chosen = self._run("read 2")
            nothing = self._run("read basket weaving")
        assert _texts(asked).splitlines() == [
            '2 pieces fit "monosemanticity". Which one? |wread <number>|n',
            "   1. |wScaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet|n  "
            "Adly Templeton, Tom Conerly, Jonathan Marcus and 23 others · article · 2024",
            "   2. |wTowards Monosemanticity: Decomposing Language Models With Dictionary Learning|n  "
            "Trenton Bricken, Adly Templeton, Joshua Batson and 21 others · article · 2023"]
        assert _opened(asked) == [at(q="monosemanticity")]
        assert _texts(chosen).startswith("|wTowards Monosemanticity: Decomposing Language Models With Dictionary Learning|n")
        assert _opened(chosen) == [at(q="monosemanticity", piece="towards-monosemanticity")]
        assert _texts(nothing) == 'No piece fits "basket weaving": |wsections|n shows the shelf.' and not _opened(nothing)
        assert self.calls == ["/api/library?q=monosemanticity", "/api/library/towards-monosemanticity",
                              "/api/library?q=basket%20weaving"]

    def test_find_prints_the_fits_and_the_app_shows_the_same_search(self):
        with self._backend():
            four, one, two_words = self._run("find superposition"), self._run("find zoom"), self._run("find sparse auto")
            none, unnamed = self._run("find basket weaving"), self._run("find")
            read = self._run("read 1")
        lines = _texts(four).splitlines()
        assert lines[0] == '4 pieces fit "superposition". |wread <number>|n reads one.'
        assert [line[:9] + line.split("·")[-1] for line in lines[1:]] == [
            "   1. |wO 2025", "   2. |wS 2024", "   3. |wT 2023", "   4. |wT 2022"]  # newest first
        assert _opened(four) == [at(q="superposition")]
        assert _texts(one).splitlines()[0] == '1 piece fits "zoom". |wread <number>|n reads one.'
        assert _texts(two_words).splitlines()[0].startswith('2 pieces fit "sparse auto".')
        assert _opened(two_words) == [at(q="sparse auto")]
        assert _texts(none) == 'No piece fits "basket weaving".' and _opened(none) == [at(q="basket weaving")]
        assert _texts(unnamed) == "Find what? |wfind <words>|n" and not _opened(unnamed)
        assert _texts(read) == "The list last shown has no piece 1: it holds 0."  # the last search found nothing
        assert self.calls == ["/api/library?q=superposition", "/api/library?q=zoom", "/api/library?q=sparse%20auto",
                              "/api/library?q=basket%20weaving"]

    def test_a_backend_that_does_not_answer_is_said_plainly(self):
        with self._backend():
            self._run("sections circuits")
        with self._backend(down=DOWN):
            replies = [self._run(line) for line in ("sections", "sections 3", "find zoom", "read zoom")]
            piece = self._run("read 6")
        for m in replies:
            assert _texts(m) == f"The backend didn't answer: {DOWN}" and not _opened(m)
        assert _texts(piece) == f"That piece can't be read: {DOWN}" and not _opened(piece)

    def test_a_piece_that_cannot_be_read_is_listed_and_says_why(self):
        torn = TORN["library"]
        with self._backend(shelf=torn, refused={"/api/library/torn-page": TORN["refusal"]}):
            shelf, everything, circuits = self._run("sections"), self._run("sections everything"), self._run("sections 3")
            read = self._run("read 2")
            self._run("sections everything")
            refused = self._run("read 3")
        assert "|wThe library|n: 3 pieces" in _texts(shelf) and "   1. Everything (3)" in _texts(shelf)
        assert "   3. Circuits (2)" in _texts(shelf)  # a piece that can't be read is on no shelf but everything's
        assert _texts(everything).splitlines()[-2] == ("   3. torn-page  can't be read: the piece has no head "
                                                        "(YAML between two lines of ---)")
        assert "torn-page" not in _texts(circuits)
        assert _texts(read).startswith("|wZoom In: An Introduction to Circuits|n")
        assert _texts(refused) == f"That piece can't be read: {TORN['refusal']}" and not _opened(refused)
        assert TORN["refusal"].startswith("404 No piece 'torn-page' that can be read in the library")

    def test_a_bar_in_a_pieces_text_is_printed_as_a_bar(self):
        from commands.institute import commands
        piece = {**PIECES["zoom-in-circuits"], "note": "a |rbar|n in a note"}
        text = commands._card_text(piece, {"circuits": "Circuits"})
        assert "a ||rbar||n in a note" in text  # Evennia prints || as one bar, and reads no colour code

    def test_a_library_built_before_takes_its_class_and_building_again_changes_nothing(self):
        from world.institute.build import build

        def state(room):
            return (room.dbref, type(room).__name__, sorted((e.key, *sorted(e.aliases.all())) for e in room.exits),
                    len(room.contents), room.db.desc, room.db.kind)

        built = state(self.library)
        self.library.swap_typeclass("typeclasses.institute.rooms.InstituteRoom", clean_attributes=False)
        assert type(self.library).__name__ == "InstituteRoom"  # as a database built before this step has it
        assert state(build()["library"]) == built
        assert state(build()["library"]) == built
