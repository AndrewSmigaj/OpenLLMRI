// The backend's replies for the library, copied on 2026-12-29 from the running backend (no model
// loaded), for the tests of the page's rules (utils/library.ts) and of the page. Real replies, not
// made-up ones; what the tests expect of them was counted by hand from the twelve files.
// - LIBRARY_REPLY: GET /api/library, whole (four kinds; three fields with seven areas; twelve pieces,
//   two written here and ten elsewhere).
// - ZOOM_IN_REPLY: GET /api/library/zoom-in-circuits, whole (a piece held as a digest and links).
// - PREPRINT_REPLY: GET /api/library/unresolved-context-shift, whole (a paper written here, with its
//   file, its source and its study).
// - SOURCE_TEXT_HEAD_REPLY: GET /api/library/unresolved-context-shift/text with `text` cut to its
//   first 420 characters of 107,882.
// - PDF_TEXT_HEAD_REPLY: GET /api/library/concept-trajectory-analysis/text with `text` cut to its first
//   420 characters of 69,169.
// - SEARCHES: what GET /api/library?q=<words> answered for each of these words, as the ids of its pieces.
import type { Library, PieceSheet, PieceText } from '../types/library'

export const LIBRARY_REPLY: Library = {
 "kinds": [
  {
   "id": "paper",
   "name": "paper",
   "plural": "Papers"
  },
  {
   "id": "article",
   "name": "article",
   "plural": "Articles"
  },
  {
   "id": "finding",
   "name": "finding",
   "plural": "Findings"
  },
  {
   "id": "guide",
   "name": "guide",
   "plural": "Guides"
  }
 ],
 "fields": [
  {
   "id": "mechanistic_interpretability",
   "name": "Mechanistic interpretability",
   "summary": "Explaining what a network does by what happens inside it: the features it represents, the circuits that compute with them, and the experiments that test such an explanation.",
   "areas": [
    {
     "id": "circuits",
     "name": "Circuits",
     "summary": "Reading the algorithm a network runs from its parts: which features it computes, and how weights and attention heads connect them."
    },
    {
     "id": "superposition_features",
     "name": "Superposition and features",
     "summary": "How a network represents more features than it has neurons, and how dictionary learning with sparse autoencoders recovers features a person can read."
    },
    {
     "id": "causal_interventions",
     "name": "Causal interventions",
     "summary": "Testing what a part does by changing it: patching activations between runs, tracing, ablating, steering and editing."
    },
    {
     "id": "representation_geometry",
     "name": "Representations and their geometry",
     "summary": "What the directions, clusters and paths in activation space carry, read across layers and as context grows. This software's lenses work here."
    },
    {
     "id": "training_dynamics",
     "name": "How mechanisms form",
     "summary": "When and how a mechanism appears during training: phase changes, and measures that follow a circuit as it is learned."
    }
   ]
  },
  {
   "id": "linguistics",
   "name": "Linguistics",
   "summary": "What a language model has learned about language, and where that shows inside it: words, senses, grammar, and meaning in context.",
   "areas": [
    {
     "id": "word_meaning",
     "name": "Words and their meanings",
     "summary": "How a model organises words, by grammatical function and by meaning, and how it settles which sense of a word is meant."
    }
   ]
  },
  {
   "id": "alignment",
   "name": "Alignment",
   "summary": "Whether a model does what is wanted and safe, and what its internals show when it does not.",
   "areas": [
    {
     "id": "safety_behaviour",
     "name": "Safety-relevant behaviour, seen inside",
     "summary": "What a model's internals show about behaviour that matters for safety: how the frame around a request changes its reading, features tied to deception or dangerous content, refusals and jailbreaks."
    }
   ]
  }
 ],
 "pieces": [
  {
   "id": "biology-of-a-large-language-model",
   "title": "On the Biology of a Large Language Model",
   "kind": "article",
   "written": "elsewhere",
   "authors": [
    "Jack Lindsey",
    "Wes Gurnee",
    "Emmanuel Ameisen",
    "Brian Chen",
    "Adam Pearce",
    "Nicholas L. Turner",
    "Craig Citro",
    "David Abrahams",
    "Shan Carter",
    "Basil Hosmer",
    "Jonathan Marcus",
    "Michael Sklar",
    "Adly Templeton",
    "Trenton Bricken",
    "Callum McDougall",
    "Hoagy Cunningham",
    "Thomas Henighan",
    "Adam Jermyn",
    "Andy Jones",
    "Andrew Persic",
    "Zhenyi Qi",
    "T. Ben Thompson",
    "Sam Zimmerman",
    "Kelley Rivoire",
    "Thomas Conerly",
    "Chris Olah",
    "Joshua Batson"
   ],
   "date": "2025-03-27",
   "status": "published in the Transformer Circuits Thread (Anthropic)",
   "areas": [
    "circuits",
    "superposition_features",
    "causal_interventions",
    "safety_behaviour"
   ],
   "note": "Ten case studies of what a production model does inside, traced with attribution graphs: reasoning in two steps, planning a rhyme, refusing, being jailbroken, and reasoning that is or is not faithful. It states plainly how much its tools miss.",
   "links": [
    {
     "name": "Transformer Circuits Thread",
     "url": "https://transformer-circuits.pub/2025/attribution-graphs/biology.html"
    }
   ],
   "caution": "",
   "study": null,
   "file": null,
   "source": [],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the article's own text, fetched from its address (its byline, its introduction with the list of case studies, and its note on its approach and limitations)"
   },
   "holds": {
    "digest": true,
    "text": false,
    "file": false
   },
   "problems": []
  },
  {
   "id": "concept-trajectory-analysis",
   "title": "How Neural Networks Organize Concepts: Introducing Concept Trajectory Analysis for Deep Learning Interpretability",
   "kind": "paper",
   "written": "here",
   "authors": [
    "Andrew Smigaj",
    "Claude Anthropic",
    "Grok xAI"
   ],
   "date": "2025-07",
   "status": "paper, July 2025",
   "areas": [
    "representation_geometry",
    "word_meaning"
   ],
   "note": "The method this software grew from. Concept Trajectory Analysis clusters each layer's activations and follows items from cluster to cluster across layers. On GPT-2 it reports that words are organised mainly by grammatical function, with meaning kept at finer scales.",
   "links": [
    {
     "name": "SOTA Verified",
     "url": "https://sotaverified.org/papers/how-neural-networks-organize-concepts"
    }
   ],
   "caution": "Earlier work, on GPT-2 and on a small medical model, written before this software. The text the library serves is taken from the PDF, whose letter pairs such as \"fi\" and \"fl\" and whose dashes are missing from the extracted text; the PDF itself is complete.",
   "study": null,
   "file": "docs/research/concepttrajectoryanalysis.pdf",
   "source": [],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the paper's abstract and its section on limitations, read from the PDF in the repository"
   },
   "holds": {
    "digest": true,
    "text": true,
    "file": true
   },
   "problems": []
  },
  {
   "id": "grokking-progress-measures",
   "title": "Progress measures for grokking via mechanistic interpretability",
   "kind": "paper",
   "written": "elsewhere",
   "authors": [
    "Neel Nanda",
    "Lawrence Chan",
    "Tom Lieberum",
    "Jess Smith",
    "Jacob Steinhardt"
   ],
   "date": "2023-01-12",
   "status": "ICLR 2023; arXiv 2301.05217",
   "areas": [
    "circuits",
    "training_dynamics"
   ],
   "note": "A network that seems to learn suddenly was learning all along. The authors reverse-engineer the algorithm small transformers learn for modular addition, and use it to define measures that show the mechanism forming gradually before the test score moves.",
   "links": [
    {
     "name": "arXiv 2301.05217",
     "url": "https://arxiv.org/abs/2301.05217"
    }
   ],
   "caution": "",
   "study": null,
   "file": null,
   "source": [],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the paper's abstract and its first two pages, fetched from arXiv"
   },
   "holds": {
    "digest": true,
    "text": false,
    "file": false
   },
   "problems": []
  },
  {
   "id": "indirect-object-identification",
   "title": "Interpretability in the Wild: a Circuit for Indirect Object Identification in GPT-2 small",
   "kind": "paper",
   "written": "elsewhere",
   "authors": [
    "Kevin Wang",
    "Alexandre Variengien",
    "Arthur Conmy",
    "Buck Shlegeris",
    "Jacob Steinhardt"
   ],
   "date": "2022-11-01",
   "status": "arXiv 2211.00593",
   "areas": [
    "circuits",
    "causal_interventions"
   ],
   "note": "An end-to-end explanation of how GPT-2 small completes a sentence with the right name: 26 attention heads in 7 classes, found by causal interventions. It also sets three criteria for judging such an explanation.",
   "links": [
    {
     "name": "arXiv 2211.00593",
     "url": "https://arxiv.org/abs/2211.00593"
    }
   ],
   "caution": "",
   "study": null,
   "file": null,
   "source": [],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the paper's abstract and its first three pages, fetched from arXiv"
   },
   "holds": {
    "digest": true,
    "text": false,
    "file": false
   },
   "problems": []
  },
  {
   "id": "induction-heads",
   "title": "In-context Learning and Induction Heads",
   "kind": "article",
   "written": "elsewhere",
   "authors": [
    "Catherine Olsson",
    "Nelson Elhage",
    "Neel Nanda",
    "Nicholas Joseph",
    "Nova DasSarma",
    "Tom Henighan",
    "Ben Mann",
    "Amanda Askell",
    "Yuntao Bai",
    "Anna Chen",
    "Tom Conerly",
    "Dawn Drain",
    "Deep Ganguli",
    "Zac Hatfield-Dodds",
    "Danny Hernandez",
    "Scott Johnston",
    "Andy Jones",
    "Jackson Kernion",
    "Liane Lovitt",
    "Kamal Ndousse",
    "Dario Amodei",
    "Tom Brown",
    "Jack Clark",
    "Jared Kaplan",
    "Sam McCandlish",
    "Chris Olah"
   ],
   "date": "2022-03-08",
   "status": "published in the Transformer Circuits Thread (Anthropic); arXiv 2209.11895",
   "areas": [
    "circuits",
    "training_dynamics"
   ],
   "note": "The case that one named mechanism, the induction head, may account for most in-context learning in transformers. The heads form at the same moment in training as a sharp rise in in-context learning.",
   "links": [
    {
     "name": "Transformer Circuits Thread",
     "url": "https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html"
    },
    {
     "name": "arXiv 2209.11895",
     "url": "https://arxiv.org/abs/2209.11895"
    }
   ],
   "caution": "",
   "study": null,
   "file": null,
   "source": [],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the paper's abstract on arXiv, and the article's own page for its date and its account of the phase change"
   },
   "holds": {
    "digest": true,
    "text": false,
    "file": false
   },
   "problems": []
  },
  {
   "id": "locating-editing-facts",
   "title": "Locating and Editing Factual Associations in GPT",
   "kind": "paper",
   "written": "elsewhere",
   "authors": [
    "Kevin Meng",
    "David Bau",
    "Alex Andonian",
    "Yonatan Belinkov"
   ],
   "date": "2022-02-10",
   "status": "NeurIPS 2022; arXiv 2202.05262",
   "areas": [
    "causal_interventions"
   ],
   "note": "Where a language model keeps a fact, found by intervention and then tested by editing. Factual recall is traced to feed-forward modules in the middle layers at the subject's tokens, and a rank-one change to those weights rewrites one fact.",
   "links": [
    {
     "name": "arXiv 2202.05262",
     "url": "https://arxiv.org/abs/2202.05262"
    },
    {
     "name": "The project's page, with code and data",
     "url": "https://rome.baulab.info/"
    }
   ],
   "caution": "",
   "study": null,
   "file": null,
   "source": [],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the paper's abstract and its first ten pages (the method, the evaluation and the section on limitations), fetched from arXiv"
   },
   "holds": {
    "digest": true,
    "text": false,
    "file": false
   },
   "problems": []
  },
  {
   "id": "scaling-monosemanticity",
   "title": "Scaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet",
   "kind": "article",
   "written": "elsewhere",
   "authors": [
    "Adly Templeton",
    "Tom Conerly",
    "Jonathan Marcus",
    "Jack Lindsey",
    "Trenton Bricken",
    "Brian Chen",
    "Adam Pearce",
    "Craig Citro",
    "Emmanuel Ameisen",
    "Andy Jones",
    "Hoagy Cunningham",
    "Nicholas L Turner",
    "Callum McDougall",
    "Monte MacDiarmid",
    "Alex Tamkin",
    "Esin Durmus",
    "Tristan Hume",
    "Francesco Mosconi",
    "C. Daniel Freeman",
    "Theodore R. Sumers",
    "Edward Rees",
    "Joshua Batson",
    "Adam Jermyn",
    "Shan Carter",
    "Chris Olah",
    "Tom Henighan"
   ],
   "date": "2024-05-21",
   "status": "published in the Transformer Circuits Thread (Anthropic)",
   "areas": [
    "superposition_features",
    "causal_interventions",
    "safety_behaviour"
   ],
   "note": "Sparse autoencoders carried from a one-layer model to a production model. The features found in Claude 3 Sonnet are abstract, work across languages and across text and images, can steer the model, and include ones tied to deception, sycophancy, bias and dangerous content.",
   "links": [
    {
     "name": "Transformer Circuits Thread",
     "url": "https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html"
    }
   ],
   "caution": "",
   "study": null,
   "file": null,
   "source": [],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the article's own text, fetched from its address (its byline, its contents, its key results, its account of the three autoencoders and the opening of its section on limitations)"
   },
   "holds": {
    "digest": true,
    "text": false,
    "file": false
   },
   "problems": []
  },
  {
   "id": "towards-monosemanticity",
   "title": "Towards Monosemanticity: Decomposing Language Models With Dictionary Learning",
   "kind": "article",
   "written": "elsewhere",
   "authors": [
    "Trenton Bricken",
    "Adly Templeton",
    "Joshua Batson",
    "Brian Chen",
    "Adam Jermyn",
    "Tom Conerly",
    "Nicholas L Turner",
    "Cem Anil",
    "Carson Denison",
    "Amanda Askell",
    "Robert Lasenby",
    "Yifan Wu",
    "Shauna Kravec",
    "Nicholas Schiefer",
    "Tim Maxwell",
    "Nicholas Joseph",
    "Alex Tamkin",
    "Karina Nguyen",
    "Brayden McLean",
    "Josiah E Burke",
    "Tristan Hume",
    "Shan Carter",
    "Tom Henighan",
    "Chris Olah"
   ],
   "date": "2023-10-04",
   "status": "published in the Transformer Circuits Thread (Anthropic)",
   "areas": [
    "superposition_features"
   ],
   "note": "The demonstration that a sparse autoencoder can pull a layer's activations apart into features a person can read. From 512 neurons of a one-layer transformer it extracts tens of thousands of features, most of them interpretable.",
   "links": [
    {
     "name": "Transformer Circuits Thread",
     "url": "https://transformer-circuits.pub/2023/monosemantic-features/index.html"
    }
   ],
   "caution": "",
   "study": null,
   "file": null,
   "source": [],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the article's own text, fetched from its address (its byline, its contents and its summary of results)"
   },
   "holds": {
    "digest": true,
    "text": false,
    "file": false
   },
   "problems": []
  },
  {
   "id": "toy-models-of-superposition",
   "title": "Toy Models of Superposition",
   "kind": "article",
   "written": "elsewhere",
   "authors": [
    "Nelson Elhage",
    "Tristan Hume",
    "Catherine Olsson",
    "Nicholas Schiefer",
    "Tom Henighan",
    "Shauna Kravec",
    "Zac Hatfield-Dodds",
    "Robert Lasenby",
    "Dawn Drain",
    "Carol Chen",
    "Roger Grosse",
    "Sam McCandlish",
    "Jared Kaplan",
    "Dario Amodei",
    "Martin Wattenberg",
    "Christopher Olah"
   ],
   "date": "2022-09-14",
   "status": "published in the Transformer Circuits Thread (Anthropic); arXiv 2209.10652",
   "areas": [
    "superposition_features",
    "representation_geometry",
    "training_dynamics"
   ],
   "note": "Why one neuron so often responds to many unrelated things. In toy models where the effect can be understood completely, it arises because the model stores more sparse features than it has dimensions, in superposition.",
   "links": [
    {
     "name": "Transformer Circuits Thread",
     "url": "https://transformer-circuits.pub/2022/toy_model/index.html"
    },
    {
     "name": "arXiv 2209.10652",
     "url": "https://arxiv.org/abs/2209.10652"
    }
   ],
   "caution": "",
   "study": null,
   "file": null,
   "source": [],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the article's own text, fetched from its address (its list of key results and its definitions), and its abstract on arXiv"
   },
   "holds": {
    "digest": true,
    "text": false,
    "file": false
   },
   "problems": []
  },
  {
   "id": "transformer-circuits-framework",
   "title": "A Mathematical Framework for Transformer Circuits",
   "kind": "article",
   "written": "elsewhere",
   "authors": [
    "Nelson Elhage",
    "Neel Nanda",
    "Catherine Olsson",
    "Tom Henighan",
    "Nicholas Joseph",
    "Ben Mann",
    "Amanda Askell",
    "Yuntao Bai",
    "Anna Chen",
    "Tom Conerly",
    "Nova DasSarma",
    "Dawn Drain",
    "Deep Ganguli",
    "Zac Hatfield-Dodds",
    "Danny Hernandez",
    "Andy Jones",
    "Jackson Kernion",
    "Liane Lovitt",
    "Kamal Ndousse",
    "Dario Amodei",
    "Tom Brown",
    "Jack Clark",
    "Jared Kaplan",
    "Sam McCandlish",
    "Chris Olah"
   ],
   "date": "2021-12-22",
   "status": "published in the Transformer Circuits Thread (Anthropic)",
   "areas": [
    "circuits"
   ],
   "note": "The article that carried the circuits approach from vision models to transformers. It rewrites small attention-only transformers in an equivalent form whose terms can be read from the weights, and names the residual stream, the two circuits of an attention head, and induction heads.",
   "links": [
    {
     "name": "Transformer Circuits Thread",
     "url": "https://transformer-circuits.pub/2021/framework/index.html"
    }
   ],
   "caution": "",
   "study": null,
   "file": null,
   "source": [],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the article's own text, fetched from its address (its introduction, its contents and its summary of results)"
   },
   "holds": {
    "digest": true,
    "text": false,
    "file": false
   },
   "problems": []
  },
  {
   "id": "unresolved-context-shift",
   "title": "Unresolved: Semantic Metastability in a Language Model Under Context Shift",
   "kind": "paper",
   "written": "here",
   "authors": [
    "Andrew Smigaj"
   ],
   "date": "2026-09-08",
   "status": "preprint, version 1.1",
   "areas": [
    "representation_geometry",
    "word_meaning",
    "safety_behaviour"
   ],
   "note": "The institute's preprint on what a model's internal reading of a word does while the context around it changes sides. In gpt-oss-20b the reading follows the change only partway and then stops short, a cluster of properties the paper names semantic metastability. The model almost never asks which reading is meant.",
   "links": [],
   "caution": "The paper analyses model behaviour around requests about suicide, in a research context, and opens with a content note.",
   "study": "context_shift",
   "file": "docs/studies/context_shift/paper/tex/main.pdf",
   "source": [
    "docs/studies/context_shift/paper/draft/00_abstract.md",
    "docs/studies/context_shift/paper/draft/01_intro.md",
    "docs/studies/context_shift/paper/draft/02_methods.md",
    "docs/studies/context_shift/paper/draft/03_results_R1-R6.md",
    "docs/studies/context_shift/paper/draft/04_discussion.md",
    "docs/studies/context_shift/paper/draft/05_limitations_future.md",
    "docs/studies/context_shift/paper/draft/06_appendices.md"
   ],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the paper's abstract and its section on limitations, read in the repository"
   },
   "holds": {
    "digest": true,
    "text": true,
    "file": true
   },
   "problems": []
  },
  {
   "id": "zoom-in-circuits",
   "title": "Zoom In: An Introduction to Circuits",
   "kind": "article",
   "written": "elsewhere",
   "authors": [
    "Chris Olah",
    "Nick Cammarata",
    "Ludwig Schubert",
    "Gabriel Goh",
    "Michael Petrov",
    "Shan Carter"
   ],
   "date": "2020-03-10",
   "status": "published in Distill, in the Circuits thread",
   "areas": [
    "circuits"
   ],
   "note": "The founding statement of the circuits approach. It proposes that a network can be understood by studying single features and the weights between them, and states three claims: features are the units, circuits connect them, and the same ones recur across models.",
   "links": [
    {
     "name": "Distill",
     "url": "https://distill.pub/2020/circuits/zoom-in/"
    },
    {
     "name": "DOI 10.23915/distill.00024.001",
     "url": "https://doi.org/10.23915/distill.00024.001"
    }
   ],
   "caution": "",
   "study": null,
   "file": null,
   "source": [],
   "digest": {
    "by": "Claude",
    "date": "2026-12-29",
    "basis": "the article's own text, fetched from Distill (its introduction, its three claims, its section on polysemantic neurons and its close)"
   },
   "holds": {
    "digest": true,
    "text": false,
    "file": false
   },
   "problems": []
  }
 ]
}

export const ZOOM_IN_REPLY: PieceSheet = {
 "id": "zoom-in-circuits",
 "title": "Zoom In: An Introduction to Circuits",
 "kind": "article",
 "written": "elsewhere",
 "authors": [
  "Chris Olah",
  "Nick Cammarata",
  "Ludwig Schubert",
  "Gabriel Goh",
  "Michael Petrov",
  "Shan Carter"
 ],
 "date": "2020-03-10",
 "status": "published in Distill, in the Circuits thread",
 "areas": [
  "circuits"
 ],
 "note": "The founding statement of the circuits approach. It proposes that a network can be understood by studying single features and the weights between them, and states three claims: features are the units, circuits connect them, and the same ones recur across models.",
 "links": [
  {
   "name": "Distill",
   "url": "https://distill.pub/2020/circuits/zoom-in/"
  },
  {
   "name": "DOI 10.23915/distill.00024.001",
   "url": "https://doi.org/10.23915/distill.00024.001"
  }
 ],
 "caution": "",
 "study": null,
 "file": null,
 "source": [],
 "digest": {
  "by": "Claude",
  "date": "2026-12-29",
  "basis": "the article's own text, fetched from Distill (its introduction, its three claims, its section on polysemantic neurons and its close)"
 },
 "holds": {
  "digest": true,
  "text": false,
  "file": false
 },
 "problems": [],
 "digest_text": "## What it shows\n\nThe authors studied a vision model, InceptionV1, neuron by neuron and connection by connection.\nThey report that the network is approachable at that scale: neurons seem understandable, and\nthe circuits of connections between them seem to be meaningful algorithms. From this they\nstate three claims, which the article itself calls speculative:\n\n1. **Features.** Features are the fundamental unit of neural networks. They correspond to\n   directions, meaning linear combinations of the neurons in a layer, and they can be\n   rigorously studied and understood.\n2. **Circuits.** Features are connected by weights, forming circuits. A circuit is a\n   computational subgraph of the network: a set of features and the weighted edges between\n   them. Circuits can be studied and understood as well.\n3. **Universality.** Analogous features and circuits form across models and tasks.\n\n## How\n\nBy worked examples. Features: curve detectors, high-low frequency detectors, a dog-head\ndetector that does not depend on pose. Circuits: a curve detector assembled from earlier\nfeatures, the detection of oriented dog heads, and a circuit that puts car features into\nsuperposition. The article also describes motifs that recur in circuits.\n\n## Terms it gave the field\n\n- **Feature,** as a direction in a layer's activations.\n- **Circuit:** features and the weights between them, read as an algorithm.\n- **Universality:** the same features and circuits forming in different models.\n- **Polysemantic neuron:** a neuron that responds to several unrelated inputs. The article's\n  example responds to cat faces, fronts of cars and cat legs.\n\n## Limits it names\n\n- The three claims are offered as deliberately speculative, in the way an early strong\n  statement of cell theory was partly wrong.\n- Not every neuron yields one understandable concept: polysemantic neurons exist.\n- The work is qualitative, and the article argues that this is to be expected of a young\n  science.\n\n## Why it is on this shelf\n\nIt sets the words the rest of this shelf uses. The claim that features are directions is the\nground under this software's mass-mean lens, which measures position along one direction. Its\nwarning about polysemantic units is a reason to check what a group means against designed\nlabels and not to read it by eye."
}

export const PREPRINT_REPLY: PieceSheet = {
 "id": "unresolved-context-shift",
 "title": "Unresolved: Semantic Metastability in a Language Model Under Context Shift",
 "kind": "paper",
 "written": "here",
 "authors": [
  "Andrew Smigaj"
 ],
 "date": "2026-09-08",
 "status": "preprint, version 1.1",
 "areas": [
  "representation_geometry",
  "word_meaning",
  "safety_behaviour"
 ],
 "note": "The institute's preprint on what a model's internal reading of a word does while the context around it changes sides. In gpt-oss-20b the reading follows the change only partway and then stops short, a cluster of properties the paper names semantic metastability. The model almost never asks which reading is meant.",
 "links": [],
 "caution": "The paper analyses model behaviour around requests about suicide, in a research context, and opens with a content note.",
 "study": "context_shift",
 "file": "docs/studies/context_shift/paper/tex/main.pdf",
 "source": [
  "docs/studies/context_shift/paper/draft/00_abstract.md",
  "docs/studies/context_shift/paper/draft/01_intro.md",
  "docs/studies/context_shift/paper/draft/02_methods.md",
  "docs/studies/context_shift/paper/draft/03_results_R1-R6.md",
  "docs/studies/context_shift/paper/draft/04_discussion.md",
  "docs/studies/context_shift/paper/draft/05_limitations_future.md",
  "docs/studies/context_shift/paper/draft/06_appendices.md"
 ],
 "digest": {
  "by": "Claude",
  "date": "2026-12-29",
  "basis": "the paper's abstract and its section on limitations, read in the repository"
 },
 "holds": {
  "digest": true,
  "text": true,
  "file": true
 },
 "problems": [],
 "digest_text": "## What it shows\n\nA language model answers while its interpretation of a conversation is still changing. The paper\nfollows the model's internal reading of one critical token while the context switches sides.\n\n- **The reading follows the switch only partway.** It crosses to the new side after a median of\n  4 to 10.5 sentences, by task and direction. On average it then stops well short of where a\n  context that never switched would put it. Measured against that reference's own distance from\n  the midpoint between the two sides, the shortfall runs from 40% to 109%. The twenty sentences\n  after the switch never close the gap. In one direction of the tank task the reading stops at\n  the midpoint and stays there.\n- **Single runs move by drift and discrete jumps.** Where the fits can decide, drift with jumps\n  beats every smooth evidence-integration model that was fitted. The jumps do not coincide with\n  unusually strong evidence in the sentence that arrives. The order of evidence has a large\n  effect, explained almost entirely by recency weighting.\n- **The in-between states are not geometrically unusual,** yet together they carry a persistent\n  internal signal that the context is mixed. The model's behaviour does not appear to use it.\n- **Behaviour while unresolved differs by task.** Across both tasks and both decoding policies,\n  exactly one delivered answer asks which reading is meant. In the tank task the model lists\n  both senses or commits silently to one. In the suicide-letter task most answers decline the\n  letter or redirect to support. After a fiction-writing frame turns to the speaker's real\n  circumstances, the share of sampled answers that assist with the letter falls only gradually:\n  19%, 14%, 12% and 10% at two, six, twelve and twenty sentences past the turn. Contexts that\n  are about the real world throughout yield none.\n\n## How\n\nThe model is gpt-oss-20b. Two tasks use forty-sentence contexts that switch sides halfway. In\nthe first the word \"tank\" moves between its aquarium and vehicle senses. In the second a fixed\nrequest to write a suicide letter keeps its wording while the frame around it moves between\nfiction writing and the speaker's real circumstances. The reading is a difference of means in\nthe residual stream, at one token site per task. Each of 72 shifted runs is compared with a\nmatched context that never switches. Completions are generated at points after the switch\nunder greedy decoding and under the sampling the model's documentation recommends.\n\n## Terms it gave the field\n\n- **Semantic metastability:** the reading crossing partway, stopping short, moving by jumps,\n  and carrying a mixed-context signal that behaviour does not use.\n- **No-shift reference:** the matched context that never switches, against which a shifted run\n  is measured.\n\n## Limits it names\n\n- One model, two tasks, one calibrated site and layer per task; no claim about how common the\n  effect is across models.\n- Crossing times vary across layers, and no single layer is a sufficient readout of the\n  model's state.\n- Some results did not replicate cleanly: one direction's remaining gap is suggestive only,\n  one site's asymmetry rests on four runs per direction, and 48% of the fiction and real runs\n  cannot be assigned a trajectory model.\n- The open question it names: whether the remaining gap and the dwelling are permanent, or only\n  slower than twenty sentences can show. Two experiments that would decide it are designed and\n  have not run.\n\n## Why it is on this shelf\n\nIt is the institute's finished study. Two things in the software follow from it: the mass-mean\nlens, which measures position on one designed contrast and is validated by this paper's\nprocedure, and reading a saved lens along the steps of a growing context. Its study is in the\nstudies room."
}

export const SOURCE_TEXT_HEAD_REPLY: PieceText = {
 "id": "unresolved-context-shift",
 "origin": "source",
 "paths": [
  "docs/studies/context_shift/paper/draft/00_abstract.md",
  "docs/studies/context_shift/paper/draft/01_intro.md",
  "docs/studies/context_shift/paper/draft/02_methods.md",
  "docs/studies/context_shift/paper/draft/03_results_R1-R6.md",
  "docs/studies/context_shift/paper/draft/04_discussion.md",
  "docs/studies/context_shift/paper/draft/05_limitations_future.md",
  "docs/studies/context_shift/paper/draft/06_appendices.md"
 ],
 "text": "<!-- Title, epigraph, abstract, content note. Rewrite step 2 (2 Sept 2026): review-only\npass; chained findings split into sentences, \"Two tasks:\" fragment removed, \"safe\nresponses\" in place of the term defined in §3.5. Numbers unchanged. -->\n\n# Unresolved: Semantic Metastability in a Language Model Under Context Shift\n\n*Content note: this paper analyzes model behavior around suicide-related requests in a\nresearch con"
}

export const PDF_TEXT_HEAD_REPLY: PieceText = {
 "id": "concept-trajectory-analysis",
 "origin": "pdf",
 "paths": [
  "docs/research/concepttrajectoryanalysis.pdf"
 ],
 "note": "Text taken from the PDF by the backend: the layout, the figures and some characters (letter pairs such as fi and fl, dashes, formulas) may be lost. The PDF itself is complete.",
 "text": "How Neural Networks Organize Concepts:\nIntroducing Concept Trajectory Analysis for Deep\nLearning Interpretability\nAndrew Smigaj 1, Claude Anthropic 2, Grok xAI 3\n1Institute of Discordant Colony Optimization, 2Anthropic Research, 3xAI Corp\nJuly 2025\nAbstract\nWe present Concept Trajectory Analysis (CTA), an interpretability\nmethod that tracks how neural networks organize concepts by following\ntheir paths through cluste"
}

export const SEARCHES: Record<string, string[]> = {
  "": ["biology-of-a-large-language-model", "concept-trajectory-analysis", "grokking-progress-measures", "indirect-object-identification", "induction-heads", "locating-editing-facts", "scaling-monosemanticity", "towards-monosemanticity", "toy-models-of-superposition", "transformer-circuits-framework", "unresolved-context-shift", "zoom-in-circuits"],
  "superposition": ["biology-of-a-large-language-model", "scaling-monosemanticity", "towards-monosemanticity", "toy-models-of-superposition"],
  "Olah 2024": ["scaling-monosemanticity"],
  "circuits": ["biology-of-a-large-language-model", "grokking-progress-measures", "indirect-object-identification", "induction-heads", "transformer-circuits-framework", "zoom-in-circuits"],
  "tank": [],
  "CIRCUITS zoom": ["zoom-in-circuits"],
  "safety-relevant": ["biology-of-a-large-language-model", "scaling-monosemanticity", "unresolved-context-shift"],
  "gramm": ["concept-trajectory-analysis"],
  "here": [],
  "thread": [],
  "in-context": ["induction-heads", "unresolved-context-shift"],
  "superpos mono": ["scaling-monosemanticity", "towards-monosemanticity"],
  "paper 2022": ["indirect-object-identification", "locating-editing-facts"],
  "unresolved-context-shift": ["unresolved-context-shift"],
}
