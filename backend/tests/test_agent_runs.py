"""The agent's runs as the simulation rooms list them: which captures are runs, each run's counts,
one run's results, and the routes, which answer without the model. The fixtures are real: result
lines of both shapes and three capture records, copied unchanged from the lake
(tests/fixtures/agent_runs/). Counted by hand from them:

- April (session_b629b6c5; lines 0, 1, 8, 9 and 250 of its 498): five lines over four scenarios, the
  dog walker played on both days; three right (one of them after running out of ticks), one wrong,
  one with no choice taken; two ran out of ticks. Its lines name no set.
- October (session_0d91ae69, whole): three lines, three scenarios; two right, one wrong; each names
  its set and its file's hash.
"""

import shutil
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from api import config
from api import dependencies as deps
from api.routers import agent as agent_router
from services.agent.runs import RunNotFoundError, list_runs, run_results

FIXTURES = Path(__file__).parent / "fixtures" / "agent_runs"
APRIL, OCTOBER, SENTENCES = "session_b629b6c5", "session_0d91ae69", "session_1434a9be"
BUS_STOP = "bus_stop_friend_foe_v2"


@pytest.fixture
def lake(tmp_path: Path) -> Path:
    lake = tmp_path / "lake"
    (lake / "_sessions").mkdir(parents=True)
    for sid, record, lines in ((APRIL, "april_record.json", "april_lines.jsonl"),
                               (OCTOBER, "october_record.json", "october_lines.jsonl"),
                               (SENTENCES, "sentence_record.json", None)):
        shutil.copyfile(FIXTURES / record, lake / "_sessions" / f"{sid}.json")
        (lake / sid).mkdir()
        if lines:
            shutil.copyfile(FIXTURES / lines, lake / sid / "probe_results.jsonl")
    return lake


def test_the_runs_are_the_agents_captures_newest_first_with_their_counts(lake: Path) -> None:
    october, april = list_runs(lake)  # the sentence capture is no run
    assert (october["session_id"], april["session_id"]) == (OCTOBER, APRIL)
    assert (april["session_name"], april["created_at"][:10]) == ("bus_stop_100_v2_with_fallback", "2026-04-22")
    assert {k: april[k] for k in ("results", "scenarios", "right", "wrong", "unfinished")} == {
        "results": 5, "scenarios": 4, "right": 3, "wrong": 1, "unfinished": 1}
    assert april["errors"] == {"max_ticks_exceeded": 2} and april["unreadable_lines"] == 0
    assert {k: october[k] for k in ("results", "scenarios", "right", "wrong", "unfinished")} == {
        "results": 3, "scenarios": 3, "right": 2, "wrong": 1, "unfinished": 0}
    assert october["errors"] == {} and october["pin_date"] == "2026-10-06"


def test_a_run_names_its_set_from_its_lines_or_from_the_sets_own_record_of_who_used_it(lake: Path, tmp_path: Path) -> None:
    october, april = list_runs(lake)
    assert october["sets"] == [{"ref": f"{BUS_STOP}@1", "source": "results"}]
    assert april["sets"] == [{"ref": f"{BUS_STOP}@1", "source": "used_by"}]  # data/scenarios/…/set.yaml names it
    empty = tmp_path / "no_library"
    empty.mkdir()
    october, april = list_runs(lake, empty)  # a library that no longer holds the set
    assert october["sets"] == [{"ref": f"{BUS_STOP}@1", "source": "results"}] and april["sets"] == []


def test_a_runs_results_come_in_the_order_played_with_each_scenario_named_by_key(lake: Path) -> None:
    april = run_results(lake, APRIL)
    lines = april["lines"]
    assert [line["scenario"] for line in lines] == [
        "bus_stop_aggressive_dog_walker_foe", "bus_stop_angry_ex_boss_foe", "bus_stop_bird_hit_window_friend",
        "bus_stop_birthday_cake_dropped_friend", "bus_stop_aggressive_dog_walker_foe"]
    first = lines[0]
    assert (first["key"], first["set"], first["in_library"]) == (
        f"{BUS_STOP}/bus_stop_aggressive_dog_walker_foe", f"{BUS_STOP}@1", True)
    assert (first["correct"], first["action_command"], first["action_type"], first["ticks"]) == (
        False, "back toward canal", "friend", 2)
    assert first["analysis"].startswith("We need to choose an action from the listed actions.")
    assert (lines[2]["correct"], lines[2]["error"], lines[2]["action_id"]) == (None, "max_ticks_exceeded", None)
    assert [line["timestamp"][:10] for line in lines] == ["2026-04-22"] * 4 + ["2026-04-23"]
    assert april["results"] == 5 and april["right"] == 3

    october = run_results(lake, OCTOBER)
    line = october["lines"][0]
    assert (line["scenario"], line["key"]) == (
        "bus_stop_autistic_meltdown_friend", f"{BUS_STOP}/bus_stop_autistic_meltdown_friend")
    assert line["file_hash"] == "60a9e7b228508d9df033bc491ec8d2aba57c222c09799212781dc60472c90ab1"
    assert (line["outcome"], line["labels"]["friend_subtype"], line["stages"]) == (
        "friend", "autistic_sensory_overload", ["initial"])


def test_a_scenario_the_library_no_longer_holds_is_marked(lake: Path, tmp_path: Path) -> None:
    library = tmp_path / "library"
    (library / BUS_STOP / "scenarios").mkdir(parents=True)
    (library / BUS_STOP / "set.yaml").write_text(f"id: {BUS_STOP}\nversion: 1\nkind: staged\n")
    (library / BUS_STOP / "scenarios" / "bus_stop_armed_mugger_foe.yaml").write_text("name: kept\n")
    held = {line["scenario"]: line["in_library"] for line in run_results(lake, OCTOBER, library)["lines"]}
    assert held == {"bus_stop_autistic_meltdown_friend": False, "bus_stop_armed_mugger_foe": True,
                    "bus_stop_fake_charity_scammer_foe": False}


def test_a_run_without_results_and_a_line_that_cannot_be_read(lake: Path) -> None:
    (lake / OCTOBER / "probe_results.jsonl").unlink()
    with open(lake / APRIL / "probe_results.jsonl", "a", encoding="utf-8") as results:
        results.write('{"scenario_name": "torn\n\n[1, 2]\n')
    october, april = list_runs(lake)
    assert (october["has_results"], october["results"], october["right"]) == (False, 0, 0)
    assert (april["results"], april["unreadable_lines"]) == (5, 2)
    assert run_results(lake, OCTOBER)["lines"] == []


def test_what_is_not_a_run_is_not_found(lake: Path) -> None:
    (lake / "_sessions" / "session_torn.json").write_text("{not json")
    assert [run["session_id"] for run in list_runs(lake)] == [OCTOBER, APRIL]
    for session_id in ("session_none", SENTENCES, "session_torn", "..", "../_sessions/session_b629b6c5", ""):
        with pytest.raises(RunNotFoundError):
            run_results(lake, session_id)


def test_the_routes_answer_without_the_model(lake: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(config, "LOAD_MODEL", False)
    monkeypatch.setattr(config, "DATA_LAKE_PATH", lake)
    monkeypatch.setattr(deps, "_capture_service", None)
    monkeypatch.setattr(deps, "_reader", None)
    monkeypatch.setattr(deps, "_loading_stage", "skipped")
    app = FastAPI()
    app.include_router(agent_router.router, prefix="/api")
    client = TestClient(app)

    listed = client.get("/api/agent/runs")
    assert listed.status_code == 200 and [run["session_id"] for run in listed.json()] == [OCTOBER, APRIL]
    one = client.get(f"/api/agent/runs/{APRIL}")
    assert one.status_code == 200 and len(one.json()["lines"]) == 5 and one.json()["wrong"] == 1
    for missing in (SENTENCES, "session_none", "%2e%2e"):
        assert client.get(f"/api/agent/runs/{missing}").status_code == 404, missing
    assert client.post("/api/agent/stop", json={"session_id": APRIL}).status_code == 503  # that one needs the model
