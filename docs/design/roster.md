# Institute Roster

Related: data/institute/roster/ (the roster's files), docs/design/design.md "The AI scientists"
(the design), docs/pages/build.py (this page)

**Status:** 2026-10-28: all three departments' cards kept (mechanistic interpretability's ten,
linguistics' and alignment's eleven each); the guests and the greeter are still drafts, and the
greeter's name is open. Discordant studies comes later.

The institute's AI scientists, its guests and its greeter, for Andrew to brainstorm and change,
department by department [MUD-33 to MUD-39]. The design behind them is in
[The AI scientists](design.md#scientists).

## How to use this page {#how-to-use}

- **Write in the box under any card or department:** keep it, change it, cut it, or name a view
  that's missing. Claude reads the boxes after each round, changes the roster and republishes this
  page. Everything you write is collected at the end of the page.
- **A scientist is a view, not a person:** an invented name, a current school of thought, and that
  school's real papers under "draws on". Every reference has been checked at its source.
- **"Our label"** marks a name Claude made for a view the field hasn't named.
- **Status:** "listed" means only the view's label and question so far; "draft" means a full card
  you haven't kept yet; "kept" means you have.
- **On duty:** two or three of each department's scientists stand in its room; everyone else, and
  every guest, waits in the cold storage room. Who works with whom, and waking anyone, come when the
  scientists can work (slice 11) [MUD-34, MUD-39].

## This round {#this-round}

Round 2 (2026-10-28) has:
- **full cards for linguistics and alignment,** eleven each, written in the format Andrew accepted
  for mechanistic interpretability in round 1 [ORDER-25];
- **mechanistic interpretability's ten cards,** kept;
- **the guests:** Andrew's three and four suggestions from Claude, each with a reason;
- **the greeter:** its form, and its name (the question below).

Discordant studies has no scientists yet: they come after the conversation about its two ideas.

## Terms used on the cards {#terms}

- **activations, residual stream:** the vectors the model passes from layer to layer, one per
  token; what our lenses read.
- **feature:** a direction in the activations that stands for something; **circuit:** features
  connected through the model's weights to compute something.
- **probe:** a simple classifier trained to read a label off the activations.
- **patching, interchange intervention:** copying activations from one input's run into
  another's, to see what changes.
- **logit lens, tuned lens:** reading a layer's activations as if they were the final output, to
  see which words they favour (the tuned lens learns a small correction per layer).
- **sparse autoencoder, transcoder:** small networks trained to split activations into many
  features, few active at once; an **attribution graph** traces a prompt's features through the
  model with them.
- **difference of means:** the direction between the average activations of two groups; our
  mass-mean lenses are built this way.
- **router, experts:** in a mixture-of-experts model like gpt-oss, the router sends each token to 4
  of 32 experts at every layer.
- **held out, decoys:** scored on items the method never saw; compared with labels drawn at
  random.
- **simulation score:** how well an explanation of a feature predicts when it fires.
- **the analysis channel:** gpt-oss's reasoning text before its answer.
- **red team, trusted monitor:** people or models playing the attacker; a weaker model trusted to
  watch a stronger one's actions.
- **backdoor:** a behaviour planted in a model that a hidden trigger sets off.
- **elicitation:** a real effort (prompting, tools, fine-tuning) to bring out what a model can do.
- **weak-to-strong:** training a strong model on labels from a weaker one.
- **constitution, deliberative alignment:** a written list of principles a model is trained to
  follow; training a model to reason over written safety rules before answering, as gpt-oss was.
- **the off-switch game:** a formal game asking when an AI should let a person switch it off.
- **persona vector:** a direction in the activations tied to a character trait.
- **Some views' names:** *probing for linguistic structure* reads grammar and meaning off the
  layers; *model organisms* are models given a flaw on purpose so it can be studied; *agent
  foundations* is theory first: what agency and goals are; *assistance games* model AI as helping
  a person whose wishes it can't see directly; *sociotechnical alignment* treats alignment as a
  question of institutions and whose values count; *simulator theory* sees a language model as
  simulating many characters rather than being one.

## Decisions needed {#decisions-needed}

### L40. What should the greeter be called? [Decided 2026-12-20: Index]

The greeter is an AI with a form, not called a robot [MUD-29]. Its form is drafted at the end of
the page. Andrew handed the choice to Claude on 2026-12-20, and Claude chose **Index** [MUD-40]: an
index points to where things are, which is the greeter's job; the word comes from the institute's
own work; and it is not a person's name, so it doesn't read as one of the scientists. Janus was the
other natural choice, and is also the pen name of a living writer on language models, whom the
roster would then seem to play [MUD-37]. The name is one line in
`data/institute/roster/greeter.yaml`, and can change. The options it was chosen from, by kind:
- guides from myth and literature: Janus, Ariadne, Virgil, Hermes;
- from its scaffold body: Truss, Lattice, Keystone;
- an ordinary person's name: Wren, Mara, Theo, Iris;
- a title for the job: the Porter, the Docent, the Concierge, the Steward;
- from the light inside it: Lumen, Lantern;
- from the institute's own work: Index, Token, Prompt, Lens.

<!-- roster -->
