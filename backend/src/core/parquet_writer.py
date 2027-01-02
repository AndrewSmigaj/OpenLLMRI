#!/usr/bin/env python3
"""
Batch Parquet writer for consistent data storage across all schemas.
Handles numpy array serialization and batch accumulation.

A flush writes one part beside the file (`<file>.parts/part-00000.parquet` and upward) and
never reads the file back. When the writer is closed the parts are gathered into the one file
every reader knows, and removed. A part is written under another name and renamed, so it is
whole or absent: a capture that is cut off keeps every part it flushed, and `gather_parts` makes
the same file from them later.
"""

import logging
import os
import re
import shutil
from dataclasses import asdict
from pathlib import Path
from types import TracebackType
from typing import Any, Dict, Iterator, List, Optional, Type, Union

import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq

from utils.parquet_utils import serialize_array_for_parquet

logger = logging.getLogger(__name__)

PART = re.compile(r"part-(\d{5,})\.parquet")
GATHER_ROWS = 2048  # rows read and written at a time while gathering, whatever the parts' sizes


def parts_dir(file_path: Union[str, Path]) -> Path:
    """Where a file's parts wait to be gathered: `<file>.parts/` beside it."""
    path = Path(file_path)
    return path.with_name(path.name + ".parts")


def _set_aside(file_path: Path) -> Path:
    """Where the parts go once the new file holds them, until it is in place."""
    return file_path.with_name(file_path.name + ".parts.done")


def _gathering(file_path: Path) -> Path:
    """The new file while it is written."""
    return file_path.with_name(file_path.name + ".gathering")


def _parts(folder: Path) -> List[Path]:
    """The whole parts of a folder, in the order written."""
    if not folder.is_dir():
        return []
    return sorted((p for p in folder.iterdir() if PART.fullmatch(p.name)),
                  key=lambda p: int(PART.fullmatch(p.name).group(1)))  # type: ignore[union-attr]  # matched above


def _conform(batch: pa.RecordBatch, schema: pa.Schema) -> pa.RecordBatch:
    """The batch with the schema's columns: one it lacks is empty, one of a narrower type is
    widened (a column that was empty in its own part takes the type it has elsewhere)."""
    columns = []
    for field in schema:
        if field.name in batch.schema.names:
            column = batch.column(field.name)
            columns.append(column if column.type == field.type else column.cast(field.type))
        else:
            columns.append(pa.nulls(batch.num_rows, field.type))
    return pa.RecordBatch.from_arrays(columns, schema=schema)


def _batches(source: Path) -> Iterator[pa.RecordBatch]:
    yield from pq.ParquetFile(source).iter_batches(batch_size=GATHER_ROWS)


def rows_on_disk(file_path: Union[str, Path]) -> int:
    """How many rows a file holds, gathered or still in its whole parts. Reads only the files'
    footers, and changes nothing."""
    path = Path(file_path)
    new, done = _gathering(path), _set_aside(path)
    # A gather cut off after it set the parts aside left one file holding every row of theirs.
    held = (new if new.exists() else path) if done.exists() else path
    sources = ([held] if held.exists() else []) + _parts(parts_dir(path))
    return sum(pq.ParquetFile(source).metadata.num_rows for source in sources)


def gather_parts(file_path: Union[str, Path]) -> int:
    """Gather a file's parts into the file, after the rows it already holds, and remove them.
    Returns how many rows the parts held (0 when there were none).

    The order keeps the rows safe whenever it is cut off: the new file is written whole beside
    the old one; the parts are set aside (one rename); the new file is put in place (one
    rename); the set-aside parts are removed. A gather that finds parts set aside finishes that
    job first, so no row is ever gathered twice.
    """
    path = Path(file_path)
    new, done = _gathering(path), _set_aside(path)
    if done.exists():  # cut off after the parts were set aside: the new file holds them
        if new.exists():
            os.replace(new, path)
        shutil.rmtree(done)
    elif new.exists():  # cut off while the new file was being written: it is not whole
        new.unlink()

    parts = _parts(parts_dir(path))
    if not parts:
        if parts_dir(path).is_dir():
            shutil.rmtree(parts_dir(path))  # nothing whole in it
        return 0

    sources = ([path] if path.exists() else []) + parts
    schema = pa.unify_schemas([pq.read_schema(source) for source in sources], promote_options="default")
    rows = 0
    with pq.ParquetWriter(new, schema) as writer:
        for source in sources:
            for batch in _batches(source):
                writer.write_batch(_conform(batch, schema))
                if source is not path:
                    rows += batch.num_rows
    os.replace(parts_dir(path), done)
    os.replace(new, path)
    shutil.rmtree(done)
    return rows


class BatchWriter:
    """Batch writer for Parquet files with automatic numpy array handling. Each flush writes a
    part; `close` gathers the parts into the file."""

    def __init__(self, file_path: Union[str, Path], batch_size: Optional[int] = 1000):
        """
        Initialize batch writer.

        Args:
            file_path: Path to write Parquet file
            batch_size: Number of records to accumulate before writing a part; None for a writer
                that is flushed only by its owner (a capture flushes its files together)
        """
        self.file_path = Path(file_path)
        self.batch_size = batch_size
        self.records: List[Dict[str, Any]] = []

        # Ensure parent directory exists
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        # Parts left by a capture that was cut off are kept, and numbered on from
        existing = _parts(parts_dir(self.file_path))
        self._next_part = int(PART.fullmatch(existing[-1].name).group(1)) + 1 if existing else 0  # type: ignore[union-attr]  # matched in _parts

    def add_record(self, record: Any) -> None:
        """
        Add a dataclass record to the batch.

        Args:
            record: Dataclass instance to add
        """
        # Convert dataclass to dict
        record_dict = asdict(record)

        # Convert numpy arrays to lists for Parquet storage
        record_dict = self._serialize_numpy_arrays(record_dict)

        self.records.append(record_dict)

        # Auto-flush when batch is full
        if self.batch_size is not None and len(self.records) >= self.batch_size:
            self.flush()

    def _serialize_numpy_arrays(self, record_dict: Dict[str, Any]) -> Dict[str, Any]:
        """Convert numpy arrays to lists for Parquet storage."""
        serialized: Dict[str, Any] = {}

        for key, value in record_dict.items():
            if isinstance(value, np.ndarray):
                serialized[key] = serialize_array_for_parquet(value)
            else:
                serialized[key] = value

        return serialized

    def flush(self) -> None:
        """Write the accumulated records as one part. The file itself is not read or written:
        `close` (or `gather_parts`) makes it from the parts."""
        if not self.records:
            return

        try:
            table = pa.Table.from_pylist(self.records)
            folder = parts_dir(self.file_path)
            folder.mkdir(exist_ok=True)
            part = folder / f"part-{self._next_part:05d}.parquet"
            writing = part.with_name(part.name + ".writing")
            pq.write_table(table, writing)
            os.replace(writing, part)  # whole or absent
            self._next_part += 1

            # Clear batch
            self.records.clear()

        except Exception as e:
            # Log the error and keep the records, so a later flush can write them
            logger.error("Failed to write a part of %s: %s", self.file_path, e)
            raise

    def close(self) -> None:
        """Flush what is left and gather the parts into the file. A column added since the file
        was started (a session taken up again after a schema change) is joined, empty for the
        rows before it."""
        self.flush()
        gather_parts(self.file_path)

    def __enter__(self) -> "BatchWriter":
        """Context manager entry."""
        return self

    def __exit__(
        self,
        exc_type: Optional[Type[BaseException]],
        exc_val: Optional[BaseException],
        exc_tb: Optional[TracebackType],
    ) -> None:
        """Context manager exit: write what is left and gather the parts into the file."""
        self.close()


def write_records_batch(records: List[Any], file_path: str, batch_size: int = 1000) -> None:
    """
    Convenience function to write a list of records in batches.

    Args:
        records: List of dataclass instances
        file_path: Path to write Parquet file
        batch_size: Batch size for writing
    """
    with BatchWriter(file_path, batch_size) as writer:
        for record in records:
            writer.add_record(record)
