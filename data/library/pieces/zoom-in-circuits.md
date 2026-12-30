---
title: "Zoom In: An Introduction to Circuits"
kind: article
written: elsewhere
authors: [Chris Olah, Nick Cammarata, Ludwig Schubert, Gabriel Goh, Michael Petrov, Shan Carter]
date: "2020-03-10"
status: published in Distill, in the Circuits thread
areas: [circuits]
note: >-
  The founding statement of the circuits approach. It proposes that a network can be understood
  by studying single features and the weights between them, and states three claims: features
  are the units, circuits connect them, and the same ones recur across models.
links:
  - name: Distill
    url: https://distill.pub/2020/circuits/zoom-in/
  - name: DOI 10.23915/distill.00024.001
    url: https://doi.org/10.23915/distill.00024.001
digest:
  by: Claude
  date: "2026-12-29"
  basis: the article's own text, fetched from Distill (its introduction, its three claims, its section on polysemantic neurons and its close)
---

## What it shows

The authors studied a vision model, InceptionV1, neuron by neuron and connection by connection.
They report that the network is approachable at that scale: neurons seem understandable, and
the circuits of connections between them seem to be meaningful algorithms. From this they
state three claims, which the article itself calls speculative:

1. **Features.** Features are the fundamental unit of neural networks. They correspond to
   directions, meaning linear combinations of the neurons in a layer, and they can be
   rigorously studied and understood.
2. **Circuits.** Features are connected by weights, forming circuits. A circuit is a
   computational subgraph of the network: a set of features and the weighted edges between
   them. Circuits can be studied and understood as well.
3. **Universality.** Analogous features and circuits form across models and tasks.

## How

By worked examples. Features: curve detectors, high-low frequency detectors, a dog-head
detector that does not depend on pose. Circuits: a curve detector assembled from earlier
features, the detection of oriented dog heads, and a circuit that puts car features into
superposition. The article also describes motifs that recur in circuits.

## Terms it gave the field

- **Feature,** as a direction in a layer's activations.
- **Circuit:** features and the weights between them, read as an algorithm.
- **Universality:** the same features and circuits forming in different models.
- **Polysemantic neuron:** a neuron that responds to several unrelated inputs. The article's
  example responds to cat faces, fronts of cars and cat legs.

## Limits it names

- The three claims are offered as deliberately speculative, in the way an early strong
  statement of cell theory was partly wrong.
- Not every neuron yields one understandable concept: polysemantic neurons exist.
- The work is qualitative, and the article argues that this is to be expected of a young
  science.

## Why it is on this shelf

It sets the words the rest of this shelf uses. The claim that features are directions is the
ground under this software's mass-mean lens, which measures position along one direction. Its
warning about polysemantic units is a reason to check what a group means against designed
labels and not to read it by eye.
