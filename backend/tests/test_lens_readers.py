"""Everything that reads a lens asks it what it can answer (DESIGN.md C, LENS-61), whatever its
reduction and its grouping: the raw-space comparison on one PCA, each record naming it (LENS-5);
agreement across seeds only where a seed matters; a search of the lens's own reduction that keeps
its grouping; the routes; the evidence packets; the node details; the methods list."""

import json
from pathlib import Path
from typing import Any, Dict, List

import numpy as np
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from test_lens_api import BODY, client, run_job  # noqa: F401  (client is a fixture)
from test_lens_reductions import build_pca
from test_lenses import SESSION, build, lake, lens  # noqa: F401  (lake is a fixture)

from services.jobs.kinds import JobContext
from services.jobs.store import JobStore
from services.lenses import groupings, reductions
from services.lenses.raw import pca_features, with_method
from services.lenses.reductions import Pca, PcaSettings
from services.lenses.search import choose, run_search

PCA_BODY = {"session_id": SESSION, "name": "pca", "reduction": "pca", "components": 5, "k": 2, "workers": 1}


def _run(client: TestClient, started: Any, job: Any) -> Dict[str, Any]:  # noqa: F811
    """Run a job a route has just submitted, here, as the worker would."""
    assert started.status_code == 202, started.text
    store: JobStore = client.app.state.jobs.store  # type: ignore[attr-defined]
    job_id = started.json()["job_id"]
    result: Dict[str, Any] = job(store.load(job_id).params, JobContext(store, job_id))
    return result


def _search(root: Path, params: Dict[str, Any]) -> Dict[str, Any]:
    store = JobStore(root / "_jobs")
    full = {"session_id": SESSION, "workers": 1, "draws": 1, **params}
    return run_search(full, JobContext(store, store.submit("lens_search", "cpu", full, created_by="test").id))


def test_the_comparisons_pca_is_the_reductions_own_and_the_approximate_one_stays_callable() -> None:
    from sklearn.decomposition import PCA
    from sklearn.preprocessing import StandardScaler

    rng = np.random.default_rng(0)
    train, test = rng.normal(size=(520, 600)).astype(np.float32), rng.normal(size=(30, 600)).astype(np.float32)
    tr, te = pca_features(train, test, seed=1, components=10)
    fitted = Pca.fit(train, PcaSettings(components=10), 99)
    assert np.array_equal(tr, fitted.embedding) and np.array_equal(te, fitted.place(test))
    assert np.array_equal(pca_features(train, test, seed=2, components=10)[0], tr)  # no seed in it

    old_tr, old_te = pca_features(train, test, seed=1, components=10, method="approximate")
    scaler = StandardScaler().fit(train)
    pca = PCA(n_components=10, random_state=1).fit(scaler.transform(train))  # what the comparison did before
    assert np.array_equal(old_tr, pca.transform(scaler.transform(train)).astype(np.float32))
    assert np.array_equal(old_te, pca.transform(scaler.transform(test)).astype(np.float32))
    # at a lens's size scikit-learn's own choice draws random numbers: another seed, other components
    other = pca_features(train, test, seed=2, components=10, method="approximate")[0]
    assert not np.allclose(old_tr, other, atol=1e-3)


def test_records_name_the_pca_under_their_raw_space_lines_and_older_ones_read_as_approximate(
        client: TestClient) -> None:  # noqa: F811
    from services.lenses.axes import run_axes
    from services.lenses.validate import validate_lens

    assert with_method({"comparison": {}}) == {"raw_pca": "approximate", "comparison": {}}
    assert with_method({"raw_pca": "exact"}) == {"raw_pca": "exact"}

    run_job(client, client.post("/api/lenses", json=BODY).json()["job_id"])
    base = f"/api/sessions/{SESSION}/lenses/synth"
    _run(client, client.post(f"{base}/validate", json={"n_folds": 4, "seeds": 1, "workers": 1}), validate_lens)
    _run(client, client.post(f"{base}/axes", json={"workers": 1}), run_axes)
    for route in ("validation", "marks", "axes"):
        assert client.get(f"{base}/{route}").json()["raw_pca"] == "exact", route

    folder = Path(client.app.state.jobs.store.root).parent / SESSION / "lenses" / "synth"  # type: ignore[attr-defined]
    for name in ("validation.json", "axes.json"):  # as records written before the name existed
        record = json.loads((folder / name).read_text())
        assert record.pop("raw_pca") == "exact"
        (folder / name).write_text(json.dumps(record))
    for route in ("validation", "marks", "axes"):
        assert client.get(f"{base}/{route}").json()["raw_pca"] == "approximate", route


def test_a_lens_with_no_seed_in_it_leaves_agreement_across_seeds_empty(
        client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:  # noqa: F811
    from services.lenses.validate import validate_lens

    run_job(client, client.post("/api/lenses", json=PCA_BODY).json()["job_id"])  # PCA with Ward: nothing is drawn
    run_job(client, client.post("/api/lenses", json={**PCA_BODY, "name": "pk", "grouping": "kmeans"}).json()["job_id"])
    run_job(client, client.post("/api/lenses", json=BODY).json()["job_id"])
    listed = {found["name"]: found["answers"] for found in client.get(f"/api/sessions/{SESSION}/lenses").json()}
    assert listed["pca"]["seeded"] is False and listed["pk"]["seeded"] is True and listed["synth"]["seeded"] is True

    fits: List[int] = []
    original = reductions.fit

    def spy(rows: Any, settings: Any, seed: int) -> Any:
        fits.append(seed)
        return original(rows, settings, seed)

    monkeypatch.setattr(reductions, "fit", spy)
    base = f"/api/sessions/{SESSION}/lenses"
    _run(client, client.post(f"{base}/pca/validate", json={"n_folds": 4, "seeds": 3, "workers": 1}), validate_lens)
    found = client.get(f"{base}/pca/validation").json()
    assert found["seeds"] is None and set(fits) == {42} and len(fits) == 4 * 3  # the folds' fits, and no other seed's
    assert all(entry["seed_ari"] is None for layer in found["layers"].values() for entry in layer.values())
    assert found["layers"]["0"]["2"]["heldout"]["label"]["kappa"] > 0.9

    _run(client, client.post(f"{base}/pk/validate", json={"n_folds": 4, "seeds": 2, "workers": 1}), validate_lens)
    found = client.get(f"{base}/pk/validation").json()
    assert found["seeds"] == 2 and found["layers"]["0"]["2"]["seed_ari"] == 1.0  # k-means draws its starts


def test_a_search_keeps_its_lens_grouping(lake: Path, monkeypatch: pytest.MonkeyPatch) -> None:  # noqa: F811
    build(lake, name="km", grouping="kmeans")
    fitted: List[str] = []
    original = groupings.fit

    def spy(embedding: Any, settings: Any, *args: Any, **kwargs: Any) -> Any:
        fitted.append(settings.grouping)
        return original(embedding, settings, *args, **kwargs)

    monkeypatch.setattr(groupings, "fit", spy)
    result = _search(lake, {"source_lens": "km", "grid": {"n_neighbors": [5, 10], "dimensions": [3], "min_dist": [0.1]}})
    assert result["name"] == "km-tuned"
    # the self-check, every selection fold, the test, the tuned lens's build and its validation
    assert len(fitted) > 20 and set(fitted) == {"kmeans"}
    tuned = lens(lake, "km-tuned")
    assert json.loads((tuned / "lens.json").read_text())["settings"]["grouping"] == "kmeans"
    assert (tuned / "fit" / "cuts.npz").exists() and not (tuned / "fit" / "ward.npz").exists()
    record = json.loads((tuned / "search.json").read_text())
    assert record["grouping"] == {"grouping": "kmeans", "grouping_neighbors": None} and record["raw_pca"] == "exact"
    assert all(winner["k"] == 2 and winner["test"]["ami"] > 0.9 for winner in record["winners"])


def test_tuning_a_pca_lens_searches_its_components(lake: Path) -> None:  # noqa: F811
    build_pca(lake)
    result = _search(lake, {"source_lens": "pca", "grid": {"components": [6, 3]}})
    assert result["name"] == "pca-tuned"
    tuned = lens(lake, "pca-tuned")
    record = json.loads((tuned / "search.json").read_text())
    assert record["grid"] == {"components": [6, 3]}  # the grid as it was read
    assert [(c["reduction"], c["components"]) for c in record["configs"]] == [("pca", 3), ("pca", 6)]
    for winner in record["winners"]:  # both find the two far classes: the tie goes to fewer components
        assert winner["settings"] == {"reduction": "pca", "components": 3} and winner["k"] == 2
        assert winner["test"]["ami"] > 0.9
    manifest = json.loads((tuned / "lens.json").read_text())
    assert manifest["kind"] == "pca" and manifest["settings"]["sources"] == ["tuned"] * 3
    assert manifest["settings"]["per_layer"] == [{"reduction": "pca", "components": 3}] * 3
    assert (tuned / "fit" / "pca_L00.npz").exists() and (tuned / "validation.json").exists()

    def s(ami: float) -> Dict[str, float]:
        return {"ami": ami, "kappa": 0.0, "accuracy": 0.0, "worst_fold": 0.0}

    won, _ = choose({0: {3: s(0.6)}, 1: {3: s(0.6), 2: s(0.5)}}, [PcaSettings(components=50), PcaSettings(components=10)], [0, 1])
    assert won == (1, 3)


def test_a_grid_of_another_reductions_settings_is_refused_with_the_reason(client: TestClient) -> None:  # noqa: F811
    run_job(client, client.post("/api/lenses", json=BODY).json()["job_id"])
    run_job(client, client.post("/api/lenses", json=PCA_BODY).json()["job_id"])
    base = f"/api/sessions/{SESSION}/lenses"
    for name, grid, reason in (("synth", {"components": [5]}, "not searched for a UMAP lens"),
                               ("pca", {"n_neighbors": [5], "dimensions": [3]}, "not searched for a PCA lens"),
                               ("pca", {"components": []}, "the grid is empty"),
                               ("pca", {"components": list(range(2, 80))}, "at most 60"),
                               ("pca", {"components": [1]}, "greater than or equal to 2")):
        refused = client.post(f"{base}/{name}/tune", json={"grid": grid})
        assert refused.status_code == 400 and reason in refused.json()["detail"], (name, grid)
        assert "validation error" not in refused.json()["detail"] and "\n" not in refused.json()["detail"]  # in plain words
    store: JobStore = client.app.state.jobs.store  # type: ignore[attr-defined]
    params = {"session_id": SESSION, "source_lens": "pca", "grid": {"dimensions": [3]}}
    with pytest.raises(ValueError, match="not searched for a PCA lens"):  # in the job too, for a request that skipped the route
        run_search(params, JobContext(store, store.submit("lens_search", "cpu", params, created_by="test").id))

    started = client.post(f"{base}/pca/tune", json={"workers": 1})
    assert started.status_code == 202 and started.json()["name"] == "pca-tuned"
    assert store.load(started.json()["job_id"]).params["grid"] == {"components": [10, 20, 50, 100]}  # PCA's own, to start


def test_the_routes_ask_the_lens_what_it_answers(client: TestClient) -> None:  # noqa: F811
    from api.routers.analysis import _lens
    from services.lenses.massmean import build_mass_mean

    run_job(client, client.post("/api/lenses", json=PCA_BODY).json()["job_id"])
    _run(client, client.post("/api/lenses/mass-mean", json={"session_id": SESSION, "name": "ab-axis", "label_a": "a",
                                                           "label_b": "b"}), build_mass_mean)
    base = f"/api/sessions/{SESSION}/lenses"
    # a PCA lens is read by every job its kind was refused before
    for route in ("validate", "tune", "routes", "axes", "readings", "details"):
        assert client.post(f"{base}/pca/{route}", json={}).status_code == 202, route
    assert _lens(SESSION, "pca")[1].kind == "pca"  # and its cards are written
    # a mass-mean lens is refused where it was, in its own words
    for route, reason in (("validate", "validated when it is built"), ("tune", "no settings to tune"),
                          ("routes", "no expert routes"), ("axes", "a lens with nodes"), ("readings", "GET its readings")):
        refused = client.post(f"{base}/ab-axis/{route}", json={})
        assert refused.status_code == 400 and reason in refused.json()["detail"], route
    with pytest.raises(HTTPException) as no_cards:
        _lens(SESSION, "ab-axis")
    assert no_cards.value.status_code == 400 and "cards are for lenses with nodes" in no_cards.value.detail
    assert client.get(f"{base}/ab-axis/readings").status_code == 200  # it reads any capture with no job
    assert "raw_pca" not in client.get(f"{base}/ab-axis/validation").json()  # no raw-space lines in it


def test_packets_state_a_lens_settings_in_its_own_reductions_words(lake: Path) -> None:  # noqa: F811
    from services.llm.packets import lens_packet, load_evidence

    build(lake)
    build(lake, name="perlayer", sources=["table", "table", "tuned"],
          per_layer=[{"n_neighbors": 5, "dimensions": 3}, {"n_neighbors": 10, "dimensions": 4}, {"n_neighbors": 8, "dimensions": 2}])
    build_pca(lake)
    build_pca(lake, name="pca-layers", sources=["table", "table", "tuned"],
              per_layer=[{"components": 3}, {"components": 4}, {"components": 5}])

    def facts(name: str) -> Dict[str, Any]:
        return {fact["what"]: fact["value"] for fact in lens_packet(load_evidence(SESSION, name)).as_dict()["facts"]}

    umap = facts("synth")  # the names existing cards cite, letter for letter
    assert umap["UMAP neighbours (n_neighbors)"] == 10 and umap["UMAP dimensions"] == 6
    layered = facts("perlayer")
    assert "UMAP neighbours (n_neighbors)" not in layered and "UMAP dimensions" not in layered
    assert layered["L0: UMAP neighbours (set by hand)"] == 5 and layered["L1: UMAP dimensions (set by hand)"] == 4
    assert layered["L2: UMAP neighbours (tuned)"] == 8 and layered["L2: UMAP dimensions (tuned)"] == 2

    pca = facts("pca")
    assert pca["PCA components"] == 5 and not any("UMAP" in what for what in pca)
    layered = facts("pca-layers")
    assert "PCA components" not in layered and not any("UMAP" in what for what in layered)
    assert layered["L0: PCA components (set by hand)"] == 3 and layered["L2: PCA components (tuned)"] == 5


def test_a_node_details_record_carries_its_lens_own_kind(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:  # noqa: F811
    from test_lens_details import FakeWeights, _work_out

    import services.lenses.model_weights as weights

    monkeypatch.setattr(weights, "ModelWeights", FakeWeights)
    run_job(client, client.post("/api/lenses", json=PCA_BODY).json()["job_id"])
    run_job(client, client.post("/api/lenses", json=BODY).json()["job_id"])
    details = _work_out(client, f"/api/sessions/{SESSION}/lenses/pca")
    assert details["kind"] == "pca" and set(details["layers"]["0"]["nodes"]["0"]) == {"neurons", "surface", "routing", "logit_lens"}
    assert _work_out(client, f"/api/sessions/{SESSION}/lenses/synth")["kind"] == "umap"


def test_the_methods_list_gives_each_reductions_search_and_what_a_fit_costs(client: TestClient) -> None:  # noqa: F811
    methods = client.get("/api/lenses/methods").json()
    by = {found["id"]: found for found in methods["reductions"]}
    assert by["pca"]["search"] == {"components": [10, 20, 50, 100]}
    assert by["umap"]["search"] == methods["tuning"]["grid"]  # the form's starting point is a UMAP lens's
    assert by["umap"]["seconds_per_fit"] == methods["tuning"]["seconds_per_fit"]
    assert len(by["pca"]["seconds_per_fit"]) == 2 and by["pca"]["seconds_per_fit"] != by["umap"]["seconds_per_fit"]
