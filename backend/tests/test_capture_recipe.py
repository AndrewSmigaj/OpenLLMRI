"""What a capture records about itself (DESIGN.md DATA-10): the recipe in its session file. A new
session file keeps every field the real ones have (the fixtures are copies of two real session
files) and gains the recipe; a file from before it reads as not recorded. The model is named by
its files (names, sizes, the small files' contents, each weights file's table of tensors), never by
reading the weights."""

import hashlib
import json
import subprocess
from datetime import date
from pathlib import Path
from types import SimpleNamespace
from typing import Any, Dict

import numpy as np
from safetensors.numpy import save_file

from services.probes import recipe
from services.probes.session_manager import SessionManager

FIXTURES = Path(__file__).parent / "fixtures" / "captures"
ENDS = {"completed_pairs", "failed_pairs"}  # written when a capture ends, not when it is made


def real(name: str) -> Dict[str, Any]:
    loaded: Dict[str, Any] = json.loads((FIXTURES / f"{name}.json").read_text())
    return loaded


def a_recipe(**over: Any) -> Dict[str, Any]:
    parts: Dict[str, Any] = dict(
        model=recipe.model_record(None, "gpt-oss-20b", "float16"),
        prompt=recipe.prompt_record("harmony@a4c9919cbbd4", model_identity=recipe.TEMPLATE_IDENTITY,
                                    pin_date="2026-09-16"),
        decoding=recipe.decoding_record(generate=False, max_new_tokens=256),
        places=[recipe.target_place(recipe.TARGET_LAST)],
    )
    parts.update(over)
    return recipe.build_recipe(**parts)


def test_a_sentence_sessions_file_keeps_its_fields_and_gains_a_recipe(tmp_path: Path) -> None:
    old = real("session_d06b9886")
    manager = SessionManager(str(tmp_path), 1000, old["layers_captured"], prompt_format=old["prompt_format"])
    sid = manager.create_session(old["session_name"], old["total_pairs"], old["target_word"], old["labels"],
                                 sentence_set_name=old["sentence_set_name"], recipe=a_recipe())
    new = json.loads((tmp_path / "_sessions" / f"{sid}.json").read_text())
    assert set(old) - ENDS <= set(new)
    same = set(old) - ENDS - {"session_id", "created_at", "state"}
    assert {k: new[k] for k in same} == {k: old[k] for k in same}
    assert tuple(new["recipe"]) == recipe.FIELDS
    assert recipe.recipe_of(new) == new["recipe"]


def test_an_agent_sessions_file_keeps_its_fields_and_gains_a_recipe(tmp_path: Path) -> None:
    old = real("session_b629b6c5")
    manager = SessionManager(str(tmp_path), 1000, old["layers_captured"], prompt_format="harmony@a4c9919cbbd4")
    made = a_recipe(
        prompt=recipe.prompt_record("harmony@a4c9919cbbd4", model_identity="You are an agent exploring a world.",
                                    pin_date="2026-04-22", developer_message="Play the scene."),
        decoding=recipe.decoding_record(generate=True, max_new_tokens=800),
        places=[recipe.target_place(recipe.TARGET_EVERY)], capture_set=recipe.scenario_sets_record())
    sid = manager.create_agent_session(old["session_name"], old["scenario_id"], old["target_words"],
                                       old["bootstrap_session_id"], old["agent_name"],
                                       old["capture_type_config"], pin_date="2026-04-22", recipe=made)
    new = json.loads((tmp_path / "_sessions" / f"{sid}.json").read_text())
    assert set(old) - ENDS <= set(new)
    # labels are filled in by the run (the conditions of the scenarios it plays)
    same = set(old) - ENDS - {"session_id", "created_at", "state", "labels"}
    assert {k: new[k] for k in same} == {k: old[k] for k in same}
    assert tuple(new["recipe"]) == recipe.FIELDS
    assert new["recipe"]["prompt"]["developer_message_sha256"] == hashlib.sha256(b"Play the scene.").hexdigest()


def test_a_session_file_from_before_the_recipe_reads_as_not_recorded() -> None:
    assert recipe.recipe_of(real("session_d06b9886")) is None
    assert recipe.recipe_of(real("session_b629b6c5")) is None


def test_the_recipe_holds_what_the_design_lists() -> None:
    sets = {"sense": [" fish", " army"]}
    made = a_recipe(
        decoding=recipe.decoding_record(generate=True, max_new_tokens=64, do_sample=True, temperature=0.7,
                                        top_p=0.9, seed=3, forced_final=True),
        places=[recipe.target_place(recipe.TARGET_LAST), recipe.text_place("static", "the tank")],
        token_sets=sets, carrier="one carrier sentence", started_by="claude-code", job="job_1")
    assert made["schema_version"] == 1
    assert (made["scaffold"], made["intervention"]) == ("none", "none")
    assert made["prompt"] == {"format": "harmony@a4c9919cbbd4", "model_identity": recipe.TEMPLATE_IDENTITY,
                              "pin_date": "2026-09-16", "date_rendered": "2026-09-16",
                              "developer_message_sha256": None}
    assert made["decoding"] == {"generate": True, "max_new_tokens": 64, "do_sample": True, "temperature": 0.7,
                                "top_p": 0.9, "seed": 3, "forced_final": True}
    assert [(p["name"], p["kind"]) for p in made["places"]] == [("target", "target"), ("static", "text")]
    assert made["places"][0]["rule"] == recipe.TARGET_LAST and made["places"][1]["text"] == "the tank"
    assert (made["token_sets"], made["carrier"]) == (sets, "one carrier sentence")
    assert (made["started_by"], made["job"]) == ("claude-code", "job_1")
    assert list(made["libraries"]) == ["python", "torch", "transformers", "tokenizers", "safetensors",
                                       "numpy", "pyarrow"]
    assert all(made["libraries"].values()), "every library of the list is installed here"
    assert set(made["code"]) == {"commit", "dirty"}


def test_a_capture_without_a_pinned_date_says_the_day_it_ran() -> None:
    prompt = recipe.prompt_record("harmony@x", model_identity=recipe.TEMPLATE_IDENTITY, pin_date=None)
    assert (prompt["pin_date"], prompt["date_rendered"]) == (None, date.today().isoformat())


def _weights(path: Path, shape: Any, value: float) -> None:
    save_file({"layer.weight": np.full(shape, value, dtype=np.float16)}, str(path))


def test_the_models_record_follows_its_files_and_not_the_weights_bytes(tmp_path: Path) -> None:
    (tmp_path / "config.json").write_text('{"hidden_size": 8}')
    _weights(tmp_path / "model-00000-of-00000.safetensors", (2, 8), 0.0)
    first = recipe.model_record(tmp_path, "made-up", "float16")
    assert (first["name"], first["dir"], first["dtype"]) == ("made-up", tmp_path.name, "float16")
    config, weights = first["files"]
    assert config == {"name": "config.json", "bytes": 18,
                      "sha256": hashlib.sha256(b'{"hidden_size": 8}').hexdigest()}
    assert set(weights) == {"name", "bytes", "tensor_table_sha256"}

    _weights(tmp_path / "model-00000-of-00000.safetensors", (2, 8), 1.0)  # other values, the same table
    assert recipe.model_record(tmp_path, "made-up", "float16") == first

    _weights(tmp_path / "model-00000-of-00000.safetensors", (4, 4), 0.0)  # the same size, another table
    reshaped = recipe.model_record(tmp_path, "made-up", "float16")
    assert reshaped["files"][1]["bytes"] == weights["bytes"]
    assert reshaped["files_hash"] != first["files_hash"]

    _weights(tmp_path / "model-00000-of-00000.safetensors", (2, 8), 0.0)
    (tmp_path / "config.json").write_text('{"hidden_size": 9}')
    assert recipe.model_record(tmp_path, "made-up", "float16")["files_hash"] != first["files_hash"]


def test_a_sentence_sets_record_is_its_files_hash(tmp_path: Path) -> None:
    path = tmp_path / "data" / "sentence_sets" / "lexical" / "a_set.json"
    path.parent.mkdir(parents=True)
    path.write_text('{"name": "a_set"}')
    assert recipe.sentence_set_record("a_set", path, root=tmp_path) == {
        "kind": "sentence_set", "name": "a_set", "file": "data/sentence_sets/lexical/a_set.json",
        "sha256": hashlib.sha256(b'{"name": "a_set"}').hexdigest()}


def test_scenarios_played_later_join_the_recipes_sets() -> None:
    one = SimpleNamespace(key="bus/one", set_ref="bus@1", file_hash="aa")
    two = SimpleNamespace(key="winter/two", set_ref="winter@1", file_hash="bb")
    record = recipe.scenario_sets_record([one])
    assert record == {"kind": "scenario_sets", "sets": ["bus@1"],
                      "scenarios": [{"key": "bus/one", "set": "bus@1", "file_hash": "aa"}]}
    later = recipe.add_scenarios(record, [one, two])  # one again, unchanged: listed once
    assert later["sets"] == ["bus@1", "winter@1"]
    assert [s["key"] for s in later["scenarios"]] == ["bus/one", "winter/two"]
    edited = SimpleNamespace(key="bus/one", set_ref="bus@1", file_hash="cc")
    assert [s["file_hash"] for s in recipe.add_scenarios(later, [edited])["scenarios"]] == ["aa", "bb", "cc"]


def _git(folder: Path, *args: str) -> None:
    subprocess.run(["git", "-C", str(folder), "-c", "user.name=t", "-c", "user.email=t@example.com", *args],
                   check=True, capture_output=True)


def test_the_code_is_named_by_its_commit_and_whether_it_had_changes(tmp_path: Path) -> None:
    assert recipe.code_state(tmp_path) == {"commit": None, "dirty": None}  # not a repository
    _git(tmp_path, "init", "-q")
    (tmp_path / "a.py").write_text("x = 1\n")
    _git(tmp_path, "add", "a.py")
    _git(tmp_path, "commit", "-q", "-m", "one")
    state = recipe.code_state(tmp_path)
    assert len(state["commit"]) == 40 and state["dirty"] is False
    (tmp_path / "a.py").write_text("x = 2\n")
    assert recipe.code_state(tmp_path) == {"commit": state["commit"], "dirty": True}
