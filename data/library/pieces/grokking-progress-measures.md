---
title: "Progress measures for grokking via mechanistic interpretability"
kind: paper
written: elsewhere
authors: [Neel Nanda, Lawrence Chan, Tom Lieberum, Jess Smith, Jacob Steinhardt]
date: "2023-01-12"
status: ICLR 2023; arXiv 2301.05217
areas: [circuits, training_dynamics]
note: >-
  A network that seems to learn suddenly was learning all along. The authors reverse-engineer
  the algorithm small transformers learn for modular addition, and use it to define measures
  that show the mechanism forming gradually before the test score moves.
links:
  - name: arXiv 2301.05217
    url: https://arxiv.org/abs/2301.05217
digest:
  by: Claude
  date: "2026-12-29"
  basis: the paper's abstract and its first two pages, fetched from arXiv
---

## What it shows

- **The algorithm, in full.** Small transformers trained with weight decay on modular
  addition learn to turn addition into rotation about a circle, using discrete Fourier
  transforms and trigonometric identities. The authors reverse-engineer this completely.
- **Three phases of training,** each continuous: memorization, circuit formation, and cleanup.
- **Grokking is not a sudden shift.** It comes from the gradual amplification of structured
  mechanisms in the weights, followed later by the removal of the components that memorize.

## How

The algorithm is confirmed by analysing activations and weights, and by ablations in Fourier
space. From that understanding the authors define progress measures: continuous quantities
that follow the mechanism through training, under a change that looks discontinuous from
outside.

## Terms it gave the field

- **Progress measure:** a continuous quantity under an apparently sudden change in what a
  model can do.
- **Memorization, circuit formation, cleanup:** the three phases.
- **Grokking,** an earlier term, given a mechanism here: test accuracy rising sharply long
  after training accuracy is perfect.

## Limits it names

- The paper presents itself as a case study: small transformers, one family of tasks. The
  general claim, that progress measures can be found through mechanistic interpretability, is
  argued from this case. No section of limitations was found in its main body.

## Why it is on this shelf

It shows a mechanism forming inside while behaviour stays flat. That is the case for reading
internals over time and not only outputs, which the institute does when it reads a lens along
the steps of a context or an agent's turns.
