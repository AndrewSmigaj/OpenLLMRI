"""Lenses of designed values (LENS-62, LENS-63): one direction for each value of a designed axis,
fitted as a mass-mean contrast or by logistic regression; a node is one value; no item of the
lens is ever placed or read by a fit that saw it.

Each test writes a small synthetic capture into its own lake under tmp_path: three label values,
a register that cuts across them, scene families, and a tone whose rare value sits in one family
of each label. No model, GPU or real data is needed.
"""

import json
from pathlib import Path
from typing import Any, Dict, List

import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from api import config
from api.routers import analysis, jobs, lenses
from core.parquet_writer import write_records_batch
from schemas.tokens import ProbeRecord
from services.jobs.kinds import JobContext
from services.jobs.scheduler import JobScheduler
from services.jobs.store import JobStore
from services.lenses.designed_values import (
    build_designed_values,
    fit_layer,
    fit_logistic,
    fit_mass_mean,
    fit_values,
    positions,
)

SESSION = "session_values"
OTHER = "session_other"
LABELS = ("a", "b", "c")
LAYERS, DIM, PER_VALUE = 3, 64, 20


def make_capture(lake: Path, session: str = SESSION, signal: float = 6.0, seed: int = 0) -> List[str]:
    """Sixty items, twenty of each label, each label's states around its own centre (`signal` 0:
    the states say nothing of the label). Every label has four scene families of five items; the
    register alternates across the labels; the tone is "rare" in each label's first family."""
    rng = np.random.default_rng(seed)
    folder = lake / session
    folder.mkdir(parents=True)
    centres = rng.normal(size=(len(LABELS), DIM)) * signal
    records, states, routes = [], [], []
    for i in range(len(LABELS) * PER_VALUE):
        pid, which, family = f"p{i:03d}", i % len(LABELS), (i // len(LABELS)) % 4
        records.append(ProbeRecord(
            probe_id=pid, session_id=session, input_text=f"item {i} with a tank", target_word="tank",
            target_token_id=1, target_token_position=4, total_tokens=6, label=LABELS[which],
            categories_json=json.dumps({"register": "formal" if i % 2 else "casual",
                                        "scene": f"{LABELS[which]}_f{family}_{i}",
                                        "tone": "rare" if family == 0 else "common"})))
        for layer in range(LAYERS):
            states.append({"probe_id": pid, "layer": layer, "token_position": 1,
                           "residual_stream": (centres[which] + rng.normal(size=DIM)).tolist()})
            weights = rng.random(32)
            routes.append({"probe_id": pid, "layer": layer, "token_position": 1,
                           "routing_weights": (weights / weights.sum()).tolist()})
    write_records_batch(records, str(folder / "tokens.parquet"))
    pq.write_table(pa.Table.from_pylist(states), folder / "residual_streams.parquet")
    pq.write_table(pa.Table.from_pylist(routes), folder / "routing.parquet")
    return [r.probe_id for r in records]


def _client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch, **capture: Any) -> TestClient:
    monkeypatch.setattr(config, "DATA_LAKE_PATH", tmp_path / "lake")
    monkeypatch.setattr(config, "LENS_RECORDS_PATH", tmp_path / "records")
    make_capture(tmp_path / "lake", **capture)
    app = FastAPI()
    for module in (jobs, lenses, analysis):
        app.include_router(module.router, prefix="/api")
    app.state.jobs = JobScheduler(JobStore(tmp_path / "lake" / "_jobs"))
    return TestClient(app)


@pytest.fixture
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    return _client(tmp_path, monkeypatch)


def build(client: TestClient, **body: Any) -> Dict[str, Any]:
    """Ask the route for a lens and run its job here, as the worker would."""
    asked = {"session_id": SESSION, "name": "senses", "method": "mass_mean", "workers": 1, **body}
    started = client.post("/api/lenses/designed-values", json=asked)
    assert started.status_code == 202, started.text
    store: JobStore = client.app.state.jobs.store  # type: ignore[attr-defined]
    job_id = started.json()["job_id"]
    return build_designed_values(store.load(job_id).params, JobContext(store, job_id))


def folder_of(client: TestClient, name: str = "senses") -> Path:
    return Path(client.app.state.jobs.store.root).parent / SESSION / "lenses" / name  # type: ignore[attr-defined]


def listed(client: TestClient, name: str = "senses") -> Dict[str, Any]:
    found: Dict[str, Any] = next(lens for lens in client.get(f"/api/sessions/{SESSION}/lenses").json()
                                 if lens["name"] == name)
    return found


def _three_values(rng: np.random.Generator, per: int = 30, dim: int = 12, apart: float = 1.0) -> Any:
    codes = np.repeat(np.arange(3), per)
    states = (rng.normal(size=(3, dim))[codes] * apart + rng.normal(size=(3 * per, dim))).astype(np.float32)
    return states, codes


def test_a_mass_mean_direction_puts_its_values_mean_at_plus_one_and_the_others_at_minus_one() -> None:
    # worked by hand: value 0's mean is (1, 0), the other four items' mean (5.5, 5.5); the axis is
    # their difference (-4.5, -5.5), of squared length 50.5, and the midpoint (3.25, 2.75)
    states = np.array([[0, 0], [2, 0], [10, 0], [12, 0], [0, 10], [0, 12]], dtype=np.float32)
    codes = np.array([0, 0, 1, 1, 2, 2])
    weight, offset = fit_mass_mean(states, codes, 3)
    assert np.allclose(weight[0], [-9 / 50.5, -11 / 50.5]) and np.isclose(offset[0], 59.5 / 50.5)
    for value in range(3):
        mine, others = states[codes == value].mean(axis=0), states[codes != value].mean(axis=0)
        assert np.allclose(positions(np.stack([mine, others]), weight, offset)[:, value], [1.0, -1.0], atol=1e-5)
    assert positions(states, weight, offset).argmax(axis=1).tolist() == codes.tolist()


def test_with_two_values_the_answer_is_the_two_value_lenss_sign() -> None:
    from services.lenses.fit import mass_mean_axis, mass_mean_reading

    rng = np.random.default_rng(1)
    is_b = np.arange(80) % 2 == 1
    states = (rng.normal(size=(80, 16)) + is_b[:, None] * 0.4).astype(np.float32)  # close: some sit on the wrong side
    reading = mass_mean_reading(states, *mass_mean_axis(states, is_b))
    found = positions(states, *fit_mass_mean(states, is_b.astype(int), 2))
    assert np.allclose(found[:, 1], reading, atol=1e-4) and np.allclose(found[:, 0], -reading, atol=1e-4)
    assert np.array_equal(found.argmax(axis=1) == 1, reading > 0)
    assert 0 < ((reading > 0) != is_b).sum() < 40  # the check is not of a trivially separable set


def test_logistic_directions_give_the_ceilings_own_scores_and_answers() -> None:
    from services.lenses.raw import ceiling, ceiling_model

    rng = np.random.default_rng(2)
    states, codes = _three_values(rng)
    unseen = _three_values(rng)[0]
    scaler, model = ceiling_model(states, codes, 42)
    weight, offset = fit_logistic(states, codes, 3, 42)
    assert weight.shape == (3, 12) and offset.shape == (3,)
    assert np.allclose(positions(unseen, weight, offset), model.decision_function(scaler.transform(unseen)), atol=1e-5)
    assert np.array_equal(positions(unseen, weight, offset).argmax(axis=1), ceiling(states, codes, unseen, 42))

    two = codes < 2  # two values: the model's one direction is kept as a pair of opposite ones
    scaler, model = ceiling_model(states[two], codes[two], 42)
    found = positions(unseen, *fit_logistic(states[two], codes[two], 2, 42))
    score = model.decision_function(scaler.transform(unseen))
    assert np.allclose(found[:, 1], score, atol=1e-5) and np.allclose(found[:, 0], -score, atol=1e-5)
    assert np.array_equal(found.argmax(axis=1), ceiling(states[two], codes[two], unseen, 42))


@pytest.mark.parametrize("method", ["mass_mean", "logistic"])
def test_a_layer_places_every_item_by_the_fit_on_the_other_folds(method: str) -> None:
    rng = np.random.default_rng(3)
    states, codes = _three_values(rng, per=20, dim=20, apart=0.5)
    order = rng.permutation(60)
    folds = [np.sort(order[i::4]) for i in range(4)]
    layer = fit_layer(states, codes, folds, 3, method, 42)
    for test in folds:
        train = np.setdiff1d(np.arange(60), test)
        expected = positions(states[test], *fit_values(states[train], codes[train], 3, method, 42))
        assert np.allclose(layer["heldout"][test], expected, atol=1e-4)
    weight, offset = fit_values(states, codes, 3, method, 42)
    assert np.allclose(layer["weight"], weight, atol=1e-6) and np.allclose(layer["offset"], offset, atol=1e-6)
    assert not np.allclose(layer["heldout"], positions(states, weight, offset), atol=1e-2)  # not the all-items fit's
    assert np.array_equal(layer["answers"], layer["heldout"].argmax(axis=1))


def test_no_item_of_a_lens_is_placed_or_read_by_a_fit_that_saw_it(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    """States that say nothing of the label, in more dimensions than there are items: a fit on all
    the items hands each its own label, so only held-out placing reads at chance."""
    client = _client(tmp_path, monkeypatch, signal=0.0)
    build(client, method="logistic")
    folder = folder_of(client)
    truth = np.array([LABELS.index(label) for label in
                      pq.read_table(folder / "items.parquet", columns=["label"]).column("label").to_pylist()])
    nodes = np.load(folder / "v1" / "assign.npz")["nodes"]
    fitted = np.load(folder / "fit" / "values.npz")
    from services.lenses.data import load_states

    states = load_states(SESSION, [f"p{i:03d}" for i in range(60)])
    for li in range(LAYERS):
        seen = positions(states[li], fitted["weight"][li], fitted["offset"][li]).argmax(axis=1)
        assert (seen == truth).mean() == 1.0  # the all-items fit memorizes them
        assert (nodes[:, li] == truth).mean() < 0.6  # the lens's own items sit where chance puts them (1 in 3)
    validation = json.loads((folder / "validation.json").read_text())
    assert all(abs(layer["3"]["heldout"]["label"]["kappa"]) < 0.4 for layer in validation["layers"].values())
    embedding = np.load(folder / "fit" / "embed.npz")["embedding"]
    assert np.array_equal(embedding.argmax(axis=2).T, nodes)  # the lens's space agrees with its nodes
    read = client.get(f"/api/sessions/{SESSION}/lenses/senses/readings").json()
    assert all(item["held_out"] for item in read["items"])
    assert np.array_equal(np.array(read["answers"]), nodes)  # and so does a reading of its own capture
    assert np.allclose(np.array(read["positions"]), embedding.transpose(1, 0, 2), atol=1e-3)


def test_a_build_leaves_a_whole_lens_that_opens_as_a_lens_with_nodes(client: TestClient) -> None:
    body = {"session_id": SESSION, "name": "senses", "method": "mass_mean", "workers": 1}
    started = client.post("/api/lenses/designed-values", json=body)
    assert started.status_code == 202
    again = client.post("/api/lenses/designed-values", json=body)
    assert again.status_code == 409 and "already being built" in again.json()["detail"]
    store: JobStore = client.app.state.jobs.store  # type: ignore[attr-defined]
    job_id = started.json()["job_id"]
    result = build_designed_values(store.load(job_id).params, JobContext(store, job_id))
    assert (result["n_items"], result["version"], result["values"], result["best_kappa"]) == (60, "v1", list(LABELS), 1.0)
    assert client.post("/api/lenses/designed-values", json=body).status_code == 409  # the name is taken

    folder = folder_of(client)
    for name in ("lens.json", "items.parquet", "fit/values.npz", "fit/embed.npz", "fit/top4.npz",
                 "v1/version.json", "v1/assign.npz", "validation.json", "routes.json"):
        assert (folder / name).exists(), name
    assert not (folder / "work").exists() and not [p for p in folder.parent.iterdir() if p.name.startswith(".tmp-")]
    manifest = json.loads((folder / "lens.json").read_text())
    assert manifest["kind"] == "designed_values" and "settings" not in manifest
    assert manifest["fitted_on"] == {"axis": "label", "values": list(LABELS), "method": "mass_mean", "seed": 42, "n_folds": 5}
    assert (manifest["versions"], manifest["current"], manifest["n_items"], manifest["layers"]) == (["v1"], "v1", 60, [0, 1, 2])
    fitted = np.load(folder / "fit" / "values.npz")
    assert fitted["weight"].shape == (LAYERS, 3, DIM) and fitted["offset"].shape == (LAYERS, 3)
    assert np.load(folder / "fit" / "embed.npz")["embedding"].shape == (LAYERS, 60, 3)
    nodes = np.load(folder / "v1" / "assign.npz")["nodes"]
    assert nodes.shape == (60, LAYERS) and (nodes == (np.arange(60) % 3)[:, None]).all()  # the planted values
    version = json.loads((folder / "v1" / "version.json").read_text())
    assert version["k_per_layer"] == [3, 3, 3] and version["k_source"] == ["designed"] * 3

    validation = client.get(f"/api/sessions/{SESSION}/lenses/senses/validation").json()
    assert validation["axes"] == {"label": list(LABELS)} and validation["seeds"] is None
    assert validation["kind"] == "designed_values" and "comparison" not in validation
    assert validation["folds"]["kind"] == "scene families" and validation["folds"]["n_folds"] == 4
    entry = validation["layers"]["1"]["3"]
    assert entry["heldout"] == {"label": {"kappa": 1.0, "accuracy": 1.0, "worst_fold": 1.0, "ami": 1.0}}
    assert entry["confusion"] == [[20, 0, 0], [0, 20, 0], [0, 0, 20]]
    assert entry["agreement"]["label"] == 1.0 and abs(entry["agreement"]["register"]) < 0.1
    assert "scene" not in entry["agreement"]  # the families field describes no item

    entry = listed(client)
    assert entry["kind"] == "designed_values" and entry["settings"] == {} and entry["settings_origin"] is None
    assert entry["fitted_on"]["axis"] == "label" and entry["k_per_layer"] == [3, 3, 3]
    assert entry["answers"] == {"nodes": True, "flows": True, "places": False, "versions": None, "position": False,
                                "values": {"axis": "label", "values": list(LABELS), "method": "mass_mean"},
                                "supervised": True, "seeded": False}
    best = entry["validation"]["best"]
    assert entry["validation"]["axis"] == "label" and (best["k"], best["kappa"]) == (3, 1.0)
    flows = client.get(f"/api/sessions/{SESSION}/lenses/senses/flows").json()
    assert len(flows["nodes"]) == 3 * LAYERS
    page = client.get(f"/api/sessions/{SESSION}/lenses/senses/members?layer=0&node=1").json()
    assert page["total"] == 20 and {item["label"] for item in page["items"]} == {"b"}


def test_a_lens_can_be_fitted_on_a_categories_field_and_on_some_of_its_values(client: TestClient) -> None:
    result = build(client, name="register", axis="register", method="logistic")
    assert result["values"] == ["casual", "formal"]
    entry = listed(client, "register")
    assert entry["answers"]["values"] == {"axis": "register", "values": ["casual", "formal"], "method": "logistic"}
    assert entry["validation"]["axis"] == "register" and entry["validation"]["best"]["k"] == 2
    validation = client.get(f"/api/sessions/{SESSION}/lenses/register/validation").json()
    assert validation["axes"] == {"register": ["casual", "formal"]}
    assert set(validation["layers"]["0"]["2"]["heldout"]) == {"register"}

    result = build(client, name="two", values=["c", "a"])  # some of the label's values, in the axis's order
    assert (result["values"], result["n_items"]) == (["a", "c"], 40)
    labels = pq.read_table(folder_of(client, "two") / "items.parquet", columns=["label"]).column("label").to_pylist()
    assert set(labels) == {"a", "c"}
    assert np.load(folder_of(client, "two") / "fit" / "values.npz")["weight"].shape == (LAYERS, 2, DIM)


def test_a_request_that_cannot_be_built_is_refused_at_once_in_words(client: TestClient) -> None:
    def refused(**body: Any) -> str:
        asked = {"session_id": SESSION, "name": "no", "method": "mass_mean", **body}
        answer = client.post("/api/lenses/designed-values", json=asked)
        assert answer.status_code == 400, answer.text
        detail: str = answer.json()["detail"]
        return detail

    assert "no designed axis called 'mood' (they have: label, register, scene, tone)" in refused(axis="mood")
    assert "has no value 'z' among these items (it has: a, b, c)" in refused(values=["a", "z"])
    assert "1 value of 'label'; a lens of designed values takes 2 to 20" in refused(values=["a"])
    assert "60 values of 'scene'" in refused(axis="scene")
    # the tone's rare value sits in each label's first family, which the first fold holds out whole
    assert "fold 1 of 4 holds out every item of 'rare'" in refused(axis="tone")
    assert "each value needs 10 items or more; too few: 'a' (5), 'b' (5), 'c' (5)" in refused(
        filters={"max_items": 15})
    assert "not a lens name" in refused(name="No Spaces")
    assert client.post("/api/lenses/designed-values", json={"session_id": SESSION, "name": "no",
                                                            "method": "nearest"}).status_code == 422
    assert client.post("/api/lenses/designed-values", json={"session_id": "session_none", "name": "no",
                                                            "method": "logistic"}).status_code == 404
    assert not client.app.state.jobs.store.list()  # type: ignore[attr-defined]  # nothing was queued
    # with stratified folds every fit sees the rare tone, so the same axis builds
    assert build(client, name="tone", axis="tone", family_field="")["values"] == ["common", "rare"]
    assert json.loads((folder_of(client, "tone") / "validation.json").read_text())["folds"]["weaker"] is True


def test_a_reading_keeps_the_lenss_own_items_held_out_and_reads_every_other_item_by_the_whole_fit(
        client: TestClient, tmp_path: Path) -> None:
    from services.lenses.data import load_states

    build(client, name="two", values=["a", "b"])
    folder = folder_of(client, "two")
    fitted = np.load(folder / "fit" / "values.npz")
    embedding = np.load(folder / "fit" / "embed.npz")["embedding"]
    read = client.get(f"/api/sessions/{SESSION}/lenses/two/readings").json()
    assert (read["values"], read["layers"], read["position"], len(read["items"])) == (["a", "b"], [0, 1, 2], 1, 60)
    found = np.array(read["positions"])
    assert found.shape == (60, LAYERS, 2)
    mine = np.array([item["label"] != "c" for item in read["items"]])
    assert [item["held_out"] for item in read["items"]] == mine.tolist()  # the label c is not the lens's
    assert np.allclose(found[mine], embedding.transpose(1, 0, 2), atol=1e-3)
    states = load_states(SESSION, [item["probe_id"] for item in read["items"]])
    whole = np.stack([positions(states[li], fitted["weight"][li], fitted["offset"][li]) for li in range(LAYERS)], axis=1)
    assert np.allclose(found[~mine], whole[~mine], atol=1e-3)
    assert np.array_equal(np.array(read["answers"]), found.argmax(axis=2))

    make_capture(tmp_path / "lake", session=OTHER, seed=5)  # another capture at the lens's site: no item is the lens's
    other = client.get(f"/api/sessions/{SESSION}/lenses/two/readings?target={OTHER}").json()
    assert other["target"] == OTHER and not any(item["held_out"] for item in other["items"])
    states = load_states(OTHER, [item["probe_id"] for item in other["items"]])
    whole = np.stack([positions(states[li], fitted["weight"][li], fitted["offset"][li]) for li in range(LAYERS)], axis=1)
    assert np.allclose(np.array(other["positions"]), whole, atol=1e-3)


def test_the_options_list_each_designed_axis_and_the_methods_list_names_the_family(client: TestClient) -> None:
    options = client.get(f"/api/captures/{SESSION}/lens-options").json()
    assert options["designed_axes"]["label"] == {"a": 20, "b": 20, "c": 20}
    assert options["designed_axes"]["register"] == {"casual": 30, "formal": 30}
    assert options["designed_axes"]["tone"] == {"common": 45, "rare": 15}
    family = client.get("/api/lenses/methods").json()["designed_values"]
    assert [method["id"] for method in family["methods"]] == ["mass_mean", "logistic"]
    assert all(method["name"] and method["note"] for method in family["methods"])
    assert (family["min_values"], family["max_values"], family["min_per_value"]) == (2, 20, 10)
    assert family["defaults"] == {"axis": "label", "n_folds": 5, "seed": 42}


def test_the_other_kinds_of_lens_say_they_have_no_designed_values(client: TestClient) -> None:
    from services.lenses.build import build_lens
    from services.lenses.massmean import build_mass_mean
    from services.lenses.store import LEGACY_ANSWERS

    store: JobStore = client.app.state.jobs.store  # type: ignore[attr-defined]
    job = client.post("/api/lenses", json={"session_id": SESSION, "name": "found", "n_neighbors": 10, "k": 3,
                                           "workers": 1}).json()["job_id"]
    build_lens(store.load(job).params, JobContext(store, job))
    job = client.post("/api/lenses/mass-mean", json={"session_id": SESSION, "name": "ab", "label_a": "a",
                                                     "label_b": "b"}).json()["job_id"]
    build_mass_mean(store.load(job).params, JobContext(store, job))
    found, contrast = listed(client, "found"), listed(client, "ab")
    assert (found["answers"]["values"], found["answers"]["supervised"], found["fitted_on"]) == (None, False, None)
    assert (contrast["answers"]["values"], contrast["answers"]["supervised"], contrast["answers"]["position"]) == (None, True, True)
    assert found["validation"] is None and contrast["validation"]["best"]["accuracy"] == 1.0
    assert (LEGACY_ANSWERS["values"], LEGACY_ANSWERS["supervised"]) == (None, False)


# Every route that reads a lens, and what it does with a lens of designed values: a row a route.
# The ones that work, with something the reply must say:
WORKS: Dict[str, Any] = {
    "": lambda r, method: r["manifest"]["fitted_on"]["method"] == method and "settings" not in r["manifest"],
    "/flows": lambda r, _: len(r["nodes"]) == LAYERS * len(LABELS) and set(r["recipe"]["settings"]) == {"fitted_on", "site"},
    "/expert-flows": lambda r, _: len({node["layer"] for node in r["nodes"]}) == LAYERS and r["recipe"]["view"]["rank"] == 1,
    "/fingerprint?layer=1&node=0": lambda r, _: r["n_items"] == PER_VALUE,
    "/members?layer=1&node=0": lambda r, _: r["total"] == PER_VALUE and {item["label"] for item in r["items"]} == {"a"},
    "/routes": lambda r, _: r["version"] == "v1" and r["rules"]["family_field"] == "scene",
    "/network": lambda r, _: r["version"] == "v1" and "pipelines" in r and "hubs" in r,
    "/trajectory": lambda r, _: np.array(r["points"]).shape == (len(LABELS) * PER_VALUE, LAYERS, 3) and r["share"] == [1.0] * LAYERS,
    "/validation": lambda r, method: r["kind"] == "designed_values" and r["fitted_on"]["method"] == method,
    "/readings": lambda r, _: all(item["held_out"] for item in r["items"]) and r["values"] == list(LABELS),
}
# The ones that refuse, each with its reason (every refusal also says what the lens is):
WITHOUT_LABELS = "cards are for lenses whose nodes were found without the labels"
NOT_ASKED = "what a lens finds without the labels, and this one was fitted on them"
REFUSED_GET = {"/marks": "it reads raw space itself", "/axes": NOT_ASKED, "/cards": WITHOUT_LABELS,
               "/cards/lens": WITHOUT_LABELS, "/packets/L1C0": WITHOUT_LABELS, "/questions": WITHOUT_LABELS}
REFUSED_POST: Dict[str, Any] = {
    "/versions": ({"k": 2}, "its nodes are its values, so there is no other k to cut it at"),
    "/validate": ({}, "it is validated when it is built"),
    "/tune": ({}, "a direction for each value, with no settings to tune"),
    "/axes": ({}, NOT_ASKED),
    "/readings": ({}, "GET its readings with ?target=<capture>"),
    "/analysis": ({}, WITHOUT_LABELS),
    "/ask": ({"card_id": "L1C0", "question": "How many items?"}, WITHOUT_LABELS),
    "/cards/L1C0": ({"output": {}}, WITHOUT_LABELS),
}


def _run(client: TestClient, started: Any, job: Any) -> Dict[str, Any]:
    """Run a job a route has just submitted, here, as the worker would."""
    assert started.status_code == 202, started.text
    store: JobStore = client.app.state.jobs.store  # type: ignore[attr-defined]
    job_id = started.json()["job_id"]
    result: Dict[str, Any] = job(store.load(job_id).params, JobContext(store, job_id))
    return result


@pytest.mark.parametrize("method", ["mass_mean", "logistic"])
def test_every_reader_of_a_lens_works_on_a_lens_of_designed_values_or_refuses_in_words(
        client: TestClient, tmp_path: Path, monkeypatch: pytest.MonkeyPatch, method: str) -> None:
    from test_lens_details import FakeWeights

    import services.lenses.model_weights as weights
    from services.lenses.axes import run_axes
    from services.lenses.details import build_details
    from services.lenses.routes import routes_job

    monkeypatch.setattr(weights, "ModelWeights", FakeWeights)
    build(client, method=method)
    base = f"/api/sessions/{SESSION}/lenses/senses"
    store: JobStore = client.app.state.jobs.store  # type: ignore[attr-defined]
    for route, says in WORKS.items():
        reply = client.get(base + route)
        assert reply.status_code == 200 and says(reply.json(), method), route
    for route, reason in REFUSED_GET.items():
        refused = client.get(base + route)
        assert refused.status_code == 400 and reason in refused.json()["detail"], route
        assert "'senses' is a lens of designed values: " in refused.json()["detail"], route
    for route, (body, reason) in REFUSED_POST.items():
        refused = client.post(base + route, json=body)
        assert refused.status_code == 400 and reason in refused.json()["detail"], route
        assert "'senses' is a lens of designed values: " in refused.json()["detail"], route
    tests = client.post("/api/analysts/tests", json={"session_id": SESSION, "name": "senses"})
    assert tests.status_code == 400 and WITHOUT_LABELS in tests.json()["detail"]  # the analysts are not tested on it
    # it was never tuned, and cannot be: its search record and a re-score say so as for any untuned lens
    assert "not made by a tuning" in client.get(f"{base}/search").json()["detail"]
    assert client.post(f"{base}/rescore", json={}).status_code == 404
    assert [job.kind for job in store.list()] == ["designed_values_build"]  # nothing refused was queued
    with pytest.raises(ValueError, match="fitted on them"):  # the axes job itself refuses too, not only its route
        run_axes({"session_id": SESSION, "name": "senses"}, JobContext(store, store.list()[0].id))
    # this capture holds nothing of what attention wrote, so there is no record of what it brought
    assert "no record of what attention brought" in client.get(f"{base}/brought").json()["detail"]

    # the two jobs that read it: pipes and hubs again, and what comes with each node
    again = _run(client, client.post(f"{base}/routes", json={}), routes_job)
    assert again["name"] == "senses" and client.get(f"{base}/routes").status_code == 200
    assert client.get(f"{base}/details").status_code == 404
    _run(client, client.post(f"{base}/details", json={}), build_details)
    details = client.get(f"{base}/details").json()
    assert details["kind"] == "designed_values" and set(details["layers"]) == {"0", "1", "2"}
    assert set(details["layers"]["0"]["nodes"]["0"]) == {"neurons", "surface", "routing", "logit_lens"}
    assert listed(client)["details"] == ["v1"]

    # a save freezes its one version and writes its atlas entries, and queues no reports, whatever the budget
    before = len(store.list())
    saved = client.post(f"{base}/save", json={"version": "v1", "keywords": ["senses"], "analysis_budget": 25})
    assert saved.status_code == 200 and saved.json()["state"] == "saved" and "analysis_job_id" not in saved.json()
    assert len(store.list()) == before and listed(client)["state"] == "saved"
    entries = json.loads((tmp_path / "records" / SESSION / "senses" / "v1" / "nodes.json").read_text())
    assert entries["lens"]["settings"] == {"fitted_on": listed(client)["fitted_on"]}
    assert len(entries["nodes"]) == LAYERS * len(LABELS) and entries["validation"]["axis"] == "label"
    assert "settings" not in json.loads((tmp_path / "records" / SESSION / "senses" / "lens.json").read_text())


def test_a_two_value_lens_is_refused_a_new_k_and_its_marks_in_words(client: TestClient) -> None:
    from services.lenses.massmean import build_mass_mean

    _run(client, client.post("/api/lenses/mass-mean", json={"session_id": SESSION, "name": "ab", "label_a": "a",
                                                            "label_b": "b"}), build_mass_mean)
    base = f"/api/sessions/{SESSION}/lenses/ab"
    new_k = client.post(f"{base}/versions", json={"k": 2})
    assert new_k.status_code == 400 and new_k.json()["detail"] == "'ab' is a mass-mean lens: it has no nodes to cut at a k"
    marks = client.get(f"{base}/marks")
    assert marks.status_code == 400 and marks.json()["detail"].startswith("'ab' is a mass-mean lens: it has no clusters")


def test_a_lens_says_how_wide_its_own_space_is_and_what_made_it() -> None:
    from services.lenses.store import FittedOn, LensManifest

    found = LensManifest(name="found", session_id=SESSION)
    assert found.width(0) == 6 and found.made_with() == found.settings.model_dump() and found.seed == found.settings.seed
    fitted = FittedOn(axis="label", values=["a", "b", "c", "d", "e"], method="logistic", seed=7)
    senses = LensManifest(name="senses", kind="designed_values", fitted_on=fitted, session_id=SESSION)
    assert senses.width(0) == 5 and senses.made_with() == {"fitted_on": fitted.model_dump()} and senses.seed == 7
    assert LensManifest(name="ab", kind="mass_mean", session_id=SESSION).made_with() == {}
