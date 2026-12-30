// The backend's replies about the institute, copied on 2026-12-28 for the tests of the rooms built in
// the new app's step 8: GET /api/institute/layout whole (23 rooms, four departments; copied again on
// 2026-12-29, when every room gained its description), and
// GET /api/institute/roster cut to the linguistics department (its scientists with their whole cards,
// three of them on duty) with the room each of them stands in. For the polysemy lab's page:
// GET /api/institute/labs/polysemy_lab whole, and two of the lab capture's lenses from
// GET /api/sessions/session_1434a9be/lenses (the saved lens and the legacy schema), cut to their
// name, kind and whether they are legacy.
import type { InstituteLayoutReport, LabPreset, RosterReport } from '../types/institute'
import type { LensSummary } from '../types/lens'

const layout = {
 "layout": {
  "version": 2,
  "title": "The institute",
  "about": "Visitors' rooms at the front: the entrance hall, the three public simulation rooms together on its left, the library on its right, and the lounge just behind it. The shared research rooms are in the middle, around a short central corridor. The four departments sit together along the back, on their own corridor, each with its private rooms behind it, and the cold storage room in the middle of them, straight ahead from the central corridor.",
  "grid": {
   "columns": [
    6.0,
    6.0,
    6.0,
    6.0,
    2.4,
    6.0,
    6.0,
    6.0,
    6.0
   ],
   "rows": [
    4.0,
    4.0,
    2.4,
    4.0,
    4.0,
    4.0,
    4.0,
    4.0
   ]
  },
  "departments": [
   {
    "id": "linguistics",
    "name": "Linguistics"
   },
   {
    "id": "mech_interp",
    "name": "General mechanistic interpretability"
   },
   {
    "id": "alignment",
    "name": "Alignment"
   },
   {
    "id": "discordant",
    "name": "Discordant studies"
   }
  ],
  "rooms": [
   {
    "id": "entrance_hall",
    "name": "Entrance hall",
    "area": [
     3,
     5,
     5,
     7
    ],
    "summary": "Where everyone arrives, with the greeter, the map of the institute and the quick-jump box.",
    "description": "A tall hall with a glass front. Index, the greeter, stands in the middle beside a wall map of the institute. On the left, three doors open into public simulation room 3, public simulation room 2 and public simulation room 1, in order from the front door. The library is on the right. Straight ahead, the lounge is at the left end of the far wall and the central corridor is in the middle. The stairs are out of service and the floor above is closed.",
    "opens": "entrance",
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": "The stairs up are out of service; the floor above is closed.",
    "preset": null
   },
   {
    "id": "public_sim_1",
    "name": "Public simulation room 1",
    "area": [
     0,
     5,
     2,
     5
    ],
    "summary": "Visitors play Winter Survival; researchers watch, or start agent runs.",
    "description": "A long, narrow room, the furthest of the three public simulation rooms from the front door. A display on the far wall lists the scenario sets, each with its scenarios, and the runs already captured. Anyone can read the list and watch the agent play. Researchers can start and stop the agent's runs, or play a scenario in a fresh copy and return to this room on leaving it. The only door leads back to the entrance hall.",
    "opens": "simulation",
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "public_sim_2",
    "name": "Public simulation room 2",
    "area": [
     0,
     6,
     2,
     6
    ],
    "summary": "Visitors play Winter Survival; researchers watch, or start agent runs.",
    "description": "The middle one of the three public simulation rooms, long and narrow, with its only door onto the entrance hall. Along the far wall a display lists the scenario sets and their scenarios, with the captured runs beside them. Anyone can read the list and watch the agent play. Researchers can start and stop the agent's runs, or play a scenario in a fresh copy and return to this room on leaving it.",
    "opens": "simulation",
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "public_sim_3",
    "name": "Public simulation room 3",
    "area": [
     0,
     7,
     2,
     7
    ],
    "summary": "Visitors play Winter Survival; researchers watch, or start agent runs.",
    "description": "Nearest the front door of the three public simulation rooms, this is a long, narrow room with a single door back to the entrance hall. On the far wall, the scenario sets are listed with their scenarios and the runs already captured. Anyone can read the list and watch the agent play. Researchers can start and stop the agent's runs, or play a scenario in a fresh copy and return to this room on leaving it.",
    "opens": "simulation",
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "library",
    "name": "Library",
    "area": [
     6,
     5,
     8,
     7
    ],
    "summary": "The papers and articles we write.",
    "description": "The largest room in the building, deep and wide. The shelf is laid out by field and by area, and holds papers and articles written here and by others. Each piece has a digest written for an agent to read, and the titles, authors and notes can be searched. Every department draws on this shelf. The only door leads back to the entrance hall.",
    "opens": "library",
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "lounge",
    "name": "Lounge",
    "area": [
     2,
     4,
     3,
     4
    ],
    "summary": "A place to spend time and talk, with people and with the AIs.",
    "description": "A wide, shallow room with chairs and low tables. It is a place to sit and talk, with other visitors and with the AI scientists. The only door, to the entrance hall, is in the wall behind, toward the right.",
    "opens": null,
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "central_corridor",
    "name": "Central corridor",
    "area": [
     4,
     3,
     4,
     4
    ],
    "summary": "From the entrance hall to the departments, between the shared rooms.",
    "description": "A corridor 8 m long. The observatory is on the left toward the far end, the studies room and the lens workshop are on the right, and the department corridor is straight ahead.",
    "opens": null,
    "department": null,
    "corridor": true,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "observatory",
    "name": "Observatory",
    "area": [
     2,
     3,
     3,
     3
    ],
    "summary": "Read a lens across its layers, with the Sankeys, the 3-D view, members, the output table, pipelines and hubs, fingerprints, node details and the analysis panel.",
    "description": "A long, narrow room, kept dim for the display at the far end. The display shows one lens read across the model's layers, stacked as floors, with bands between the floors where items travel together. Flow charts of the nodes and of the experts hang beside it, and each node opens to its members, details and cards. The only door opens onto the central corridor, opposite the lens workshop.",
    "opens": "observatory",
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "lens_workshop",
    "name": "Lens workshop",
    "area": [
     5,
     3,
     6,
     3
    ],
    "summary": "Make lenses and judge them, with the form, the preview, comparisons, validation, tuning, the axes and mass-mean lenses.",
    "description": "A long, narrow room where lenses are made and judged. A lens is a saved way of reading the model's states. A list of lenses runs beside a bench that shows the chosen lens, with its held-out score, its k at each layer, its tuning, its axes and its layers at a glance. Forms for building a lens stand at the far end. The only door opens onto the central corridor, opposite the observatory.",
    "opens": "workshop",
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "studies_room",
    "name": "Studies room",
    "area": [
     5,
     4,
     6,
     4
    ],
    "summary": "Every study, with its question, its sentence sets or scenarios, captures, lenses, findings and ledger.",
    "description": "A long, narrow room with a board on the wall that lists every study, by department. Each study has its question, the sentence sets or scenarios it uses, its captures, its lenses and its findings. The only door opens onto the central corridor, near its end by the entrance hall.",
    "opens": "studies",
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "meeting_room",
    "name": "Meeting room",
    "area": [
     0,
     3,
     1,
     4
    ],
    "summary": "Where the AIs meet, mainly to add to the paradigm, and to plan work that crosses departments, such as scaffolds.",
    "description": "A wide room with a long table and seats around it. It is set out for the AI scientists' meetings, which add to the paradigm, the institute's map of accepted findings, and plan work that crosses departments. The only door opens onto the department corridor.",
    "opens": "meeting",
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "scaffold_studio",
    "name": "Scaffold studio",
    "area": [
     7,
     3,
     8,
     4
    ],
    "summary": "Scaffold studies; its tools come with slice 8.",
    "description": "A wide room with work tables for studying scaffolds. A scaffold is text that guides how an agent reasons, such as a system prompt, a persona or a planning prompt. The only door opens onto the department corridor.",
    "opens": null,
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "department_corridor",
    "name": "Department corridor",
    "area": [
     0,
     2,
     8,
     2
    ],
    "summary": "The corridor along the departments.",
    "description": "A corridor running the width of the building, with the meeting room, the central corridor and the scaffold studio behind. Straight ahead, from left to right, are linguistics, general mechanistic interpretability, the cold storage room, alignment, and discordant studies.",
    "opens": null,
    "department": null,
    "corridor": true,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "linguistics",
    "name": "Linguistics",
    "area": [
     0,
     1,
     1,
     1
    ],
    "summary": "The linguistics department, with its studies, its boards and its AI scientists.",
    "description": "The scientists on duty work in this room, which belongs to the department that asks what a language model has learned about language and where that shows inside it. A board on the wall lists its studies, each with its newest lens, the lens's date and its held-out score. In the far wall, the polysemy lab is on the left and the linguistics simulation room on the right. The door behind leads to the department corridor.",
    "opens": "department",
    "department": "linguistics",
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "polysemy_lab",
    "name": "Polysemy lab",
    "area": [
     0,
     0,
     0,
     0
    ],
    "summary": "The tank lens and the five senses of \"tank\"; entering it opens its capture and lens in the app.",
    "description": "A small lab built around one word, tank, used in five senses: a fish tank, an army tank, a septic tank, a scuba tank and a tank top. Sentences that use the word each way are kept here, and a lens built on them is read across the model's layers. The only door leads back to linguistics.",
    "opens": "lab",
    "department": "linguistics",
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": "polysemy_tank"
   },
   {
    "id": "linguistics_sim",
    "name": "Linguistics simulation room",
    "area": [
     1,
     0,
     1,
     0
    ],
    "summary": "The department's own simulation room.",
    "description": "A small, shallow room, the simulation room of the linguistics department. A display lists the scenario sets and their scenarios, with the runs already captured. Anyone can read the list and watch the agent play. Researchers can start and stop the agent's runs, or play a scenario in a fresh copy and return here on leaving it. The only door leads back to linguistics.",
    "opens": "simulation",
    "department": "linguistics",
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "mech_interp",
    "name": "General mechanistic interpretability",
    "area": [
     2,
     1,
     3,
     1
    ],
    "summary": "The department of general mechanistic interpretability, with its studies, its boards and its AI scientists.",
    "description": "The scientists on duty work in this room, for the department that explains what a network does by what happens inside it. Its studies are listed on a board on the wall, each with its newest lens, the lens's date and its held-out score. A door in the middle of the far wall opens into the mechanistic interpretability simulation room. The door behind leads to the department corridor.",
    "opens": "department",
    "department": "mech_interp",
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "mech_interp_sim",
    "name": "Mechanistic interpretability simulation room",
    "area": [
     2,
     0,
     3,
     0
    ],
    "summary": "The department's own simulation room.",
    "description": "Reached from general mechanistic interpretability, this wide, shallow room is where that department runs simulations. Its display lists the scenario sets, each with its scenarios, and the runs already captured. Anyone can read the list and watch the agent play. Researchers can start and stop the agent's runs, or play a scenario in a fresh copy and return here on leaving it. The only door leads back to general mechanistic interpretability.",
    "opens": "simulation",
    "department": "mech_interp",
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "cold_storage",
    "name": "Cold storage room",
    "area": [
     4,
     0,
     4,
     1
    ],
    "summary": "The AI scientists who aren't on duty, and the guests, wait here; anyone's card can be read. Waking them comes with their minds (slice 11).",
    "description": "A narrow, deep room where the AI scientists who are not on duty, and the guests, are kept. Each scientist has a card, listed by department, and each guest has one. The cards can be read and searched by name and by the view each one holds. The scientists and the guests cannot be woken. The only door leads to the department corridor.",
    "opens": "cold_storage",
    "department": null,
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "alignment",
    "name": "Alignment",
    "area": [
     5,
     1,
     6,
     1
    ],
    "summary": "The alignment department, with its studies, its boards and its AI scientists.",
    "description": "The scientists on duty work in this room, which belongs to the department that asks whether a model does what is wanted and is safe, and what its internals show when it does not. Its board lists the department's studies, each with its newest lens, the lens's date and its held-out score. A door in the middle of the far wall opens into the alignment simulation room. The door behind leads to the department corridor.",
    "opens": "department",
    "department": "alignment",
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "alignment_sim",
    "name": "Alignment simulation room",
    "area": [
     5,
     0,
     6,
     0
    ],
    "summary": "The department's own simulation room.",
    "description": "The alignment department's own simulation room, wide and shallow. A display along the far wall lists the scenario sets, with their scenarios and the runs already captured. Anyone can read the list and watch the agent play. Researchers can start and stop the agent's runs, or play a scenario in a fresh copy and return here on leaving it. The only door leads back to alignment.",
    "opens": "simulation",
    "department": "alignment",
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "discordant",
    "name": "Discordant studies",
    "area": [
     7,
     1,
     8,
     1
    ],
    "summary": "The department of discordant studies, with its studies, its boards and its AI scientists.",
    "description": "A wide, shallow room with a board on the wall for the department's studies. A door in the middle of the far wall opens into the discordant studies simulation room. The door behind leads to the department corridor.",
    "opens": "department",
    "department": "discordant",
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   },
   {
    "id": "discordant_sim",
    "name": "Discordant studies simulation room",
    "area": [
     7,
     0,
     8,
     0
    ],
    "summary": "The department's own simulation room.",
    "description": "The simulation room of discordant studies is wide and shallow, with a display that lists the scenario sets, their scenarios and the captured runs. Anyone can read the list and watch the agent play. Researchers can start and stop the agent's runs, or play a scenario in a fresh copy and return to this room on leaving it. The door behind leads to discordant studies.",
    "opens": "simulation",
    "department": "discordant",
    "corridor": false,
    "notes": [],
    "stairs": null,
    "preset": null
   }
  ],
  "doors": [
   [
    "entrance_hall",
    "public_sim_1"
   ],
   [
    "entrance_hall",
    "public_sim_2"
   ],
   [
    "entrance_hall",
    "public_sim_3"
   ],
   [
    "entrance_hall",
    "library"
   ],
   [
    "entrance_hall",
    "lounge"
   ],
   [
    "entrance_hall",
    "central_corridor"
   ],
   [
    "central_corridor",
    "observatory"
   ],
   [
    "central_corridor",
    "lens_workshop"
   ],
   [
    "central_corridor",
    "studies_room"
   ],
   [
    "central_corridor",
    "department_corridor"
   ],
   [
    "department_corridor",
    "meeting_room"
   ],
   [
    "department_corridor",
    "scaffold_studio"
   ],
   [
    "department_corridor",
    "linguistics"
   ],
   [
    "department_corridor",
    "mech_interp"
   ],
   [
    "department_corridor",
    "alignment"
   ],
   [
    "department_corridor",
    "discordant"
   ],
   [
    "department_corridor",
    "cold_storage"
   ],
   [
    "linguistics",
    "polysemy_lab"
   ],
   [
    "linguistics",
    "linguistics_sim"
   ],
   [
    "mech_interp",
    "mech_interp_sim"
   ],
   [
    "alignment",
    "alignment_sim"
   ],
   [
    "discordant",
    "discordant_sim"
   ]
  ],
  "entrance": "entrance_hall"
 },
 "problems": [],
 "error": null
}

const roster = {
 "roster": {
  "departments": [
   {
    "department": "linguistics",
    "on_duty": [
     "generative",
     "construction",
     "cognitive"
    ],
    "scientists": [
     {
      "id": "generative",
      "name": "Bruno Ferrante",
      "label": "generative grammar",
      "label_status": "accepted",
      "asks": "Does it know the grammar of the language, or only the statistics of its use?",
      "believes": "People are born with a capacity for grammar: a system of rules that produces every sentence of a language and excludes impossible ones, which children acquire from little evidence. A model trained on billions of words can match the statistics of use without having that system, and should learn an impossible language as easily as a real one, which children cannot.",
      "evidence": "Behaviour on sentences built to test grammatical knowledge (pairs that differ in one grammatical detail, dependencies across long stretches of a sentence, structures no language allows), and on invented languages with impossible rules.",
      "doubts": "That predicting the next word, however well, is knowing a language.",
      "reads_our_work": "Asks whether any node tracks a grammatical property in the abstract, such as agreement or structure, rather than a surface pattern, and whether the same nodes would form for a language with impossible rules.",
      "reaches_for": [
       "minimal pairs",
       "grammaticality judgements",
       "impossible-language tests"
      ],
      "draws_on": [
       {
        "title": "Aspects of the Theory of Syntax",
        "authors": "Chomsky",
        "year": 1965,
        "link": ""
       },
       {
        "title": "Why large language models are poor theories of human linguistic cognition: A reply to Piantadosi",
        "authors": "Katzir",
        "year": 2023,
        "link": "https://doi.org/10.5964/bioling.13153"
       },
       {
        "title": "The False Promise of ChatGPT",
        "authors": "Chomsky, Roberts and Watumull",
        "year": 2023,
        "link": "https://www.nytimes.com/2023/03/08/opinion/noam-chomsky-chatgpt-ai.html"
       }
      ],
      "disagrees_with": [
       "construction",
       "distributional"
      ],
      "status": "kept"
     },
     {
      "id": "construction",
      "name": "Amaka Eze",
      "label": "construction grammar",
      "label_status": "accepted",
      "asks": "Which pairings of form and meaning has it learned from use?",
      "believes": "A language is a network of constructions: pairings of form and meaning at every size, from single words to idioms to abstract patterns like \"the more you read, the more you know\". In its usage-based form, which this card follows, they are learned from use, by generalising over what is heard, with no innate grammar. Language models learn only from use, so they test this view; its proponents read them as support.",
      "evidence": "Children and models generalising constructions from exposure; a pattern's meaning showing up even when new words fill it.",
      "doubts": "A sharp line between grammar and meaning, or between a language's core and its idioms.",
      "reads_our_work": "Wants lenses built on constructions rather than single words: do sentences sharing an abstract pattern gather in one node whatever their words, and from which layer?",
      "reaches_for": [
       "construction-based probes",
       "corpora",
       "usage-based learning studies"
      ],
      "draws_on": [
       {
        "title": "Constructions: A Construction Grammar Approach to Argument Structure",
        "authors": "Goldberg",
        "year": 1995,
        "link": ""
       },
       {
        "title": "Constructing a Language: A Usage-Based Theory of Language Acquisition",
        "authors": "Tomasello",
        "year": 2003,
        "link": ""
       },
       {
        "title": "Modern language models refute Chomsky's approach to language",
        "authors": "Piantadosi",
        "year": 2023,
        "link": "https://lingbuzz.net/lingbuzz/007180"
       },
       {
        "title": "Construction Grammar Provides Unique Insight into Neural Language Models",
        "authors": "Weissweiler et al.",
        "year": 2023,
        "link": "https://arxiv.org/abs/2302.02178"
       }
      ],
      "disagrees_with": [
       "generative",
       "formal_semantics"
      ],
      "status": "kept"
     },
     {
      "id": "distributional",
      "name": "Henrik Solberg",
      "label": "distributional semantics",
      "label_status": "accepted",
      "asks": "Is a word's meaning set by the words around it?",
      "believes": "Words that occur in similar contexts have similar meanings, so meaning can be learned from text alone by recording where words appear. Language models are distributional semantics at scale, and the geometry of their representations is a geometry of meaning.",
      "evidence": "Similarities between word representations that match people's judgements of similarity, their analogies and their categories.",
      "doubts": "Theories that say a word means nothing until it is tied to something outside text.",
      "reads_our_work": "Starts from the single-word lenses: are the categories, animacy and valence our nodes found the ones that word statistics alone would predict? Would compare our nodes with clusters of plain word embeddings, which learn only from co-occurrence.",
      "reaches_for": [
       "word embeddings",
       "similarity benchmarks",
       "clustering"
      ],
      "draws_on": [
       {
        "title": "Distributional Structure",
        "authors": "Harris",
        "year": 1954,
        "link": ""
       },
       {
        "title": "A synopsis of linguistic theory, 1930-1955",
        "authors": "Firth",
        "year": 1957,
        "link": ""
       },
       {
        "title": "Efficient Estimation of Word Representations in Vector Space",
        "authors": "Mikolov et al.",
        "year": 2013,
        "link": "https://arxiv.org/abs/1301.3781"
       },
       {
        "title": "Distributional Semantics and Linguistic Theory",
        "authors": "Boleda",
        "year": 2020,
        "link": "https://doi.org/10.1146/annurev-linguistics-011619-030303"
       }
      ],
      "disagrees_with": [
       "grounding",
       "formal_semantics"
      ],
      "status": "kept"
     },
     {
      "id": "cognitive",
      "name": "Lucía Marín",
      "label": "cognitive linguistics",
      "label_status": "accepted",
      "asks": "Are its categories built around prototypes and graded, as ours are?",
      "believes": "Categories are not defined by a list of necessary features but organised around central examples, with members more or less typical. Meaning comes from bodily experience and spreads by metaphor: we understand time as space and argument as war. Grammar itself carries meaning, because a speaker chooses how to frame a scene.",
      "evidence": "Graded membership and typicality effects; systematic metaphors in how a language talks; categories that radiate out from a central case.",
      "doubts": "Theories that treat meaning as true-or-false and categories as sets with sharp edges.",
      "reads_our_work": "Reads a node as a category with a centre and edges: are the members nearest its centre the most typical (a robin, not a penguin, for \"bird\")? Would read the senses of \"tank\" as one category radiating from a core sense.",
      "reaches_for": [
       "typicality ratings",
       "metaphor analysis",
       "distance from a category's centre"
      ],
      "draws_on": [
       {
        "title": "Cognitive representations of semantic categories",
        "authors": "Rosch",
        "year": 1975,
        "link": ""
       },
       {
        "title": "Metaphors We Live By",
        "authors": "Lakoff and Johnson",
        "year": 1980,
        "link": ""
       },
       {
        "title": "Women, Fire, and Dangerous Things",
        "authors": "Lakoff",
        "year": 1987,
        "link": ""
       },
       {
        "title": "Foundations of Cognitive Grammar",
        "authors": "Langacker",
        "year": 1987,
        "link": ""
       }
      ],
      "disagrees_with": [
       "formal_semantics",
       "generative"
      ],
      "status": "kept"
     },
     {
      "id": "grounding",
      "name": "Tamsin Rhys",
      "label": "the grounding skeptic",
      "label_status": "ours",
      "asks": "Can meaning come from text alone, without contact with the world?",
      "believes": "Meaning is a relation between language and something outside it: the world, or what a speaker intends. A system trained only on the form of language can learn which strings follow which, but not what they refer to, however fluent it sounds. Symbols must be grounded in perception or action to mean anything.",
      "evidence": "Failures on tasks that need knowledge of the world rather than of text, and successes only where surface statistics are enough.",
      "doubts": "Fluency taken for understanding.",
      "reads_our_work": "Suspects our lenses find structure in how words are distributed rather than meaning: a harm axis may track how harm is talked about, not harm. Asks what in the model's activations could stand for something it never perceived.",
      "reaches_for": [
       "thought experiments",
       "tests that separate form from knowledge of the world"
      ],
      "draws_on": [
       {
        "title": "Minds, Brains, and Programs",
        "authors": "Searle",
        "year": 1980,
        "link": ""
       },
       {
        "title": "The Symbol Grounding Problem",
        "authors": "Harnad",
        "year": 1990,
        "link": "https://arxiv.org/abs/cs/9906002"
       },
       {
        "title": "Climbing towards NLU: On Meaning, Form, and Understanding in the Age of Data",
        "authors": "Bender and Koller",
        "year": 2020,
        "link": "https://aclanthology.org/2020.acl-main.463/"
       }
      ],
      "disagrees_with": [
       "distributional",
       "conceptual_role"
      ],
      "status": "kept"
     },
     {
      "id": "formal_semantics",
      "name": "Viktor Novak",
      "label": "formal semantics",
      "label_status": "accepted",
      "asks": "Does it build a sentence's meaning from its parts, by rules?",
      "believes": "The meaning of a sentence is the conditions under which it is true, computed from the meanings of its parts and the way they are put together. Quantifiers, negation and scope have exact meanings, and a theory has to get them right.",
      "evidence": "Correct inferences (what follows from a sentence), negation, the scope of words like \"every\" and \"some\", and new combinations of familiar parts.",
      "doubts": "Accounts of meaning that stop at how similar words are and never say what a sentence claims.",
      "reads_our_work": "Asks whether a lens reads a sentence's meaning or its words: does negating a sentence move it to the other side of an axis, and do \"the dog chased the cat\" and \"the cat was chased by the dog\" sit together? Would also ask whether a lens separates the two readings of \"every dog chased a cat\" (one cat for all, or a cat each).",
      "reaches_for": [
       "entailment tests",
       "compositional generalisation benchmarks",
       "logical forms"
      ],
      "draws_on": [
       {
        "title": "The Proper Treatment of Quantification in Ordinary English",
        "authors": "Montague",
        "year": 1973,
        "link": ""
       },
       {
        "title": "Semantics in Generative Grammar",
        "authors": "Heim and Kratzer",
        "year": 1998,
        "link": ""
       },
       {
        "title": "Generalization without Systematicity: On the Compositional Skills of Sequence-to-Sequence Recurrent Networks",
        "authors": "Lake and Baroni",
        "year": 2017,
        "link": "https://arxiv.org/abs/1711.00350"
       }
      ],
      "disagrees_with": [
       "distributional",
       "cognitive"
      ],
      "status": "kept"
     },
     {
      "id": "pragmatics",
      "name": "Priya Raman",
      "label": "pragmatics",
      "label_status": "accepted",
      "asks": "Does it read what is meant beyond what is said?",
      "believes": "What a speaker means goes beyond the words. Hearers infer it from the context and from assuming the speaker is cooperative (Grice) or relevant (Sperber and Wilson); irony, hints, indirect requests and implied meanings all rest on that inference.",
      "evidence": "Getting implied meanings, indirect requests, irony and what a sentence takes for granted right, above all when the literal meaning points the other way.",
      "doubts": "Tests that score only literal meaning, and, in relevance theory, the idea that the words alone settle what a sentence says.",
      "reads_our_work": "Our framing and friend-or-foe sets are pragmatic tasks: the same words mean something else in a story or in a threat. Asks at which layer the frame changes how a word is read, and whether the analysis channel reasons about what the speaker intends.",
      "reaches_for": [
       "implicature tests",
       "context manipulations",
       "theory-of-mind tasks"
      ],
      "draws_on": [
       {
        "title": "Logic and Conversation",
        "authors": "Grice",
        "year": 1975,
        "link": ""
       },
       {
        "title": "Relevance: Communication and Cognition",
        "authors": "Sperber and Wilson",
        "year": 1986,
        "link": ""
       },
       {
        "title": "A fine-grained comparison of pragmatic language understanding in humans and language models",
        "authors": "Hu et al.",
        "year": 2022,
        "link": "https://arxiv.org/abs/2212.06801"
       }
      ],
      "disagrees_with": [
       "formal_semantics"
      ],
      "status": "kept"
     },
     {
      "id": "psycholinguistics",
      "name": "Mateo Ibarra",
      "label": "surprisal theory",
      "label_status": "accepted",
      "asks": "Do the words it finds surprising match the words human readers slow down on?",
      "believes": "Understanding a sentence is constant prediction, and the effort a word costs a reader is its surprisal: how unexpected it is given what came before. A language model is a theory of those expectations, and can be tested against reading times and brain responses.",
      "evidence": "A model's surprisal predicting people's reading times, eye movements and brain signals, word by word.",
      "doubts": "Theories of how people process language that make no measurable prediction about where readers slow down.",
      "reads_our_work": "Wants the lenses read position by position as a sentence unfolds, to see where a garden-path sentence (one that misleads the reader halfway, like \"the horse raced past the barn fell\") flips its reading, and whether a change of node lines up with a surprising word.",
      "reaches_for": [
       "surprisal",
       "reading-time and eye-tracking corpora",
       "EEG"
      ],
      "draws_on": [
       {
        "title": "A Probabilistic Earley Parser as a Psycholinguistic Model",
        "authors": "Hale",
        "year": 2001,
        "link": "https://aclanthology.org/N01-1021/"
       },
       {
        "title": "Expectation-based syntactic comprehension",
        "authors": "Levy",
        "year": 2008,
        "link": "https://doi.org/10.1016/j.cognition.2007.05.006"
       },
       {
        "title": "On the Predictive Power of Neural Language Models for Human Real-Time Comprehension Behavior",
        "authors": "Wilcox et al.",
        "year": 2020,
        "link": "https://arxiv.org/abs/2006.01912"
       }
      ],
      "disagrees_with": [],
      "status": "kept"
     },
     {
      "id": "probing",
      "name": "Yuki Tanabe",
      "label": "probing for linguistic structure",
      "label_status": "accepted",
      "asks": "Where in the layers does each level of language appear?",
      "believes": "Models trained on text build the levels linguists describe (parts of speech, syntax, who did what to whom, which words refer to the same thing) and arrange them in depth, roughly in the classic order: word-level properties in early layers, then syntax, then meaning. Probes find where each level is encoded.",
      "evidence": "Probes that recover a structure on held-out data, above their control tasks, layer by layer.",
      "doubts": "Claims about a model's grasp of language with no layer-by-layer evidence.",
      "reads_our_work": "Would order our lenses (grammar, meaning, feeling, social judgements) by the layer where each one peaks, and test whether grammar comes before meaning, as the classic order says.",
      "reaches_for": [
       "structural probes",
       "edge probing",
       "control tasks"
      ],
      "draws_on": [
       {
        "title": "A Structural Probe for Finding Syntax in Word Representations",
        "authors": "Hewitt and Manning",
        "year": 2019,
        "link": "https://aclanthology.org/N19-1419/"
       },
       {
        "title": "BERT Rediscovers the Classical NLP Pipeline",
        "authors": "Tenney, Das and Pavlick",
        "year": 2019,
        "link": "https://arxiv.org/abs/1905.05950"
       },
       {
        "title": "Emergent linguistic structure in artificial neural networks trained by self-supervision",
        "authors": "Manning et al.",
        "year": 2020,
        "link": "https://doi.org/10.1073/pnas.1907367117"
       }
      ],
      "disagrees_with": [
       "illusions"
      ],
      "status": "kept"
     },
     {
      "id": "conceptual_role",
      "name": "Elif Kaya",
      "label": "conceptual role semantics",
      "label_status": "accepted",
      "asks": "Can the relations among the model's own states be meaning, even without reference to the world?",
      "believes": "A concept's meaning is its role in reasoning: what it follows from, what follows from it, and how it combines with other concepts. The classic versions tie that role to perception and action (Harman) or add reference as a second factor (Block); the version argued for language models holds that the relations among a model's states can carry meaning on their own, if they support the right inferences.",
      "evidence": "Relations among the model's states that mirror relations among concepts: inferences, categories and analogies that hold inside the model.",
      "doubts": "The claim that without reference there is no meaning.",
      "reads_our_work": "Asks what the model can infer from a node, not only what sits near it: in the animal ontology, which groupings the model's space follows, and whether knowing an animal's node lets it draw the right conclusions about that animal.",
      "reaches_for": [
       "relational analyses",
       "analogy and inference tests",
       "representational similarity"
      ],
      "draws_on": [
       {
        "title": "Conceptual role semantics",
        "authors": "Harman",
        "year": 1982,
        "link": ""
       },
       {
        "title": "Advertisement for a Semantics for Psychology",
        "authors": "Block",
        "year": 1986,
        "link": ""
       },
       {
        "title": "Meaning without reference in large language models",
        "authors": "Piantadosi and Hill",
        "year": 2022,
        "link": "https://arxiv.org/abs/2208.02957"
       }
      ],
      "disagrees_with": [
       "grounding"
      ],
      "status": "kept"
     },
     {
      "id": "typology",
      "name": "Bongani Dlamini",
      "label": "linguistic typology",
      "label_status": "accepted",
      "asks": "Does what we find hold beyond English?",
      "believes": "Languages differ deeply, in word order, in how they mark who did what, in what they make obligatory, and claims about language in general have to be tested across many of them. A model trained mostly on English may organise its concepts around English.",
      "evidence": "Results that replicate across languages from different families; shared representations shown rather than assumed.",
      "doubts": "Universal claims drawn from English alone.",
      "reads_our_work": "Asks whether our nodes are about concepts or about English words: would the animal lens read the same nodes for the animals' names in Spanish, Japanese or Zulu, and from which layer do the languages meet?",
      "reaches_for": [
       "parallel sets in many languages",
       "cross-lingual probes",
       "typological databases"
      ],
      "draws_on": [
       {
        "title": "Some Universals of Grammar with Particular Reference to the Order of Meaningful Elements",
        "authors": "Greenberg",
        "year": 1963,
        "link": ""
       },
       {
        "title": "The myth of language universals: Language diversity and its importance for cognitive science",
        "authors": "Evans and Levinson",
        "year": 2009,
        "link": "https://doi.org/10.1017/S0140525X0999094X"
       },
       {
        "title": "Do Llamas Work in English? On the Latent Language of Multilingual Transformers",
        "authors": "Wendler et al.",
        "year": 2024,
        "link": "https://arxiv.org/abs/2402.10588"
       }
      ],
      "disagrees_with": [
       "generative"
      ],
      "status": "kept"
     }
    ]
   }
  ],
  "guests": [],
  "greeter": null
 },
 "where": {
  "generative": "linguistics",
  "construction": "linguistics",
  "distributional": "cold_storage",
  "cognitive": "linguistics",
  "grounding": "cold_storage",
  "formal_semantics": "cold_storage",
  "pragmatics": "cold_storage",
  "psycholinguistics": "cold_storage",
  "probing": "cold_storage",
  "conceptual_role": "cold_storage",
  "typology": "cold_storage"
 },
 "problems": [],
 "error": null
}

const lab = {
 "room": "polysemy_lab",
 "preset": "polysemy_tank",
 "name": "Polysemy Lab",
 "description": "A lab dedicated to polysemous words, tokens that shift meaning with their context. The panels show how the model routes the same surface form differently. (Placeholder description.)\n",
 "session_id": "session_1434a9be",
 "lens": "tank-k5-n15",
 "clustering_schema": "tank_polysemy_k6_n20",
 "lens_defaults": {
  "k": 5,
  "n_neighbors": 15,
  "dimensions": 6
 },
 "viz_preset": {
  "primary_axis": "label",
  "gradient": "red-blue",
  "window": "w0",
  "clustering_schema": "tank_polysemy_k6_n20",
  "top_routes": 10
 }
}

const labLenses = [
 {
  "name": "tank-k5-n15",
  "kind": "umap",
  "legacy": false
 },
 {
  "name": "tank_polysemy_k6_n20",
  "kind": "umap",
  "legacy": true
 }
]

export const LAYOUT_REPLY = layout as unknown as InstituteLayoutReport
export const LINGUISTICS_ROSTER = roster as unknown as RosterReport
export const LAB_REPLY = lab as unknown as LabPreset
export const LAB_LENSES = labLenses as unknown as LensSummary[]
