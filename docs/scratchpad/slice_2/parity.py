"""Compare two captures in the lake bit for bit, item by item.

Items are matched by their input text (the same text twice in a set is matched in order). For every
matched item, layer and token position, the stored residual stream, embedding and routing weights
of the two captures are compared as bytes; where they differ, the largest absolute difference is
given. The token records are compared on the target's position and token, and the prompt's length.

    .venv/bin/python docs/scratchpad/slice_2/parity.py session_d06b9886 session_a644abd9

The first capture is the smaller one: every one of its items must be found in the second.
Exit status 0 when everything matched is equal, 1 otherwise.
"""
import sys
from pathlib import Path

import numpy as np
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.parquet as pq

LAKE = Path(__file__).resolve().parents[3] / "data" / "lake"
VECTORS = {"residual_streams": "residual_stream", "embeddings": "embedding", "routing": "routing_weights"}
TOKEN_FIELDS = ("target_token_position", "target_token_id", "total_tokens", "label")


def token_rows(session):
    columns = ["probe_id", "input_text", *TOKEN_FIELDS]
    return pq.read_table(LAKE / session / "tokens.parquet", columns=columns).to_pylist()


def match(rows_a, rows_b):
    """Pairs of (row of a, row of b) with the same input text, in order; and a's rows left over."""
    by_text = {}
    for row in rows_b:
        by_text.setdefault(row["input_text"], []).append(row)
    pairs, missing = [], []
    for row in rows_a:
        same = by_text.get(row["input_text"])
        if same:
            pairs.append((row, same.pop(0)))
        else:
            missing.append(row)
    return pairs, missing


def vectors(session, name, column, probe_ids):
    """{(probe id, layer, token position): the stored vector} for the given items."""
    table = pq.read_table(LAKE / session / f"{name}.parquet",
                          columns=["probe_id", "layer", "token_position", column])
    wanted = pa.array(sorted(probe_ids), type=table.schema.field("probe_id").type)
    table = table.filter(pc.is_in(table["probe_id"], value_set=wanted))
    dtype = table.schema.field(column).type.value_type.to_pandas_dtype()
    out = {}
    for row in table.to_pylist():
        out[(row["probe_id"], row["layer"], row["token_position"])] = np.asarray(row[column], dtype=dtype)
    return out


def main(a, b):
    pairs, missing = match(token_rows(a), token_rows(b))
    print(f"{a} against {b}: {len(pairs)} items matched by their text, {len(missing)} of the first not found")
    ok = not missing and bool(pairs)

    differing = [(ra["probe_id"], f) for ra, rb in pairs for f in TOKEN_FIELDS if ra[f] != rb[f]]
    print(f"token records: {len(pairs) * len(TOKEN_FIELDS) - len(differing)} of {len(pairs) * len(TOKEN_FIELDS)} fields equal"
          + (f"; differing: {differing[:5]}" if differing else ""))
    ok = ok and not differing

    to_b = {ra["probe_id"]: rb["probe_id"] for ra, rb in pairs}
    for name, column in VECTORS.items():
        va = vectors(a, name, column, set(to_b))
        vb = vectors(b, name, column, set(to_b.values()))
        equal = compared = absent = 0
        worst = (0.0, None)
        for (probe, layer, position), x in va.items():
            y = vb.get((to_b[probe], layer, position))
            if y is None:
                absent += 1
                continue
            compared += 1
            if x.dtype == y.dtype and x.shape == y.shape and x.tobytes() == y.tobytes():
                equal += 1
            elif x.shape == y.shape:
                diff = float(np.max(np.abs(x.astype(np.float64) - y.astype(np.float64))))
                if diff >= worst[0]:
                    worst = (diff, (probe, layer, position))
            else:
                worst = (float("inf"), (probe, layer, position))
        line = f"{name}: {equal} of {compared} vectors equal bit for bit"
        if absent:
            line += f"; {absent} of the first capture's not in the second"
        if equal != compared:
            line += f"; largest difference {worst[0]:.3g} at {worst[1]}"
        print(line)
        ok = ok and compared > 0 and equal == compared and not absent
    print("EQUAL" if ok else "NOT EQUAL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
