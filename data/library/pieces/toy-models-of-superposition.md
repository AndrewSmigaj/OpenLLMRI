---
title: "Toy Models of Superposition"
kind: article
written: elsewhere
authors: [Nelson Elhage, Tristan Hume, Catherine Olsson, Nicholas Schiefer, Tom Henighan, Shauna Kravec, Zac Hatfield-Dodds, Robert Lasenby, Dawn Drain, Carol Chen, Roger Grosse, Sam McCandlish, Jared Kaplan, Dario Amodei, Martin Wattenberg, Christopher Olah]
date: "2022-09-14"
status: published in the Transformer Circuits Thread (Anthropic); arXiv 2209.10652
areas: [superposition_features, representation_geometry, training_dynamics]
note: >-
  Why one neuron so often responds to many unrelated things. In toy models where the effect can
  be understood completely, it arises because the model stores more sparse features than it has
  dimensions, in superposition.
links:
  - name: Transformer Circuits Thread
    url: https://transformer-circuits.pub/2022/toy_model/index.html
  - name: arXiv 2209.10652
    url: https://arxiv.org/abs/2209.10652
digest:
  by: Claude
  date: "2026-12-29"
  basis: the article's own text, fetched from its address (its list of key results and its definitions), and its abstract on arXiv
---

## What it shows

Networks often pack many unrelated concepts into one neuron, which makes them much harder to
interpret. The article gives toy models in which this can be fully understood. In them the
authors show that:

- **Superposition is real and observed:** the model stores additional sparse features by
  letting them share dimensions.
- **Both kinds of neuron can form:** monosemantic ones and polysemantic ones.
- **Some computation can be done in superposition,** not only storage.
- **A phase change governs it:** whether a feature is stored in superposition changes
  abruptly, not gradually.
- **Superposition has a geometry:** features arrange themselves into structures such as
  digons, triangles, pentagons and tetrahedrons, which connects to the geometry of uniform
  polytopes.

The abstract also reports evidence of a link to adversarial examples.

## How

The toy models are simple ReLU networks, small enough for every part to be understood. The
article starts from two properties it wants a network's representations to have:
decomposability (they can be described as features that are understandable on their own) and
linearity (a feature is a direction in activation space).

## Terms it gave the field

- **Superposition:** representing more features than there are dimensions.
- **Polysemanticity:** one neuron responding to many unrelated concepts.
- **The linear representation hypothesis,** in the form used by later work: features are
  directions in activation space.

## Limits it names

- The models are toys. The authors say it is fair to conclude that networks show these
  properties in at least some regimes, and that it is very unclear what carries over to real
  networks.

## Why it is on this shelf

It is the reason single neurons are a poor unit to read, and the reason later work turned to
dictionary learning. It is also a reason this software groups whole activation vectors and
measures along designed directions, and does not read neurons one at a time.
