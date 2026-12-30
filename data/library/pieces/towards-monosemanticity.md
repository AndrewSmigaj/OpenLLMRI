---
title: "Towards Monosemanticity: Decomposing Language Models With Dictionary Learning"
kind: article
written: elsewhere
authors: [Trenton Bricken, Adly Templeton, Joshua Batson, Brian Chen, Adam Jermyn, Tom Conerly, Nicholas L Turner, Cem Anil, Carson Denison, Amanda Askell, Robert Lasenby, Yifan Wu, Shauna Kravec, Nicholas Schiefer, Tim Maxwell, Nicholas Joseph, Alex Tamkin, Karina Nguyen, Brayden McLean, Josiah E Burke, Tristan Hume, Shan Carter, Tom Henighan, Chris Olah]
date: "2023-10-04"
status: published in the Transformer Circuits Thread (Anthropic)
areas: [superposition_features]
note: >-
  The demonstration that a sparse autoencoder can pull a layer's activations apart into features
  a person can read. From 512 neurons of a one-layer transformer it extracts tens of thousands
  of features, most of them interpretable.
links:
  - name: Transformer Circuits Thread
    url: https://transformer-circuits.pub/2023/monosemantic-features/index.html
digest:
  by: Claude
  date: "2026-12-29"
  basis: the article's own text, fetched from its address (its byline, its contents and its summary of results)
---

## What it shows

Using a sparse autoencoder, the authors extract a large number of interpretable features from
a one-layer transformer. Their summary of results:

- **The features are relatively monosemantic.** Four lines of evidence: close study of a few
  features, human analysis of a large random sample, and automated analysis of every
  feature's activations and of its weights on the output. The last three show that most
  learned features are interpretable.
- **Some features are invisible in the neurons.** A feature that fires on Hebrew script is not
  active in the top examples of any single neuron.
- **Features steer the model.** Switching on the base64 feature makes the model write base64
  text; switching on the Arabic script feature makes it write Arabic.
- **Features are relatively universal.** Autoencoders trained on different transformers
  produce mostly similar features, more alike than either model's neurons.
- **Features split as the dictionary grows.** Widening the autoencoder from 512 features to
  over 131,000 turns one feature into a family: one base64 feature becomes three.
- **512 neurons can hold tens of thousands of features.**
- **Features work together** in systems like finite-state automata, for instance to write
  valid HTML.

## How

Dictionary learning: a sparse autoencoder is trained on the activations of the MLP layer of a
one-layer transformer, at several sizes. Features and neurons are then scored with the same
measures of interpretability, so the two can be compared.

## Terms it gave the field

- **Monosemantic feature:** a learned direction that responds to one thing.
- **Sparse autoencoder** as the tool for dictionary learning on a model's activations.
- **Feature splitting:** one feature in a small dictionary becoming several in a larger one.

## Limits it names

- The authors do not claim that their interpretations catch every aspect of a feature's
  behaviour.
- The model is a one-layer transformer.
- Autoencoders of different sizes give different resolutions of the same object: a feature in
  a small one splits into several in a larger one.

## Why it is on this shelf

It made superposition workable, and most later work on features starts here. A feature is a
different unit from this software's node. A feature is a learned direction for one concept. A
node is a group of a capture's items at one layer. The comparison is useful when deciding what
a node means.
