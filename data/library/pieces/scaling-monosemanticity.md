---
title: "Scaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet"
kind: article
written: elsewhere
authors: [Adly Templeton, Tom Conerly, Jonathan Marcus, Jack Lindsey, Trenton Bricken, Brian Chen, Adam Pearce, Craig Citro, Emmanuel Ameisen, Andy Jones, Hoagy Cunningham, Nicholas L Turner, Callum McDougall, Monte MacDiarmid, Alex Tamkin, Esin Durmus, Tristan Hume, Francesco Mosconi, C. Daniel Freeman, Theodore R. Sumers, Edward Rees, Joshua Batson, Adam Jermyn, Shan Carter, Chris Olah, Tom Henighan]
date: "2024-05-21"
status: published in the Transformer Circuits Thread (Anthropic)
areas: [superposition_features, causal_interventions, safety_behaviour]
note: >-
  Sparse autoencoders carried from a one-layer model to a production model. The features found in
  Claude 3 Sonnet are abstract, work across languages and across text and images, can steer the
  model, and include ones tied to deception, sycophancy, bias and dangerous content.
links:
  - name: Transformer Circuits Thread
    url: https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html
digest:
  by: Claude
  date: "2026-12-29"
  basis: the article's own text, fetched from its address (its byline, its contents, its key results, its account of the three autoencoders and the opening of its section on limitations)
---

## What it shows

The article's own key results:

- **Sparse autoencoders produce interpretable features for large models.** The model is
  Claude 3 Sonnet, Anthropic's medium-scale production model at the time.
- **Scaling laws can guide the training** of sparse autoencoders.
- **The features are highly abstract:** multilingual, multimodal, and general across concrete
  and abstract references to the same thing.
- **Frequency matters:** there appears to be a systematic relation between how often a concept
  occurs and how large a dictionary must be to resolve a feature for it.
- **Features steer large models.** This extends earlier work that steered models by other
  methods.
- **Safety-relevant features exist:** ones related to deception, sycophancy, bias and
  dangerous content.

## How

Three sparse autoencoders, of about 1 million, 4 million and 34 million features, trained on
the residual stream at the model's middle layer. One feature the article studies is for
descriptions of and references to the Golden Gate Bridge. The stated basis is two hypotheses:
that a network represents meaningful concepts as directions in its activation space (linear
representation), and that it holds more of them than it has dimensions (superposition).

## Terms it gave the field

- **Feature steering** in a production model: changing behaviour by setting a feature's
  activation.
- **Safety-relevant feature:** a feature tied to a behaviour that matters for safety.
- **Cross-layer superposition:** a feature spread over several layers and not held in one.

## Limits it names

The authors write that the work has many limitations. Among them:

- The dictionaries were learned on text only, without the human and assistant format the
  model is finetuned on and without images.
- There is no ground-truth objective. Reconstruction and sparsity are a stand-in for
  interpretability, and it is unclear how to trade one against the other.
- Features may be smeared across layers, which a dictionary on one layer does not capture.

## Why it is on this shelf

It is the evidence that feature-level reading reaches a model of the size people use, and it
gives a broad list of features that bear on safety. For the alignment team it marks what can be
found by looking; the institute's own question is what a model then does with such a reading,
which the context-shift study on this shelf takes up.
