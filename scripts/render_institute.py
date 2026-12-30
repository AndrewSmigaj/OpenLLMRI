"""Walk the institute as a guest and save what the MUD prints: every room's `look` and every
resident's card, as a visitor gets them (the new app, step 11).

A guest logs in over the MUD's websocket, walks to each room of the layout through its doors, in the
layout's order, types `look`, and looks at everyone the roster places there. A room that can't be
reached, or that answers with another room's name, stops the walk with its name.

Usage (the MUD must be up):
    .venv/bin/python scripts/render_institute.py [--out docs/testing/renders/institute] [--layout FILE]

Writes two files: `<out>.md`, the texts without colour codes, to read and to compare between two
passes; and `<out>.json`, the same texts as the MUD sent them, colour codes kept, which the
descriptions' page draws from (docs/pages/build.py).
"""
import argparse
import asyncio
import html
import json
import sys
from collections import deque
from pathlib import Path
from typing import Dict, List, Optional

import websockets

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend" / "src"))

from dotenv import load_dotenv  # noqa: E402

load_dotenv(ROOT / ".env")

from api.config import MUD_WS_URL  # noqa: E402
from services.agent.evennia_client import clean_evennia_text  # noqa: E402
from services.institute import Layout, load_layout  # noqa: E402
from services.roster import Roster, load_roster, placement  # noqa: E402

REPLY_WAIT = 30.0  # seconds a reply may take; the MUD ends each one with its prompt


class WalkError(RuntimeError):
    """The walk can't go on; the message names the room or the person."""


class Visitor:
    """A guest's session, in the raw mode the app's terminal uses: replies keep their colour codes."""

    def __init__(self, url: str):
        self.url = url
        self.ws: Optional[websockets.ClientConnection] = None

    async def open(self) -> str:
        """Connect; returns the arrival screen."""
        self.ws = await websockets.connect(self.url)
        await self.ws.send(json.dumps(["client_options", [], {"raw": True}]))
        return await self.read("connecting")

    async def read(self, after: str) -> str:
        """The MUD's reply to `after`: everything it sends up to its next prompt, one message a block.
        The prompt is the MUD's own word that a reply is over, however long a busy machine takes."""
        assert self.ws is not None
        ws, parts = self.ws, []

        async def until_prompt() -> None:
            while True:
                try:
                    message = json.loads(await ws.recv())
                except json.JSONDecodeError:
                    continue
                if message and message[0] == "prompt":
                    return
                if message and message[0] == "text":
                    parts.append(html.unescape("".join(str(a) for a in message[1])).strip("\n"))

        try:
            await asyncio.wait_for(until_prompt(), timeout=REPLY_WAIT)
        except asyncio.TimeoutError:
            said = plain(parts[-1]).strip()[-80:] if parts else "nothing"
            raise WalkError(f"no prompt within {REPLY_WAIT:.0f} s of {after}; the MUD's last words: {said!r}") from None
        return "\n".join(parts)

    async def type(self, line: str) -> str:
        assert self.ws is not None
        await self.ws.send(json.dumps(["text", [line], {}]))
        return await self.read(f"typing {line!r}")

    async def close(self) -> None:
        if self.ws is not None:
            await self.ws.send(json.dumps(["text", ["quit"], {}]))
            await self.ws.close()


def plain(text: str) -> str:
    return clean_evennia_text(text)


def way(layout: Layout, start: str, goal: str) -> List[str]:
    """The rooms to walk through from `start` to `goal`, `goal` last, by the fewest doors."""
    doors: Dict[str, List[str]] = {r.id: [] for r in layout.rooms}
    for a, b in layout.doors:
        doors[a].append(b)
        doors[b].append(a)
    came_from: Dict[str, Optional[str]] = {start: None}
    queue = deque([start])
    while queue:
        here = queue.popleft()
        if here == goal:
            break
        for there in doors[here]:
            if there not in came_from:
                came_from[there] = here
                queue.append(there)
    if goal not in came_from:
        raise WalkError(f"no doors lead to {goal}")
    path: List[str] = []
    at: Optional[str] = goal
    while at is not None and at != start:
        path.append(at)
        at = came_from[at]
    return path[::-1]


def people_by_room(roster: Roster, layout: Layout) -> Dict[str, List[dict]]:
    """Who the roster places in each room, as {id, name, kind}, in the roster's order."""
    where = placement(roster, layout)
    everyone: List[dict] = []
    if roster.greeter is not None:
        everyone.append({"id": roster.greeter.id, "name": roster.greeter.name or "the greeter", "kind": "greeter"})
    everyone += [{"id": s.id, "name": s.name or s.id, "kind": "scientist"} for s in roster.scientists()]
    everyone += [{"id": g.id, "name": g.name, "kind": "guest"} for g in roster.guests]
    found: Dict[str, List[dict]] = {}
    for person in everyone:
        if person["id"] in where:
            found.setdefault(where[person["id"]], []).append(person)
    return found


async def walk(layout: Layout, roster: Roster, url: str) -> dict:
    names = {r.id: r.name for r in layout.rooms}
    people = people_by_room(roster, layout)
    visitor = Visitor(url)
    arrival = await visitor.open()
    here = layout.entrance
    rooms = []
    try:
        login = await visitor.type("connect guest")
        if names[here] not in plain(login).splitlines():  # a guest arrives in the entrance and is shown it
            raise WalkError(f"could not log in as a guest: the MUD answered {plain(login).strip()[-120:]!r}")
        for room in layout.rooms:
            for step in way(layout, here, room.id):
                await visitor.type(names[step].lower())
                here = step
            look = await visitor.type("look")
            first = next((line for line in plain(look).splitlines() if line.strip()), "")
            if first.strip() != room.name:
                raise WalkError(f"could not reach {room.name} ({room.id}): the MUD answered {first.strip()!r}")
            cards = []
            for person in people.get(room.id, []):
                card = await visitor.type(f"look {person['name']}")
                if not plain(card).strip() or plain(card).startswith("Could not find"):
                    raise WalkError(f"could not read {person['name']} in {room.name}: {plain(card).strip()!r}")
                cards.append({**person, "card": card})
            rooms.append({"id": room.id, "name": room.name, "look": look, "people": cards})
    finally:
        await visitor.close()
    return {"arrival": arrival, "login": login, "rooms": rooms}


def as_markdown(render: dict, keeps_colour: str, note: str = "") -> str:
    def block(text: str) -> List[str]:
        return ["```text", plain(text).rstrip(), "```", ""]

    lines = ["# The institute as the MUD prints it", "",
             "Written by `scripts/render_institute.py`, a guest's walk through every room; not edited by hand.",
             f"Colour codes are left out here; `{keeps_colour}` beside this file keeps them.",
             *([note] if note else []), "",
             "## Arriving", "", *block(render["arrival"]), "After `connect guest`:", "", *block(render["login"])]
    for room in render["rooms"]:
        lines += [f"## {room['name']}", "", *block(room["look"])]
        for person in room["people"]:
            lines += [f"### {person['name']}", "", *block(person["card"])]
    return "\n".join(lines).rstrip() + "\n"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--out", default=str(ROOT / "docs/testing/renders/institute"),
                        help="the two files' path without an ending")
    parser.add_argument("--layout", default=None, help="a layout file other than data/institute/layout.yaml")
    parser.add_argument("--note", default="", help="a line for the top of the written file: what this walk records")
    args = parser.parse_args()
    layout = load_layout(Path(args.layout) if args.layout else None)
    try:
        render = asyncio.run(walk(layout, load_roster(), MUD_WS_URL))
    except (WalkError, OSError, websockets.WebSocketException) as err:
        sys.exit(f"the walk stopped: {err}")
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.with_suffix(".json").write_text(json.dumps(render, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    out.with_suffix(".md").write_text(as_markdown(render, out.with_suffix(".json").name, args.note), encoding="utf-8")
    read = sum(len(r["people"]) for r in render["rooms"])
    print(f"walked {len(render['rooms'])} rooms and read {read} cards; wrote {out}.md and {out}.json")


if __name__ == "__main__":
    main()
