---
title: "Locating and Editing Factual Associations in GPT"
kind: paper
written: elsewhere
authors: [Kevin Meng, David Bau, Alex Andonian, Yonatan Belinkov]
date: "2022-02-10"
status: NeurIPS 2022; arXiv 2202.05262
areas: [causal_interventions]
note: >-
  Where a language model keeps a fact, found by intervention and then tested by editing. Factual
  recall is traced to feed-forward modules in the middle layers at the subject's tokens, and a
  rank-one change to those weights rewrites one fact.
links:
  - name: arXiv 2202.05262
    url: https://arxiv.org/abs/2202.05262
  - name: The project's page, with code and data
    url: https://rome.baulab.info/
digest:
  by: Claude
  date: "2026-12-29"
  basis: the paper's abstract and its first ten pages (the method, the evaluation and the section on limitations), fetched from arXiv
---

## What it shows

- **Facts are stored in a place that can be found.** In autoregressive transformer language
  models, factual associations correspond to localized computations that can be edited
  directly.
- **Where:** a distinct set of steps in feed-forward modules of the middle layers mediates
  factual predictions while the model processes the subject's tokens.
- **Editing as the test:** changing those feed-forward weights with Rank-One Model Editing
  (ROME) updates one factual association. On a standard zero-shot relation extraction task it
  is comparable to existing methods. On a new set of counterfactual assertions it keeps both
  specificity and generalization, where other methods give up one or the other.

## How

First a causal intervention, which the paper calls Causal Tracing, that identifies which
hidden states are decisive in a model's factual predictions. Then an edit of the weights at
the place found, to test the hypothesis that the computation there is the recall of the fact.

## Terms it gave the field

- **Causal Tracing:** the intervention that locates the decisive states.
- **Rank-One Model Editing (ROME):** rewriting one association by a rank-one change to a
  feed-forward layer's weights.
- **Specificity and generalization** of an edit: the edited model is still right about
  unrelated facts, and the edit holds under a paraphrase of the statement.

## Limits it names

- ROME is meant as a tool for understanding how knowledge is stored. It edits one fact at a
  time, and is not intended as a practical method for training models at scale.
- An edit is directional: a fact stated one way round is stored apart from the same fact
  stated the other way round, so changing both takes two edits.
- Other kinds of learned belief, such as logical, spatial or numerical knowledge, were not
  investigated.

## Why it is on this shelf

It is the standard example of finding a mechanism by intervention and then testing the claim
by changing the model. The interventions planned for this software follow the same order: a
reading says where, and an intervention tests it.
