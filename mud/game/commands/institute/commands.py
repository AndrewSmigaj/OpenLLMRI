"""game.commands.institute.commands — the simulation rooms' menu over the scenario library.

`scenarios` lists the library's sets, or one set's scenarios; `play` loads a scenario, or enters a
world. Loading a staged scenario calls the same function as the backend's control channel
(typeclasses.staged.instances.load_scenario). `agent play` asks the backend to run the model on
scenarios from the library: the backend owns the GPU and runs one agent at a time. In a lab, `lens` lists,
shows and builds the lab capture's lenses through the backend. In the library, `sections`, `read` and
`find` print the shelf of papers and articles from the backend's library routes, and tell the
reader's app what to show.
"""
from __future__ import annotations

import importlib
import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request

from commands.command import Command
from typeclasses.institute.rooms import role_of
from world.staged import library
from world.staged.scenario import ScenarioError

USAGE = "Type |wscenarios <set>|n for a set's scenarios, |wplay <set>[/<subset>] [<scenario>]|n to play one."


def _spec(text: str) -> tuple[str, str | None, str | None]:
    """'<set>[/<subset>] [<scenario>]' → (set, subset, scenario)."""
    words = text.split()
    set_id, _, subset = words[0].partition("/")
    return set_id, subset or None, words[1] if len(words) > 1 else None


def world_start_room(sset):
    """The room a player enters a world set in: its MUD package's build.start_room()."""
    return importlib.import_module(f"world.scenarios.{sset.manifest['world']}.build").start_room()


class CmdScenarios(Command):
    """List the scenario library's sets, or the scenarios in one of them.

    Usage:
      scenarios
      scenarios <set>[/<subset>]
    """
    key = "scenarios"
    locks = "cmd:all()"

    def func(self):
        if not self.args.strip():
            self.caller.msg(self._sets())
            return
        set_id, subset, _ = _spec(self.args)
        try:
            sset = library.load_set(set_id)
            if sset.kind != "staged":
                self.caller.msg(f"{sset.ref} is a {sset.kind}: |wplay {sset.id}|n enters it.")
                return
            keys = sset.keys(subset)
        except ScenarioError as err:
            self.caller.msg(str(err))
            return
        where = f"{sset.ref}/{subset}" if subset else sset.ref
        lines = [f"{where}: {len(keys)} scenarios"] + [f"  {k.partition('/')[2]}" for k in keys]
        self.caller.msg("\n".join(lines))

    @staticmethod
    def _sets() -> str:
        lines = ["The scenario library:"]
        for s in library.list_sets():
            size = f"{len(s.keys())} scenarios" if s.kind == "staged" else ""
            lines.append(f"  {s.ref:<28} {s.kind:<10} {size:<14} {s.manifest.get('title', '')}".rstrip())
            subsets = s.manifest.get("subsets") or {}
            if subsets:
                lines.append("      subsets: " + ", ".join(f"{n} ({len(v)})" for n, v in subsets.items()))
        lines.append(USAGE)
        return "\n".join(lines)


class CmdPlay(Command):
    """Load a scenario from the library and go there, or enter a world. For researchers.

    Usage:
      play <set>                     the set's first scenario, or the world
      play <set>/<subset>            the subset's first scenario
      play <set> <scenario>          one scenario, by its file name

    A staged scenario starts by showing what the agent sees at its start: the room, what you carry
    and the choices. Type a choice's command to take it; |wleave|n brings you back here.
    """
    key = "play"
    locks = "cmd:all()"

    def func(self):
        caller = self.caller
        if role_of(caller) != "researcher":
            caller.msg("Only researchers can play scenarios. |wscenarios|n shows what the library holds.")
            return
        if not self.args.strip():
            caller.msg(USAGE)
            return
        set_id, subset, name = _spec(self.args)
        try:
            sset = library.load_set(set_id)
            if sset.kind == "staged":
                self._staged(sset, subset, name)
            elif sset.kind == "world" and not (subset or name):
                caller.move_to(world_start_room(sset), move_type="teleport")
            elif sset.kind == "world":
                caller.msg(f"{sset.ref} is a world: |wplay {sset.id}|n enters it.")
            else:
                caller.msg(f"{sset.ref}: {sset.kind} sets can't be played yet.")
        except ScenarioError as err:
            caller.msg(str(err))

    def _staged(self, sset, subset, name):
        from typeclasses.staged.instances import load_scenario
        keys = sset.keys(subset)
        if not keys:
            raise ScenarioError(f"{sset.ref}: no scenarios")
        key = keys[0] if name is None else f"{sset.id}/{name}"
        if key not in keys:
            raise ScenarioError(f"{sset.ref}{'/' + subset if subset else ''}: no scenario {name!r}")
        room, _ = load_scenario(self.caller, key)
        # What the agent reads at a scenario's start: the backend's runner types look, inventory and
        # actions first.
        self.caller.msg("\n".join([room.return_appearance(self.caller), room.inventory_text(),
                                   room.actions_text()]))


# --- running the model as an agent, through the backend ------------------------------------------

def backend_url() -> str:
    """The backend's API; from the MUD's container the host is host.docker.internal (compose)."""
    return os.environ.get("BACKEND_URL", "http://host.docker.internal:8000").rstrip("/")


def agent_name() -> str:
    """The character the backend's runner plays (its account is EVENNIA_AGENT_USER)."""
    return os.environ.get("EVENNIA_AGENT_USER") or "agent"


class BackendError(Exception):
    pass


def _request(path: str, payload: dict | None):
    """POST JSON to the backend (GET when there's no payload) and return its reply; a refusal
    raises with the backend's reason."""
    data = json.dumps(payload).encode() if payload is not None else None
    request = urllib.request.Request(backend_url() + path, data=data, headers={"Content-Type": "application/json"},
                                     method="GET" if data is None else "POST")
    try:
        with urllib.request.urlopen(request, timeout=30) as reply:
            return json.loads(reply.read().decode())
    except urllib.error.HTTPError as err:
        try:
            detail = json.loads(err.read().decode()).get("detail", "")
        except (ValueError, AttributeError):
            detail = ""
        raise BackendError(f"{err.code} {detail}".strip()) from err
    except urllib.error.URLError as err:
        raise BackendError(f"can't reach the backend at {backend_url()} ({err.reason})") from err


def ask_backend(path: str, payload: dict | None, on_reply, on_error) -> None:
    """Call the backend off the server's thread (a GET when `payload` is None); the callbacks run
    back on it."""
    from twisted.internet.threads import deferToThread
    deferred = deferToThread(_request, path, payload)
    deferred.addCallbacks(on_reply, lambda failure: on_error(str(failure.value)))


class CmdAgent(Command):
    """Run the model as an agent on scenarios from the library, or stop it. For researchers.

    Usage:
      agent play <set>[/<subset>] [<scenario>]
      agent stop

    The backend plays the scenarios with the model and captures its activations, one agent at a
    time. |wwatch <agent>|n follows it from scenario to scenario.
    """
    key = "agent"
    locks = "cmd:all()"

    def func(self):
        if role_of(self.caller) != "researcher":
            self.caller.msg("Only researchers can run agents. You can |wwatch|n one.")
            return
        verb, _, rest = self.args.strip().partition(" ")
        if verb == "play" and rest.strip():
            self._play(rest.strip())
        elif verb == "stop":
            self._stop(rest.strip())
        else:
            self.caller.msg("Usage: |wagent play <set>[/<subset>] [<scenario>]|n or |wagent stop|n")

    def _play(self, spec: str) -> None:
        caller = self.caller
        set_id, subset, name = _spec(spec)
        try:
            sset = library.load_set(set_id)
            if sset.kind != "staged":
                raise ScenarioError(f"{sset.ref} is a {sset.kind}: agents play staged sets for now")
            keys = sset.keys(subset)
            if name is not None:
                key = f"{sset.id}/{name}"
                if key not in keys:
                    raise ScenarioError(f"{sset.ref}: no scenario {name!r}")
                keys = [key]
            if not keys:
                raise ScenarioError(f"{sset.ref}: no scenarios")
            target_words = list(library.load(keys[0]).scenario.target_words)
        except ScenarioError as err:
            caller.msg(str(err))
            return
        payload = {
            "session_name": f"mud_{sset.id}{'_' + subset if subset else ''}_{time.strftime('%Y%m%d_%H%M%S')}",
            "scenario_id": sset.id, "target_words": target_words, "scenario_list": keys,
            "auto_start": True,
        }

        def started(reply: dict) -> None:
            caller.db.agent_session = reply.get("session_id")
            caller.msg(f"Agent session {reply.get('session_id')} started on {len(keys)} scenario(s). "
                       f"|wwatch {agent_name()}|n follows it.")

        caller.msg(f"Asking the backend to run the agent on {len(keys)} scenario(s)...")
        ask_backend("/api/agent/start", payload, started,
                    lambda reason: caller.msg(f"The backend didn't start it: {reason}"))

    def _stop(self, session_id: str) -> None:
        caller = self.caller
        session_id = session_id or caller.db.agent_session
        if not session_id:
            caller.msg("Which session? |wagent stop <session_id>|n")
            return

        def stopped(reply: dict) -> None:
            caller.attributes.remove("agent_session")
            caller.msg(f"Agent session {session_id} stopped after {reply.get('total_turns')} turns.")

        ask_backend("/api/agent/stop", {"session_id": session_id}, stopped,
                    lambda reason: caller.msg(f"The backend didn't stop it: {reason}"))


LENS_POLL_S = 3  # seconds between checks on a build
LENS_POLL_LIMIT = 400  # checks before giving up on following it (20 minutes)


def open_in_app(character, session: str, lens: str, legacy: bool, workspace: str | None = None) -> None:
    """Show a lens in this character's app (the app's `app_command`, DESIGN.md E7). With no page
    named the app opens it where its reader is: on the lab's page when that is the page open."""
    view = {"session": session, "lens": lens, "legacy": legacy}
    if workspace:
        view["workspace"] = workspace
    character.msg(app_command=[{"verb": "show", "view": view}])


def follow_build(character, job_id: str, session: str, name: str, polls: int = 0) -> None:
    """Check a build until it ends; then tell the builder, and open the lens in their app."""
    from evennia.utils.utils import delay

    def seen(job: dict) -> None:
        state = job.get("state")
        if state == "done":
            character.msg(f"Lens |w{name}|n is built.")
            open_in_app(character, session, name, legacy=False)
        elif state in ("failed", "cancelled", "interrupted"):
            character.msg(f"The build of {name} {state}. {job.get('error') or ''}".strip())
        elif polls >= LENS_POLL_LIMIT:
            character.msg(f"Still building {name}; |wlens list|n shows it once it's done.")
        else:
            delay(LENS_POLL_S, follow_build, character, job_id, session, name, polls + 1)

    ask_backend(f"/api/jobs/{job_id}", None, seen,
                lambda reason: character.msg(f"Lost track of the build of {name}: {reason}"))


def _lens_line(lens: dict) -> str:
    """One lens in `lens list`."""
    if lens.get("legacy"):
        return f"  |w{lens['name']}|n  a legacy schema"
    if lens.get("kind") == "mass_mean":
        return f"  |w{lens['name']}|n  a mass-mean axis"
    ks = sorted(set(lens.get("k_per_layer") or []))
    k = f"k {ks[0]}" if len(ks) == 1 else (f"k {ks[0]} to {ks[-1]}" if ks else "k ?")
    marks = [m for m, on in (("validated", lens.get("validation")), ("saved", lens.get("state") == "saved")) if on]
    return f"  |w{lens['name']}|n  {k}" + (f", {', '.join(marks)}" if marks else "")


def build_settings(text: str, defaults: dict) -> dict:
    """`k=5 n=15 dims=6 as <name>` over the lab's defaults, as the backend's build takes them."""
    settings = {"k": int(defaults.get("k", 5)), "n_neighbors": int(defaults.get("n_neighbors", 15)),
                "dimensions": int(defaults.get("dimensions", 6))}
    words, name = text.split(), None
    if "as" in words:
        at = words.index("as")
        if at + 1 >= len(words):
            raise ValueError("Name the lens after |was|n.")
        name, words = words[at + 1], words[:at] + words[at + 2:]
    keys = {"k": "k", "n": "n_neighbors", "dims": "dimensions"}
    for word in words:
        key, eq, value = word.partition("=")
        if not eq or key not in keys or not value.isdigit():
            raise ValueError(f"I don't understand {word!r}: use k=, n=, dims= and |was <name>|n.")
        settings[keys[key]] = int(value)
    dims = "" if settings["dimensions"] == 6 else f"-d{settings['dimensions']}"
    settings["name"] = name or f"lab-k{settings['k']}-n{settings['n_neighbors']}{dims}"
    return settings


class CmdLens(Command):
    """The lab's lenses, through the backend.

    Usage:
      lens                                        what the lab shows
      lens list                                   the lab capture's lenses
      lens show <name>                            open one in your app
      lens build [k=] [n=] [dims=] [as <name>]    build one in the background (researchers)

    A build's defaults come from the lab's preset: k, the UMAP neighbours (n) and its dimensions
    (dims). Your app opens the lens when it's built.
    """
    key = "lens"
    locks = "cmd:all()"

    def func(self):
        room = self.caller.location
        preset = room.preset() if hasattr(room, "preset") else {}
        session = preset.get("session_id")
        if not session:
            self.caller.msg("This room shows no capture.")
            return
        verb, _, rest = self.args.strip().partition(" ")
        if not verb:
            shows = preset.get("lens") or preset.get("clustering_schema") or "a capture"
            self.caller.msg(f"This lab shows {shows} of {session}. "
                            "|wlens list|n, |wlens show <name>|n, |wlens build [k=] [n=] [dims=] [as <name>]|n")
        elif verb == "list":
            self._listed(session, self._list)
        elif verb == "show" and rest.strip():
            self._listed(session, lambda lenses: self._show(session, rest.strip(), lenses))
        elif verb == "build":
            self._build(session, preset, rest.strip())
        else:
            self.caller.msg("Usage: |wlens|n, |wlens list|n, |wlens show <name>|n or "
                            "|wlens build [k=] [n=] [dims=] [as <name>]|n")

    def _listed(self, session: str, then) -> None:
        caller = self.caller
        ask_backend(f"/api/sessions/{session}/lenses", None, then,
                    lambda reason: caller.msg(f"The backend didn't answer: {reason}"))

    def _list(self, lenses: list) -> None:
        lines = [_lens_line(lens) for lens in lenses]
        self.caller.msg("\n".join(["The lab capture's lenses:", *lines]) if lines else "No lenses on this capture yet.")

    def _show(self, session: str, name: str, lenses: list) -> None:
        found = next((lens for lens in lenses if lens.get("name") == name), None)
        if found is None:
            self.caller.msg(f"No lens {name!r} here: |wlens list|n shows them.")
            return
        open_in_app(self.caller, session, name, bool(found.get("legacy")),
                    workspace="build" if found.get("kind") == "mass_mean" else None)  # an axis has no nodes
        self.caller.msg(f"Opening {name} in your app.")

    def _build(self, session: str, preset: dict, rest: str) -> None:
        caller = self.caller
        if role_of(caller) != "researcher":
            caller.msg("Only researchers can build lenses. |wlens show <name>|n opens one.")
            return
        try:
            settings = build_settings(rest, preset.get("lens_defaults") or {})
        except ValueError as err:
            caller.msg(str(err))
            return
        name = settings["name"]
        payload = {"verb": "build", "by": f"mud:{caller.key}", "lens": {"session_id": session, **settings}}

        def started(reply: dict) -> None:
            caller.msg(f"Building |w{name}|n in the background; your app opens it when it's built.")
            follow_build(caller, reply["job_id"], reply.get("session_id") or session, name)

        caller.msg(f"Asking the backend to build {name} (k {settings['k']}, n {settings['n_neighbors']}, "
                   f"dims {settings['dimensions']})...")
        ask_backend("/api/commands", payload, started, lambda reason: caller.msg(f"The backend didn't build it: {reason}"))


# --- the library's shelf, through the backend ----------------------------------------------------

EVERYTHING, WRITTEN_HERE = "everything", "written-here"  # the page's ids for its two whole-shelf sections
LIBRARY_USAGE = ("Type |wsections <number or name>|n for a section's pieces, |wfind <words>|n to search, "
                 "|wread <words of a title>|n to read a piece.")
MONTHS = ("January", "February", "March", "April", "May", "June", "July", "August", "September", "October",
          "November", "December")


def _plain(text) -> str:
    """Text from the library's files, safe to print: a `|` would start one of Evennia's colour codes."""
    return str(text).replace("|", "||")


def _words(text: str) -> list[str]:
    """A text's words in lower case: runs of letters and digits, as the backend's search reads them."""
    return re.findall(r"[^\W_]+", text.lower())


def _count(number: int, noun: str = "piece") -> str:
    return f"{number} {noun}{'' if number == 1 else 's'}"


def newest_first(pieces: list[dict]) -> list[dict]:
    """The pieces that can be read, newest first and then by title, then the ones that can't: the
    order the library's page lists them in. A date is a year, a year and month, or a day, so the text
    compares."""
    by_title = sorted((p for p in pieces if "error" not in p), key=lambda p: p["title"].casefold())
    return sorted(by_title, key=lambda p: p["date"], reverse=True) + [p for p in pieces if "error" in p]


def library_sections(library: dict) -> list[dict]:
    """The library's sections in the map's order: everything, what was written here, then each field's
    areas. Each has the page's id for it, its name, its field's name, its line and its pieces. A piece
    in two areas is in both; a piece that can't be read is in everything alone."""
    pieces = newest_first(library["pieces"])
    readable = [p for p in pieces if "error" not in p]
    sections = [{"id": EVERYTHING, "name": "Everything", "field": "", "summary": "", "pieces": pieces},
                {"id": WRITTEN_HERE, "name": "Written here", "field": "", "summary": "",
                 "pieces": [p for p in readable if p["written"] == "here"]}]
    for field in library["fields"]:
        sections += [{"id": area["id"], "name": area["name"], "field": field["name"], "summary": area["summary"],
                      "pieces": [p for p in readable if area["id"] in p["areas"]]} for area in field["areas"]]
    return sections


def find_sections(sections: list[dict], typed: str) -> list[dict]:
    """The sections a typed number or name means: the one with that number on the map, the one with
    that id or whole name, or every section whose name holds each typed word (a word may be cut short)."""
    if typed.isdigit():
        return sections[int(typed) - 1:int(typed)] if int(typed) else []
    named = typed.lower()
    exact = [s for s in sections if named in (s["id"], s["name"].lower())]
    words = _words(typed)
    return exact or [s for s in sections if words
                     and all(any(held.startswith(word) for held in _words(s["name"])) for word in words)]


def _authors(authors: list[str], shown: int = 3) -> str:
    """The first authors and how many more: a list's line has room for three names."""
    more = len(authors) - shown
    return ", ".join(authors) if more <= 0 else f"{', '.join(authors[:shown])} and {_count(more, 'other')}"


def _date(date: str) -> str:
    """'10 March 2020', 'July 2025' or '2022', by how much of the date the card gives."""
    year, month, day = (str(date).split("-") + ["", ""])[:3]
    if not month.isdigit() or not 1 <= int(month) <= 12:
        return str(date)
    return f"{int(day)} {MONTHS[int(month) - 1]} {year}" if day.isdigit() else f"{MONTHS[int(month) - 1]} {year}"


def _piece_line(number: int, piece: dict) -> str:
    """One piece in a numbered list: its title, its first authors, its kind and its year."""
    if "error" in piece:
        return f"  {number:>2}. {_plain(piece['id'])}  can't be read: {_plain(piece['error'])}"
    return (f"  {number:>2}. |w{_plain(piece['title'])}|n  {_plain(_authors(piece['authors']))}"
            f" · {_plain(piece['kind'])} · {str(piece['date'])[:4]}")


def number_pieces(caller, pieces: list[dict], at: dict) -> list[str]:
    """A list's lines, numbered for `read <number>`. The list is remembered with where it is on the
    library's page (`at`: the page's own address keys), so a piece read from it opens within it."""
    caller.ndb.library_listed = {"ids": [p["id"] for p in pieces], "at": at}
    return [_piece_line(number, piece) for number, piece in enumerate(pieces, 1)]


def _map_text(library: dict, sections: list[dict]) -> str:
    """The map as `sections` prints it: every section numbered, with its count, under its field."""
    lines = [f"|wThe library|n: {_count(len(library['pieces']))}, laid out by field and area."]
    field = ""
    for number, section in enumerate(sections, 1):
        if section["field"] != field:
            field = section["field"]
            lines.append(f"|w{_plain(field)}|n")
        lines.append(f"  {number:>2}. {_plain(section['name'])} ({len(section['pieces'])})")
    return "\n".join([*lines, LIBRARY_USAGE])


def _section_text(caller, section: dict) -> str:
    """One section as `sections <number or name>` prints it: its line and its pieces, numbered."""
    pieces = section["pieces"]
    where = f" ({_plain(section['field'])})" if section["field"] else ""
    lines = [f"|w{_plain(section['name'])}|n{where}: {_count(len(pieces))}"]
    lines += [_plain(section["summary"])] if section["summary"] else []
    numbered = number_pieces(caller, pieces, {"section": section["id"]})
    return "\n".join([*lines, *numbered, "Type |wread <number>|n to read one."] if pieces
                     else [*lines, "Nothing is on this shelf yet."])


def _digest_text(text: str) -> str:
    """A digest's markdown as the terminal shows it: headings and bold in white, the rest as written."""
    lines = []
    for line in _plain(text).strip().splitlines():
        heading = re.match(r"#+\s+(.*)", line)
        lines.append(f"|w{heading.group(1)}|n" if heading else re.sub(r"\*\*(.+?)\*\*", r"|w\1|n", line))
    return "\n".join(lines)


def _held_text(piece: dict) -> str:
    """Where the piece itself is: what the library holds of it beside its digest."""
    held, text_route = piece["holds"], f"|w/api/library/{piece['id']}/text|n"
    if held["file"]:
        also = f", or as text from the route {text_route}" if held["text"] else ""
        return ("The library holds the piece itself. It isn't printed here: read it on the library's page "
                f"in your app{also}.")
    if held["text"]:
        return f"The library holds the piece's text. It isn't printed here: the route {text_route} serves it."
    if piece["written"] == "elsewhere":
        return "The library holds this digest and the way to the piece: the piece itself is at its source."
    return "The library holds this digest of the piece, not its text."


def _card_text(piece: dict, areas: dict) -> str:
    """A piece as `read` prints it: its card, its shelf note, its digest and where the piece itself is."""
    facts = [piece["kind"], _date(piece["date"]), piece["status"], "written here" if piece["written"] == "here" else ""]
    lines = [f"|w{_plain(piece['title'])}|n", _plain(", ".join(piece["authors"])),
             _plain(" · ".join(fact for fact in facts if fact))]
    if piece.get("caution"):
        lines.append(f"|yBefore reading:|n {_plain(piece['caution'])}")
    lines += [f"|yA problem with this piece:|n {_plain(problem)}" for problem in piece.get("problems") or []]
    lines.append("On the map: " + _plain(", ".join(areas.get(a, a.replace("_", " ")) for a in piece["areas"])))
    if piece.get("study"):
        lines.append(f"Written from the study {_plain(piece['study'])}, which the studies room holds.")
    lines += ["", _plain(piece["note"]), ""]
    digest = piece["digest"]
    lines.append(f"|wDigest|n, written by {_plain(digest['by'])} on {_date(digest['date'])} from "
                 f"{_plain(digest['basis'])}. The piece itself is the authority.")
    lines += ["", _digest_text(piece["digest_text"]), ""]
    if piece["links"]:
        lines.append("At its source:")
        lines += [f"  {_plain(link['name'])}: {_plain(link['url'])}" for link in piece["links"]]
    return "\n".join([*lines, _held_text(piece)])


def open_room_in_app(character, room_id: str, at: dict) -> None:
    """Open a room's page in this character's app at a place in it (the app's `open` command): `at`
    holds the page's own address keys, and none of them means the page as it opens. The app follows
    while it shows a room's page."""
    character.msg(app_command=[{"verb": "open", "room": room_id, "at": at}])


def ask_library(caller, words: str, then) -> None:
    """The library's map and its pieces' cards from the backend, narrowed to the pieces `words` fit
    when given; then `then(library)`. The areas' names are remembered for the card `read` prints."""
    def seen(library: dict) -> None:
        caller.ndb.library_areas = {area["id"]: area["name"] for field in library["fields"] for area in field["areas"]}
        then(library)

    path = "/api/library" + (f"?q={urllib.parse.quote(words)}" if words else "")
    ask_backend(path, None, seen, lambda reason: caller.msg(f"The backend didn't answer: {reason}"))


def show_piece(caller, room_id: str, piece_id: str, at: dict) -> None:
    """Print a piece's card and digest, and open the piece in the reader's app: within the list it was
    chosen from (`at`), so the page's way back leads there."""
    def got(piece: dict) -> None:
        caller.msg(_card_text(piece, caller.ndb.library_areas or {}))
        open_room_in_app(caller, room_id, {**at, "piece": piece["id"]})

    ask_backend(f"/api/library/{urllib.parse.quote(piece_id)}", None, got,
                lambda reason: caller.msg(f"That piece can't be read: {reason}"))


class CmdSections(Command):
    """The library's map, or the pieces of one of its sections.

    Usage:
      sections                      the map: every section with its number and how much it holds
      sections <number or name>     one section's pieces, numbered for |wread|n

    A name may be cut short: |wsections super|n is Superposition and features. Your app shows what
    is listed.
    """
    key = "sections"
    aliases = ["section"]
    locks = "cmd:all()"

    def func(self):
        caller, typed = self.caller, self.args.strip()
        room_id = caller.location.room_id

        def listed(library: dict) -> None:
            sections = library_sections(library)
            fits = find_sections(sections, typed) if typed else []
            if not typed:
                caller.msg(_map_text(library, sections))
                open_room_in_app(caller, room_id, {})
            elif len(fits) == 1:
                caller.msg(_section_text(caller, fits[0]))
                open_room_in_app(caller, room_id, {"section": fits[0]["id"]})
            elif fits:
                caller.msg("Which section? " + ", ".join(f"{sections.index(s) + 1}. {_plain(s['name'])}" for s in fits))
            else:
                caller.msg(f'The library has no section "{_plain(typed)}": |wsections|n shows them.')

        ask_library(caller, "", listed)


class CmdRead(Command):
    """Read a piece of the library: its card, its shelf note and its digest.

    Usage:
      read <number>                 a piece of the list last shown
      read <words of its title>     the piece the words fit

    Your app opens the piece. A paper's own text isn't printed here: the app shows the paper, and the
    backend serves its text.
    """
    key = "read"
    locks = "cmd:all()"

    def func(self):
        caller, typed = self.caller, self.args.strip()
        room_id = caller.location.room_id
        if not typed:
            caller.msg("Read which piece? |wread <number>|n after a list, or |wread <words of its title>|n.")
        elif typed.isdigit():
            listed = caller.ndb.library_listed
            if listed is None:
                caller.msg("No list is shown yet: |wsections|n shows the shelf, |wfind <words>|n searches it.")
            elif not 1 <= int(typed) <= len(listed["ids"]):
                caller.msg(f"The list last shown has no piece {int(typed)}: it holds {len(listed['ids'])}.")
            else:
                show_piece(caller, room_id, listed["ids"][int(typed) - 1], listed["at"])
        else:
            ask_library(caller, typed, lambda library: self._named(room_id, typed, library))

    def _named(self, room_id: str, typed: str, library: dict) -> None:
        """The piece with the typed id, or the only piece the words fit; several are listed to choose from."""
        caller, fits = self.caller, newest_first(library["pieces"])
        named = [p for p in fits if p["id"] in (typed.lower(), "-".join(typed.lower().split()))]
        if named or len(fits) == 1:
            show_piece(caller, room_id, (named or fits)[0]["id"], {})
        elif not fits:
            caller.msg(f'No piece fits "{_plain(typed)}": |wsections|n shows the shelf.')
        else:
            lines = number_pieces(caller, fits, {"q": typed})
            caller.msg("\n".join([f'{_count(len(fits))} fit "{_plain(typed)}". Which one? |wread <number>|n', *lines]))
            open_room_in_app(caller, room_id, {"q": typed})


class CmdFind(Command):
    """Search the library.

    Usage:
      find <words>

    Lists the pieces whose title, authors, kind, date, shelf note or areas hold every word you type;
    a word may be cut short. Your app shows the same search.
    """
    key = "find"
    locks = "cmd:all()"

    def func(self):
        caller, typed = self.caller, self.args.strip()
        room_id = caller.location.room_id
        if not typed:
            caller.msg("Find what? |wfind <words>|n")
            return

        def found(library: dict) -> None:
            fits = newest_first(library["pieces"])
            lines = number_pieces(caller, fits, {"q": typed})
            fit = "fits" if len(fits) == 1 else "fit"
            caller.msg("\n".join([f'{_count(len(fits))} {fit} "{_plain(typed)}". |wread <number>|n reads one.', *lines])
                       if fits else f'No piece fits "{_plain(typed)}".')
            open_room_in_app(caller, room_id, {"q": typed})

        ask_library(caller, typed, found)
