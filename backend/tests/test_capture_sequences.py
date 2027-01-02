"""The token ids of every pass a capture keeps states from (`sequences.parquet`, DESIGN.md
DATA-10): one row a pass, written through the capture's own writers, so a pass can be run again
from what was stored. The model is the stand-in of test_split_words.py."""

import json
from pathlib import Path
from typing import Any, Dict, List

import pyarrow.parquet as pq
from test_split_words import FakeTokenizer, ids, make_service

from core.parquet_writer import parts_dir
from services.probes.sequences import SEQUENCES_FILE, read_pass

TANK = ids("<|start|>", " The", " tank", " waits", "<|end|>")
EAGLE = ids("<|start|>", " The", " eagle", " waits", "<|end|>")
TWICE = ids("<|start|>", " a", " tank", " and", " a", " tank", "<|end|>")


def passes(folder: Path) -> List[Dict[str, Any]]:
    rows: List[Dict[str, Any]] = pq.read_table(folder / SEQUENCES_FILE).to_pylist()
    return rows


def test_a_passs_token_ids_are_written_and_read_back(tmp_path: Path) -> None:
    service = make_service(tmp_path, FakeTokenizer())
    sid = service.create_sentence_session("t", 2, "tank", ["vehicle"])
    service.capture_step(sid, TANK, ["tank"], metadata={"label": "vehicle", "step": 0})
    service.capture_step(sid, TWICE, ["tank"], metadata={"label": "vehicle", "step": 1})
    service.finalize_session(sid)

    first, second = read_pass(tmp_path / sid, 0), read_pass(tmp_path / sid, 1)
    assert first is not None and second is not None
    assert (first.token_ids, first.prompt_tokens, first.run, first.step) == (TANK, len(TANK), None, 0)
    assert (second.token_ids, second.step) == (TWICE, 1)
    assert first.created_at <= second.created_at
    assert read_pass(tmp_path / sid, 2) is None
    assert [row["pass_index"] for row in passes(tmp_path / sid)] == [0, 1]


def test_a_pass_that_kept_nothing_has_no_row(tmp_path: Path) -> None:
    service = make_service(tmp_path, FakeTokenizer())
    sid = service.create_sentence_session("t", 2, "tank", ["vehicle"])
    assert service.capture_step(sid, EAGLE, ["tank"], metadata={"step": 0})[0] == []
    service.capture_step(sid, TANK, ["tank"], metadata={"step": 1})
    service.finalize_session(sid)
    assert [(row["pass_index"], row["step"], row["token_ids"]) for row in passes(tmp_path / sid)] == [(0, 1, TANK)]


def test_an_agents_pass_says_its_run_its_tick_and_where_the_prompt_ends(tmp_path: Path) -> None:
    service = make_service(tmp_path, FakeTokenizer())
    sid = service.session_mgr.create_agent_session("t", "bus", ["tank"], "", "agent")
    meta = {"scenario_id": "bus/x", "turn_id": 3, "run": "bus/x#2", "capture_type": "prompt"}
    records, _ = service.capture_step(sid, TWICE, ["tank"], target_occurrence="all", prompt_token_count=4,
                                      metadata=meta)
    assert len(records) == 2  # one pass, two items
    service.finalize_session(sid)
    [row] = passes(tmp_path / sid)
    assert (row["run"], row["step"], row["prompt_tokens"], row["token_ids"]) == ("bus/x#2", 3, 4, TWICE)


def test_a_text_kept_whole_is_named_with_its_positions(tmp_path: Path) -> None:
    service = make_service(tmp_path, FakeTokenizer())
    sid = service.create_sentence_session("t", 1, "tank", ["vehicle"])
    service.capture_step(sid, TANK, ["tank"], capture_static_substring=" tank", metadata={"step": 0})
    service.capture_step(sid, TWICE, ["tank"], metadata={"step": 1})
    service.finalize_session(sid)
    first, second = passes(tmp_path / sid)
    assert json.loads(first["places_json"]) == {"static": [2]}
    assert json.loads(second["places_json"]) == {}


def test_pass_numbers_go_on_when_a_session_is_taken_up_again(tmp_path: Path) -> None:
    service = make_service(tmp_path, FakeTokenizer())
    sid = service.session_mgr.create_agent_session("t", "bus", ["tank"], "", "agent")
    service.capture_step(sid, TANK, ["tank"], metadata={"turn_id": 0})
    service.finalize_session(sid)

    service.session_mgr.reactivate_session(sid)  # what a resume does
    service.capture_step(sid, TWICE, ["tank"], metadata={"turn_id": 0})
    service.finalize_session(sid)
    assert [(row["pass_index"], row["token_ids"]) for row in passes(tmp_path / sid)] == [(0, TANK), (1, TWICE)]


def test_pass_numbers_go_on_after_a_capture_that_was_cut_off(tmp_path: Path) -> None:
    service = make_service(tmp_path, FakeTokenizer())
    service.session_mgr.batch_size = 1  # a part after every item
    sid = service.create_sentence_session("t", 2, "tank", ["vehicle"])
    service.capture_step(sid, TANK, ["tank"], metadata={"step": 0})
    del service  # cut off: nothing closed, nothing gathered

    again = make_service(tmp_path, FakeTokenizer())  # the session file still says active
    again.capture_step(sid, TWICE, ["tank"], metadata={"step": 1})
    again.finalize_session(sid)
    assert [(row["pass_index"], row["step"]) for row in passes(tmp_path / sid)] == [(0, 0), (1, 1)]


def test_a_passs_row_is_on_disk_whenever_one_of_its_items_is(tmp_path: Path) -> None:
    # One pass, two items, and a part written after each item: were the pass's row written when
    # the pass ends, a capture cut off between the two would keep an item and not its token ids.
    service = make_service(tmp_path, FakeTokenizer())
    service.session_mgr.batch_size = 1
    sid = service.session_mgr.create_agent_session("t", "bus", ["tank"], "", "agent")
    service.capture_step(sid, TWICE, ["tank"], target_occurrence="all", metadata={"turn_id": 0})

    def rows(name: str) -> List[int]:
        return [pq.ParquetFile(p).metadata.num_rows for p in sorted(parts_dir(tmp_path / sid / name).iterdir())]

    assert rows("tokens.parquet") == [1, 1]
    assert rows(SEQUENCES_FILE) == [1], "the pass's row went out with its first item"
    first_tokens_part, first_pass_part = (sorted(parts_dir(tmp_path / sid / name).iterdir())[0].name
                                          for name in ("tokens.parquet", SEQUENCES_FILE))
    assert first_tokens_part == first_pass_part == "part-00000.parquet"
