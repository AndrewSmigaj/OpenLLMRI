"""The institute's roster: the repo's roster is sound, each way a roster can break is reported, a
file that can't be read is reported, not raised, and GET /api/institute/roster serves it."""

from pathlib import Path
from typing import Any, Dict, List

import pytest
import yaml  # type: ignore[import-untyped]
from fastapi import FastAPI
from fastapi.testclient import TestClient

from api.routers import institute
from services.institute import load_layout
from services.roster import Roster, RosterError, load_roster, placement, problems, roster_report

LAYOUT = load_layout()


def card(sid: str, **changes: Any) -> Dict[str, Any]:
    """A full scientist's card, with fields changed (a field set to None is removed)."""
    data: Dict[str, Any] = {
        "id": sid, "name": f"Name {sid}", "label": "a view", "label_status": "ours", "asks": "What?",
        "believes": "b", "evidence": "e", "doubts": "d", "reads_our_work": "r", "reaches_for": ["a tool"],
        "draws_on": [{"title": "A paper", "authors": "Someone et al.", "year": 2024,
                      "link": "https://arxiv.org/abs/0000.00000"}],
        "disagrees_with": [], "status": "draft"}
    for field, value in changes.items():
        if value is None:
            data.pop(field)
        else:
            data[field] = value
    return data


def roster(scientists: List[Dict[str, Any]], on_duty: List[str], **top: Any) -> Roster:
    department = {"department": "mech_interp", "on_duty": on_duty, "scientists": scientists}
    return Roster(**{"departments": [department], **top})


SOUND = [card("a", disagrees_with=["b"]), card("b"), card("c")]


def test_the_repo_roster_is_sound() -> None:
    found = load_roster()
    assert problems(found, LAYOUT) == []
    departments = {d.department for d in found.departments}
    assert {"mech_interp", "linguistics", "alignment"} <= departments
    assert {"plato", "nietzsche", "spare"} <= {g.id for g in found.guests}
    assert found.greeter is not None and found.greeter.room == "entrance_hall"


def test_a_sound_roster_has_no_problems() -> None:
    assert problems(roster(SOUND, ["a", "b"]), LAYOUT) == []


def test_a_department_of_listed_views_needs_nobody_on_duty() -> None:
    listed = [{"id": "x", "label": "a view", "label_status": "accepted", "asks": "Why?", "status": "listed"}]
    assert problems(roster(listed, []), LAYOUT) == []


@pytest.mark.parametrize("scientists, on_duty, expected", [
    ([card("a"), card("a")], ["a"], "two people share the id 'a'"),
    ([card("a", believes=""), card("b")], ["a", "b"], "a: its card has no believes"),
    ([card("a", name=None), card("b")], ["a", "b"], "a: its card has no name"),
    ([card("a", draws_on=[]), card("b")], ["a", "b"], "a: its card draws on no work"),
    ([card("a", draws_on=[{"title": "t", "year": 2020, "link": "arxiv 1"}]), card("b")], ["a", "b"],
     "a: a reference's link isn't a web address"),
    ([card("a", disagrees_with=["zz"]), card("b")], ["a", "b"], "a: disagrees with 'zz', who has no card"),
    ([card("a", disagrees_with=["a"]), card("b")], ["a", "b"], "a: disagrees with 'a', who has no card"),
    (SOUND, ["a"], "mech_interp: 1 on duty, not 2 or 3"),
    (SOUND + [card("d")], ["a", "b", "c", "d"], "mech_interp: 4 on duty"),
    (SOUND, ["a", "zz"], "mech_interp: 'zz' is on duty but isn't one of its scientists"),
])
def test_each_way_a_roster_breaks_is_reported(scientists: List[Dict[str, Any]], on_duty: List[str],
                                             expected: str) -> None:
    assert any(p.startswith(expected) for p in problems(roster(scientists, on_duty), LAYOUT))


def test_a_department_the_layout_lacks_and_a_greeter_in_no_room_are_reported() -> None:
    broken = Roster(departments=[{"department": "astrology", "scientists": []}],
                    greeter={"id": "greeter", "room": "attic", "form": "f", "does": "d", "status": "draft"})
    found = problems(broken, LAYOUT)
    assert "astrology.yaml: the layout has no department 'astrology'" in found
    assert "the greeter stands in no room 'attic'" in found


def test_a_department_file_names_its_own_department(tmp_path: Path) -> None:
    (tmp_path / "alignment.yaml").write_text(yaml.safe_dump({"department": "linguistics", "scientists": []}))
    with pytest.raises(RosterError):
        load_roster(tmp_path)
    report = roster_report(tmp_path)
    assert report["roster"] is None and "holds the department 'linguistics'" in report["error"]


def test_a_broken_file_is_reported_not_raised(tmp_path: Path) -> None:
    (tmp_path / "guests.yaml").write_text("guests: [{id: plato}]")
    report = roster_report(tmp_path)
    assert report["roster"] is None and report["error"]


def test_the_endpoint_serves_the_roster() -> None:
    app = FastAPI()
    app.include_router(institute.router, prefix="/api")
    answer = TestClient(app).get("/api/institute/roster")
    assert answer.status_code == 200
    body = answer.json()
    assert body["error"] is None and body["problems"] == []
    assert {d["department"] for d in body["roster"]["departments"]} >= {"mech_interp", "linguistics", "alignment"}
    assert body["where"]["greeter"] == "entrance_hall" and body["where"]["circuits"] == "mech_interp"


def test_everyone_stands_on_duty_in_their_department_or_in_cold_storage() -> None:
    listed = {"id": "x", "label": "a view", "label_status": "accepted", "asks": "Why?", "status": "listed"}
    found = roster(SOUND + [listed], ["a", "b"], guests=[{
        "id": "plato", "name": "Plato", "lived": "long ago", "label": "Forms", "label_status": "accepted",
        "asks": "?", "believes": "b", "why_here": "w", "draws_on": [{"title": "Republic", "year": "c. 375 BC"}],
        "suggested_by": "andrew", "status": "draft"}],
        greeter={"id": "greeter", "room": "entrance_hall", "form": "f", "does": "d", "status": "draft"})
    assert placement(found, LAYOUT) == {"greeter": "entrance_hall", "a": "mech_interp", "b": "mech_interp",
                                        "c": "cold_storage", "plato": "cold_storage"}  # the listed view stands nowhere


def test_a_layout_without_cold_storage_is_reported() -> None:
    no_storage = LAYOUT.model_copy(update={"rooms": [r for r in LAYOUT.rooms if r.opens != "cold_storage"]})
    assert "the layout has no cold storage room for those not on duty" in problems(roster(SOUND, ["a", "b"]), no_storage)
    assert "c" not in placement(roster(SOUND, ["a", "b"]), no_storage)
