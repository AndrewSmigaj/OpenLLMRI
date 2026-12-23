"""Attention's write as a lens source (DESIGN.md C5, LENS-55): worked out from the two stored
sources at the read token, on a planted capture whose classes sit in what attention writes and
nowhere in the state. And brought by attention (LENS-56): the routing worked out again with each
item's own attention replaced by the items' mean, on a planted router; the count for one expert;
and what the reports' evidence says of both."""

import json
from pathlib import Path
from typing import Any, Dict, List, Sequence

import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq
import pytest

from api import config
from core.parquet_writer import write_records_batch
from schemas.tokens import ProbeRecord
from services.jobs.kinds import JobContext
from services.jobs.store import JobStore

SESSION = "session_attn"
DIM, LAYERS, PER_CLASS = 64, 3, 20
TOKENS = (3, 7)  # the two read tokens; items alternate between them out of step with the classes


class FakeWeights:
    """A tiny model: ten tokens of hidden size 64, and a router of 32 experts at each layer."""

    eps = 1e-5
    table = np.random.default_rng(5).normal(size=(10, DIM)).astype(np.float16)
    routers = np.random.default_rng(6).normal(size=(LAYERS, 32, DIM)).astype(np.float32)

    def embedding_rows(self, token_ids: Sequence[int]) -> Any:
        return self.table[list(token_ids)].astype(np.float64)

    def router(self, layer: int) -> Any:
        return self.routers[layer], np.zeros(32, dtype=np.float32)

    def pre_router_norm(self, layer: int) -> Any:
        return np.ones(DIM, dtype=np.float32)


def captured_routing(made: Dict[str, Any], layer: int) -> Any:
    """The routing a capture of the planted model would store: the router's softmax over what it
    read at the layer, the output less the experts' write."""
    from services.lenses.model_weights import rms_norm

    weight, bias = FakeWeights().router(layer)
    read = made["outputs"][layer] - made["experts"][layer]
    logits = rms_norm(read, np.ones(DIM), FakeWeights.eps) @ weight.astype(np.float64).T + bias
    odds = np.exp(logits - logits.max(axis=1, keepdims=True))
    return odds / odds.sum(axis=1, keepdims=True)


def planted(first_layer: int = 0) -> Dict[str, Any]:
    """Each layer adds attention's write and the experts' write to the state before it, as the
    model does. The classes are far apart in attention's write; the experts take the same offset
    back off, so the state never holds them."""
    rng = np.random.default_rng(0)
    n = 2 * PER_CLASS
    classes = np.arange(n) % 2
    tokens = np.array([TOKENS[(i // 2) % 2] for i in range(n)])
    centres = rng.normal(size=(2, DIM)) * 6
    state = FakeWeights.table[tokens].astype(np.float64)
    outputs, experts, attention = [], [], []
    for _ in range(LAYERS):
        wrote = (centres[classes] + rng.normal(size=(n, DIM))).astype(np.float16).astype(np.float64)
        expert = (-centres[classes] + rng.normal(size=(n, DIM))).astype(np.float16).astype(np.float64)
        state = (state + wrote + expert).astype(np.float32).astype(np.float64)  # as a capture stores it
        attention.append(wrote)
        experts.append(expert)
        outputs.append(state.copy())
    return {"classes": classes, "tokens": tokens, "outputs": outputs, "experts": experts,
            "attention": attention, "first_layer": first_layer}


def write_capture(lake: Path, made: Dict[str, Any], with_experts: bool = True) -> List[str]:
    folder = lake / SESSION
    folder.mkdir(parents=True)
    routing = {layer: captured_routing(made, layer) for layer in range(made["first_layer"], LAYERS)}
    records, states, writes, routes = [], [], [], []
    for i in range(len(made["classes"])):
        pid = f"p{i:03d}"
        records.append(ProbeRecord(
            probe_id=pid, session_id=SESSION, input_text=f"item {i} with a tank", target_word="tank",
            target_token_id=int(made["tokens"][i]), target_token_position=4, total_tokens=6,
            label="ab"[int(made["classes"][i])], categories_json=json.dumps({"register": "formal" if i % 3 else "casual"})))
        for layer in range(made["first_layer"], LAYERS):
            key = {"probe_id": pid, "layer": layer, "token_position": 1}
            states.append({**key, "residual_stream": made["outputs"][layer][i].tolist()})
            writes.append({**key, "embedding": made["experts"][layer][i].tolist()})
            routes.append({**key, "routing_weights": routing[layer][i].tolist()})
    write_records_batch(records, str(folder / "tokens.parquet"))
    pq.write_table(pa.Table.from_pylist(states), folder / "residual_streams.parquet")
    pq.write_table(pa.Table.from_pylist(routes), folder / "routing.parquet")
    if with_experts:
        pq.write_table(pa.Table.from_pylist(writes), folder / "embeddings.parquet")
    return [r.probe_id for r in records]


@pytest.fixture
def lake(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Path:
    import services.lenses.model_weights as weights

    root = tmp_path / "lake"
    monkeypatch.setattr(config, "DATA_LAKE_PATH", root)
    monkeypatch.setattr(config, "LENS_RECORDS_PATH", tmp_path / "records")
    monkeypatch.setattr(weights, "ModelWeights", FakeWeights)
    return root


def test_attentions_write_is_the_output_less_the_layer_before_and_the_experts_write(lake: Path) -> None:
    from services.lenses.data import load_states

    made = planted()
    ids = write_capture(lake, made)
    written = load_states(SESSION, ids, "attention_write")
    assert sorted(written) == [0, 1, 2] and all(w.dtype == np.float32 and w.shape == (40, DIM) for w in written.values())
    for layer in range(LAYERS):  # the arithmetic gives the planted write back, to the stored precision
        assert np.allclose(written[layer], made["attention"][layer], atol=1e-4)
    # layer 0 starts from each item's own token: with the other token's row taken off, it is not the write
    swapped = made["outputs"][0] - FakeWeights.table[made["tokens"][::-1]].astype(np.float64) - made["experts"][0]
    assert not np.allclose(written[0], swapped, atol=1e-4)
    # the items come back in the order asked for
    turned = load_states(SESSION, ids[::-1], "attention_write", layers=[1])
    assert sorted(turned) == [1] and np.array_equal(turned[1], written[1][::-1])


def test_a_few_layers_of_attentions_write_equal_the_same_layers_of_the_whole(lake: Path) -> None:
    from services.lenses.data import load_states

    ids = write_capture(lake, planted())
    whole = load_states(SESSION, ids, "attention_write")
    for layers in ([0], [2], [0, 2], [1, 2]):
        some = load_states(SESSION, ids, "attention_write", layers=layers)
        assert sorted(some) == layers and all(np.array_equal(some[layer], whole[layer]) for layer in layers)
    # the stored sources read as before
    assert np.array_equal(load_states(SESSION, ids, "residual_stream")[2], planted()["outputs"][2].astype(np.float32))
    with pytest.raises(ValueError, match="unknown source"):
        load_states(SESSION, ids, "attention")


def test_attentions_write_is_refused_where_it_cannot_be_worked_out(lake: Path) -> None:
    from services.lenses.data import load_states
    from services.lenses.options import capture_options

    ids = write_capture(lake, planted(first_layer=1))  # a capture without layer 0
    with pytest.raises(ValueError, match="read token only"):
        load_states(SESSION, ids, "attention_write", token_position=0)
    with pytest.raises(ValueError, match="needs layer 0's output"):
        load_states(SESSION, ids, "attention_write")
    assert np.array_equal(load_states(SESSION, ids, "attention_write", layers=[2])[2],
                          (planted()["outputs"][2] - planted()["outputs"][1] - planted()["experts"][2]).astype(np.float32))
    assert "attention_write" not in capture_options(SESSION)["sources"]


def test_the_form_offers_attentions_write_when_a_capture_stores_both_sources(lake: Path, tmp_path: Path,
                                                                             monkeypatch: pytest.MonkeyPatch) -> None:
    from services.lenses.options import capture_options

    write_capture(lake, planted())
    assert capture_options(SESSION)["sources"] == {"residual_stream": [1], "expert_output": [1], "attention_write": [1]}
    other = tmp_path / "other"
    monkeypatch.setattr(config, "DATA_LAKE_PATH", other)
    write_capture(other, planted(), with_experts=False)
    assert capture_options(SESSION)["sources"] == {"residual_stream": [1]}


def test_a_lens_on_attentions_write_finds_classes_the_state_does_not_hold(lake: Path) -> None:
    from sklearn.metrics import adjusted_rand_score

    from services.lenses.build import build_lens

    made = planted()
    write_capture(lake, made)
    store = JobStore(lake / "_jobs")
    found = {}
    for name, source in (("on-attention", "attention_write"), ("on-state", "residual_stream")):
        params = {"session_id": SESSION, "name": name, "n_neighbors": 10, "k": 2, "workers": 1, "source": source}
        job = store.submit("lens_build", "cpu", params, created_by="test")
        assert build_lens(params, JobContext(store, job.id))["n_items"] == 40
        folder = lake / SESSION / "lenses" / name
        assert json.loads((folder / "lens.json").read_text())["site"] == {"source": source, "token_position": 1}
        nodes = np.load(folder / "v1" / "assign.npz")["nodes"]
        found[name] = [adjusted_rand_score(made["classes"], nodes[:, layer]) for layer in range(LAYERS)]
    assert found["on-attention"] == [1.0, 1.0, 1.0]
    assert max(found["on-state"]) < 0.5



class OneCoordinateEach:
    """A router whose expert e reads coordinate e alone, so an item's four experts are its four
    largest coordinates."""

    eps = 1e-5

    def router(self, layer: int) -> Any:
        return np.eye(6, 8), np.zeros(6)

    def pre_router_norm(self, layer: int) -> Any:
        return np.ones(8)


def test_an_items_own_attention_brings_it_to_an_expert_or_only_reorders_its_four() -> None:
    from services.lenses.brought import routed

    n = 10
    before = np.tile(np.array([4.0, 3.0, 2.0, 1.0, 0.0, 0.0, 0.0, 0.0]), (n, 1))
    attention = np.zeros((n, 8))
    attention[0, 5] = 10.0  # brings item 0 to expert 5, which it would not have among its four
    attention[1, 1] = 0.5  # changes nothing of item 1's order
    attention[2, 1] = 2.0  # makes expert 1 item 2's first; it stays among the four either way
    experts_write = np.full((n, 8), 0.25)
    outputs = {0: before + attention + experts_write}
    own, without = routed(outputs, {0: experts_write}, before, [0], OneCoordinateEach())
    assert own[0, 0].tolist() == [5, 0, 1, 2] and without[0, 0].tolist() == [0, 1, 2, 3]
    assert own[1, 0].tolist() == [0, 1, 2, 3] and without[1, 0].tolist() == [0, 1, 2, 3]
    assert own[2, 0].tolist() == [1, 0, 2, 3] and without[2, 0].tolist() == [0, 1, 2, 3]
    assert all(own[i, 0].tolist() == [0, 1, 2, 3] for i in range(3, n))
    # the layer after starts from this layer's output, not from the embedding
    second = {0: outputs[0], 1: outputs[0] + attention[::-1] + experts_write}
    own, without = routed(second, {0: experts_write, 1: experts_write}, before, [0, 1], OneCoordinateEach())
    assert own.shape == (n, 2, 4) and own[9, 1, 0] == 5 and without[9, 1].tolist() == [0, 1, 2, 3]
    with pytest.raises(ValueError, match="needs layer 0's output"):
        routed({1: outputs[0]}, {1: experts_write}, None, [1], OneCoordinateEach())


def test_a_build_keeps_what_attention_brought_and_sets_a_mismatch_apart(lake: Path) -> None:
    import dataclasses

    from services.lenses.brought import compute_brought, serve_brought
    from services.lenses.build import build_lens
    from services.lenses.view import open_lens

    made = planted()
    ids = write_capture(lake, made)
    store = JobStore(lake / "_jobs")
    params = {"session_id": SESSION, "name": "synth", "n_neighbors": 10, "k": 2, "workers": 1}
    build_lens(params, JobContext(store, store.submit("lens_build", "cpu", params, created_by="test").id))
    record = json.loads((lake / SESSION / "lenses" / "synth" / "brought.json").read_text())
    assert record["probe_ids"] == ids and record["layers"] == [0, 1, 2] and record["n_items"] == 40
    assert record["apart"] == [] and record["summary"]["match_four_min"] == 1.0  # worked out as captured
    assert all(len(row) == LAYERS * 4 for row in record["without"])
    view = open_lens(SESSION, "synth")
    served = serve_brought(view, record)
    captured = np.asarray(view.experts).reshape(40, -1)
    assert np.array_equal(np.array(served["experts"]), captured)
    # the planted classes sit in attention's write, so without its own attention an item's experts change
    changed = (np.array(record["without"]) != captured).reshape(40, LAYERS, 4).any(axis=2)
    assert changed.mean() > 0.9 and record["summary"]["by_rank"][0]["changed"] > 0.5
    # a captured routing that is not the one worked out: the item is listed with the four worked out
    other = np.asarray(view.experts).copy()
    was = other[7, 1].tolist()
    other[7, 1] = was[::-1]
    apart = compute_brought(dataclasses.replace(view, experts=other))["apart"]
    assert apart == [{"item": 7, "layer": 1, "worked_out": was}]
    with pytest.raises(FileNotFoundError, match="older record"):
        serve_brought(dataclasses.replace(view, items=view.items[::-1]), record)
    with pytest.raises(ValueError, match="read token only"):
        compute_brought(dataclasses.replace(view, settings={"site": {"token_position": 0}}))


def test_without_the_models_files_the_build_goes_on_and_the_count_is_left_out(lake: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    import services.lenses.model_weights as weights
    from api.routers import lenses
    from services.lenses.build import build_lens
    from services.lenses.routes import routes_job

    class NoFiles:
        def __init__(self) -> None:
            raise FileNotFoundError("no model files here")

    write_capture(lake, planted())
    monkeypatch.setattr(weights, "ModelWeights", NoFiles)
    store = JobStore(lake / "_jobs")
    params = {"session_id": SESSION, "name": "synth", "n_neighbors": 10, "k": 2, "workers": 1}
    job = store.submit("lens_build", "cpu", params, created_by="test")
    assert build_lens(params, JobContext(store, job.id))["n_items"] == 40
    folder = lake / SESSION / "lenses" / "synth"
    assert (folder / "routes.json").exists() and not (folder / "brought.json").exists()
    app = FastAPI()
    app.include_router(lenses.router, prefix="/api")
    client = TestClient(app)
    missing = client.get(f"/api/sessions/{SESSION}/lenses/synth/brought")
    assert missing.status_code == 404 and "POST its routes" in missing.json()["detail"]
    again = routes_job({"session_id": SESSION, "name": "synth"}, JobContext(store, job.id))
    assert again["brought"]["written"] is False and "no model files here" in again["brought"]["why"]
    # with the files back, the routes job writes it and the route serves it
    monkeypatch.setattr(weights, "ModelWeights", FakeWeights)
    assert routes_job({"session_id": SESSION, "name": "synth"}, JobContext(store, job.id))["brought"]["written"] is True
    served = client.get(f"/api/sessions/{SESSION}/lenses/synth/brought").json()
    assert served["n_items"] == 40 and len(served["experts"]) == 40 and len(served["without"][0]) == LAYERS * 4
    assert client.get(f"/api/sessions/{SESSION}/lenses/nope/brought").status_code == 404


def test_the_count_for_one_expert_follows_the_cards_rule() -> None:
    """The app's card counts by the same rule on the same six items (frontend/src/utils/brought.test.ts)."""
    from types import SimpleNamespace

    from services.lenses.brought import brought_to

    #        captured        without        worked out, where it is not the captured four
    at_2 = {"a": ([5, 1, 2, 3], [1, 5, 2, 3]),  # brought to E5 at rank 1; keeps it among its four
            "b": ([5, 1, 2, 3], [5, 1, 2, 3]),  # not brought
            "c": ([5, 1, 2, 3], [7, 1, 2, 3]),  # brought to E5, and would not have it at all
            "d": ([5, 1, 2, 3], [1, 5, 2, 3]),  # set apart at ranks 1 and 2 (worked out: 1 5 2 3)
            "e": ([6, 5, 2, 3], [6, 2, 5, 3]),  # E5 is its second expert: brought to it at rank 2
            "f": ([5, 1, 2, 3], [5, 1, 2, 3])}  # set apart at rank 1 (worked out: 9 1 2 3)
    at_3 = [10, 11, 12, 13]
    view: Any = SimpleNamespace(items=[{"probe_id": name} for name in at_2], layers=[2, 3],
                                experts=np.array([[four[0], at_3] for four in at_2.values()]))
    record = {"probe_ids": list(at_2), "layers": [2, 3], "without": [four[1] + at_3 for four in at_2.values()],
              "apart": [{"item": 3, "layer": 2, "worked_out": [1, 5, 2, 3]}, {"item": 5, "layer": 2, "worked_out": [9, 1, 2, 3]}]}
    assert brought_to(view, record, 2, 5, 1) == {"items": 5, "brought": 2, "still_among_four": 1, "apart": 2,
                                                 "layer_items": 6, "layer_brought": 2}
    assert brought_to(view, record, 2, 5, 2) == {"items": 1, "brought": 1, "still_among_four": 1, "apart": 0,
                                                 "layer_items": 6, "layer_brought": 2}
    assert brought_to(view, record, 2, 1, 2) == {"items": 5, "brought": 1, "still_among_four": 1, "apart": 1,
                                                 "layer_items": 6, "layer_brought": 2}
    assert brought_to(view, record, 2, 3, 4) == {"items": 6, "brought": 0, "still_among_four": 0, "apart": 0,
                                                 "layer_items": 6, "layer_brought": 0}
    assert brought_to(view, record, 3, 10, 1) == {"items": 6, "brought": 0, "still_among_four": 0, "apart": 0,
                                                  "layer_items": 6, "layer_brought": 0}
    assert brought_to(view, record, 9, 5, 1) is None  # a layer the lens does not hold
    assert brought_to(view, {**record, "probe_ids": list(at_2)[::-1]}, 2, 5, 1) is None  # another lens's record


def test_the_evidence_says_what_attention_brought_to_an_expert_and_what_a_write_lens_groups(lake: Path) -> None:
    from services.lenses.brought import brought_to
    from services.lenses.build import build_lens
    from services.llm.packets import build_packet, load_evidence

    write_capture(lake, planted())
    store = JobStore(lake / "_jobs")
    for name, source in (("on-state", "residual_stream"), ("on-attention", "attention_write")):
        params = {"session_id": SESSION, "name": name, "n_neighbors": 10, "k": 2, "workers": 1, "source": source}
        build_lens(params, JobContext(store, store.submit("lens_build", "cpu", params, created_by="test").id))
    ev = load_evidence(SESSION, "on-state")
    expert = int(np.bincount(ev.view.experts[:, 1, 0]).argmax())  # layer 1's most used first expert
    count = brought_to(ev.view, ev.brought or {}, 1, expert, 1)
    assert count and count["brought"] > 0  # the planted classes sit in attention's write
    packet = build_packet(ev, f"L1E{expert}r1").as_dict()
    facts = {fact["what"]: fact["value"] for fact in packet["facts"]}
    name = f"L1E{expert}"
    assert facts[f"of them, items brought to {name} by their own attention at L1 (without it, {name} would not be "
                 "their rank-1 expert)"] == count["brought"]
    assert facts[f"share of {name}'s items brought there by their own attention"] == round(count["brought"] / count["items"], 3)
    assert facts["share of all the lens's items brought to their rank-1 expert by their own attention at L1"] == round(
        count["layer_brought"] / count["layer_items"], 3)
    assert facts[f"of the items brought to {name}, those that would still have it among their four experts "
                 "(their attention changed its rank, not whether they have it)"] == count["still_among_four"]
    assert [fact["what"] for fact in packet["facts"]][-4:] == list(facts)[-4:]  # last, so earlier facts keep their ids
    assert "replaced by its mean over the lens's items" in packet["context"]["brought by attention"][0]
    assert "what this lens is built on" not in packet["context"]  # a lens on the state says nothing more
    assert "what this lens is built on" not in build_packet(ev, "lens").context
    # a lens without the record says so, and its other facts are as they were
    (lake / SESSION / "lenses" / "on-state" / "brought.json").unlink()
    bare = build_packet(load_evidence(SESSION, "on-state"), f"L1E{expert}r1").as_dict()
    assert bare["context"]["brought by attention"] == ["not worked out for this lens"]
    assert bare["facts"] == packet["facts"][:-4]
    # a lens on attention's write says first what it groups, in every packet
    written = load_evidence(SESSION, "on-attention")
    for card in ("lens", "L1C0", f"L1E{expert}r1"):
        context = build_packet(written, card).context
        assert next(iter(context)) == "what this lens is built on" and "what attention writes" in context["what this lens is built on"][0]
