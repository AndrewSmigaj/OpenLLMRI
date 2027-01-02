"""The capture writer: each flush writes a part, and the parts are gathered into the one file
readers know when the capture ends (slice 2, step 2).

A part is whole or absent, so a capture that is cut off keeps every part it flushed; gathering
them later makes the same file the capture's own end would have made.
"""

from __future__ import annotations

import sys
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional

import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from core.parquet_writer import BatchWriter, gather_parts, parts_dir, rows_on_disk  # noqa: E402
from utils.parquet_utils import serialize_array_for_parquet  # noqa: E402


@dataclass
class Row:
    probe_id: str
    layer: int
    vector: np.ndarray[Any, Any]
    note: Optional[str] = None


@dataclass
class WiderRow(Row):
    place: Optional[str] = None  # a column the first rows of a capture did not have


def rows(n: int, start: int = 0, note_from: Optional[int] = None) -> List[Row]:
    """n rows with a small vector each; `note` is empty below `note_from` and filled from it on."""
    rng = np.random.default_rng(start)
    return [Row(f"p{i}", i % 24, rng.standard_normal(8).astype(np.float16),
                note=None if note_from is None or i < note_from else f"note {i}")
            for i in range(start, start + n)]


def whole(records: List[Any], path: Path) -> pa.Table:
    """The same rows written in one table, without the writer: what one flush of them all wrote
    before there were parts."""
    path.parent.mkdir(parents=True, exist_ok=True)
    dicts = [{k: serialize_array_for_parquet(v) if isinstance(v, np.ndarray) else v for k, v in asdict(r).items()}
             for r in records]
    pq.write_table(pa.Table.from_pylist(dicts), path)
    return pq.read_table(path)


def as_dicts(table: pa.Table) -> List[Dict[str, Any]]:
    return list(table.to_pylist())


def test_a_flush_writes_a_part_and_leaves_the_file_alone(tmp_path: Path) -> None:
    path = tmp_path / "residual_streams.parquet"
    writer = BatchWriter(path, batch_size=4)
    for r in rows(9):
        writer.add_record(r)  # two flushes of four; one row waits
    parts = sorted(p.name for p in parts_dir(path).iterdir())
    assert parts == ["part-00000.parquet", "part-00001.parquet"]
    assert not path.exists()
    assert pq.read_table(parts_dir(path) / "part-00001.parquet").num_rows == 4


def test_rows_written_in_parts_equal_the_rows_written_whole(tmp_path: Path) -> None:
    records = rows(25, note_from=10)  # `note` is empty in the first two parts, filled later
    path = tmp_path / "parts" / "residual_streams.parquet"
    writer = BatchWriter(path, batch_size=4)
    for r in records:
        writer.add_record(r)
    writer.close()
    gathered = pq.read_table(path)
    assert gathered.equals(whole(records, tmp_path / "whole" / "residual_streams.parquet"))
    assert gathered.schema.field("note").type == pa.string()
    assert not parts_dir(path).exists()


def test_a_cut_off_captures_parts_make_the_one_file(tmp_path: Path) -> None:
    path = tmp_path / "tokens.parquet"
    writer = BatchWriter(path, batch_size=4)
    for r in rows(10):
        writer.add_record(r)
    del writer  # the capture dies: two parts on disk, two rows never flushed
    assert not path.exists()
    assert gather_parts(path) == 8
    assert [d["probe_id"] for d in as_dicts(pq.read_table(path))] == [f"p{i}" for i in range(8)]
    assert not parts_dir(path).exists()
    assert gather_parts(path) == 0  # nothing left to gather; the file stays as it is
    assert pq.read_table(path).num_rows == 8


def test_a_session_taken_up_again_joins_its_old_file_and_its_new_parts(tmp_path: Path) -> None:
    path = tmp_path / "tokens.parquet"
    first, second = rows(6), rows(7, start=6)
    whole(first, path)
    writer = BatchWriter(path, batch_size=3)
    for r in second:
        writer.add_record(r)
    writer.close()
    assert pq.read_table(path).equals(whole(first + second, tmp_path / "whole.parquet"))


def test_a_column_added_midway_is_empty_for_the_rows_before_it(tmp_path: Path) -> None:
    path = tmp_path / "tokens.parquet"
    writer = BatchWriter(path, batch_size=2)
    for r in rows(4):
        writer.add_record(r)
    for i in range(4, 7):
        writer.add_record(WiderRow(f"p{i}", 0, np.zeros(8, dtype=np.float16), place="carrier"))
    writer.close()
    table = pq.read_table(path)
    assert table.column("place").to_pylist() == [None] * 4 + ["carrier"] * 3
    assert table.column_names == ["probe_id", "layer", "vector", "note", "place"]


def test_part_numbers_go_on_after_a_cut_off(tmp_path: Path) -> None:
    path = tmp_path / "tokens.parquet"
    writer = BatchWriter(path, batch_size=2)
    for r in rows(4):
        writer.add_record(r)
    del writer  # cut off with two parts
    again = BatchWriter(path, batch_size=2)
    for r in rows(2, start=4):
        again.add_record(r)
    assert sorted(p.name for p in parts_dir(path).iterdir())[-1] == "part-00002.parquet"
    again.close()
    assert [d["probe_id"] for d in as_dicts(pq.read_table(path))] == [f"p{i}" for i in range(6)]


def test_a_gather_cut_off_between_its_renames_does_not_double_the_rows(tmp_path: Path) -> None:
    """Gathering writes the new file beside the old one, sets the parts aside, then puts the new
    file in place. Cut off after the parts were set aside, the next gather finishes the job."""
    path = tmp_path / "tokens.parquet"
    done = path.with_name(path.name + ".parts.done")
    new = path.with_name(path.name + ".gathering")

    # cut off before the new file was put in place: it is whole, and it goes in
    whole(rows(5), new)
    done.mkdir()
    pq.write_table(pa.table({"probe_id": ["stale"]}), done / "part-00000.parquet")
    assert rows_on_disk(path) == 5
    assert gather_parts(path) == 0
    assert pq.read_table(path).num_rows == 5 and not new.exists() and not done.exists()

    # cut off after it was put in place: only the set-aside parts are left to remove
    done.mkdir()
    pq.write_table(pa.table({"probe_id": ["stale"]}), done / "part-00000.parquet")
    assert rows_on_disk(path) == 5
    assert gather_parts(path) == 0
    assert pq.read_table(path).num_rows == 5 and not done.exists()


def test_the_rows_on_disk_are_the_files_and_its_whole_parts(tmp_path: Path) -> None:
    path = tmp_path / "tokens.parquet"
    assert rows_on_disk(path) == 0
    writer = BatchWriter(path, batch_size=4)
    for r in rows(10):
        writer.add_record(r)  # two parts of four; two rows never flushed
    (parts_dir(path) / "part-00002.parquet.writing").write_bytes(b"cut off")
    assert rows_on_disk(path) == 8
    assert gather_parts(path) == 8 and rows_on_disk(path) == 8
    again = BatchWriter(path, batch_size=4)
    for r in rows(4, start=10):
        again.add_record(r)
    assert rows_on_disk(path) == 12  # the file, and the part after it


def test_nothing_written_makes_no_file(tmp_path: Path) -> None:
    path = tmp_path / "tokens.parquet"
    BatchWriter(path, batch_size=4).close()
    assert not path.exists() and not parts_dir(path).exists()


def test_a_part_that_was_being_written_is_left_out(tmp_path: Path) -> None:
    """A part is written under another name and renamed, so a half-written one is never read."""
    path = tmp_path / "tokens.parquet"
    writer = BatchWriter(path, batch_size=2)
    for r in rows(2):
        writer.add_record(r)
    (parts_dir(path) / "part-00001.parquet.writing").write_bytes(b"half a part")
    assert gather_parts(path) == 2
    assert pq.read_table(path).num_rows == 2


# --- a capture's four files together -----------------------------------------------------------

def _item(i: int, layers: int = 24) -> Any:
    """One captured item as the capture service hands it to its writers: a token row, and a row a
    layer in each of the three vector files."""
    from schemas.embedding import create_embedding_record
    from schemas.residual_stream import create_residual_stream_state
    from schemas.routing import create_routing_record
    from schemas.tokens import create_probe_record
    from services.probes.probe_processor import ProbeCapture

    pid = f"p{i}"
    return ProbeCapture(
        probe_id=pid, session_id="session_x",
        probe_record=create_probe_record(pid, "session_x", f"text {i}", "word", 1, 1, 3),
        routing_records=[create_routing_record(pid, layer, 1, np.full(32, 1 / 32, dtype=np.float32))
                         for layer in range(layers)],
        embedding_records=[create_embedding_record(pid, layer, 1, np.zeros(8, dtype=np.float16))
                           for layer in range(layers)],
        residual_stream_records=[create_residual_stream_state(pid, layer, 1, np.zeros(8, dtype=np.float16))
                                 for layer in range(layers)])


def _items_of(path: Path) -> List[str]:
    seen: List[str] = []
    for pid in pq.read_table(path, columns=["probe_id"]).column(0).to_pylist():
        if pid not in seen:
            seen.append(pid)
    return seen


def test_the_four_files_parts_cover_the_same_items(tmp_path: Path) -> None:
    """The four writers flush together, between items, so part n of every file holds the same
    items: a capture that is cut off keeps whole items, never a token row without its vectors."""
    from services.probes.integrated_capture_service import (
        ITEM_FILES,
        SessionBatchWriters,
        gather_capture,
    )

    writers = SessionBatchWriters("session_x", str(tmp_path), batch_size=100)
    for i in range(11):
        writers.write_probe_data(_item(i))  # 24 rows an item: the fifth and the tenth fill the batch
    folder = tmp_path / "session_x"
    for name in ITEM_FILES:
        parts = sorted(parts_dir(folder / name).iterdir())
        assert [_items_of(p) for p in parts] == [[f"p{i}" for i in range(5)], [f"p{i}" for i in range(5, 10)]], name

    del writers  # cut off: the eleventh item was never flushed
    assert gather_capture(folder) == {"routing.parquet": 240, "embeddings.parquet": 240,
                                      "residual_streams.parquet": 240, "sequences.parquet": 0,
                                      "tokens.parquet": 10}
    for name in ITEM_FILES:
        assert _items_of(folder / name) == [f"p{i}" for i in range(10)], name


def test_closing_a_captures_writers_leaves_the_four_files_and_no_parts(tmp_path: Path) -> None:
    from services.probes.integrated_capture_service import ITEM_FILES, SessionBatchWriters

    writers = SessionBatchWriters("session_x", str(tmp_path), batch_size=100)
    for i in range(7):
        writers.write_probe_data(_item(i))
    writers.close_all()
    folder = tmp_path / "session_x"
    assert sorted(p.name for p in folder.iterdir()) == sorted(ITEM_FILES)
    for name in ITEM_FILES:
        assert _items_of(folder / name) == [f"p{i}" for i in range(7)], name
