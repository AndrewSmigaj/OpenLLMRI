"""The institute's floor plan: the repo's layout is whole, each way a layout can break is reported,
every study names one of its departments, and GET /api/institute/layout serves the file with its
problems. A lab room's preset: GET /api/institute/labs/<room> serves the file the layout names for
it, and nothing else."""

from pathlib import Path
from typing import Any, Dict, List, Optional

import pytest
import yaml  # type: ignore[import-untyped]
from fastapi import FastAPI
from fastapi.testclient import TestClient

from api.routers import institute
from services.institute import (
    LabNotFoundError,
    LabPresetError,
    Layout,
    lab_preset,
    lab_presets_root,
    layout_report,
    load_layout,
    problems,
)
from services.studies import Study, list_studies
from services.studies import problems as study_problems

# A small building, two columns by three rows: a department with its simulation room at the back,
# a corridor, and the entrance hall beside a public room at the front
SMALL: Dict[str, Any] = {
    "version": 2,
    "grid": {"columns": [6, 6], "rows": [4, 2, 4]},
    "departments": [{"id": "dept", "name": "A department"}],
    "entrance": "hall",
    "rooms": [
        {"id": "dept", "name": "Dept", "area": [0, 0, 0, 0], "summary": "s", "department": "dept",
         "opens": "department"},
        {"id": "deptsim", "name": "Dept sim", "area": [1, 0, 1, 0], "summary": "s", "department": "dept",
         "opens": "simulation"},
        {"id": "corridor", "name": "Corridor", "area": [0, 1, 1, 1], "summary": "s", "corridor": True},
        {"id": "public", "name": "Public", "area": [0, 2, 0, 2], "summary": "s", "opens": "simulation"},
        {"id": "hall", "name": "Hall", "area": [1, 2, 1, 2], "summary": "s", "opens": "entrance"},
    ],
    "doors": [["hall", "public"], ["hall", "corridor"], ["corridor", "dept"], ["dept", "deptsim"]],
}
DOORS = SMALL["doors"]


def small(rooms: Optional[Dict[str, Dict[str, Any]]] = None, doors: Optional[List[List[str]]] = None,
          **top: Any) -> Layout:
    """The small building with rooms changed by id (a field set to None is removed)."""
    data = yaml.safe_load(yaml.safe_dump(SMALL))
    for room in data["rooms"]:
        for field, value in (rooms or {}).get(room["id"], {}).items():
            if value is None:
                room.pop(field, None)
            else:
                room[field] = value
    if doors is not None:
        data["doors"] = doors
    data.update(top)
    return Layout(**data)


def test_the_repo_layout_is_whole() -> None:
    layout = load_layout()
    assert problems(layout) == []
    ids = {r.id for r in layout.rooms}
    assert {"entrance_hall", "polysemy_lab", "library", "lounge", "meeting_room", "scaffold_studio"} <= ids
    assert sum(r.opens == "simulation" and r.department is None for r in layout.rooms) == 3  # the public ones
    # the departments sit together along the back of the building, the visitors' rooms at the front
    assert {r.area[1] for r in layout.rooms if r.opens == "department"} == {1}
    front = {r.id for r in layout.rooms if r.area[3] == len(layout.grid.rows) - 1}
    assert {"entrance_hall", "library", "public_sim_3"} <= front
    rooms = {r.id: r for r in layout.rooms}
    assert rooms["entrance_hall"].stairs and rooms["polysemy_lab"].preset == "polysemy_tank"


def test_every_study_names_a_department_of_the_layout() -> None:
    departments = {d.id for d in load_layout().departments}
    studies = list_studies()
    assert studies and all(s.get("department") in departments for s in studies), \
        [(s["id"], s.get("department")) for s in studies]
    assert not [p for s in studies for p in s["problems"] if "department" in p]
    unknown = Study(id="x", title="x", question="x", department="nowhere")
    assert "no department nowhere in the institute's layout" in study_problems(unknown)


def test_a_whole_layout_has_no_problems() -> None:
    assert problems(small()) == []


@pytest.mark.parametrize("change, expected", [
    ({"rooms": {"public": {"area": [0, 2, 1, 2]}}}, "overlap"),
    ({"grid": {"columns": [6, 6, 6], "rows": [4, 2, 4]}}, "isn't one rectangle"),
    ({"rooms": {"public": {"area": [0, 3, 0, 3]}}}, "isn't on the 2 by 3 grid"),
    ({"doors": DOORS + [["hall", "dept"]]}, "has no wall to sit in"),
    ({"doors": [["hall", "public"], ["corridor", "dept"], ["dept", "deptsim"]]}, "can't be reached from the entrance"),
    ({"doors": DOORS + [["corridor", "deptsim"]]}, "deptsim belongs to dept but opens onto corridor"),
    ({"doors": DOORS + [["public", "hall"]]}, "two doors join hall and public"),
    ({"doors": DOORS + [["hall", "nowhere"]]}, "a door leads to no room 'nowhere'"),
    ({"entrance": "dept"}, "isn't on the front edge"),
    ({"rooms": {"deptsim": {"opens": None}}}, "has no simulation room"),
    ({"rooms": {"deptsim": {"department": "gone"}}}, "no department 'gone'"),
    ({"rooms": {"hall": {"preset": "no_such_lab"}}}, "no lab preset 'no_such_lab' in data/labs"),
])
def test_each_way_a_layout_breaks_is_reported(change: Dict[str, Any], expected: str) -> None:
    found = problems(small(**change))
    assert any(expected in p for p in found), found


def test_a_broken_file_is_reported_not_raised(tmp_path: Path) -> None:
    path = tmp_path / "layout.yaml"
    path.write_text("version: 2\ngrid: [\n", encoding="utf-8")
    report = layout_report(path)
    assert report["layout"] is None and report["error"]
    path.write_text(yaml.safe_dump({**SMALL, "wings": 3}), encoding="utf-8")  # an unknown field
    assert "wings" in layout_report(path)["error"]


def test_the_endpoint_serves_the_layout() -> None:
    app = FastAPI()
    app.include_router(institute.router, prefix="/api")
    answer = TestClient(app).get("/api/institute/layout")
    assert answer.status_code == 200
    body = answer.json()
    assert body["error"] is None and body["problems"] == []
    assert len(body["layout"]["rooms"]) == len(load_layout().rooms)


def test_a_room_carries_a_description_beside_its_summary() -> None:
    """ROOM-41: one paragraph for each room, served with the layout; a room without one has an empty one."""
    hall = "A tall hall.\nThe library is on the right."
    layout = small(rooms={"hall": {"description": hall}})
    rooms = {r.id: r for r in layout.rooms}
    assert rooms["hall"].description == hall and rooms["hall"].summary == "s"
    assert rooms["public"].description == "" and problems(layout) == []
    app = FastAPI()
    app.include_router(institute.router, prefix="/api")
    served = {r["id"]: r for r in TestClient(app).get("/api/institute/layout").json()["layout"]["rooms"]}
    real = {r.id: r for r in load_layout().rooms}
    assert {i: r["description"] for i, r in served.items()} == {i: r.description for i, r in real.items()}
    assert real["entrance_hall"].description, "the hall has its description"


# ---- A lab's preset (data/labs/<preset>.yaml) ----

def the_real_preset() -> Dict[str, Any]:
    """The polysemy lab's own file, as it stands."""
    return yaml.safe_load((lab_presets_root() / "polysemy_tank.yaml").read_text(encoding="utf-8"))


def a_building_with_a_lab(tmp_path: Path, preset: Dict[str, Any], named: str = "tank") -> Dict[str, Path]:
    """The small building with its public room made a lab, and the lab's preset file beside it."""
    layout = tmp_path / "layout.yaml"
    data = yaml.safe_load(yaml.safe_dump(SMALL))
    next(r for r in data["rooms"] if r["id"] == "public").update(opens="lab", preset=named)
    layout.write_text(yaml.safe_dump(data), encoding="utf-8")
    labs = tmp_path / "labs"
    labs.mkdir()
    (labs / "tank.yaml").write_text(yaml.safe_dump(preset), encoding="utf-8")
    return {"layout_file": layout, "presets": labs}


def test_the_polysemy_lab_serves_its_own_file() -> None:
    file = the_real_preset()
    served = lab_preset("polysemy_lab")
    assert served["room"] == "polysemy_lab" and served["preset"] == "polysemy_tank"
    assert served["session_id"] == file["session_id"] == "session_1434a9be"
    assert served["clustering_schema"] == file["clustering_schema"]  # what the MUD sends the old pages
    assert served["lens_defaults"] == file["lens_defaults"]
    for field, value in file["viz_preset"].items():
        assert served["viz_preset"][field] == value
    assert served["viz_preset"]["primary_axis"] == "label" and served["viz_preset"]["gradient"] == "red-blue"
    assert served["lens"] == file["lens"] == "tank-k5-n15"  # the saved lens the lab's page opens


def test_the_lens_a_lab_opens(tmp_path: Path) -> None:
    """Its `lens`; without one, the clustering its view names; without that, the file's own; else none."""
    file = the_real_preset()
    file.pop("lens", None)
    cases = [
        ({**file, "lens": "a-saved-lens"}, "a-saved-lens"),
        (file, file["viz_preset"]["clustering_schema"]),
        ({**file, "viz_preset": {"primary_axis": "label"}}, file["clustering_schema"]),
        ({k: v for k, v in file.items() if k not in ("clustering_schema", "viz_preset")}, None),
    ]
    for number, (preset, lens) in enumerate(cases):
        place = tmp_path / str(number)
        place.mkdir()
        assert lab_preset("public", **a_building_with_a_lab(place, preset))["lens"] == lens


def test_only_a_lab_of_the_layout_has_a_preset(tmp_path: Path) -> None:
    where = a_building_with_a_lab(tmp_path, the_real_preset())
    for room in ("nowhere", "hall", "dept"):  # no such room; rooms that are no lab
        with pytest.raises(LabNotFoundError):
            lab_preset(room, **where)
    with pytest.raises(LabNotFoundError):
        lab_preset("linguistics")  # the repo's layout: a department is no lab


def test_a_preset_is_read_only_from_the_labs_folder(tmp_path: Path) -> None:
    """A layout that names a file outside data/labs gets an error, not the file."""
    for named in ("../outside", "deeper/outside", "/etc/hostname"):
        place = tmp_path / named.strip("./").replace("/", "_")
        place.mkdir()
        where = a_building_with_a_lab(place, the_real_preset(), named=named)
        (place / "outside.yaml").write_text(yaml.safe_dump(the_real_preset()), encoding="utf-8")
        (where["presets"] / "deeper").mkdir()
        (where["presets"] / "deeper" / "outside.yaml").write_text(yaml.safe_dump(the_real_preset()), encoding="utf-8")
        with pytest.raises(LabPresetError, match="isn't a file in data/labs"):
            lab_preset("public", **where)


def test_a_broken_preset_is_an_error_that_names_the_file(tmp_path: Path) -> None:
    where = a_building_with_a_lab(tmp_path, {**the_real_preset(), "sesion_id": "a typo"})
    with pytest.raises(LabPresetError, match="tank.yaml can't be read"):
        lab_preset("public", **where)
    (where["presets"] / "tank.yaml").unlink()
    with pytest.raises(LabPresetError, match="tank.yaml can't be read"):
        lab_preset("public", **where)


def test_the_endpoint_serves_a_labs_preset() -> None:
    app = FastAPI()
    app.include_router(institute.router, prefix="/api")
    client = TestClient(app)
    answer = client.get("/api/institute/labs/polysemy_lab")
    assert answer.status_code == 200
    assert answer.json() == lab_preset("polysemy_lab")
    for room in ("nowhere", "linguistics"):
        missing = client.get(f"/api/institute/labs/{room}")
        assert missing.status_code == 404 and room in missing.json()["detail"]
