"""Slice 2, step 2: the capture writer as it was against the one that writes parts.

Made-up rows of the residual stream's width (2,880 values), flushed every 1,000 rows as a
capture does. Each run is a process of its own, so its peak memory is its own.

    .venv/bin/python docs/scratchpad/slice_2/writer_bench.py            # the table
    .venv/bin/python docs/scratchpad/slice_2/writer_bench.py old 2400 <folder>   # one run

The old writer is kept here as it was before this step (it read the whole file back and wrote
it again at every flush).
"""

from __future__ import annotations

import json
import resource
import shutil
import subprocess
import sys
import tempfile
import time
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any, Dict, List

import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "backend" / "src"))

from core.parquet_writer import BatchWriter  # noqa: E402
from utils.parquet_utils import serialize_array_for_parquet  # noqa: E402

WIDTH, BATCH, SIZES = 2880, 1000, (2400, 12000, 36000)


@dataclass
class Row:
    probe_id: str
    layer: int
    token_position: int
    residual_stream: np.ndarray[Any, Any]
    residual_dims: int
    capture_type: str


class OldWriter:
    """The writer before slice 2: every flush read the file back and wrote all of it again."""

    def __init__(self, path: Path, batch_size: int) -> None:
        self.path, self.batch_size, self.records = path, batch_size, []  # type: ignore[var-annotated]

    def add_record(self, record: Any) -> None:
        self.records.append({k: serialize_array_for_parquet(v) if isinstance(v, np.ndarray) else v
                             for k, v in asdict(record).items()})
        if len(self.records) >= self.batch_size:
            self.flush()

    def flush(self) -> None:
        if not self.records:
            return
        table = pa.Table.from_pylist(self.records)
        if self.path.exists():
            table = pa.concat_tables([pq.read_table(self.path), table], promote_options="default")
        pq.write_table(table, self.path)
        self.records.clear()

    def close(self) -> None:
        self.flush()


def one_run(which: str, n: int, folder: Path) -> Dict[str, Any]:
    path = folder / f"{which}_{n}.parquet"
    writer: Any = OldWriter(path, BATCH) if which == "old" else BatchWriter(path, BATCH)
    rng = np.random.default_rng(1)
    started = time.perf_counter()
    for i in range(n):
        vector = rng.standard_normal(WIDTH).astype(np.float16)
        writer.add_record(Row(f"probe_{i // 24:06d}", i % 24, 1, vector, WIDTH, "batch"))
    writer.close()
    seconds = time.perf_counter() - started
    return {"which": which, "rows": n, "seconds": round(seconds, 1),
            "peak_mb": round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024),
            "file_mb": round(path.stat().st_size / 1e6, 1),
            "rows_in_file": pq.ParquetFile(path).metadata.num_rows}


def main() -> None:
    if len(sys.argv) == 4:
        print(json.dumps(one_run(sys.argv[1], int(sys.argv[2]), Path(sys.argv[3]))))
        return
    folder = Path(tempfile.mkdtemp(prefix="writer_bench_"))
    results: List[Dict[str, Any]] = []
    try:
        for n in SIZES:
            for which in ("old", "new"):
                out = subprocess.run([sys.executable, __file__, which, str(n), str(folder)],
                                     check=True, capture_output=True, text=True).stdout
                results.append(json.loads(out))
                print(results[-1], flush=True)
        smallest = SIZES[0]
        same = pq.read_table(folder / f"old_{smallest}.parquet").equals(pq.read_table(folder / f"new_{smallest}.parquet"))
        print(f"the two files of {smallest} rows hold the same table: {same}")
    finally:
        shutil.rmtree(folder)
    print("\n| rows | writer | seconds | peak memory (MB) | file (MB) |\n|---|---|---|---|---|")
    for r in results:
        print(f"| {r['rows']:,} | {r['which']} | {r['seconds']} | {r['peak_mb']:,} | {r['file_mb']} |")


if __name__ == "__main__":
    main()
