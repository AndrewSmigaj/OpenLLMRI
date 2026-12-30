---
title: "How Neural Networks Organize Concepts: Introducing Concept Trajectory Analysis for Deep Learning Interpretability"
kind: paper
written: here
authors: [Andrew Smigaj, Claude Anthropic, Grok xAI]
date: "2025-07"
status: paper, July 2025
areas: [representation_geometry, word_meaning]
note: >-
  The method this software grew from. Concept Trajectory Analysis clusters each layer's
  activations and follows items from cluster to cluster across layers. On GPT-2 it reports that
  words are organised mainly by grammatical function, with meaning kept at finer scales.
caution: >-
  Earlier work, on GPT-2 and on a small medical model, written before this software. The text
  the library serves is taken from the PDF, whose letter pairs such as "fi" and "fl" and whose
  dashes are missing from the extracted text; the PDF itself is complete.
file: docs/research/concepttrajectoryanalysis.pdf
links:
  - name: SOTA Verified
    url: https://sotaverified.org/papers/how-neural-networks-organize-concepts
digest:
  by: Claude
  date: "2026-12-29"
  basis: the paper's abstract and its section on limitations, read from the PDF in the repository
---

## What it shows

Concept Trajectory Analysis (CTA) tracks how a network organises concepts by following their
paths through clustered activation spaces, layer by layer.

- **GPT-2 organises words mainly by grammatical function, not by meaning.** With 1,228
  single-token words, 48.5% converge to common grammatical pathways, where nouns travel
  together whether they name animals, objects or abstractions. Semantic distinctions are kept
  at finer scales (the paper reports χ² = 95.90, p < 0.0001).
- **A change of organisation across layers.** A windowed analysis finds a transition from a
  semantic to a grammatical organisation in GPT-2.
- **A second case, in medicine.** On a heart-disease model, CTA shows the pathways by which
  patients are sorted by risk, and demographic biases: one path over-predicts for men, and its
  members are 83% male.

## How

Each layer's activations are clustered, and each item's sequence of clusters across layers is
its trajectory. Windows of layers are analysed to find where the organisation changes. A
language model writes the interpretation of each path, beside the statistics.

## Terms it gave the field

- **Concept trajectory:** an item's path through the clusters of successive layers.
- **Windowed analysis:** reading the trajectories a few layers at a time, to find transitions.

## Limits it names

- Clustering can be unstable where an activation space has no clear structure; low silhouette
  scores and high variance between runs mark unreliable trajectories.
- In very high dimensions distances mean less, and cluster assignments can be arbitrary.
- Random fluctuation can look like a meaningful path, above all with small samples, so
  statistical checks are needed.
- A language model's narrative can sound right and misdescribe the pattern; it must be checked
  against the numbers.
- The method shows organisation, not cause: interventions are needed for causal claims.
- It reads trained models only, and it suits feed-forward architectures best.

## Why it is on this shelf

A lens with nodes is this method made into an instrument: a reduction and a grouping at each
layer, flows between the groups, and reports written by a language model whose numbers are
checked. The limits the paper names are the ones the software now tests for: held-out
validation, a self-check on every build, and the number checker on every report.
