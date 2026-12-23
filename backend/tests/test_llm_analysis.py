"""LLM analysis with a fake analyst: the number checker, the runner's environment and result
parsing, packets, cards (checked, retried, reconciled, budgeted), questions, Claude Code's cards,
and the analyst tests."""

import json
import re
from types import SimpleNamespace
from typing import Any, Dict, Optional

import numpy as np
import pytest

from services.llm.numbers import check_numbers
from services.llm.runner import analyst_env, parse_result

FACTS = {"F1": 89, "F2": 0.843, "F3": -0.72, "F4": 0.33, "F5": 0.79}


@pytest.mark.parametrize("text, passed", [
    ("It holds 89 items [F1], 84% of them aquarium [F2].", True),
    ("Shares run 0.33–0.79 [F4, F5] and 0.33-0.79 [F4, F5].", True),
    ("A correlation of −0.72 [F3], or 0.72 [F3] unsigned.", True),
    ("Layer 12, rank 2, L12C0 and n2092 hold \"3 fish\" [F1].", True),
    ("A correlation of +0.72 [F3].", False),  # a written sign must match
    ("It holds 90 items [F1].", False),  # 89 isn't 90 at the precision written
    ("It holds 89. Then [F1].", False),  # the citation must sit in the number's sentence
    ("See [F9].", False),  # no such fact
    ("Twice as many: 178 [F1].", False),  # computed numbers don't trace
    ("The rank-1 expert takes 89 items [F1]; Card 2 and draft 1 agree.", True),  # identifiers
    ("P2 and pipeline 3 reach hub 2; H1 and the top-1 expert hold 89 items [F1].", True),  # route ids
    ("84% of its 89 members [F2][F1], and 89 more [F1] [F2].", True),  # adjacent groups are one
    ("84% of its 89 members [F2]. Then [F1].", False),  # a group ends at the sentence
])
def test_every_numeral_must_trace_to_a_cited_fact(text: str, passed: bool) -> None:
    assert check_numbers(text, FACTS)["passed"] is passed


def test_the_runner_keeps_the_api_key_out_and_reads_the_structured_answer(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ANTHROPIC_API_KEY", "sk-test")
    monkeypatch.setenv("HOME", "/home/someone")
    env = analyst_env()
    assert "ANTHROPIC_API_KEY" not in env and env["HOME"] == "/home/someone"
    good = {"type": "result", "subtype": "success", "is_error": False, "structured_output": {"answer": 5},
            "modelUsage": {"claude-x": {}}, "safety_stops": 0, "session_id": "s"}
    found = parse_result(0, json.dumps(good), "", 1.0)
    assert found.output == {"answer": 5} and found.model == "claude-x" and found.error is None
    failed = parse_result(1, json.dumps({**good, "is_error": True, "result": "limit reached"}), "", 1.0)
    assert failed.output is None and failed.error == "limit reached"
    assert parse_result(1, "not json", "boom", 1.0).error.startswith("claude exited 1")  # type: ignore[union-attr]
    used = {"claude-x": {"inputTokens": 10, "outputTokens": 5, "cacheReadInputTokens": 100, "cacheCreationInputTokens": 7},
            "claude-small": {"inputTokens": 3, "outputTokens": 1}}  # a call may use a second model
    counted = parse_result(0, json.dumps({**good, "modelUsage": used}), "", 1.0)
    assert counted.tokens == {"input": 13, "output": 6, "cache_read": 100, "cache_creation": 7}
    assert sum(found.tokens.values()) == 0 and parse_result(0, json.dumps({**good, "modelUsage": None}), "", 1.0).tokens == {}
    assert parse_result(1, json.dumps({**good, "modelUsage": used, "is_error": True}), "", 1.0).tokens["input"] == 13


SHARE = re.compile(r"share of (.+?) with label = (\S+): ([\d.]+)")
BLANK = {"title": "", "pattern": "none", "summary": "", "points": [], "caveats": []}


def sound_analyst(prompt: str, schema: Dict[str, Any], overclaim: bool = False) -> Optional[Dict[str, Any]]:
    """An analyst in miniature. Cards: a pattern is clear when one label's share stands well
    above its share of all items, and the card names it. Picks: the sentences of the described
    class. Answers: a sentence citing the first fact."""
    if "members" in schema["properties"]:
        wanted = re.search(r"Description: class (\S+)\.", prompt)
        listed = re.findall(r"^(\d+)\. (.*)$", prompt, flags=re.M)
        return {"members": [int(n) for n, text in listed if wanted and f"class {wanted[1]} " in text]}
    first = re.search(r"^F1  .*: (\S+)$", prompt, flags=re.M)
    if "answer" in schema["properties"]:
        return {"answer": f"It holds {first[1] if first else 'no'} items [F1]."}
    shares: Dict[str, Dict[str, float]] = {}
    for name, value, share in SHARE.findall(prompt.split("Evidence:")[-1]):
        shares.setdefault(value, {})["all" if name == "all items" else "subject"] = float(share)
    pairs = [(v, d["subject"], d["subject"] - d["all"]) for v, d in shares.items() if len(d) == 2]
    best = max(pairs, key=lambda p: p[2], default=None)
    clear = overclaim or (best is not None and best[1] >= 0.65 and best[2] >= 0.15)
    named = best[0] if best else "nothing"
    card = {**BLANK, "title": f"class {named}" if clear else "a mix", "pattern": "clear" if clear else "none",
            "summary": f"Mostly class {named}." if clear else "No pattern stands out."}
    return {**card, "disagreements": []} if "disagreements" in schema["properties"] else card


def _label_the_texts(path: Any) -> None:
    """Texts that name each item's class, so descriptions can predict members."""
    import pyarrow as pa
    import pyarrow.parquet as pq

    table = pq.read_table(path)
    labels = table.column("label").to_pylist()
    texts = pa.array([f"a class {label} tank, item {i}" for i, label in enumerate(labels)])
    pq.write_table(table.set_column(table.schema.get_field_index("input_text"), "input_text", texts), path)


@pytest.fixture
def client(tmp_path: Any, monkeypatch: pytest.MonkeyPatch) -> Any:
    from fastapi import FastAPI
    from fastapi.testclient import TestClient
    from test_lens_api import BODY, run_job
    from test_lenses import SESSION, make_capture

    from api import config
    from api.routers import analysis, jobs, lenses
    from services.jobs.scheduler import JobScheduler
    from services.jobs.store import JobStore

    monkeypatch.setattr(config, "DATA_LAKE_PATH", tmp_path / "lake")
    monkeypatch.setattr(config, "LENS_RECORDS_PATH", tmp_path / "records")
    make_capture(tmp_path / "lake")
    _label_the_texts(tmp_path / "lake" / SESSION / "tokens.parquet")
    app = FastAPI()
    for module in (jobs, lenses, analysis):
        app.include_router(module.router, prefix="/api")
    app.state.jobs = JobScheduler(JobStore(tmp_path / "lake" / "_jobs"))
    built = TestClient(app)
    run_job(built, built.post("/api/lenses", json=BODY).json()["job_id"])
    return built


def _evidence() -> Any:
    from test_lenses import SESSION

    from services.llm.packets import load_evidence

    return load_evidence(SESSION, "synth")


def test_packets_build_for_every_card_type_and_split_points_are_found(client: Any) -> None:
    from services.lenses.splits import split_points
    from services.llm.packets import build_packet

    ev = _evidence()
    e0, e1 = int(ev.view.experts[0, 0, 0]), int(ev.view.experts[0, 1, 0])
    for card in ["lens", "L1C0", f"L0E{e0}r1", "L0C0-L1C0", f"L0E{e0}-L1E{e1}r1"]:
        packet = build_packet(ev, card).as_dict()
        assert packet["card_id"] == card and packet["facts"][0]["value"] > 0
    with pytest.raises(ValueError, match="validate"):
        build_packet(ev, "k")
    with pytest.raises(ValueError, match="card id"):
        build_packet(ev, "L1X0")
    nodes = np.array([[0, 0]] * 20 + [[0, 1]] * 12 + [[1, 2]] * 30 + [[1, 3]] * 2)
    assert split_points(SimpleNamespace(layers=[4, 5], nodes=nodes)) == [(4, 0, 12)]  # 2 items is no branch


def _card_runner(answers: Any) -> Any:
    from services.llm.runner import FakeRunner

    def answer(prompt: str, schema: Dict[str, Any]) -> Dict[str, Any]:
        value = re.search(r"^F1  .*: (\S+)$", prompt, flags=re.M)[1]  # type: ignore[index]
        written = answers(prompt, value)
        card = {**BLANK, "title": "a node", "summary": written}
        return {**card, "disagreements": []} if "disagreements" in schema["properties"] else card
    return FakeRunner(answer)


def test_cards_are_checked_retried_once_and_flagged(client: Any) -> None:
    from services.llm.cards import Budget, write_card, write_report
    from services.llm.packets import build_packet

    packet = build_packet(_evidence(), "L1C0").as_dict()
    right = write_card(_card_runner(lambda p, v: f"It holds {v} items [F1]."), packet, Budget(5))
    assert right and right["check"]["passed"] and right["calls"] == 1 and right["analysts"] == 1
    wrong = write_card(_card_runner(lambda p, v: "It holds 12345 items [F1]."), packet, Budget(5))
    assert wrong and not wrong["check"]["passed"] and wrong["check"]["retried"] and wrong["calls"] == 2
    fixed = write_card(_card_runner(lambda p, v: f"It holds {v} items [F1]." if "don't trace" in p
                                    else "It holds 12345 items [F1]."), packet, Budget(5))
    assert fixed and fixed["check"]["passed"] and fixed["check"]["retried"]
    report = write_report(_card_runner(lambda p, v: f"It holds {v} items [F1]."), build_packet(_evidence(), "lens").as_dict(), Budget(5))
    assert report and report["analysts"] == 2 and len(report["drafts"]) == 2 and report["calls"] == 3
    assert write_card(_card_runner(lambda p, v: ""), packet, Budget(0)) is None  # no call left
    spent = {"input": 100, "output": 20}  # what each call used: a card adds up its calls, a report its drafts' too
    paid = _card_runner(lambda p, v: f"It holds {v} items [F1]." if "don't trace" in p else "It holds 12345 items [F1].")
    paid.tokens = spent
    assert write_card(paid, packet, Budget(5))["tokens"] == {"input": 200, "output": 40}  # type: ignore[index]
    drafted = _card_runner(lambda p, v: f"It holds {v} items [F1].")
    drafted.tokens = spent
    assert write_report(drafted, build_packet(_evidence(), "lens").as_dict(), Budget(5))["tokens"] == {  # type: ignore[index]
        "input": 300, "output": 60}
    assert right["tokens"] == {}  # a runner that says nothing about tokens


def _run(client: Any, job_id: str, fn: Any) -> Dict[str, Any]:
    from services.jobs.kinds import JobContext

    store = client.app.state.jobs.store
    result: Dict[str, Any] = fn(store.load(job_id).params, JobContext(store, job_id))
    return result


def _fake(monkeypatch: pytest.MonkeyPatch, answer: Any) -> Any:
    import services.llm.analyst_tests as tests
    import services.llm.cards as cards
    from services.llm.runner import FakeRunner

    runner = FakeRunner(answer)
    monkeypatch.setattr(cards, "ClaudeRunner", lambda model=None: runner)
    monkeypatch.setattr(tests, "ClaudeRunner", lambda model=None: runner)
    return runner


def test_an_analysis_job_keeps_to_its_budget_and_its_cards_read_back(client: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    from test_lenses import SESSION

    from services.llm.cards import answer_question, build_analysis

    runner = _fake(monkeypatch, sound_analyst)
    base = f"/api/sessions/{SESSION}/lenses/synth"
    started = client.post(f"{base}/analysis", json={"budget": 2})
    assert started.status_code == 202
    result = _run(client, started.json()["job_id"], build_analysis)
    assert result["calls"] == 2 == len(runner.prompts) and "lens" in result["skipped"]  # the report needs 3
    assert result["tokens"] == {}
    listed = client.get(f"{base}/cards").json()
    assert listed["version"] == "v1" and len(listed["cards"]) == 2
    card_id = listed["cards"][0]["card_id"]
    card = client.get(f"{base}/cards/{card_id}").json()
    assert card["written_by"] == "claude -p" and card["tested"] is False and card["stale"] is False
    assert client.get(f"{base}/cards/L9C9").status_code == 404
    packet = client.get(f"{base}/packets/L1C0").json()
    assert packet["text"].startswith("Subject: cluster node L1C0") and len(packet["hash"]) == 16
    bad = client.post(f"{base}/cards/L1C0", json={"output": {**BLANK, "summary": "It holds 12345 items [F1]."}})
    assert bad.status_code == 422 and bad.json()["detail"]["check"]["failures"]
    good_value = packet["packet"]["facts"][0]["value"]
    good = client.post(f"{base}/cards/L1C0", json={"output": {**BLANK, "summary": f"It holds {good_value} items [F1]."}})
    assert good.status_code == 200 and good.json()["card"]["written_by"] == "Claude Code"
    asked = client.post(f"{base}/ask", json={"card_id": "L1C0", "question": "How many items?"}).json()["job_id"]
    _run(client, asked, answer_question)
    answers = client.get(f"{base}/questions", params={"card_id": "L1C0"}).json()["questions"]
    assert answers[0]["answer"].endswith("[F1].") and answers[0]["check"]["passed"]
    saved = client.post(f"{base}/save", json={"version": "v1", "keywords": ["tank"]}).json()
    assert saved["analysis_job_id"]  # a save queues its reports


def test_a_sound_analyst_passes_the_tests_and_an_overclaiming_one_fails(client: Any, monkeypatch: pytest.MonkeyPatch) -> None:
    from test_lenses import SESSION

    from services.llm.analyst_tests import run_tests
    from services.llm.cards import build_analysis

    body = {"session_id": SESSION, "name": "synth", "layer": 1}
    _fake(monkeypatch, lambda prompt, schema: sound_analyst(prompt, schema, overclaim=True))
    loose = _run(client, client.post("/api/analysts/tests", json=body).json()["job_id"], run_tests)
    assert loose["passed"] is False
    latest = client.get("/api/analysts/tests").json()["latest"]
    assert all(d["clear"] for d in latest["decoys"])  # it calls every decoy a clear pattern
    _fake(monkeypatch, sound_analyst)
    sound = _run(client, client.post("/api/analysts/tests", json=body).json()["job_id"], run_tests)
    latest = client.get("/api/analysts/tests").json()
    record = latest["latest"]
    assert sound["passed"], record
    assert not any(d["clear"] for d in record["decoys"]) and all(p["found"] for p in record["planted"])
    assert all(p["accuracy"] == 1.0 for p in record["predicted"]) and record["predicted"][0]["baseline"] == 1.0
    assert latest["passing"] == [{"model": "fake-model", "prompt_version": latest["prompt_version"]}]
    base = f"/api/sessions/{SESSION}/lenses/synth"
    _run(client, client.post(f"{base}/analysis", json={"cards": ["L1C0"], "budget": 2}).json()["job_id"], build_analysis)
    assert client.get(f"{base}/cards/L1C0").json()["tested"] is True


def _with_routes(ev: Any) -> Any:
    """The evidence with routes holding one pipeline over the first half of its items."""
    import dataclasses

    ids = [item["probe_id"] for item in ev.view.items]
    pipeline = {"id": "P1", "layers": [0, 1, 2], "experts": [3, 4, 5], "members": len(ids) // 2, "weighted": 5.0,
                "mean_weight": 0.3, "rank1": 0, "replicated": True, "before": [], "after": [],
                "member_ids": ids[: len(ids) // 2]}
    routes = {"n_items": len(ids), "min_items": 10, "pipelines": [pipeline], "hubs": [], "involved": {}}
    return dataclasses.replace(ev, routes=routes)


def test_the_routes_packet_and_the_save_plan_cover_pipes_and_hubs(client: Any) -> None:
    from services.llm.cards import plan_cards
    from services.llm.packets import build_packet, lens_packet

    ev = _evidence()
    assert ev.routes is not None and plan_cards(ev)[:2] == ["lens", "routes"]  # the build worked them out
    packet = build_packet(ev, "routes").as_dict()
    assert {f["what"] for f in packet["facts"]} >= {"items in the lens", "pipelines found", "hubs found"}
    planted = build_packet(_with_routes(ev), "routes").as_dict()
    shares = {f["what"]: f["value"] for f in planted["facts"]}
    assert shares["P1: members (items keeping its experts among their four)"] == 20
    assert "P1: L0E3 > L1E4 > L2E5" in planted["context"]["pipelines"][0]
    assert any(f["what"] == "expert pipelines found" for f in lens_packet(ev).as_dict()["facts"])


def test_a_planted_pipeline_is_named_and_a_shuffled_lens_routes_are_no_pattern(client: Any) -> None:
    from services.llm.analyst_tests import planted_routes, shuffled
    from services.llm.packets import render, routes_packet

    ev = _with_routes(_evidence())
    value, packet = planted_routes(ev, np.random.default_rng(0))  # type: ignore[misc]
    card = sound_analyst(render(packet), {"properties": {}})
    assert card is not None and card["pattern"] == "clear" and value in card["title"]
    fake = shuffled(ev, np.random.default_rng(1))
    decoy = sound_analyst(render(routes_packet(fake).as_dict()), {"properties": {}})
    assert decoy is not None and decoy["pattern"] == "none"


def _with_network(ev: Any) -> Any:
    """The evidence with a network holding one cluster pipeline over the first half of its items,
    a hub that it runs into, and a meeting of it with a second stream at a node the hubs leave out."""
    import dataclasses

    ids = [item["probe_id"] for item in ev.view.items]
    pipeline = {"id": "CP1", "layers": [0, 1, 2], "nodes": [0, 1, 0], "members": len(ids) // 2, "makeup": {},
                "replicated": True, "before": [], "after": [], "experts": [], "member_ids": ids[: len(ids) // 2]}
    hub = {"id": "CH1", "layer": 1, "node": 1, "items": 30, "sources": 2.0, "to": [],
           "from": [{"node": 0, "share": 0.5}, {"node": 1, "share": 0.5}],
           "pipelines": [{"id": "CP1", "items": 12, "from": 0}]}
    meeting = {"id": "CM1", "layer": 2, "node": 0, "items": 31, "hub": None,
               "pipelines": [{"id": "CP1", "items": 14, "from": 1}, {"id": "CP2", "items": 11, "from": 2}]}
    network = {"n_items": len(ids), "min_items": 10, "pipelines": [pipeline], "hubs": [hub], "meetings": [meeting],
               "expert_pipelines": []}
    return dataclasses.replace(ev, network=network)


def test_the_network_packet_reads_cluster_pipelines_against_expert_pipelines(client: Any) -> None:
    import dataclasses

    from services.llm.cards import Budget, plan_cards, write_card
    from services.llm.packets import build_packet, lens_packet
    from services.llm.prompts import QUESTIONS

    real = _evidence()
    assert real.network is not None and real.network["version"] == "v1"  # worked out with the evidence
    ev = _with_network(_with_routes(real))
    assert plan_cards(ev)[:3] == ["lens", "routes", "network"]
    assert "network" not in plan_cards(dataclasses.replace(ev, network={**ev.network, "pipelines": []}))
    packet = build_packet(ev, "network").as_dict()
    facts = {f["what"]: f["value"] for f in packet["facts"]}
    assert packet["kind"] == "network" and facts["cluster pipelines found"] == 1
    assert facts["CP1: members (items staying in its nodes)"] == 20 and facts["CP1: layers it spans"] == 3
    # the planted expert pipeline holds the same first half of the items: all of CP1's members, half of all items
    assert facts["CP1: share of its members keeping expert pipeline P1"] == 1
    assert facts["CP1: share of all items keeping expert pipeline P1"] == 0.5
    assert facts["CH1 (L1C1): effective number of source nodes"] == 2.0 and facts["CH1 (L1C1): items"] == 30
    assert facts["cluster meetings (nodes that cluster pipelines run into from two nodes or more)"] == 1
    assert facts["CM1 (L2C0): members of CP1 arriving in it"] == 14 and facts["CM1 (L2C0): members of CP2 arriving in it"] == 11
    assert facts["CM1 (L2C0): items"] == 31
    assert "CP1: L0C0 > L1C1 > L2C0; found again" in packet["context"]["cluster pipelines"][0]
    assert packet["context"]["cluster meetings"] == ["CM1 (L2C0): CP1 from L1C1, CP2 from L1C2; not among the hubs kept"]
    assert packet["context"]["cluster hubs"] == [
        "CH1 (L1C1): its items come from L0C0, L0C1; cluster pipelines running into it: CP1"]
    card = write_card(_card_runner(lambda p, v: f"The lens holds {v} items [F1]." if QUESTIONS["network"] in p else "?"),
                      packet, Budget(2))
    assert card and card["check"]["passed"] and card["kind"] == "network"
    digest = {f["what"]: f["value"] for f in lens_packet(ev).as_dict()["facts"]}
    assert digest["cluster pipelines found"] == 1 and digest["CP1: share of its members keeping expert pipeline P1"] == 1
    assert digest["cluster meetings (nodes that cluster pipelines run into from two nodes or more)"] == 1
    with pytest.raises(ValueError, match="network"):
        build_packet(dataclasses.replace(ev, network=None), "network")


def test_a_planted_cluster_pipeline_is_named_and_a_shuffled_network_is_no_pattern(client: Any) -> None:
    import dataclasses

    from services.llm.analyst_tests import planted_network, shuffled
    from services.llm.packets import network_packet, render

    ev = _with_network(_evidence())
    members = list(ev.network["pipelines"][0]["member_ids"])
    value, packet = planted_network(ev, np.random.default_rng(0))  # type: ignore[misc]
    assert ev.network["pipelines"][0]["member_ids"] == members  # the evidence's own network is left as it was
    card = sound_analyst(render(packet), {"properties": {}})
    assert card is not None and card["pattern"] == "clear" and value in card["title"]
    fake = shuffled(ev, np.random.default_rng(1))
    decoy = sound_analyst(render(network_packet(fake).as_dict()), {"properties": {}})
    assert decoy is not None and decoy["pattern"] == "none"
    none = dataclasses.replace(ev, network={**ev.network, "pipelines": []})
    assert planted_network(none, np.random.default_rng(0)) is None  # nothing to plant in


def test_a_shuffled_lens_no_longer_lines_its_cluster_pipelines_up_with_its_expert_pipelines(client: Any) -> None:
    """Shuffling the designed values alone leaves the two networks holding the same items, and that
    line-up is a real pattern the network card is asked for: a sound analyst may call it clear."""
    import dataclasses

    from services.llm.analyst_tests import shuffled
    from services.llm.packets import lens_packet, network_packet

    ev = _with_network(_with_routes(_evidence()))  # CP1 and P1 hold the same first half of the items
    share = "CP1: share of its members keeping expert pipeline P1"
    own = list(ev.routes["pipelines"][0]["member_ids"])
    assert {f["what"]: f["value"] for f in network_packet(ev).as_dict()["facts"]}[share] == 1
    fake = shuffled(ev, np.random.default_rng(1))
    dealt = fake.routes["pipelines"][0]["member_ids"]
    assert len(set(dealt)) == len(own) and set(dealt) != set(own)  # the pipeline keeps its size, not its items
    assert ev.routes["pipelines"][0]["member_ids"] == own  # the evidence's own routes are left as they were
    for packet in (network_packet(fake), lens_packet(fake)):
        facts = {f["what"]: f["value"] for f in packet.as_dict()["facts"]}
        assert 0.25 <= facts[share] <= 0.75  # about all items' share (a half), no longer every member
        assert facts["CP1: share of all items keeping expert pipeline P1"] == 0.5
    # the other draws of a test run are the ones they were: the dealing has a stream of its own
    first, second = np.random.default_rng(1), np.random.default_rng(1)
    shuffled(ev, first)
    second.permutation(len(ev.view.items))
    assert first.integers(1 << 30) == second.integers(1 << 30)
    assert shuffled(dataclasses.replace(ev, routes=None), np.random.default_rng(1)).routes is None
