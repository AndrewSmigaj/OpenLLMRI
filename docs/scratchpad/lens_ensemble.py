"""Would several lenses combined read better than one? (2026-12-28; a question, not a feature.)

Read-only: it builds nothing and writes only its own result file. For lenses of one capture that
share their items and folds, it repeats the validation's held-out scoring
(services/lenses/validate.py, `heldout_scores`) at each lens's k and keeps what the validation
throws away: every held-out item's node and predicted value in every lens. Then it combines them.

Two things are called an ensemble here, and they are different instruments:

- **A vote of lenses.** Each lens gives a held-out item a value of the axis (the commonest value
  among the training items of the node the item lands in). The votes are counted plainly, or
  weighted: by lens (how well the lens's nodes fit their training items), by node (how pure the
  node is, times how clearly the item landed in it), or softly (each node's whole spread of
  values, summed). A vote has no nodes of its own: it is a classifier made of lenses.
- **A consensus lens.** Training items are grouped by how often the lenses put them in the same
  node (average linkage on one minus that share, cut at k), which gives nodes again. A held-out
  item takes the consensus node of its nearest training items, pooled over the lenses' spaces
  with each lens counting the same: the validation's own vote, over several spaces.

Every weight comes from training items alone. The single lenses' scores must equal their stored
validations: the script counts the layers where they do.

Run from backend/src:
    PYTHONPATH=. ../../.venv/bin/python ../../docs/scratchpad/lens_ensemble.py SESSION OUT.json LENS [LENS ...]
"""
import itertools
import json
import sys
import time
from typing import Any, Dict, List, Sequence, Tuple

import numpy as np

AXIS = "label"
WORKERS = 2


def layer_run(states: np.ndarray, folds: List[np.ndarray], truth: np.ndarray,
              lenses: Dict[str, Tuple[Any, Any, int, int]]) -> Dict[str, Any]:
    """One layer. Per lens and held-out item: the predicted value, the node's purity, the winning
    node's share of the neighbour vote, the node's spread of values and the lens's fit to its
    training items; and the consensus lens's predicted value."""
    from scipy.spatial.distance import cdist
    from sklearn.cluster import AgglomerativeClustering

    from services.lenses import groupings, reductions
    from services.lenses.validate import K_RANGE, VOTE_NEIGHBOURS, _majority, nearest, vote

    n, values, top = len(states), int(truth.max()) + 1, max(K_RANGE)
    per = {name: {"pred": np.full(n, -1), "purity": np.zeros(n), "share": np.zeros(n),
                  "soft": np.zeros((n, values)), "fit": np.zeros(n), "size": np.zeros(n)} for name in lenses}
    consensus, raw_pred, far, dim = np.full(n, -1), np.full(n, -1), np.zeros(n), np.zeros(n)
    k_consensus = int(np.median([k for _, _, _, k in lenses.values()]))
    for test in folds:
        train = np.setdiff1d(np.arange(n), test)
        fits: Dict[str, Tuple[np.ndarray, np.ndarray, np.ndarray]] = {}
        together = np.zeros((len(train), len(train)))
        spaces = []
        # The item's raw-space neighbourhood among the training items, with no label in it: how far
        # out it sits (its mean distance to its nearest, over the training items' own median) and
        # the neighbourhood's local dimension (Levina and Bickel's estimate). And a plain read of
        # raw space beside the lenses: the same vote, on the nearest training items' values.
        rows = np.repeat(np.arange(len(test)), VOTE_NEIGHBOURS)
        raw = cdist(states[test], states[train])
        idx = np.argsort(raw, axis=1)[:, :VOTE_NEIGHBOURS]
        order = np.maximum(np.take_along_axis(raw, idx, axis=1), 1e-12)
        own = np.sort(cdist(states[train], states[train]), axis=1)[:, 1:VOTE_NEIGHBOURS + 1]
        far[test] = order.mean(axis=1) / np.median(own.mean(axis=1))
        dim[test] = (VOTE_NEIGHBOURS - 1) / np.maximum(np.log(order[:, -1:] / order[:, :-1]).sum(axis=1), 1e-12)
        tally = np.zeros((len(test), values))
        np.add.at(tally, (rows, truth[train][idx].ravel()), (1.0 / order).ravel())
        raw_pred[test] = tally.argmax(axis=1)
        for name, (settings, grouping, seed, k) in lenses.items():
            key = f"{settings!r}|{seed}"  # lenses that share a reduction share its fit
            if key not in fits:
                fitted = reductions.fit(states[train], settings, seed)
                fits[key] = (fitted.embedding, *nearest(fitted.place(states[test]), fitted.embedding))
            train_emb, near, dist = fits[key]
            cut = groupings.fit(train_emb, grouping, seed, top).cut(k)
            assigned, share = vote(near, dist, cut, k)
            majority = _majority(cut, truth[train], k)
            spread = np.stack([np.bincount(truth[train][cut == c], minlength=values) for c in range(k)]).astype(float)
            spread /= np.maximum(spread.sum(axis=1, keepdims=True), 1)
            record = per[name]
            record["pred"][test] = majority[assigned]
            record["purity"][test] = spread.max(axis=1)[assigned]
            record["share"][test] = share
            record["soft"][test] = spread[assigned]
            record["fit"][test] = float((majority[cut] == truth[train]).mean())
            record["size"][test] = (np.bincount(cut, minlength=k) / len(train))[assigned]
            together += cut[:, None] == cut[None, :]
            spaces.append((near, dist))
        nodes = AgglomerativeClustering(n_clusters=k_consensus, metric="precomputed", linkage="average") \
            .fit_predict(1.0 - together / len(lenses))
        votes = np.zeros((len(test), k_consensus))
        for near, dist in spaces:
            weight = 1.0 / (dist + 1e-9)
            weight /= weight.sum(axis=1, keepdims=True)
            np.add.at(votes, (rows, nodes[near].ravel()), weight.ravel())
        consensus[test] = _majority(nodes, truth[train], k_consensus)[votes.argmax(axis=1)]
    spectrum = np.linalg.svd(states - states.mean(axis=0), compute_uv=False) ** 2
    return {"per": per, "consensus": consensus, "raw_pred": raw_pred, "far": far, "dim": dim,
            "pca50": float(spectrum[:50].sum() / spectrum.sum()),  # the variance 50 components keep
            "participation": float(spectrum.sum() ** 2 / (spectrum ** 2).sum())}  # effective dimensions


def combine(per: Dict[str, Dict[str, np.ndarray]], names: Sequence[str], how: str) -> np.ndarray:
    """The members' votes for each held-out item, counted `how`; a tie goes to the soft sum."""
    n, values = per[names[0]]["soft"].shape
    soft = sum(per[name]["soft"] for name in names)
    if how == "soft":
        return np.asarray(soft.argmax(axis=1))
    tally = np.zeros((n, values))
    for name in names:
        record = per[name]
        weight = {"plain": np.ones(n), "by lens": record["fit"], "by node": record["purity"] * record["share"]}[how]
        np.add.at(tally, (np.arange(n), record["pred"]), weight)
    return np.asarray((tally + 1e-6 * soft).argmax(axis=1))


def kappa(truth: np.ndarray, predicted: np.ndarray) -> float:
    from sklearn.metrics import cohen_kappa_score

    return round(float(cohen_kappa_score(truth, predicted)), 4)


def main(session: str, out: str, names: List[str]) -> None:
    from joblib import Parallel, delayed

    from services.lenses.data import load_states
    from services.lenses.flows import axes_of
    from services.lenses.groupings import grouping_settings
    from services.lenses.store import lens_dir, read_manifest, resolve_holdout
    from services.lenses.validate import axis_codes, make_folds
    from services.lenses.view import open_lens

    started = time.time()
    views = {name: open_lens(session, name) for name in names}
    manifests = {name: read_manifest(lens_dir(session, name)) for name in names}
    first, manifest = views[names[0]], manifests[names[0]]
    ids = [item["probe_id"] for item in first.items]
    for name in names:  # one set of items, one site and one seed, or the folds are not the same folds
        assert [item["probe_id"] for item in views[name].items] == ids, f"{name}: other items"
        assert views[name].layers == first.layers, f"{name}: other layers"
        assert manifests[name].site == manifest.site and manifests[name].settings.seed == manifest.settings.seed, name
    design = resolve_holdout(lens_dir(session, names[0]), manifest, None, None)
    truth = axis_codes(first.items, {AXIS: axes_of(first)[AXIS]})[AXIS]
    assert (truth >= 0).all()
    folds, folding = make_folds(first.items, design.family_field, 5, manifest.settings.seed,
                                design.whole_families, design.max_folds)
    stored = {name: json.loads((lens_dir(session, name) / "validation.json").read_text()) for name in names}
    ks = {name: json.loads((lens_dir(session, name) / views[name].version / "version.json").read_text())["k_per_layer"]
          for name in names}  # each lens at its current version's k
    states = load_states(session, ids, manifest.site.source, manifest.site.token_position)

    def members(li: int) -> Dict[str, Tuple[Any, Any, int, int]]:
        return {name: (manifests[name].settings.at(li), grouping_settings(manifests[name].settings),
                       manifests[name].settings.seed, ks[name][li]) for name in names}

    done = Parallel(n_jobs=WORKERS, backend="loky")(
        delayed(layer_run)(states[layer], folds, truth, members(li)) for li, layer in enumerate(first.layers))
    runs = dict(zip(first.layers, done))

    kind = {name: f"{manifests[name].settings.reduction}" for name in names}
    groups = {"all": names}
    for reduction in sorted(set(kind.values())):
        members = [name for name in names if kind[name] == reduction]
        if 1 < len(members) < len(names):
            groups[f"the {reduction} lenses"] = members
    layers: Dict[str, Any] = {}
    matches = {name: 0 for name in names}
    for layer in first.layers:
        per, row = runs[layer]["per"], {}
        row["single"] = {name: kappa(truth, per[name]["pred"]) for name in names}
        for name in names:
            was = stored[name]["layers"][str(layer)][str(ks[name][first.layers.index(layer)])]["heldout"][AXIS]["kappa"]
            matches[name] += int(abs(was - row["single"][name]) < 5e-5)
        row["vote"] = {group: {how: kappa(truth, combine(per, members, how)) for how in ("plain", "by lens", "by node", "soft")}
                       for group, members in groups.items()}
        row["consensus_lens"] = kappa(truth, runs[layer]["consensus"])
        row["raw_nearest"] = kappa(truth, runs[layer]["raw_pred"])
        fits = np.stack([per[name]["fit"] for name in names])  # the same for every item of a fold
        picked = np.stack([per[name]["pred"] for name in names])[fits.argmax(axis=0), np.arange(len(truth))]
        row["picked_by_fit"] = kappa(truth, picked)
        row["pca50"], row["participation"] = round(runs[layer]["pca50"], 4), round(runs[layer]["participation"], 2)
        right = np.stack([per[name]["pred"] == truth for name in names])
        row["right"] = {"every lens": round(float(right.all(axis=0).mean()), 4),
                        "at least one": round(float(right.any(axis=0).mean()), 4),
                        "the vote (soft, all)": round(float((combine(per, names, "soft") == truth).mean()), 4),
                        "best single": round(float(right.mean(axis=1).max()), 4)}
        row["same answer"] = round(float(np.mean([(per[a]["pred"] == per[b]["pred"]).mean()
                                                  for a, b in itertools.combinations(names, 2)])), 4)
        row["ceiling"] = stored[names[0]]["comparison"][str(layer)]["ceiling"]["kappa"]
        layers[str(layer)] = row
    record = {"session": session, "axis": AXIS, "lenses": names, "k": {name: sorted(set(ks[name])) for name in names},
              "folds": folding, "groups": groups, "layers_matching_the_stored_validation": matches,
              "layers": layers, "seconds": round(time.time() - started, 1)}
    with open(out, "w") as handle:
        json.dump(record, handle, indent=1)
    fold = np.zeros(len(truth), dtype=int)
    for number, test in enumerate(folds):
        fold[test] = number
    stacked = {key: np.stack([[runs[layer]["per"][name][key] for name in names] for layer in first.layers])
               for key in ("pred", "purity", "share", "fit", "size")}  # [layers, lenses, items]
    np.savez_compressed(out.rsplit(".", 1)[0] + "_items.npz", truth=truth, fold=fold, lenses=np.array(names),
                        layers=np.array(first.layers), values=np.array(axes_of(first)[AXIS]),
                        probe_ids=np.array(ids), **stacked,
                        **{key: np.stack([runs[layer][key] for layer in first.layers])
                           for key in ("consensus", "raw_pred", "far", "dim")})
    print(json.dumps({"matches": matches, "seconds": record["seconds"]}))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
