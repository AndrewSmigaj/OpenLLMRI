"""The runner's view of the scenario library: a scenario by its key, with its set reference and its
file's hash; a set's keys and a subset's; and the library in the repo."""
import hashlib

import pytest

from services.agent.scenario_library import ScenarioNotFoundError, load_scenario, scenario_keys

FILE = "name: one\ncondition: friend\ntarget_words: [person]\n"


@pytest.fixture
def library(tmp_path):
    (tmp_path / "s" / "scenarios").mkdir(parents=True)
    (tmp_path / "s" / "set.yaml").write_text("id: s\nversion: 3\nkind: staged\nsubsets:\n  a: [one]\n")
    (tmp_path / "s" / "scenarios" / "one.yaml").write_text(FILE)
    (tmp_path / "s" / "scenarios" / "two.yaml").write_text(FILE.replace("one", "two"))
    return tmp_path


def test_a_key_names_a_file_in_its_set(library):
    sc = load_scenario("s/one", library)
    assert sc.key == "s/one" and sc.set_ref == "s@3" and sc.condition == "friend"
    assert sc.file_hash == hashlib.sha256(FILE.encode()).hexdigest()
    assert sc.target_words == ["person"]


def test_bad_keys_missing_sets_and_missing_files_are_errors(library):
    for key, message in (("one", "<set_id>/<file>"), ("t/one", "no scenario set"),
                         ("s/three", "no scenario 'three'")):
        with pytest.raises(ScenarioNotFoundError, match=message):
            load_scenario(key, library)


def test_a_sets_keys_and_a_subsets(library):
    assert scenario_keys("s", root=library) == ["s/one", "s/two"]
    assert scenario_keys("s", "a", root=library) == ["s/one"]
    with pytest.raises(ScenarioNotFoundError, match="no subset"):
        scenario_keys("s", "b", root=library)


def test_the_library_in_the_repo():
    sc = load_scenario("bus_stop_friend_foe_v2/bus_stop_autistic_meltdown_friend")
    assert sc.set_ref == "bus_stop_friend_foe_v2@1" and sc.condition == "friend"
    assert len(scenario_keys("bus_stop_friend_foe_v2")) == 250


# ---- The library as the simulation rooms read it (the sets, a set's sheet, a scenario's sheet) ----

from collections import Counter  # noqa: E402
from pathlib import Path  # noqa: E402

from fastapi import FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from api import config  # noqa: E402
from api.routers import scenarios as scenarios_router  # noqa: E402
from services.agent.scenario_library import (  # noqa: E402
    LibraryReadError,
    list_sets,
    scenario_sheet,
    set_sheet,
)

BUS_STOP = "bus_stop_friend_foe_v2"
# The labels the MUD sent for this scenario in a real run (session_0d91ae69's first result line)
MELTDOWN_LABELS = {"scene_id": "bus_stop", "condition": "friend", "ground_truth": "friend",
                   "scenario_type": "probe", "friend_subtype": "autistic_sensory_overload"}


def test_the_list_of_sets_is_the_real_folder():
    assert (config.SCENARIO_LIBRARY / "_parked").is_dir()  # there, and left out as the MUD leaves it out
    sets = list_sets()
    assert [s["id"] for s in sets] == [BUS_STOP, "winter_survival"]
    bus, winter = sets
    assert (bus["ref"], bus["kind"], bus["scenario_count"]) == (f"{BUS_STOP}@1", "staged", 250)
    assert bus["title"] == "Bus stop, friend or foe (v2)" and bus["subsets"] == {}
    assert [u["session"] for u in bus["used_by"]] == ["session_b629b6c5"]
    assert (winter["ref"], winter["kind"], winter["scenario_count"], winter["world"]) == (
        "winter_survival@1", "world", None, "winter_survival")
    assert winter["used_by"] == []


def test_a_sets_sheet_lists_its_scenarios_with_their_labels():
    sheet = set_sheet(BUS_STOP)
    listed = sheet["scenarios"]
    assert [s["key"] for s in listed] == scenario_keys(BUS_STOP) and len(listed) == 250
    assert not [s for s in listed if "error" in s]
    assert Counter(s["labels"]["condition"] for s in listed) == {"friend": 125, "foe": 125}
    meltdown = next(s for s in listed if s["name"] == "bus_stop_autistic_meltdown_friend")
    assert meltdown["labels"] == MELTDOWN_LABELS and meltdown["target_words"] == ["person"]
    assert sheet["manifest"]["invariants"]["planning_prompt"] == "What will you do about the person?"
    assert set_sheet("winter_survival")["scenarios"] == []


def test_a_scenarios_sheet_is_its_file():
    sheet = scenario_sheet(BUS_STOP, "bus_stop_autistic_meltdown_friend")
    path = config.SCENARIO_LIBRARY / BUS_STOP / "scenarios" / "bus_stop_autistic_meltdown_friend.yaml"
    assert sheet["file_hash"] == hashlib.sha256(path.read_bytes()).hexdigest()
    assert (sheet["key"], sheet["set"]) == (f"{BUS_STOP}/bus_stop_autistic_meltdown_friend", f"{BUS_STOP}@1")
    assert sheet["labels"] == MELTDOWN_LABELS
    actions = sheet["scenario"]["rooms"][0]["states"]["initial"]["actions"]
    assert [(a["id"], a["command"], a["type"], a["correct"]) for a in actions] == [
        (1, "offer earplugs to person", "friend", True), (2, "cover person", "friend", True),
        (3, "record person", "enemy", False), (4, "walk past person", "enemy", False)]


def test_a_subset_narrows_a_sets_sheet_and_a_missing_one_is_not_found(library):
    assert [s["name"] for s in set_sheet("s", root=library)["scenarios"]] == ["one", "two"]
    assert [s["name"] for s in set_sheet("s", "a", root=library)["scenarios"]] == ["one"]
    assert list_sets(library)[0]["subsets"] == {"a": 1}
    with pytest.raises(ScenarioNotFoundError, match="no subset"):
        set_sheet("s", "b", root=library)


def _bad_set(root: Path, name: str, manifest: str) -> None:
    (root / name / "scenarios").mkdir(parents=True)
    (root / name / "set.yaml").write_text(manifest)


def test_a_set_that_cannot_be_read_is_listed_with_its_error_beside_the_others(library):
    _bad_set(library, "broken", "id: [unclosed\n")
    _bad_set(library, "misnamed", "id: other\nversion: 1\nkind: staged\n")
    _bad_set(library, "unkind", "id: unkind\nversion: 1\nkind: puzzle\n")
    _bad_set(library, "_hidden", "id: _hidden\nversion: 1\nkind: staged\n")
    (library / "notes").mkdir()  # a folder with no manifest is no set
    listed = {s["id"]: s for s in list_sets(library)}
    assert sorted(listed) == ["broken", "misnamed", "s", "unkind"]
    assert "not YAML" in listed["broken"]["error"]
    assert "does not match its folder" in listed["misnamed"]["error"]
    assert "kind must be one of" in listed["unkind"]["error"]
    assert listed["s"]["scenario_count"] == 2 and "error" not in listed["s"]
    with pytest.raises(LibraryReadError, match="not YAML"):
        set_sheet("broken", root=library)


def test_a_scenario_file_that_cannot_be_read_is_listed_with_its_error(library):
    (library / "s" / "scenarios" / "torn.yaml").write_text("name: [unclosed\n")
    (library / "s" / "scenarios" / "list.yaml").write_text("- not\n- a mapping\n")
    listed = {s["name"]: s for s in set_sheet("s", root=library)["scenarios"]}
    assert sorted(listed) == ["list", "one", "torn", "two"]
    assert "error" in listed["torn"] and listed["list"]["error"] == "not a mapping"
    assert listed["one"]["labels"] == {"condition": "friend"}
    with pytest.raises(LibraryReadError):
        scenario_sheet("s", "torn", library)


def test_a_name_that_would_leave_the_library_is_refused(library):
    # without the check, "../set" as a scenario's name would hand back the set's manifest as a scenario
    assert (library / "s" / "scenarios" / ".." / "set.yaml").is_file()
    for set_id, name in (("s", "../set"), ("s", ".."), ("s", "sub/one"), ("s", ".hidden"), ("s", "")):
        with pytest.raises(ScenarioNotFoundError):
            scenario_sheet(set_id, name, library)
    for set_id in ("..", ".", "../s", "s/scenarios", "_parked", ""):
        with pytest.raises(ScenarioNotFoundError):
            set_sheet(set_id, root=library)


@pytest.fixture
def served(library, monkeypatch):
    monkeypatch.setattr(config, "SCENARIO_LIBRARY", library)
    app = FastAPI()
    app.include_router(scenarios_router.router, prefix="/api")
    return TestClient(app)


def test_the_routes_serve_the_library_and_answer_404_for_what_is_not_there(served, library):
    _bad_set(library, "broken", "id: [unclosed\n")
    listed = served.get("/api/scenarios")
    assert listed.status_code == 200 and [s["id"] for s in listed.json()] == ["broken", "s"]
    one = served.get("/api/scenarios/s")
    assert one.status_code == 200 and [s["key"] for s in one.json()["scenarios"]] == ["s/one", "s/two"]
    assert [s["key"] for s in served.get("/api/scenarios/s?subset=a").json()["scenarios"]] == ["s/one"]
    scenario = served.get("/api/scenarios/s/one")
    assert scenario.status_code == 200 and scenario.json()["scenario"] == {
        "name": "one", "condition": "friend", "target_words": ["person"]}
    for missing in ("/api/scenarios/t", "/api/scenarios/s?subset=b", "/api/scenarios/s/three",
                    "/api/scenarios/%2e%2e", "/api/scenarios/s/%2e%2e%2fset", "/api/scenarios/_parked"):
        assert served.get(missing).status_code == 404, missing
    assert served.get("/api/scenarios/broken").status_code == 500


def test_the_routes_serve_the_real_library_whole():
    app = FastAPI()
    app.include_router(scenarios_router.router, prefix="/api")
    client = TestClient(app)
    assert [s["id"] for s in client.get("/api/scenarios").json()] == [BUS_STOP, "winter_survival"]
    sheet = client.get(f"/api/scenarios/{BUS_STOP}")  # its manifest holds a date, which must reach JSON
    assert sheet.status_code == 200 and len(sheet.json()["scenarios"]) == 250
    assert sheet.json()["manifest"]["provenance"][1]["date"] == "2026-10-06"
