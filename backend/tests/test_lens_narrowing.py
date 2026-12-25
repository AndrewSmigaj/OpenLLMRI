"""A lens's view narrowed to chosen values (`keep`): which items are kept, and the flows, the
fingerprint and the members answered for them, on a made-up lens small enough to count by hand.

Six items over two layers (3 and 4). The birds are p0 and p1; every count below is theirs unless a
test says otherwise."""

import json
from pathlib import Path
from typing import Any, Dict, List

import numpy as np
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from api.routers import lenses
from services.lenses.experts import expert_order, fingerprint, population
from services.lenses.flows import (
    axes_of,
    axes_of_items,
    cluster_flows,
    expert_flows,
    members,
    weighted_expert_flows,
)
from services.lenses.view import LensView, narrowed, parse_keep

CASES = json.loads((Path(__file__).resolve().parents[2] / "docs" / "testing" / "cases" / "keep-rule.json").read_text())

OUTPUTS = [("yes", "warm"), ("no", "cold"), ("yes", "warm"), ("no", "cold"), ("yes", "cold"), (None, None)]
NODES = [[0, 1], [0, 0], [1, 1], [1, 0], [0, 1], [1, 1]]
EXPERTS = [[[5, 1, 2, 3], [9, 8, 1, 2]],
           [[5, 2, 1, 3], [8, 9, 1, 2]],
           [[7, 5, 1, 2], [9, 8, 2, 1]],
           [[7, 1, 5, 2], [8, 9, 2, 1]],
           [[5, 7, 1, 2], [9, 1, 8, 2]],
           [[7, 5, 2, 1], [8, 2, 9, 1]]]
USUAL, P1 = [0.4, 0.3, 0.2, 0.1], [0.7, 0.1, 0.1, 0.1]  # each item's four weights at both layers


def view_of(items: List[Dict[str, Any]]) -> LensView:
    rows = [dict(item, output_category=category, output_categories={"tone": tone} if tone else {})
            for item, (category, tone) in zip(items, OUTPUTS)]
    weights = np.array([[P1 if i == 1 else USUAL] * 2 for i in range(len(rows))], dtype=np.float32)
    return LensView(session_id="s", name="made-up", legacy=False, version="v1", layers=[3, 4], items=rows,
                    nodes=np.array(NODES, dtype=np.int16), experts=np.array(EXPERTS, dtype=np.int16), weights=weights)


@pytest.fixture
def whole() -> LensView:
    return view_of(CASES["items"])


def birds(view: LensView) -> LensView:
    return narrowed(view, {"label": ["bird"]})


def by_id(found: List[Dict[str, Any]]) -> Dict[str, Dict[str, Any]]:
    return {node["id"]: node for node in found}


def test_the_shared_cases_read_and_keep_as_the_app_does(whole: LensView) -> None:
    assert axes_of_items(CASES["items"]) == CASES["axes"]
    for case in CASES["cases"]:
        assert parse_keep(case["text"]) == case["keep"], case["name"]
        view = narrowed(whole, parse_keep(case["text"]))
        assert (view.narrowing.keep if view.narrowing else {}) == case["valid"], case["name"]
        assert [item["probe_id"] for item in view.items] == case["kept"], case["name"]
        assert len(view.nodes) == len(view.experts) == len(view.weights) == len(case["kept"]), case["name"]
        assert (view is whole) == (not case["valid"]), case["name"]  # nothing of the lens's chosen: the view itself


def test_a_narrowed_view_keeps_the_whole_lenss_axes_and_item_count(whole: LensView) -> None:
    view = birds(whole)
    assert axes_of(view) == axes_of(whole) == CASES["axes"]
    assert view.narrowing is not None and len(view.narrowing.whole.items) == 6 and whole.narrowing is None
    assert len(whole.items) == 6 and whole.nodes.shape == (6, 2)  # the whole view is not touched


def test_cluster_flows_count_the_kept_items(whole: LensView) -> None:
    flows = cluster_flows(birds(whole))
    assert flows["axes"] == CASES["axes"] and flows["layers"] == [3, 4]
    nodes = by_id(flows["nodes"])
    assert {name: node["count"] for name, node in nodes.items()} == {"L3C0": 2, "L4C0": 1, "L4C1": 1}  # no L3C1
    assert nodes["L3C0"]["counts"] == {"label": {"bird": 2}, "diet": {"carnivore": 1, "herbivore": 1},
                                       "legs": {"2": 2}, "note": {}}
    assert [(link["source"], link["target"], link["count"]) for link in flows["links"]] == [
        ("L3C0", "L4C0", 1), ("L3C0", "L4C1", 1)]
    assert flows["assignments"] == {"p0": {"3": 0, "4": 1}, "p1": {"3": 0, "4": 0}}
    assert flows["output_of"] == {"p0": "yes", "p1": "no"}
    assert cluster_flows(whole)["nodes"][0]["count"] == 3  # L3C0 holds p0, p1 and p4 in the whole lens


def test_the_output_column_is_the_kept_items_and_keeps_its_axes(whole: LensView) -> None:
    column = cluster_flows(birds(whole))["output"]
    assert column["axes"] == {"tone": ["cold", "warm"]}
    assert [(node["id"], node["count"], node["output_counts"]) for node in column["nodes"]] == [
        ("Generated:no", 1, {"tone": {"cold": 1}}), ("Generated:yes", 1, {"tone": {"warm": 1}})]
    assert [(link["source"], link["target"], link["count"]) for link in column["links"]] == [
        ("L4C0", "Generated:no", 1), ("L4C1", "Generated:yes", 1)]
    # the mammals answer yes and no, both cold: the make-up on an axis the column is not grouped by
    mammals = cluster_flows(narrowed(whole, {"label": ["mammal"]}))["output"]
    assert [node["output_counts"] for node in mammals["nodes"]] == [{"tone": {"cold": 1}}, {"tone": {"cold": 1}}]
    # grouped by an output axis: the whole lens draws every value, a narrowed view the values its items reach
    assert [node["id"] for node in cluster_flows(whole, ["tone"])["output"]["nodes"]] == ["Generated:cold", "Generated:warm"]
    fish = cluster_flows(narrowed(whole, {"label": ["fish"]}), ["tone"])["output"]
    assert [(node["id"], node["count"]) for node in fish["nodes"]] == [("Generated:warm", 1)]
    # the kept item has no output: the lens's column stays, empty
    legless = narrowed(whole, {"legs": ["0"]})
    assert cluster_flows(legless)["output"] == {"axes": {"tone": ["cold", "warm"]}, "nodes": [], "links": []}
    assert weighted_expert_flows(legless)["output"] == {"axes": {"tone": ["cold", "warm"]}, "nodes": [], "links": []}


def test_expert_flows_at_one_rank_give_the_kept_items_mean_weight(whole: LensView) -> None:
    flows = expert_flows(birds(whole), 1)
    nodes = by_id(flows["nodes"])
    assert {name: (node["count"], node["weight"]) for name, node in nodes.items()} == {
        "L3E5": (2, 0.55), "L4E8": (1, 0.7), "L4E9": (1, 0.4)}  # (0.4 + 0.7) / 2; no L3E7
    assert [(link["source"], link["target"], link["count"]) for link in flows["links"]] == [
        ("L3E5", "L4E8", 1), ("L3E5", "L4E9", 1)]
    assert flows["assignments"] == {"p0": {"3": 5, "4": 9}, "p1": {"3": 5, "4": 8}}
    assert by_id(expert_flows(whole, 1)["nodes"])["L3E5"]["weight"] == 0.5  # p0, p1 and p4: (0.4 + 0.7 + 0.4) / 3


def test_all_four_ranks_weigh_the_kept_items(whole: LensView) -> None:
    flows = weighted_expert_flows(birds(whole))
    nodes = by_id(flows["nodes"])
    assert {name: node["count"] for name, node in nodes.items()} == {
        "L3E1": 0.4, "L3E2": 0.3, "L3E3": 0.2, "L3E5": 1.1, "L4E1": 0.3, "L4E2": 0.2, "L4E8": 1.0, "L4E9": 0.5}
    assert nodes["L3E5"]["weight"] == 0.55 and nodes["L3E5"]["counts"]["label"] == {"bird": 1.1}
    # the one band of half an item's weight or more: 0.4 x 0.3 + 0.7 x 0.7
    assert [(link["source"], link["target"], link["count"]) for link in flows["links"]] == [("L3E5", "L4E8", 0.61)]
    assert flows["axes"] == CASES["axes"] and set(flows["assignments"]) == {"p0", "p1"}


def test_the_experts_keep_the_whole_lenss_order(whole: LensView) -> None:
    order = expert_order(whole)
    place = {(layer, expert): i for layer, column in zip(whole.layers, order) for i, expert in enumerate(column)}
    for flows in (expert_flows(birds(whole), 2, (), order), weighted_expert_flows(birds(whole), (), order)):
        assert flows["order"] == order
        for layer in whole.layers:
            shown = [node["index"] for node in flows["nodes"] if node["layer"] == layer]
            assert len(shown) > 1 and shown == sorted(shown, key=lambda expert: place[(layer, expert)])


def test_the_fingerprint_is_the_kept_items(whole: LensView) -> None:
    view = birds(whole)
    grid = fingerprint(view)
    assert grid.shape == (2, 32) and np.allclose(grid.sum(axis=1), 1.0)
    assert np.isclose(grid[0, 5], 0.55) and grid[0, 7] == 0 and np.isclose(fingerprint(whole)[0, 7], (0.4 * 3 + 0.3) / 6)
    carnivores = population(view, axis="diet", value="carnivore")  # among the birds: p0 alone
    assert carnivores is not None and carnivores.tolist() == [True, False]
    assert np.isclose(fingerprint(view, carnivores)[0, 5], 0.4)


def test_members_are_the_kept_items(whole: LensView) -> None:
    view = birds(whole)
    assert [item["probe_id"] for item in members(whole, 3, node=0)["items"]] == ["p0", "p1", "p4"]
    assert [item["probe_id"] for item in members(view, 3, node=0)["items"]] == ["p0", "p1"]
    assert members(view, 3, node=0, to_node=1)["total"] == 1  # the band L3C0 to L4C1: p0
    assert members(view, 3, expert=7, rank=0)["total"] == 0 and members(whole, 3, expert=7, rank=0)["total"] == 4
    assert [item["probe_id"] for item in members(view, 4, output="yes")["items"]] == ["p0"]


def test_a_choice_no_item_has_is_answered_with_nothing(whole: LensView) -> None:
    view = narrowed(whole, {"label": ["fish"], "diet": ["herbivore"]})
    assert view.narrowing is not None and view.items == []
    empty_column = {"axes": {"tone": ["cold", "warm"]}, "nodes": [], "links": []}
    for flows in (cluster_flows(view), expert_flows(view, 3), weighted_expert_flows(view, (), expert_order(whole))):
        assert flows["nodes"] == [] and flows["links"] == [] and flows["assignments"] == {}
        assert flows["axes"] == CASES["axes"] and flows["output"] == empty_column
    assert not fingerprint(view).any() and members(view, 3, node=0) == {"total": 0, "offset": 0, "items": []}


@pytest.fixture
def client(whole: LensView, monkeypatch: pytest.MonkeyPatch) -> TestClient:
    monkeypatch.setattr(lenses, "_open", lambda *_: whole)
    monkeypatch.setattr(lenses, "_ORDERS", {})
    monkeypatch.setattr("services.lenses.data.display_fields", lambda *_: {})
    app = FastAPI()
    app.include_router(lenses.router, prefix="/api")
    return TestClient(app)


def test_the_routes_take_the_choice_as_the_address_writes_it(client: TestClient, whole: LensView) -> None:
    base = "/api/sessions/s/lenses/made-up"
    said = {"keep": {"label": ["bird"]}, "items": 2, "of": 6}
    plain = client.get(f"{base}/flows").json()
    assert "narrowed" not in plain["recipe"] and len(plain["assignments"]) == 6
    flows = client.get(f"{base}/flows", params={"keep": "label:bird"}).json()
    assert flows["recipe"]["narrowed"] == said and set(flows["assignments"]) == {"p0", "p1"}
    assert flows["axes"] == plain["axes"]
    # a name the address percent-encodes; an axis and a value the lens lacks are dropped
    noted = client.get(f"{base}/flows", params={"keep": "note:a%7Cb%3Bc%3Ad;colour:red;label:mammal|no-such"}).json()
    assert noted["recipe"]["narrowed"] == {"keep": {"label": ["mammal"], "note": ["a|b;c:d"]}, "items": 1, "of": 6}
    # nothing of the lens's chosen: the whole lens, and not said to be narrowed
    assert client.get(f"{base}/flows", params={"keep": "colour:red"}).json() == plain
    order = expert_order(whole)
    for rank in (1, 0):
        every = client.get(f"{base}/expert-flows", params={"rank": rank}).json()
        kept = client.get(f"{base}/expert-flows", params={"rank": rank, "keep": "label:bird"}).json()
        assert kept["order"] == every["order"] == order and kept["recipe"]["narrowed"] == said
        assert {node["id"] for node in kept["nodes"]} < {node["id"] for node in every["nodes"]}
    print_ = client.get(f"{base}/fingerprint", params={"keep": "label:bird"}).json()
    assert print_["n_items"] == 2 and print_["grid"][0][5] == 0.55 and print_["recipe"]["narrowed"] == said
    among = client.get(f"{base}/fingerprint", params={"keep": "label:bird", "axis": "diet", "value": "carnivore"}).json()
    assert among["n_items"] == 1 and client.get(f"{base}/fingerprint").json()["n_items"] == 6
    assert client.get(f"{base}/members", params={"layer": 3, "node": 0}).json()["total"] == 3
    assert client.get(f"{base}/members", params={"layer": 3, "node": 0, "keep": "label:bird"}).json()["total"] == 2
    nothing = client.get(f"{base}/expert-flows", params={"rank": 0, "keep": "label:fish;diet:herbivore"}).json()
    assert nothing["nodes"] == [] and nothing["recipe"]["narrowed"]["items"] == 0
