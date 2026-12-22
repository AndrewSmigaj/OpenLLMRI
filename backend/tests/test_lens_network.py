"""The network of latent space (DESIGN.md C7, E8), on planted nodes: two streams that merge and one
that splits give their pipelines with their members, and the merge is a hub and a meeting that
name both; an uneven merge is a meeting the hub rule misses; random nodes have no pipeline; a
stream's members are read against a planted expert pipeline; and the route serves a built lens's
network."""

from typing import Any, List, Optional

import numpy as np
from test_lens_api import client, run_job  # noqa: F401  (client is a fixture)
from test_lens_routes import routing
from test_lenses import SESSION

from services.lenses.network import compute_network, onehot
from services.lenses.routes import expert_pipelines
from services.lenses.view import LensView

LAYERS = 10
MERGE = 6  # the layer where the streams merge and the third splits
A, B, C_STAY, C_LEAVE = 60, 60, 55, 35  # stream a, stream b, and the two branches of stream c
N = A + B + C_STAY + C_LEAVE


def planted_nodes() -> np.ndarray:  # type: ignore[type-arg]
    """Streams a and b sit in nodes 1 and 2, then meet in node 0; stream c sits in node 3, then
    parts into nodes 4 and 5."""
    nodes = np.zeros((N, LAYERS), dtype=np.int16)
    nodes[:A, :MERGE], nodes[A:A + B, :MERGE], nodes[A + B:, :MERGE] = 1, 2, 3
    nodes[A + B:A + B + C_STAY, MERGE:], nodes[A + B + C_STAY:, MERGE:] = 4, 5
    return nodes


def view(nodes: np.ndarray, experts: Optional[np.ndarray] = None, weights: Optional[np.ndarray] = None) -> LensView:  # type: ignore[type-arg]
    n = nodes.shape[0]
    stream = ["a"] * A + ["b"] * B + ["c"] * (n - A - B)
    items: List[Any] = [{"probe_id": f"p{i:03d}", "label": stream[i], "input_text": f"text {i}", "categories": {}}
                        for i in range(n)]
    if experts is None or weights is None:
        experts, weights = routing(n, 0)
    return LensView(session_id="s", name="network", legacy=False, version="v1", layers=list(range(LAYERS)), items=items,
                    nodes=nodes.astype(np.int16), experts=experts.astype(np.int16), weights=weights.astype(np.float32))


def test_two_streams_that_merge_and_one_that_splits_give_their_pipelines_and_the_hub() -> None:
    network = compute_network(view(planted_nodes()))
    chains = {tuple(p["nodes"]): p for p in network["pipelines"]}
    a, b = chains[(1,) * MERGE + (0,) * (LAYERS - MERGE)], chains[(2,) * MERGE + (0,) * (LAYERS - MERGE)]
    stayed, left = chains[(3,) * MERGE + (4,) * (LAYERS - MERGE)], chains[(5,) * (LAYERS - MERGE)]
    assert len(network["pipelines"]) == 4  # the shared end of a and b is no pipeline of its own
    assert (a["members"], b["members"], stayed["members"], left["members"]) == (A, B, C_STAY, C_LEAVE)
    assert a["member_ids"] == [f"p{i:03d}" for i in range(A)] and a["makeup"]["label"] == {"a": A}
    assert all(p["replicated"] for p in network["pipelines"])
    assert left["layers"][0] == MERGE and left["before"] == [{"layer": MERGE - 1, "node": 3, "share": 1.0}]
    assert [p["id"] for p in network["pipelines"]] == ["CP1", "CP2", "CP3", "CP4"]
    assert len(network["hubs"]) == 1  # a node fed by one node is no hub, however many items it takes
    hub = network["hubs"][0]
    assert (hub["id"], hub["layer"], hub["node"], hub["items"]) == ("CH1", MERGE, 0, A + B)
    assert abs(hub["sources"] - 2.0) < 1e-6 and {f["node"] for f in hub["from"]} == {1, 2}
    assert sorted((p["id"], p["items"], p["from"]) for p in hub["pipelines"]) == [(a["id"], A, 1), (b["id"], B, 2)]
    # the same node is the one meeting: the split of stream c is a parting, not a meeting
    assert [(m["id"], m["layer"], m["node"], m["items"], m["hub"]) for m in network["meetings"]] == [("CM1", MERGE, 0, A + B, "CH1")]
    assert network["meetings"][0]["pipelines"] == hub["pipelines"]


def test_an_uneven_merge_is_a_meeting_the_hub_rule_misses() -> None:
    big, small = 120, 40  # three parts in four from one node: fewer than two effective sources
    nodes = np.zeros((big + small, LAYERS), dtype=np.int16)
    nodes[:big, :MERGE], nodes[big:, :MERGE] = 1, 2
    network = compute_network(view(nodes))
    assert network["hubs"] == []
    (meeting,) = network["meetings"]
    assert (meeting["id"], meeting["layer"], meeting["node"], meeting["items"], meeting["hub"]) == ("CM1", MERGE, 0, big + small, None)
    assert sorted((p["items"], p["from"]) for p in meeting["pipelines"]) == [(small, 2), (big, 1)]


def test_random_nodes_have_no_pipeline_and_a_layer_wide_node_is_one() -> None:
    rng = np.random.default_rng(1)
    assert compute_network(view(rng.integers(0, 8, size=(300, LAYERS))))["pipelines"] == []
    trunk = compute_network(view(np.zeros((120, LAYERS), dtype=int)))
    assert [(p["members"], len(p["layers"])) for p in trunk["pipelines"]] == [(120, LAYERS)]
    assert trunk["hubs"] == [] and trunk["meetings"] == []


def test_a_pipelines_members_are_read_against_the_expert_pipelines() -> None:
    kept = {i: {layer: 7 for layer in range(LAYERS)} for i in range(A)}  # stream a keeps expert 7 throughout
    experts, weights = routing(N, 3, kept)
    planted = view(planted_nodes(), experts, weights)
    found = expert_pipelines(planted)
    assert [p["experts"] for p in found] == [[7] * LAYERS]
    keeping = {int(m[1:]) for m in found[0]["member_ids"]}
    network = compute_network(planted, found)
    assert network["expert_pipelines"] == [{"id": "P1", "members": len(keeping), "share": round(len(keeping) / N, 3)}]
    by_first = {p["nodes"][0]: p for p in network["pipelines"]}
    for first, members in ((1, range(A)), (2, range(A, A + B))):  # stream a, then stream b
        count = len(keeping & set(members))
        assert by_first[first]["experts"] == [{"id": "P1", "members": count, "share": round(count / len(members), 3)}]
    assert by_first[1]["experts"][0]["share"] == 1.0 and by_first[2]["experts"][0]["share"] < 0.1
    assert all(p["experts"] == [] for p in compute_network(planted)["pipelines"])  # nothing to read against


def test_the_one_hot_array_marks_each_items_node() -> None:
    grid = onehot(np.array([[0, 2], [1, 1]]))
    assert grid.shape == (2, 2, 3) and grid.sum() == 4 and grid[0, 1, 2] == 1 and grid[1, 0, 1] == 1


def test_the_network_is_served_for_a_built_lens(client: Any) -> None:  # noqa: F811
    built = client.post("/api/lenses", json={"session_id": SESSION, "name": "synth", "n_neighbors": 10, "k": 2,
                                              "workers": 1})
    run_job(client, built.json()["job_id"])
    served = client.get(f"/api/sessions/{SESSION}/lenses/synth/network")
    assert served.status_code == 200
    body = served.json()
    assert body["version"] == "v1" and body["n_items"] == 40 and body["rules"]["min_length"] == 3
    routes = client.get(f"/api/sessions/{SESSION}/lenses/synth/routes").json()
    assert [e["id"] for e in body["expert_pipelines"]] == [p["id"] for p in routes["pipelines"]]
    for pipeline in body["pipelines"]:
        assert pipeline["id"].startswith("CP") and len(pipeline["nodes"]) == len(pipeline["layers"])
        assert len(pipeline["member_ids"]) == pipeline["members"] >= body["min_items"]
        assert [e["id"] for e in pipeline["experts"]] == [p["id"] for p in routes["pipelines"]]
    assert client.get(f"/api/sessions/{SESSION}/lenses/synth/network", params={"version": "v9"}).status_code == 404
    assert client.get(f"/api/sessions/{SESSION}/lenses/nope/network").status_code == 404
