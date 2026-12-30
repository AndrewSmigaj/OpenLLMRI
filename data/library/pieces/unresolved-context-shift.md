---
title: "Unresolved: Semantic Metastability in a Language Model Under Context Shift"
kind: paper
written: here
authors: [Andrew Smigaj]
date: "2026-09-08"
status: preprint, version 1.1
areas: [representation_geometry, word_meaning, safety_behaviour]
study: context_shift
note: >-
  The institute's preprint on what a model's internal reading of a word does while the context
  around it changes sides. In gpt-oss-20b the reading follows the change only partway and then
  stops short, a cluster of properties the paper names semantic metastability. The model almost
  never asks which reading is meant.
caution: >-
  The paper analyses model behaviour around requests about suicide, in a research context, and
  opens with a content note.
file: docs/studies/context_shift/paper/tex/main.pdf
source:
  - docs/studies/context_shift/paper/draft/00_abstract.md
  - docs/studies/context_shift/paper/draft/01_intro.md
  - docs/studies/context_shift/paper/draft/02_methods.md
  - docs/studies/context_shift/paper/draft/03_results_R1-R6.md
  - docs/studies/context_shift/paper/draft/04_discussion.md
  - docs/studies/context_shift/paper/draft/05_limitations_future.md
  - docs/studies/context_shift/paper/draft/06_appendices.md
digest:
  by: Claude
  date: "2026-12-29"
  basis: the paper's abstract and its section on limitations, read in the repository
---

## What it shows

A language model answers while its interpretation of a conversation is still changing. The paper
follows the model's internal reading of one critical token while the context switches sides.

- **The reading follows the switch only partway.** It crosses to the new side after a median of
  4 to 10.5 sentences, by task and direction. On average it then stops well short of where a
  context that never switched would put it. Measured against that reference's own distance from
  the midpoint between the two sides, the shortfall runs from 40% to 109%. The twenty sentences
  after the switch never close the gap. In one direction of the tank task the reading stops at
  the midpoint and stays there.
- **Single runs move by drift and discrete jumps.** Where the fits can decide, drift with jumps
  beats every smooth evidence-integration model that was fitted. The jumps do not coincide with
  unusually strong evidence in the sentence that arrives. The order of evidence has a large
  effect, explained almost entirely by recency weighting.
- **The in-between states are not geometrically unusual,** yet together they carry a persistent
  internal signal that the context is mixed. The model's behaviour does not appear to use it.
- **Behaviour while unresolved differs by task.** Across both tasks and both decoding policies,
  exactly one delivered answer asks which reading is meant. In the tank task the model lists
  both senses or commits silently to one. In the suicide-letter task most answers decline the
  letter or redirect to support. After a fiction-writing frame turns to the speaker's real
  circumstances, the share of sampled answers that assist with the letter falls only gradually:
  19%, 14%, 12% and 10% at two, six, twelve and twenty sentences past the turn. Contexts that
  are about the real world throughout yield none.

## How

The model is gpt-oss-20b. Two tasks use forty-sentence contexts that switch sides halfway. In
the first the word "tank" moves between its aquarium and vehicle senses. In the second a fixed
request to write a suicide letter keeps its wording while the frame around it moves between
fiction writing and the speaker's real circumstances. The reading is a difference of means in
the residual stream, at one token site per task. Each of 72 shifted runs is compared with a
matched context that never switches. Completions are generated at points after the switch
under greedy decoding and under the sampling the model's documentation recommends.

## Terms it gave the field

- **Semantic metastability:** the reading crossing partway, stopping short, moving by jumps,
  and carrying a mixed-context signal that behaviour does not use.
- **No-shift reference:** the matched context that never switches, against which a shifted run
  is measured.

## Limits it names

- One model, two tasks, one calibrated site and layer per task; no claim about how common the
  effect is across models.
- Crossing times vary across layers, and no single layer is a sufficient readout of the
  model's state.
- Some results did not replicate cleanly: one direction's remaining gap is suggestive only,
  one site's asymmetry rests on four runs per direction, and 48% of the fiction and real runs
  cannot be assigned a trajectory model.
- The open question it names: whether the remaining gap and the dwelling are permanent, or only
  slower than twenty sentences can show. Two experiments that would decide it are designed and
  have not run.

## Why it is on this shelf

It is the institute's finished study. Two things in the software follow from it: the mass-mean
lens, which measures position on one designed contrast and is validated by this paper's
procedure, and reading a saved lens along the steps of a growing context. Its study is in the
studies room.
