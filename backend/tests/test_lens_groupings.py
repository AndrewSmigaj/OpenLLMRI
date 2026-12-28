"""The groupings a lens cuts its layers into nodes with (DESIGN.md C, LENS-58): Ward behind the
interface exactly as before, spectral and k-means beside it; a lens keeps what makes a new k a new
version with no refit, tree or no tree; and it says what its grouping answers (LENS-61).

Each test groups a small synthetic layer or builds on the synthetic capture of test_lenses, so no
model, GPU or real data is needed (the old records read are the saved lenses' in the repo).
"""

from pathlib import Path
from typing import Any, List

import numpy as np
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from test_lens_api import BODY, client, run_job  # noqa: F401  (client is a fixture)
from test_lens_preview import SETTINGS, preview
from test_lens_reductions import build_pca
from test_lenses import SESSION, build, labels_of, lake, lens  # noqa: F401  (lake is a fixture)

from api.config import PROJECT_ROOT
from services.jobs.kinds import JobContext
from services.jobs.store import JobStore
from services.lenses import groupings, reductions
from services.lenses.groupings import (
    WARD,
    GroupingSettings,
    Ward,
    by_first_appearance,
    grouping_settings,
)
from services.lenses.reductions import Pca, PcaSettings, UmapSettings
from services.lenses.store import (
    LensManifest,
    UmapLensSettings,
    answers,
    lens_settings,
    read_manifest,
)
from services.lenses.validate import planted_layers, self_check
from services.lenses.versions import new_version, resolve_k

PLANTED, CLASSES = planted_layers(100, 64, 1)[:2]  # 100 items in five planted classes
EMBEDDING = Pca.fit(PLANTED, PcaSettings(components=8), 0).embedding
NAMES = ["ward", "spectral", "kmeans"]


def test_ward_through_the_interface_is_scipys_tree_and_its_cuts() -> None:
    from scipy.cluster.hierarchy import fcluster, linkage

    ward = groupings.fit(EMBEDDING, WARD, 42)
    tree = linkage(EMBEDDING, "ward")
    assert isinstance(ward, Ward) and ward.k_max == 100  # any k, whatever was asked for
    assert np.array_equal(ward.tree, tree) and np.array_equal(ward.kept(), tree)
    for k in (1, 2, 5, 37, 100):
        assert np.array_equal(ward.cut(k), by_first_appearance(fcluster(tree, t=k, criterion="maxclust")))
        assert ward.cut(k).dtype == np.int16
    assert by_first_appearance(np.array([7, 7, 2, 7, 9, 2])).tolist() == [0, 0, 1, 0, 2, 1]
    with pytest.raises(ValueError, match="between 1 and 100"):
        ward.cut(101)


@pytest.mark.parametrize("name", NAMES)
def test_every_k_from_1_to_20_gives_k_groups_numbered_by_first_appearance(name: str) -> None:
    from sklearn.metrics import adjusted_rand_score

    grouped = groupings.fit(EMBEDDING, GroupingSettings(grouping=name), 42)
    for k in range(1, 21):
        cut = grouped.cut(k)
        firsts = [int(np.flatnonzero(cut == node)[0]) for node in range(k)]  # fails unless all k nodes exist
        assert firsts == sorted(firsts) and int(cut.max()) == k - 1, (name, k)
    assert adjusted_rand_score(CLASSES, grouped.cut(5)) == 1.0  # the planted classes
    if name != "ward":
        assert grouped.k_max == 20 and grouped.tree is None and grouped.kept().shape == (20, 100)
        with pytest.raises(ValueError, match="between 1 and 20"):
            grouped.cut(21)


def test_spectrals_cut_at_k_does_not_depend_on_the_largest_k_asked_for() -> None:
    spectral = GroupingSettings(grouping="spectral")
    wide, narrow, again = (groupings.fit(EMBEDDING, spectral, 42, k_max) for k_max in (20, 5, 20))
    assert narrow.k_max == 5
    for k in (2, 3, 5):
        assert np.array_equal(wide.cut(k), narrow.cut(k)) and np.array_equal(wide.cut(k), again.cut(k))
    kmeans = GroupingSettings(grouping="kmeans")
    assert np.array_equal(groupings.fit(EMBEDDING, kmeans, 42).cut(7), groupings.fit(EMBEDDING, kmeans, 42, 7).cut(7))


@pytest.mark.parametrize("name", NAMES)
@pytest.mark.parametrize("settings", [UmapSettings(n_neighbors=15, dimensions=6), PcaSettings(components=10)],
                         ids=["umap", "pca"])
def test_all_six_kinds_of_lens_pass_the_builds_own_self_check(settings: Any, name: str) -> None:
    check = self_check(100, 64, settings, 42, GroupingSettings(grouping=name))  # small, as CI runs it
    assert check["passed"] and check["planted"]["ari_k5"] >= 0.9 and check["null"]["ami_k5"] <= 0.1
    assert isinstance(check["planted"]["levels"], list) and (name == "ward" or check["planted"]["levels"] == [])


def test_a_lens_without_a_tree_keeps_its_cuts_and_names_its_grouping(lake: Path) -> None:  # noqa: F811
    from sklearn.metrics import adjusted_rand_score

    build(lake)
    assert {"ward.npz", "cuts.npz"} & {p.name for p in (lens(lake) / "fit").iterdir()} == {"ward.npz"}
    assert answers(read_manifest(lens(lake)))["versions"] == {"k_max": 40, "levels": True}
    for name in ("kmeans", "spectral", "pca-kmeans"):
        if name == "pca-kmeans":
            build_pca(lake, name=name, grouping="kmeans")
        else:
            build(lake, name=name, grouping=name)
        folder = lens(lake, name)
        assert {"ward.npz", "cuts.npz"} & {p.name for p in (folder / "fit").iterdir()} == {"cuts.npz"}
        cuts = np.load(folder / "fit" / "cuts.npz")["cuts"]
        assert cuts.shape == (3, 20, 40) and cuts.dtype == np.int16  # layers by k by items
        nodes = np.load(folder / "v1" / "assign.npz")["nodes"]
        assert np.array_equal(nodes, cuts[:, 1, :].T)  # v1 is the saved cut at its k
        assert all(adjusted_rand_score(labels_of(folder), nodes[:, layer]) == 1.0 for layer in range(3))
        manifest = read_manifest(folder)
        grouping = name.split("-")[-1]
        assert manifest.settings.grouping == grouping
        assert manifest.settings.grouping_neighbors == (15 if grouping == "spectral" else None)
        assert manifest.kind == ("pca" if name.startswith("pca") else "umap") and manifest.self_check
        assert all(found["levels"] == [] and found["silhouette"] == 2 and found["elbow"] >= 2
                   for found in manifest.suggestions.values())  # the suggestions keep their shape
        assert answers(manifest)["versions"] == {"k_max": 20, "levels": False}
        embedding = np.load(folder / "fit" / "embed.npz")["embedding"][0]
        assert np.array_equal(groupings.fit(embedding, manifest.settings, 42).kept(), cuts[0])  # one seed, one answer


def test_a_new_k_is_a_new_version_with_no_refit_and_no_tree(lake: Path, monkeypatch: pytest.MonkeyPatch) -> None:  # noqa: F811
    build(lake, name="km", grouping="kmeans")
    folder = lens(lake, "km")
    cuts = np.load(folder / "fit" / "cuts.npz")["cuts"]
    suggestions = read_manifest(folder).suggestions

    def refuse(*args: Any, **kwargs: Any) -> Any:
        raise AssertionError("a new version must not fit anything")

    for module, function in ((groupings, "fit"), (groupings, "kmeans_labels"), (reductions, "fit")):
        monkeypatch.setattr(module, function, refuse)
    record = new_version(folder, [2, 3, 20], ["manual"] * 3)
    nodes = np.load(folder / record.version / "assign.npz")["nodes"]
    assert record.version == "v2" and all(np.array_equal(nodes[:, li], cuts[li, k - 1]) for li, k in enumerate([2, 3, 20]))
    with pytest.raises(ValueError, match="k 21 is above 20: a K-means grouping has no tree"):
        new_version(folder, [2, 3, 21], ["manual"] * 3)
    with pytest.raises(ValueError, match="2 values of k for 3 layers"):
        new_version(folder, [2, 3], ["manual"] * 2)
    with pytest.raises(ValueError, match="a K-means grouping has none"):
        resolve_k([0, 1, 2], suggestions, k_auto="levels", grouping="kmeans")
    assert resolve_k([0, 1, 2], suggestions, k_auto="silhouette", grouping="kmeans") == ([2, 2, 2], ["auto:silhouette"] * 3)
    assert resolve_k([0, 1, 2], suggestions, k_auto="levels")[1][0].startswith("auto:")  # Ward's request, as before


def test_the_routes_take_a_grouping_and_refuse_what_it_cannot_answer(client: TestClient) -> None:  # noqa: F811
    asked = client.post("/api/lenses", json={**BODY, "name": "km", "grouping": "kmeans"})
    assert asked.status_code == 202
    assert client.get(f"/api/jobs/{asked.json()['job_id']}").json()["params"]["grouping"] == "kmeans"
    run_job(client, asked.json()["job_id"])
    base = f"/api/sessions/{SESSION}/lenses/km"
    listed = client.get(f"/api/sessions/{SESSION}/lenses").json()[0]
    assert listed["settings"]["grouping"] == "kmeans" and listed["answers"]["versions"] == {"k_max": 20, "levels": False}
    assert client.get(f"{base}/flows").status_code == 200
    made = client.post(f"{base}/versions", json={"k": 3})
    assert made.status_code == 200 and made.json()["k_per_layer"] == [3, 3, 3]
    assert client.post(f"{base}/versions", json={"k_auto": "elbow"}).status_code == 200
    no_levels = client.post(f"{base}/versions", json={"k_auto": "levels"})
    assert no_levels.status_code == 400 and "merge tree" in no_levels.json()["detail"]
    too_fine = client.post(f"{base}/versions", json={"k": 21})
    assert too_fine.status_code == 400 and "above 20" in too_fine.json()["detail"]
    for refused in ({"grouping": "kmeans", "k_auto": "levels"}, {"grouping": "spectral", "k": 21},
                    {"grouping": "kmeans", "k_per_layer": [2, 2, 30]}, {"grouping": "kmeans", "grouping_neighbors": 15},
                    {"grouping_neighbors": 15}, {"grouping": "spectral", "grouping_neighbors": 1}, {"grouping": "dbscan"}):
        reply = client.post("/api/lenses", json={**BODY, "name": "no", **refused})
        assert reply.status_code == 422, refused
    not_ward = client.post(f"{base}/tune", json={"workers": 1})  # a search keeps its lens's grouping: Ward's only, so far
    assert not_ward.status_code == 400 and "K-means" in not_ward.json()["detail"]


def test_a_lens_without_a_tree_is_validated_on_its_own_grouping(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:  # noqa: F811
    from services.lenses.validate import validate_lens

    run_job(client, client.post("/api/lenses", json={**BODY, "name": "km", "grouping": "kmeans"}).json()["job_id"])
    base = f"/api/sessions/{SESSION}/lenses/km"
    started = client.post(f"{base}/validate", json={"n_folds": 4, "seeds": 2, "workers": 1})
    assert started.status_code == 202
    fitted: List[str] = []
    original = groupings.fit

    def spy(embedding: Any, settings: GroupingSettings, *args: Any, **kwargs: Any) -> Any:
        fitted.append(settings.grouping)
        return original(embedding, settings, *args, **kwargs)

    monkeypatch.setattr(groupings, "fit", spy)
    store: JobStore = client.app.state.jobs.store  # type: ignore[attr-defined]
    validate_lens(store.load(started.json()["job_id"]).params, JobContext(store, started.json()["job_id"]))
    assert fitted and set(fitted) == {"kmeans"}  # the lens's own layer, each other seed and every fold
    result = client.get(f"{base}/validation").json()
    assert result["layers"]["0"]["2"]["heldout"]["label"]["kappa"] > 0.9
    assert result["layers"]["0"]["2"]["seed_ari"] == 1.0  # two far classes: every seed finds them
    assert set(result["comparison"]["0"]) >= {"raw_ward", "raw_spectral", "ceiling"}


def test_a_preview_takes_a_grouping_and_equals_a_builds_layer(lake: Path) -> None:  # noqa: F811
    build(lake, name="km", grouping="kmeans", **SETTINGS)
    found = preview(lake, layer=1, grouping="kmeans")
    assert (found["grouping"], found["grouping_neighbors"]) == ("kmeans", None)
    assert found["nodes"] == np.load(lens(lake, "km") / "v1" / "assign.npz")["nodes"][:, 1].tolist()
    assert preview(lake)["grouping"] == "ward"  # today's request
    spectral = preview(lake, grouping="spectral", grouping_neighbors=8, held_out=True,
                       holdout={"family_field": None, "test_share": 0.2})
    assert spectral["grouping_neighbors"] == 8 and spectral["heldout"]["2"]["label"]["ami"] > 0.9
    with pytest.raises(ValidationError, match="k 21 is above 20"):
        preview(lake, grouping="kmeans", k=21)


def test_settings_name_the_grouping_and_refuse_neighbours_without_a_graph() -> None:
    assert (lens_settings({}).grouping, lens_settings({}).grouping_neighbors) == ("ward", None)
    assert lens_settings({"grouping": "spectral"}).grouping_neighbors == 15  # recorded, not left to a default
    assert lens_settings({"reduction": "pca", "grouping": "spectral", "grouping_neighbors": 30}).grouping_neighbors == 30
    for stray in ({"grouping": "kmeans", "grouping_neighbors": 15}, {"grouping_neighbors": 15}):
        with pytest.raises(ValidationError, match="has no graph"):
            lens_settings(stray)
    with pytest.raises(ValidationError):
        lens_settings({"grouping": "dbscan"})
    assert grouping_settings(UmapLensSettings(grouping="spectral", seed=3)) == GroupingSettings(
        grouping="spectral", grouping_neighbors=15)
    assert grouping_settings({"grouping": "kmeans", "k": 4, "name": "x"}) == GroupingSettings(grouping="kmeans")
    records = sorted((PROJECT_ROOT / "data" / "lenses").glob("*/*/lens.json"))
    assert records
    for path in records:  # records from before the word could differ: Ward, with a tree
        manifest = LensManifest.model_validate_json(path.read_text(encoding="utf-8"))
        assert (manifest.settings.grouping, manifest.settings.grouping_neighbors) == ("ward", None)
        if manifest.kind != "mass_mean":
            assert answers(manifest)["versions"] == {"k_max": manifest.n_items, "levels": True}


def test_the_methods_list_each_grouping_with_what_it_needs(client: TestClient) -> None:  # noqa: F811
    methods = client.get("/api/lenses/methods").json()
    offered = {found["id"]: found for found in methods["groupings"]}
    assert list(offered) == NAMES and all(found["label"] and found["note"] for found in offered.values())
    assert offered["ward"]["tree"] and not offered["ward"]["seeded"] and offered["ward"]["k_max"] is None
    assert offered["ward"]["settings"] == {} == offered["kmeans"]["settings"]
    assert offered["spectral"]["settings"] == {"grouping_neighbors": {"default": 15, "min": 2, "max": 200}}
    assert all(not offered[name]["tree"] and offered[name]["seeded"] and offered[name]["k_max"] == 20
               for name in ("spectral", "kmeans"))
    assert methods["defaults"]["grouping"] == "ward"


def test_the_raw_space_comparisons_groupings_are_the_recipe_written_out() -> None:
    """Stored validations hold these numbers: the same eigenvector count (no more than the largest
    k asked for) and k-means' own numbering, as before the groupings had a module."""
    from scipy.cluster.hierarchy import fcluster, linkage
    from sklearn.cluster import KMeans
    from sklearn.manifold import spectral_embedding
    from sklearn.neighbors import kneighbors_graph

    from services.lenses.raw import spectral_cuts, ward_cuts

    ks = [2, 3, 5]
    graph = kneighbors_graph(EMBEDDING, n_neighbors=15, include_self=False)
    vectors = spectral_embedding(0.5 * (graph + graph.T), n_components=5, drop_first=False, random_state=7)
    found = spectral_cuts(EMBEDDING, ks, 15, 7)
    tree = linkage(EMBEDDING, "ward")
    for k in ks:
        assert np.array_equal(found[k], KMeans(n_clusters=k, n_init=10, random_state=7).fit_predict(vectors[:, :k]))
        assert np.array_equal(ward_cuts(EMBEDDING, ks)[k], by_first_appearance(fcluster(tree, t=k, criterion="maxclust")))
