"""The token ids of every pass a capture keeps states from: `sequences.parquet` (DESIGN.md DATA-10).

One row for each pass through the model, in capture order, written through the capture's own
writers. With it a pass can be run again from exactly the tokens it ran on, and a state's place
in its pass can be read back as text.

    pass_index     0, 1, 2, ...; goes on when a session is taken up again
    run            an agent run: "<scenario>#<n>"; a sentence run: its sequence id; else null
    step           an agent run: the tick; a sentence capture: the item's place in its set
    token_ids      the whole sequence the pass ran on
    prompt_tokens  how many of them are the prompt (the rest is what the model generated)
    places_json    the places that belong to the pass and not to one item: {"name": [positions]}
    created_at     when the pass ran

The key is `pass_index` because `sequence_id` is already a column of `tokens.parquet`.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional

import pyarrow.parquet as pq

from core.parquet_writer import rows_on_disk

SEQUENCES_FILE = "sequences.parquet"


@dataclass
class PassRecord:
    pass_index: int
    run: Optional[str]
    step: Optional[int]
    token_ids: List[int]
    prompt_tokens: int
    places_json: str
    created_at: str


def pass_record(pass_index: int, token_ids: List[int], *, prompt_tokens: int, run: Optional[str] = None,
                step: Optional[int] = None, places: Optional[Dict[str, List[int]]] = None) -> PassRecord:
    return PassRecord(pass_index=pass_index, run=run, step=step, token_ids=[int(t) for t in token_ids],
                      prompt_tokens=prompt_tokens, places_json=json.dumps(places or {}),
                      created_at=datetime.now().isoformat())


def passes_on_disk(session_dir: Path) -> int:
    """How many passes a capture has written, gathered or still in parts: its next pass's index."""
    return rows_on_disk(Path(session_dir) / SEQUENCES_FILE)


def read_pass(session_dir: Path, pass_index: int) -> Optional[PassRecord]:
    """One pass of a finished capture, or None when the capture has no such pass (or no passes file:
    a capture from before it)."""
    path = Path(session_dir) / SEQUENCES_FILE
    if not path.exists():
        return None
    rows = pq.read_table(path, filters=[("pass_index", "=", pass_index)]).to_pylist()
    return PassRecord(**rows[0]) if rows else None
