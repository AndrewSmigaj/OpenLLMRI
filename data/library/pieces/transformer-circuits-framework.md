---
title: "A Mathematical Framework for Transformer Circuits"
kind: article
written: elsewhere
authors: [Nelson Elhage, Neel Nanda, Catherine Olsson, Tom Henighan, Nicholas Joseph, Ben Mann, Amanda Askell, Yuntao Bai, Anna Chen, Tom Conerly, Nova DasSarma, Dawn Drain, Deep Ganguli, Zac Hatfield-Dodds, Danny Hernandez, Andy Jones, Jackson Kernion, Liane Lovitt, Kamal Ndousse, Dario Amodei, Tom Brown, Jack Clark, Jared Kaplan, Sam McCandlish, Chris Olah]
date: "2021-12-22"
status: published in the Transformer Circuits Thread (Anthropic)
areas: [circuits]
note: >-
  The article that carried the circuits approach from vision models to transformers. It rewrites
  small attention-only transformers in an equivalent form whose terms can be read from the
  weights, and names the residual stream, the two circuits of an attention head, and induction
  heads.
links:
  - name: Transformer Circuits Thread
    url: https://transformer-circuits.pub/2021/framework/index.html
digest:
  by: Claude
  date: "2026-12-29"
  basis: the article's own text, fetched from its address (its introduction, its contents and its summary of results)
---

## What it shows

For transformers with attention blocks only and at most two layers, the model can be written in
a new but mathematically equivalent way that makes its workings readable:

- **Zero layers:** the model holds bigram statistics, and the bigram table can be read
  directly from the weights.
- **One layer:** the model is an ensemble of bigram and skip-trigram models (sequences of the
  form "A… B C"). Both tables can be read from the weights without running the model.
  Skip-trigrams already give a very simple kind of in-context learning.
- **Two layers:** attention heads compose into much more complex algorithms, which can also be
  found from the weights. The notable one is the **induction head**, a very general algorithm
  for in-context learning, which two-layer models make by composing attention heads.
- One-layer and two-layer models learn in context by very different algorithms.

## How

- The residual stream is treated as a communication channel that every layer reads from and
  writes to.
- Attention heads are independent and additive, and each moves information from one position
  to another.
- A head is split into a query-key circuit (where it attends) and an output-value circuit
  (what it writes when it attends there).
- The model's output is expanded into a sum of paths through the heads, and the heads of a
  two-layer model are studied by how they compose.

## Terms it gave the field

- **Residual stream** as a communication channel, and **virtual weights** between layers that
  are not adjacent.
- **QK circuit** and **OV circuit** of an attention head.
- **Skip-trigram.**
- **Composition** of heads, of three kinds: through the query, the key or the value.
- **Induction head** and **virtual attention head.**

## Limits it names

- The authors call these initial and very preliminary steps.
- The models studied have two layers or fewer and no MLP blocks; a large model such as GPT-3
  has 96 layers and alternates attention blocks with MLP blocks.

## Why it is on this shelf

This software reads the residual stream, and this article gives the reason it is the place to
read: every layer reads from it and writes to it. Its account of heads moving information
between positions is the background to the observatory's row on attention.
