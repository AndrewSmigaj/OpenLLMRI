---
title: "Interpretability in the Wild: a Circuit for Indirect Object Identification in GPT-2 small"
kind: paper
written: elsewhere
authors: [Kevin Wang, Alexandre Variengien, Arthur Conmy, Buck Shlegeris, Jacob Steinhardt]
date: "2022-11-01"
status: arXiv 2211.00593
areas: [circuits, causal_interventions]
note: >-
  An end-to-end explanation of how GPT-2 small completes a sentence with the right name: 26
  attention heads in 7 classes, found by causal interventions. It also sets three criteria for
  judging such an explanation.
links:
  - name: arXiv 2211.00593
    url: https://arxiv.org/abs/2211.00593
digest:
  by: Claude
  date: "2026-12-29"
  basis: the paper's abstract and its first three pages, fetched from arXiv
---

## What it shows

- **A circuit for a natural task.** The paper explains how GPT-2 small performs indirect object
  identification. A sentence such as "When Mary and John went to the store, John gave a drink
  to" should be completed with "Mary". The algorithm the task admits: of the two names in the
  sentence, predict the one that is not the subject of the last clause.
- **Its size:** the explanation covers 26 attention heads, grouped into 7 main classes. That is
  1.1% of the model's pairs of head and token position.
- **Its place:** to the authors' knowledge it is the largest end-to-end attempt at
  reverse-engineering a natural behaviour "in the wild" in a language model. Earlier work
  either explained simple behaviours in small models or described complicated behaviours in
  larger models in broad strokes.
- **Its conclusion:** a mechanistic understanding of large models is feasible.

## How

Causal interventions: path patching, and knockouts of attention heads. A head is knocked out
by replacing its output with its average over a reference set of sentences, because setting it
to zero gave noisy results. The explanation is then scored on three quantitative criteria.

## Terms it gave the field

- **Faithfulness:** the circuit can perform the task as well as the whole model.
- **Completeness:** the circuit contains all the nodes used to perform the task.
- **Minimality:** the circuit contains no node irrelevant to the task.
- **Path patching,** and knockout by mean ablation.
- **Indirect object identification** as a standard task for testing methods that find circuits.

## Limits it names

- The three criteria support the explanation and also point to gaps that remain in it: the
  circuit improves much on a naive one, and fails the most challenging tests.
- It is one task in one small model.

## Why it is on this shelf

It shows what a full account of one behaviour takes, and it gives the words for judging one.
The institute asks the same of its own findings: an account is tested, not only told.
