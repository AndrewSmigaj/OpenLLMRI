"""Read-only audit of the vocabulary set (data/sentence_sets/lexical/vocabulary_v1.json), run before
its capture. It changes nothing: every problem is printed, fixes are made by hand in the set, and
the exit code is 1 while any check fails.

Beside the checks every single-word set gets (docs/studies/lexical_audit.py: shape, duplicates,
tokens, the capture's own reading, the prompt's own words, counts), the vocabulary's own:
  1. the nesting: a family's name begins with its kind's, a kind's with its part of speech's
     prefix, and the word's group is that part of speech;
  2. the sizes: every family that holds words holds exactly ten; with --complete, every family
     the set declares holds words (the gate before the capture);
  3. a table per kind: words, families, words that split, feeling and concreteness;
  4. --draw N: N words drawn at random (seed 1) to be read for a second sense.

Usage, from the repo root:
  .venv/bin/python docs/studies/vocabulary/analysis/audit_set.py [--complete] [--draw 100]
"""
import argparse
import json
import random
import sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from lexical_audit import (  # noqa: E402
    ROOT,
    check_capture,
    check_shape,
    entries,
    finish,
    report_counts,
)

SET = ROOT / "data/sentence_sets/lexical/vocabulary_v1.json"
CATEGORY_FIELDS = ("kind", "family", "concreteness", "feeling", "tokens")
PREFIX = {"noun": "noun_", "verb": "verb_", "adjective": "adj_", "adverb": "adv_", "function": "func_"}
FAMILY_SIZE = 10


def check_nesting(data, problems):
    for label, e in entries(data):
        cats, word = e["categories"], e["target_word"]
        if not cats["kind"].startswith(PREFIX[label]):
            problems.append(f"nesting: {word} is a {label} of kind {cats['kind']}")
        if not cats["family"].startswith(cats["kind"] + "_"):
            problems.append(f"nesting: {word}'s family {cats['family']} is not of its kind {cats['kind']}")


def check_sizes(data, problems, complete):
    declared = {a["id"]: a["values"] for a in data["axes"]}
    families = Counter(e["categories"]["family"] for _, e in entries(data))
    for family, n in families.items():
        if n != FAMILY_SIZE:
            problems.append(f"sizes: {family} holds {n} words, not {FAMILY_SIZE}")
    empty = [f for f in declared["family"] if f not in families]
    print(f"\n{len(families)} of {len(declared['family'])} families written "
          f"({sum(families.values())} of {len(declared['family']) * FAMILY_SIZE} words)")
    if complete:
        problems.extend(f"sizes: {f} holds no words" for f in empty)


def report_kinds(data):
    kinds = defaultdict(Counter)
    families = defaultdict(set)
    for _, e in entries(data):
        cats = e["categories"]
        c = kinds[cats["kind"]]
        c["words"] += 1
        c["split"] += cats["tokens"] == "several"
        c[cats["feeling"]] += 1
        c[cats["concreteness"]] += 1
        families[cats["kind"]].add(cats["family"])
    print(f"\n{'kind':28s} words  fam  split   good  neutral  bad   concrete  abstract")
    for kind, c in kinds.items():
        print(f"{kind:28s} {c['words']:5d} {len(families[kind]):4d} {c['split']:4d} ({c['split'] / c['words']:4.0%})"
              f" {c['good']:4d} {c['neutral']:7d} {c['bad']:4d} {c['concrete']:9d} {c['abstract']:9d}")


def draw(data, n):
    words = [(e["target_word"], e["categories"]["family"]) for _, e in entries(data)]
    picked = random.Random(1).sample(words, min(n, len(words)))
    print(f"\n{len(picked)} words drawn (seed 1), to be read for a second sense:")
    for word, family in picked:
        print(f"  {word:16s} {family}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--complete", action="store_true", help="every declared family must hold words")
    parser.add_argument("--draw", type=int, default=0, help="words to draw for the second-sense read")
    args = parser.parse_args()
    data = json.loads(SET.read_text(encoding="utf-8"))
    problems = []
    check_shape(data, CATEGORY_FIELDS, problems)
    check_nesting(data, problems)
    check_sizes(data, problems, args.complete)
    check_capture(data, problems)
    report_counts(data, ("concreteness", "feeling"), "family", problems)
    report_kinds(data)
    if args.draw:
        draw(data, args.draw)
    finish(problems)


if __name__ == "__main__":
    main()
