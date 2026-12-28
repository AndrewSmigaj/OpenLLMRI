"""The reductions a lens is built on (DESIGN.md C, LENS-58): UMAP behind the interface exactly as
before, and PCA beside it, exact and the same on every run; a lens's record names its reduction,
records written before it read as UMAP, and a lens says what it can answer (LENS-61).

Each test fits small synthetic layers or builds on the synthetic capture of test_lenses, so no
model, GPU or real data is needed (the old records read are the saved lenses' in the repo).
"""

import json
from pathlib import Path
from typing import Any, Dict

import numpy as np
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from test_lens_api import BODY, client, run_job  # noqa: F401  (client is a fixture)
from test_lens_readout import copy_capture, read
from test_lenses import SESSION, build, labels_of, lake, lens  # noqa: F401  (lake is a fixture)

from api.config import PROJECT_ROOT
from services.jobs.kinds import JobContext
from services.jobs.store import JobStore
from services.lenses import reductions
from services.lenses.reductions import Pca, PcaSettings, UmapSettings
from services.lenses.store import (
    LensManifest,
    PcaLensSettings,
    UmapLensSettings,
    answers,
    lens_settings,
    read_manifest,
    summary,
)
from services.lenses.validate import planted_layers, self_check

ROWS = planted_layers(60, 64, 1)[0]
A_NODE_LENS = {"nodes": True, "flows": True, "places": True, "versions": {"k_max": 40, "levels": True},
               "position": False, "values": None, "supervised": False,
               "seeded": True}  # a UMAP lens's; PCA grouped by Ward has no seed in it


def build_pca(root: Path, name: str = "pca", **params: Any) -> Dict[str, Any]:
    """Run a PCA lens's build in this process, as the worker would."""
    from services.lenses.build import build_lens

    store = JobStore(root / "_jobs")
    full = {"session_id": SESSION, "name": name, "reduction": "pca", "components": 5, "k": 2, "workers": 1, **params}
    job = store.submit("lens_build", "cpu", full, created_by="test")
    return build_lens(full, JobContext(store, job.id))


def test_umap_through_the_interface_is_umap_itself_and_its_saved_layer_reads_back(tmp_path: Path) -> None:
    import joblib
    import umap

    settings = UmapSettings(n_neighbors=10, dimensions=4)
    fitted = reductions.fit(ROWS, settings, 42)
    direct = umap.UMAP(n_components=4, n_neighbors=10, min_dist=0.1, metric="euclidean", random_state=42).fit(ROWS)
    assert np.array_equal(fitted.embedding, np.asarray(direct.embedding_, dtype=np.float32))

    (tmp_path / "fit").mkdir()
    fitted.save(tmp_path, 3)
    assert joblib.load(tmp_path / "fit" / "umap_L03.joblib")._raw_data is None  # saved without its rows
    noisy = ROWS[:4] + np.random.default_rng(1).normal(scale=0.05, size=ROWS[:4].shape).astype(np.float32)
    alone = np.stack([np.asarray(direct.transform(noisy[i:i + 1]), dtype=np.float32)[0] for i in range(4)])
    assert np.array_equal(fitted.place_each(noisy), alone)  # saving left the fitted layer whole
    loaded = reductions.load(tmp_path, 3, settings, ROWS)
    assert np.array_equal(loaded.embedding, fitted.embedding) and np.array_equal(loaded.place_each(noisy), alone)
    with pytest.raises(ValueError, match="changed since the lens was built"):
        reductions.load(tmp_path, 3, settings, ROWS + 1.0)
    assert set(reductions.reduction("umap").libraries()) == {"umap-learn"}
    with pytest.raises(ValueError, match="built with umap-learn 0.0.1"):
        reductions.check_libraries("umap", {"umap-learn": "0.0.1"})


def test_a_pca_layer_is_the_exact_components_of_its_standardized_rows_whatever_the_seed() -> None:
    from sklearn.decomposition import PCA
    from sklearn.preprocessing import StandardScaler

    fitted = Pca.fit(ROWS, PcaSettings(components=5), 42)
    standardized = StandardScaler().fit_transform(ROWS.astype(np.float64))
    by_hand = PCA(n_components=5, svd_solver="full").fit(standardized)
    assert fitted.embedding.dtype == np.float32
    assert np.allclose(fitted.embedding, by_hand.transform(standardized), atol=1e-4)
    assert np.allclose(fitted.share, by_hand.explained_variance_ratio_, atol=1e-6) and fitted.share[0] > fitted.share[4]
    assert np.array_equal(fitted.embedding, Pca.fit(ROWS, PcaSettings(components=5), 7).embedding)  # no chance in it
    assert np.array_equal(fitted.embedding, Pca.fit(ROWS.copy(), PcaSettings(components=5), 42).embedding)
    assert Pca.fit(ROWS[:8], PcaSettings(components=50), 42).embedding.shape == (8, 7)  # fewer items, fewer columns
    assert not Pca.seeded and reductions.reduction("umap").seeded and Pca.libraries() == {}


def test_a_saved_pca_layer_places_an_item_where_its_own_fit_put_it(tmp_path: Path) -> None:
    settings = PcaSettings(components=6)
    fitted = reductions.fit(ROWS, settings, 42)
    (tmp_path / "fit").mkdir()
    fitted.save(tmp_path, 0)
    loaded = reductions.load(tmp_path, 0, settings, ROWS)
    assert np.array_equal(loaded.embedding, fitted.embedding)
    assert np.allclose(loaded.place_each(ROWS[3:4]), fitted.embedding[3:4], atol=1e-5)  # alone
    assert np.allclose(loaded.place(ROWS[::7]), fitted.embedding[::7], atol=1e-5)  # and among others
    with pytest.raises(ValueError, match="changed since the lens was built"):
        reductions.load(tmp_path, 0, settings, ROWS[::-1].copy())


def test_pca_passes_the_builds_own_self_check() -> None:
    check = self_check(100, 64, PcaSettings(components=10), 42)  # small, as CI runs it
    assert check["passed"] and check["planted"]["ari_k5"] >= 0.9 and check["null"]["ami_k5"] <= 0.1


def test_a_pca_build_finds_the_classes_names_its_reduction_and_opens(lake: Path) -> None:  # noqa: F811
    from sklearn.metrics import adjusted_rand_score

    from services.lenses.view import open_lens

    assert build_pca(lake)["n_items"] == 40
    folder = lens(lake, "pca")
    nodes = np.load(folder / "v1" / "assign.npz")["nodes"]
    assert all(adjusted_rand_score(labels_of(folder), nodes[:, layer]) == 1.0 for layer in range(3))
    assert sorted(p.name for p in (folder / "fit").iterdir()) == [
        "embed.npz", "pca_L00.npz", "pca_L01.npz", "pca_L02.npz", "top4.npz", "ward.npz"]
    manifest = read_manifest(folder)
    assert manifest.kind == "pca" and isinstance(manifest.settings, PcaLensSettings)
    assert manifest.settings.model_dump() == {"seed": 42, "grouping": "ward", "grouping_neighbors": None,
                                              "per_layer": None, "sources": None,
                                              "reduction": "pca", "components": 5}
    assert manifest.self_check and manifest.self_check["passed"]
    assert "umap-learn" not in manifest.provenance.libraries and "scikit-learn" in manifest.provenance.libraries
    listed = summary(manifest, folder)
    assert listed["kind"] == "pca" and listed["answers"] == A_NODE_LENS | {"seeded": False}
    view = open_lens(SESSION, "pca")
    assert view.nodes.shape == (40, 3) and (folder / "routes.json").exists()


def test_two_pca_builds_agree_exactly_and_so_do_two_seeds(lake: Path) -> None:  # noqa: F811
    build_pca(lake, "one")
    build_pca(lake, "two")
    build_pca(lake, "other-seed", seed=7)
    first = lens(lake, "one")
    for name in ("two", "other-seed"):
        again = lens(lake, name)
        for file, key in (("fit/embed.npz", "embedding"), ("fit/ward.npz", "trees"), ("fit/pca_L01.npz", "components"),
                          ("v1/assign.npz", "nodes")):
            assert np.array_equal(np.load(first / file)[key], np.load(again / file)[key]), (name, file)


def test_a_pca_lens_has_its_own_settings_per_layer(lake: Path) -> None:  # noqa: F811
    build_pca(lake, "table", per_layer=[{"components": 3}, {"reduction": "pca", "components": 6}, {"components": 4}],
              sources=["table", "table", "form"])
    folder = lens(lake, "table")
    settings = read_manifest(folder).settings
    assert [settings.at(li).width for li in range(3)] == [3, 6, 4] and settings.origin() == "by hand"
    embedding = np.load(folder / "fit" / "embed.npz")["embedding"]
    assert embedding.shape[2] == 6 and not embedding[0, :, 3:].any() and embedding[1, :, 5].any()  # padded to the widest
    assert np.load(folder / "fit" / "pca_L00.npz")["components"].shape == (3, 64)


def test_a_capture_read_through_a_pca_lens_lands_where_the_lens_put_its_own_items(lake: Path) -> None:  # noqa: F811
    from services.lenses.readout import serve_reading

    build_pca(lake)
    folder = lens(lake, "pca")
    read(lake, SESSION, "own", name="pca")
    own = serve_reading(folder, "own")
    assert all(i >= 0 for i in own["in_lens"]) and (np.array(own["nodes"]) == np.load(folder / "v1" / "assign.npz")["nodes"]).all()
    copy_capture(lake, "session_same", noise=0.0)  # the same states under other probe ids: placed, not looked up
    result = read(lake, "session_same", "same", name="pca")
    assert result["n_in_lens"] == 0
    placed = np.load(folder / "readings" / "same" / "read.npz")["embedding"]  # [items, layers, width]
    fitted = np.load(folder / "fit" / "embed.npz")["embedding"]  # [layers, items, width]
    assert np.allclose(placed, fitted.transpose(1, 0, 2), atol=1e-4)
    assert (np.array(serve_reading(folder, "same")["nodes"]) == np.array(own["nodes"])).all()
    assert json.loads((folder / "readings" / "same" / "reading.json").read_text())["provenance"]["libraries"] == {}


def test_records_from_before_reductions_were_named_read_as_umap_and_ward(lake: Path) -> None:  # noqa: F811
    saved = sorted((PROJECT_ROOT / "data" / "lenses").glob("*/*/lens.json"))
    assert saved  # the lenses saved into the repo, all written before this step
    for path in saved:
        record = json.loads(path.read_text(encoding="utf-8"))
        assert "reduction" not in record["settings"]
        manifest = LensManifest.model_validate(record)
        assert manifest.kind == "umap" and isinstance(manifest.settings, UmapLensSettings)
        assert manifest.settings.grouping == "ward" and manifest.settings.at(0).reduction == "umap"
        assert answers(manifest)["nodes"] and answers(manifest)["versions"]["levels"]
    build(lake)  # a UMAP lens built now says so, and reads the same
    written = json.loads((lens(lake) / "lens.json").read_text())
    assert written["kind"] == "umap" and written["settings"]["reduction"] == "umap"
    with pytest.raises(ValidationError, match="a pca lens with umap settings"):
        LensManifest.model_validate(written | {"kind": "pca"})
    axis = LensManifest(name="axis", kind="mass_mean", session_id=SESSION)  # its settings are unused
    assert answers(axis) == {"nodes": False, "flows": False, "places": False, "versions": None, "position": True,
                             "values": None, "supervised": True, "seeded": False}
    assert summary(read_manifest(lens(lake)), lens(lake))["answers"] == A_NODE_LENS


def test_settings_say_their_reduction_and_refuse_anothers() -> None:
    assert isinstance(lens_settings({"n_neighbors": 20}), UmapLensSettings)
    assert reductions.layer_settings({"reduction": "pca", "components": 9, "seed": 3}) == PcaSettings(components=9)
    assert reductions.layer_settings(UmapLensSettings(dimensions=3, seed=5)) == UmapSettings(dimensions=3)
    for mixed in ({"reduction": "pca", "n_neighbors": 20}, {"components": 9}, {"reduction": "pca", "per_layer": [{"dimensions": 3}]}):
        with pytest.raises(ValidationError, match="not a setting of a"):
            lens_settings(mixed)
    with pytest.raises(ValidationError):
        lens_settings({"reduction": "pca", "per_layer": [{"reduction": "umap"}]})  # one reduction for a lens
    with pytest.raises(ValidationError, match="does not match any of the expected tags"):
        lens_settings({"reduction": "tsne"})


def test_the_build_route_takes_todays_request_and_a_tagged_one(client: TestClient) -> None:  # noqa: F811
    started = client.post("/api/lenses", json=BODY)  # no reduction named: a UMAP lens, as before
    assert started.status_code == 202
    run_job(client, started.json()["job_id"])
    asked = client.post("/api/lenses", json={"session_id": SESSION, "name": "pca", "reduction": "pca", "components": 4,
                                             "k": 2, "workers": 1, "created_by": "claude-code"})
    assert asked.status_code == 202
    job = client.get(f"/api/jobs/{asked.json()['job_id']}").json()
    assert job["created_by"] == "claude-code" and job["params"]["reduction"] == "pca" and "created_by" not in job["params"]
    run_job(client, asked.json()["job_id"])
    listed = {found["name"]: found for found in client.get(f"/api/sessions/{SESSION}/lenses").json()}
    assert listed["synth"]["kind"] == "umap" and listed["synth"]["settings"]["reduction"] == "umap"
    assert listed["pca"]["kind"] == "pca" and listed["pca"]["settings"]["components"] == 4
    assert listed["pca"]["answers"]["places"]  # the two differ only in whether a seed matters
    assert listed["synth"]["answers"] == listed["pca"]["answers"] | {"seeded": True}
    assert client.get(f"/api/sessions/{SESSION}/lenses/pca/flows").status_code == 200
    for refused in ({"reduction": "pca", "components": 500}, {"reduction": "pca", "n_neighbors": 15},
                    {"reduction": "tsne"}, {"components": 20}):
        reply = client.post("/api/lenses", json={"session_id": SESSION, "name": "no", **refused})
        assert reply.status_code == 422, refused


def test_the_methods_list_each_reduction_with_its_settings(client: TestClient) -> None:  # noqa: F811
    methods = client.get("/api/lenses/methods").json()
    offered = {found["id"]: found for found in methods["reductions"]}
    assert list(offered) == ["umap", "pca"]
    assert offered["pca"]["settings"] == {"components": {"default": 50, "min": 2, "max": 200}}
    assert offered["pca"]["defaults"] == {"components": 50} and not offered["pca"]["seeded"] and offered["pca"]["reads"]
    assert offered["umap"]["settings"]["n_neighbors"] == {"default": 15, "min": 2, "max": 200}
    assert offered["umap"]["settings"]["metric"]["choices"] == methods["metrics"] and offered["umap"]["seeded"]
    assert methods["defaults"]["reduction"] == "umap" and methods["defaults"]["n_neighbors"] == 15


def test_a_preview_takes_either_reductions_settings(lake: Path) -> None:  # noqa: F811
    from test_lens_preview import preview

    build_pca(lake, components=4)
    found = preview(lake, layer=1, k=2, settings={"reduction": "pca", "components": 4})
    assert found["settings"] == {"reduction": "pca", "components": 4}
    assert found["nodes"] == np.load(lens(lake, "pca") / "v1" / "assign.npz")["nodes"][:, 1].tolist()  # a build's layer
