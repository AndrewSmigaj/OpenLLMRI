---
title: "In-context Learning and Induction Heads"
kind: article
written: elsewhere
authors: [Catherine Olsson, Nelson Elhage, Neel Nanda, Nicholas Joseph, Nova DasSarma, Tom Henighan, Ben Mann, Amanda Askell, Yuntao Bai, Anna Chen, Tom Conerly, Dawn Drain, Deep Ganguli, Zac Hatfield-Dodds, Danny Hernandez, Scott Johnston, Andy Jones, Jackson Kernion, Liane Lovitt, Kamal Ndousse, Dario Amodei, Tom Brown, Jack Clark, Jared Kaplan, Sam McCandlish, Chris Olah]
date: "2022-03-08"
status: published in the Transformer Circuits Thread (Anthropic); arXiv 2209.11895
areas: [circuits, training_dynamics]
note: >-
  The case that one named mechanism, the induction head, may account for most in-context
  learning in transformers. The heads form at the same moment in training as a sharp rise in
  in-context learning.
links:
  - name: Transformer Circuits Thread
    url: https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html
  - name: arXiv 2209.11895
    url: https://arxiv.org/abs/2209.11895
digest:
  by: Claude
  date: "2026-12-29"
  basis: the paper's abstract on arXiv, and the article's own page for its date and its account of the phase change
---

## What it shows

- **What an induction head is:** an attention head that carries out a simple algorithm for
  completing token sequences of the form [A][B] … [A] → [B].
- **The hypothesis:** induction heads might be the mechanism behind the majority of all
  in-context learning in large transformer models. In-context learning is measured here as
  loss that falls at later positions in the context.
- **The timing:** induction heads develop at precisely the same point in training as a sudden
  sharp rise in in-context learning ability, which shows as a bump in the training loss. The
  article calls this a phase change. It occurs early in training, in language models of every
  size that have more than one layer.

## How

Six complementary lines of evidence. For small attention-only models the evidence is causal.
For larger models with MLP layers it is correlational.

## Terms it gave the field

- **Induction head,** named in the framework article that precedes this one and studied here.
- **In-context learning as a measured quantity:** the fall in loss from early to late token
  positions.
- **Phase change** in training: a short interval in which a mechanism forms and a capability
  appears.

## Limits it names

- The abstract calls the evidence preliminary and indirect.
- The strong, causal evidence is for small attention-only models; for large models the claim
  rests on correlation.

## Why it is on this shelf

It ties a named mechanism to a behaviour and to a moment in training, and it keeps its causal
evidence apart from its correlational evidence. The institute's own reports are asked to make
the same separation.
