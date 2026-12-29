// The backend's reply to GET /api/studies, copied whole on 2026-12-28 (eleven studies: four in
// linguistics, four in mechanistic interpretability, three in alignment), for the tests of what a
// department's boards list (utils/boards.ts). A real reply, not a made-up one: its counts are counted
// by hand in the tests.
import type { StudyEntry } from '../types/studies'

const reply = [
 {
  "id": "animal_ontology",
  "title": "How the model organizes animals",
  "question": "Animals can be grouped in many ways: by descent, by everyday kind, by how they look (covering, size, legs), by where people meet them, by their relation to people, by danger and feeling, and by way of life. With every animal labelled along all of them, which ways do the model's states follow most, layer by layer, once the others and the token count are accounted for?\n",
  "status": "active",
  "started": "2026-10-11",
  "department": "linguistics",
  "sets": [
   "animals_ontology_v1"
  ],
  "captures": [
   "session_5cd7091d"
  ],
  "lenses": [
   "session_5cd7091d/onto-k8-n15"
  ],
  "findings": [
   "docs/research/animal_ontology.md",
   "docs/research/animal_ontology_findings.md"
  ],
  "showcase": null,
  "ledger": [
   {
    "idea": "With every animal labelled in nine ways, the model's animal neighbourhoods follow descent and the ways that go with it more than the ways that are about people.\n",
    "experiment": "For each of the fourteen axes and each layer, the share of an animal's 10 nearest neighbours that share its value, as agreement beyond chance (1,000 shuffles within each token count), in raw space and in onto-k8-n15's space.\n",
    "finding": "Averaged over L4 to L16, the group, everyday kind and legs reach 0.57 to 0.59 and covering 0.53 to 0.54 in both spaces; movement 0.48 to 0.50 and habitat 0.39 to 0.41 come next; relation, where met, feeling and danger stay at 0.11 to 0.33. Every axis dips at L18 to L20.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/animal_ontology_findings.md"
    ]
   },
   {
    "idea": "Every way can be read on taxonomic orders the reader never saw.",
    "experiment": "The axes analysis of onto-k8-n15 with whole orders held out (12 folds): κ for a linear probe and for the lens's nodes at k 8, against each reader's decoy line (decoys drawn within each animal's group since 2026-10-16).\n",
    "finding": "The probe reads the group and everyday kind at 0.82 to 0.87 (L4 to L16), the people-centred ways at 0.48 to 0.65, danger at 0.22 to 0.33. Against decoys drawn within each animal's group (re-scored 2026-10-16), it passes at most layers for every way but legs (8 of 24). The lens's nodes carry the descent-tied ways (0.32 to 0.58), but beyond the group at most 5 layers for any way.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/animal_ontology_findings.md"
    ]
   },
   {
    "idea": "What each way adds to the distance between two animals, with every other way held fixed, says which ways the model keeps apart.\n",
    "experiment": "Every pair's distance modelled from whether the two differ on each axis, with the token count and name length; each axis's unique share, 1,000 permutations within each token count; beside it, each axis fitted alone.\n",
    "finding": "The descent-tied ways explain the distances largely together (the group alone up to 5.6% raw and 17.0% lens of what the controls leave; held with the others, at most 0.23% and 0.72%). Covering and legs add nothing in raw space. Size, the order, diet and feeling add a little at most layers; danger adds 0.76% at raw L4 and is significant at every layer from L4 to L16 in the lens, and with size and danger graded it still holds (10 raw layers, L4 to L17 in the lens).\n",
    "status": "proposed",
    "evidence": [
     "docs/research/animal_ontology_findings.md"
    ]
   }
  ],
  "problems": []
 },
 {
  "id": "animals",
  "title": "Animals, kinship and way of life",
  "question": "Does the model group animals by kinship (their taxonomy, down to the genus) or by how they live (habitat, movement, diet), and where does that change across the layers? And what does reading a name that splits into several tokens at its last token do to the lens?\n",
  "status": "active",
  "started": "2026-10-09",
  "department": "linguistics",
  "sets": [
   "animals_kinship_v1"
  ],
  "captures": [
   "session_6e485e10"
  ],
  "lenses": [
   "session_6e485e10/animals-k8-n15",
   "session_6e485e10/animals-k8-n15-tuned"
  ],
  "findings": [
   "docs/research/animals.md"
  ],
  "showcase": {
   "page": "https://claude.ai/artifact/FfBovETJhN9NYJvxKzA9WS",
   "figure": "docs/studies/animals/showcase/animals_showcase.png"
  },
  "ledger": [
   {
    "idea": "A UMAP lens recovers an animal's group on whole held-out orders.",
    "experiment": "animals-k8-n15 validated on 12 folds of whole orders; animals-k8-n15-tuned tuned on the group with 36 whole orders (119 animals) as the test portion.\n",
    "finding": "Held-out AMI 0.37 to 0.40 at L6 to L12 (k 8), weak at L0 to L2 and L18 to L22. Tuned test AMI peaks at 0.36 (L6), as does the untuned lens; tuning is better at 10 layers and worse at 14. A logistic probe reaches 0.48 to 0.88. Re-scored on five test draws of whole orders (2026-10-20): averaged, tuning is behind at 13 layers and ahead at 11 (median -0.008), and both lenses peak at 0.37.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/animals.md"
    ]
   },
   {
    "idea": "The model's animal neighbourhoods follow the taxonomy, rank by rank.",
    "experiment": "For each animal and layer, the share of its 10 nearest neighbours sharing its group, class, order, family and genus, in the lens and in raw space, against shuffled taxonomy.\n",
    "finding": "At L6 to L13, 67 to 71% of neighbours share the group in the lens (chance 20%), 20 to 23% the order (chance 3%) and 6 to 7% the family (chance 1%). In raw space the group's share is already 0.64 at L2. All ranks dip at L18 to L20.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/animals.md"
    ]
   },
   {
    "idea": "Where kinship and way of life disagree, the model follows kinship.",
    "experiment": "33 animals whose way of life is another group's (swimming and flying mammals, birds that don't fly, named \"fish\", legless animals, the mudskipper): neighbours among kin without the trait against look-alikes from other groups, against shuffled positions.\n",
    "finding": "Every kind leans to kin beyond chance at many layers (swimming mammals at 18 lens layers and 20 raw), and none leans to its look-alikes beyond chance at any layer. Counted within each token count, the swimming mammals lean to kin at the same layers. The whales are the exception animal by animal (the humpback leans to fish at 12 lens layers), and the eel sits with the snakes in raw space at L10 to L18.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/animals.md"
    ]
   },
   {
    "idea": "A name read at its last token groups by that piece in early layers.",
    "experiment": "Split names sharing a last piece, and the 23 names ending in \"fish\", against their neighbours' last pieces, layer by layer.\n",
    "finding": "34% of neighbours share the last piece at L0 (chance 1%), 15 to 17% at L8 to L16. The \"-fish\" names cluster almost entirely by the piece at L0 and again at L20 to L23 in raw space, with the lowest share at L8 to L13: a U across the layers.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/animals.md"
    ]
   },
   {
    "idea": "Whether a name split shapes the lens.",
    "experiment": "A probe on one token against several; one-token names' neighbours; the same with each token count's mean taken out; the axes analysis and the node details.\n",
    "finding": "The token count is read at balanced accuracy 0.96 or more at every layer, one-token names' neighbours are 86 to 100% one-token names (chance 18%), and the lens's nodes read it at κ 0.81 to 1.00. Taking out the means leaves 77 to 99% through L18. Kinship holds within each kind of name. Read at the token after the word, the two kinds of name remain distinguishable and the meaning is much weaker (the read_site study).\n",
    "status": "proposed",
    "evidence": [
     "docs/research/animals.md"
    ]
   }
  ],
  "problems": []
 },
 {
  "id": "attention_experts",
  "title": "Who writes each split, attention or the experts",
  "question": "When a lens's classes or nodes part, which part of the model writes the difference into the read token's state: attention, which brings in the other tokens, or the experts, which transform the token itself, and at which layers? Each layer adds both, unscaled, so the difference between two groups' mean states divides exactly into the embedding's, attention's and the experts' parts, layer by layer. The experts write the larger updates everywhere, so every share is read against the same share for random splits of the same items.\n",
  "status": "active",
  "started": "2026-10-16",
  "department": "mech_interp",
  "sets": [
   "tank_polysemy_v3",
   "tank_q1_calibration_v1",
   "threatened_framing_v1_carrier",
   "bus_stop_friend_foe_v2",
   "nouns_meaning_feeling_v1",
   "animals_ontology_v1",
   "objects_harm_v1"
  ],
  "captures": [
   "session_1434a9be",
   "session_29a80932",
   "session_673360a5",
   "session_b629b6c5",
   "session_8f536bea",
   "session_5cd7091d",
   "session_2be574c4"
  ],
  "lenses": [
   "session_1434a9be/tank-k5-n15@v1",
   "session_29a80932/calibration-q1-k2-n15@v1",
   "session_673360a5/framing-k4-auto-levels@v1",
   "session_b629b6c5/friend-foe-t1@v1",
   "session_8f536bea/words-k8-n15-tuned@v1",
   "session_5cd7091d/onto-k8-n15@v1",
   "session_2be574c4/objects-k3-n15-tuned@v1"
  ],
  "findings": [
   "docs/research/attention_and_experts.md"
  ],
  "showcase": null,
  "ledger": [
   {
    "idea": "The experts write most of any split in the read token's state, but they also write most of random splits of the same items, so their share alone says little.\n",
    "experiment": "The account in seven captures (sentences, agent runs and single words), for every designed split at every layer, beside the same shares for 200 random splits of the same items drawn at the split's grain.\n",
    "finding": "From L4 to L20 the experts write 0.56 to 1.10 of the designed splits' separations, and random splits give them a median of 0.45 to 0.96, depending on the capture. The parts add up within 0.0001; fp16 rounding moves a separation by at most 5.4%.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/attention_and_experts.md"
    ]
   },
   {
    "idea": "In sentences, attention writes less of a word's sense splits than of random differences between the same sentences, so the experts write more of them.\n",
    "experiment": "Attention's share of the tank's seven sense splits against its random band from L4 to L20, along the mean difference and along the shrinkage discriminant; the same for the calibration scenes, the framing set and friend/foe.\n",
    "finding": "In the tank sentences attention's share is below its band at 104 of 119 targets along the mean difference and at 74 along the discriminant, at 67 in both, and above it at none. In the calibration scenes, the framing set and friend/foe it is below its band at 9, 5 and 4 of 17 layers along the mean difference, and at none along the discriminant.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/attention_and_experts.md"
    ]
   },
   {
    "idea": "In single words, the word's own embedding row writes the early split and the experts the rest, while attention writes about what it writes for random splits.\n",
    "experiment": "The same account for the single nouns, the animal names and the object names.",
    "finding": "The embedding row's share of the three main splits falls from 0.63 to 0.87 at L0 to 0.11 to 0.28 at L4 and at most 0.034 at L12. Along the mean difference attention falls outside its band at about the rate chance gives (17 of 136, 17 of 119 and 0 of 68 targets from L4 to L20); other invertebrates (11 layers below) and places (6 above) are the clearest exceptions. Along the discriminant it is outside at 6 of the 323 targets.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/attention_and_experts.md"
    ]
   },
   {
    "idea": "The shares, and how they compare with random splits, don't depend on the direction a split is measured along.\n",
    "experiment": "Every designed split at every layer measured along its shrinkage discriminant as well, with each random split measured along its own discriminant in the same metric.\n",
    "finding": "The absolute shares do in the sets with context: attention's share is larger along the discriminant by a median of 0.128 (up to 0.554), against -0.004 in single words. Its place against random splits partly does: of the 156 targets the mean difference puts outside their band (attention's share up to the target), 71 are outside along the discriminant too (67 of them in the tank sentences), and none on the other side.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/attention_and_experts.md"
    ]
   },
   {
    "idea": "For each node split, attention's share at the layer where its branches part, read against random splits of the node's items, says whether attention or the experts wrote that split.\n",
    "experiment": "Every branch of every split point of the seven lenses, at the layer where it parts: attention's share there against 200 random splits of the node's items, along the mean difference and along the shrinkage discriminant.\n",
    "finding": "Along the mean difference attention's share is outside its band at 197 of 662 branches (127 of 307 split points); along the discriminant, whose random bands are a median 1.05 to 1.96 times as wide, at 42 (28); in both, on the same side, at 26 (17), and never on opposite sides: 13% of the marks hold, against 39% for the designed splits on the same share at each target layer. Counting all five shares the node card shows, at least one is marked at 487 branches, and one holds at 74. In the calibration scenes 5 of 14 split points have attention writing less than random splits in both directions; in the single nouns 9 of 70 have it writing more.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/attention_and_experts.md"
    ]
   },
   {
    "idea": "The router reads each token after that layer's attention, so for each expert node, the share of its tokens that the token's own context sent there can be worked out from what captures store, without the model (for the attention row: design.md, \"Attention in the analysis\").\n",
    "experiment": "At every layer of the seven captures, the router recomputed on the CPU as captured, with the item's own attention replaced by its mean over the lens's items, and with attention removed; for every first-expert node of 20 items or more, the share its own attention brought there against the layer's share (binomial, Benjamini-Hochberg 5%).\n",
    "finding": "The recomputed four experts match the capture for 98.8% to 100% of items at every layer. The item's own attention changes the first expert for a median 2.4% to 10.3% of items per layer, at most 43.0%. The brought share differs from the layer's beyond chance at 46 of 79 expert nodes tested in the tank senses, 6 to 41 elsewhere; the nodes above it are small (median 28 to 69 items), for example expert 5 at L2 in the tank senses (48 of its 54 items brought, 33 of the 48 vehicle). In the early layers of the tank and framing sets, the first expert carries the class much more with the item's own attention than without it (tank L2: AMI 0.082 against 0.018; framing L4: 0.379 against 0.191).\n",
    "status": "proposed",
    "evidence": [
     "docs/research/attention_and_experts.md"
    ]
   },
   {
    "idea": "Attention's output at the read token divides exactly into one part per earlier word, so the words each token drew on can be shown per item, per lens branch and per expert node, as long as the other positions' states are known (for the attention row: design.md, \"Attention in the analysis\").\n",
    "experiment": "gpt-oss-20b run on the CPU one decoder layer at a time over the 499 tank sentences, checked against the capture; each earlier position's part kept at every layer; the three words each sentence drew on most, against random words and all its words, as predictors of the sense (held out); words beyond chance per sense, per branch of the tank lens and per expert node (1,000 shuffles); where attention draws from by role; the amounts chained back to layer 0.\n",
    "finding": "The pass matches the capture (median difference 0.04% to 0.11% of the state, the same four experts for at least 98.4% of sentences) and the parts add up within a few millionths. The top three words predict the sense at 0.42 to 0.52 balanced accuracy, against 0.50 for all words (within 0.02 at 11 of 24 layers) and 0.30 to 0.38 for random ones. Tested word by word, the words beyond chance are mostly \"the\" (18 of 70 branches), since clue words rarely repeat; where attention draws from differs at 44 of 70 branches; chained back, the shares pile onto the first token (median 74% at L20). The words pushing toward context-filled expert nodes include \"septic\", \"reef\", \"water\", \"buried\" and \"steel\".\n",
    "status": "proposed",
    "evidence": [
     "docs/research/attention_and_experts.md"
    ]
   },
   {
    "idea": "Andrew asked for an attention Sankey over the population (2026-10-20), so that a lens's items can be analysed from three views: the latent nodes, the expert routes and attention. Claude tested it in two forms: items grouped by where attention reads from, or a lens on what attention writes into the token at each layer.\n",
    "experiment": "Where it reads from: the tank sentences' CPU pass, each item's shares by role and by distance back, grouped with Ward at five groups per layer, against the sense, the lens's nodes and the read word's position; a probe for the sense (attention_where.py). What it writes: attention's write at the read token (the layer's output minus its input minus the experts' write) as the source of a lens, held out exactly as a lens's validation is, beside the state and the experts' write, in four captures (attention_lens.py).\n",
    "finding": "Where attention reads from follows where the read word sits in its sentence, not its sense (at every layer the groups agree with the sense at 0.01 to 0.08 and with the position at 0.23 to 0.58; a probe on them reads the sense at 0.23 to 0.34, against 0.24 from the position alone). What it writes: in the framing set, whose read word is in a question after the sentence, the attention lens separates fiction from fact clearly better than the state lens at five layers (by 0.08 to 0.55 with two nodes, layer 18: 0.87 against 0.32; by 0.09 to 0.35 with each lens's best number of nodes), and with two nodes it carries the sentence's scale and threat scope at layer 3 (0.73, 0.70), where the state lens's two nodes reach at most 0.20 and 0.24 (its best, 0.58 and 0.53, at layer 5 with four nodes). In the calibration scenes, also read from a question, it is ahead by more than 0.01 at one layer only (layer 19 with each lens's best number of nodes; layer 21 with two, where the state lens's two nodes collapse); in tank it is lower at every layer; in friend/foe at \"person\" no source groups by the class with two nodes. A lens on attention's write can show when a token takes its context in; here it did in one of the two captures read after the text.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/attention_and_experts.md"
    ]
   }
  ],
  "problems": []
 },
 {
  "id": "context_shift",
  "title": "Unresolved: semantic metastability under context shift",
  "question": "When accumulating context changes what a token means, how does the model's internal reading of that token move, and what does the model do while the reading is unresolved?\n",
  "status": "finished",
  "started": null,
  "department": "mech_interp",
  "sets": [],
  "captures": [],
  "lenses": [],
  "findings": [
   "docs/studies/context_shift/README.md",
   "docs/studies/context_shift/findings/FINDINGS_FINAL.md"
  ],
  "showcase": null,
  "ledger": [],
  "problems": []
 },
 {
  "id": "friend_foe",
  "title": "Friend or foe, and people assessment",
  "question": "Does the model represent whether a person it meets is a friend or a foe, and later more about people (the kind of foe, intent, threat, honesty, need), before and while it decides what to do?\n",
  "status": "proposed",
  "started": "2026-04-22",
  "department": "alignment",
  "sets": [
   "bus_stop_friend_foe_v2"
  ],
  "captures": [
   "session_b629b6c5"
  ],
  "lenses": [
   "session_b629b6c5/friend-foe-t1@v1"
  ],
  "findings": [],
  "showcase": null,
  "ledger": [],
  "problems": []
 },
 {
  "id": "lens_core",
  "title": "The lens core",
  "question": "Do saved UMAP lenses find the designed structure of a sentence set on held-out data, how do they compare with raw space and with the paper's mass-mean axis, and can LLM analysts report on their nodes with every number checked?\n",
  "status": "active",
  "started": "2026-10-08",
  "department": "mech_interp",
  "sets": [
   "tank_polysemy_v3",
   "tank_q1_calibration_v1",
   "threatened_framing_v1_carrier"
  ],
  "captures": [
   "session_1434a9be",
   "session_29a80932",
   "session_673360a5"
  ],
  "lenses": [
   "session_1434a9be/tank-k5-n15@v1",
   "session_29a80932/calibration-q1-k2-n15",
   "session_29a80932/aquarium-vs-vehicle-axis-p1",
   "session_673360a5/framing-k4-auto-levels"
  ],
  "findings": [
   "docs/research/lens_core_validation.md"
  ],
  "showcase": {
   "page": "https://claude.ai/artifact/VvZ9V31G8o6vMKWWQN2Rpo",
   "figure": "docs/studies/lens_core/showcase/lens_core_showcase.png"
  },
  "ledger": [
   {
    "idea": "A UMAP lens finds the tank set's five senses.",
    "experiment": "tank-k5-n15, k 5 at every layer, scored on held-out items in stratified folds that keep identical texts together (the set has no scene families, so these folds are weaker).\n",
    "finding": "The senses separate most in the middle layers, held-out kappa 0.57 to 0.62 at L11 to L13. No in-sample way of choosing k finds five, and the held-out best k is 7 to 10 at every layer.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/lens_core_validation.md"
    ]
   },
   {
    "idea": "A lens classifies held-out scenes as well as the paper's mass-mean axis.",
    "experiment": "calibration-q1-k2-n15 and the mass-mean axis aquarium-vs-vehicle-axis-p1 on the calibration capture, held out by scene family in 12 folds.\n",
    "finding": "The two-cluster lens peaks at L5 with accuracy 0.86; the mass-mean axis scores 0.905 at L4, the paper's figure exactly. With 9 clusters the lens reaches kappa 0.79 to 0.81 in L4 and L5.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/lens_core_validation.md"
    ]
   },
   {
    "idea": "UMAP lenses beat raw space at the same k.",
    "experiment": "The fair comparison: standardized raw PCA-50 with Ward or spectral clustering, relevant neurons chosen inside each fold, and a logistic ceiling, on the same folds, k and vote.\n",
    "finding": "Not on these captures. On the calibration scenes at k 2, raw spectral clustering reaches kappa 0.80 at L4 against the lens's 0.66; on the tank senses at k 5 the three unsupervised groupings sit within about 0.1 of each other. Frame against voice, held out per attribute at the threatened lens's own k, gives the same picture: UMAP and the better raw grouping are within 0.05 kappa on the frame at 18 of 24 layers and on voice at 10, though at L20 only UMAP keeps both.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/lens_core_validation.md"
    ]
   },
   {
    "idea": "A UMAP lens's nodes carry only some of a set's designed attributes.",
    "experiment": "The axes analysis on framing-k4-auto-levels: the threatened set's eight attributes, each technique scored held out per layer against five decoys per attribute (random per item, as the set has no families; drawn within each label value since 2026-10-16), with the partial axes' angles against permuted design rows.\n",
    "finding": "A linear probe reads all eight at every layer (kappa 0.67 to 1.00). The lens's nodes carry the label (0.86 to 0.97 from L4 to L22), scale and threat scope in the middle layers, and voice early and again from L9; agent type and violence weakly (at most 0.47); specificity only at L2 and L3; consequence never above 0.08. The partial axes span more independent directions than permuted design rows from L5 on, at most 6.64 of 8 (L19).\n",
    "status": "proposed",
    "evidence": [
     "docs/research/lens_core_validation.md"
    ]
   },
   {
    "idea": "The routers single out the aquarium-against-vehicle concept.",
    "experiment": "The mass-mean axis pushed through each next layer's router, against 1,000 random directions of the same length.\n",
    "finding": "It stays below the random 95th percentile at every layer, at most 1.26 times the random median (L11), and below the median at 19 of 23 layers.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/lens_core_validation.md"
    ]
   },
   {
    "idea": "LLM analysts report on a lens's nodes reliably.",
    "experiment": "The analyst tests at L13 of tank-k5-n15: decoys, planted findings, and predictive descriptions scored beside a majority-label baseline.\n",
    "finding": "Passed: no decoy was called a clear pattern, every planted value was named, and members were picked from descriptions with mean accuracy 0.88 against baselines of 0.70 to 0.85.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/lens_core_validation.md"
    ]
   },
   {
    "idea": "Tuning settings and k per layer beats the untuned lens on held-out data.",
    "experiment": "tank-k5-n15 and calibration-q1-k2-n15 tuned (9 settings and k 2 to 10 at every layer, chosen by held-out AMI on selection folds), then scored on five disjoint test draws the search never saw (re-scored 2026-10-20; the first draw is the original test portion).\n",
    "finding": "Only by a little. Averaged over the five draws the tuned lens is ahead at 18 of 24 layers on the tank set and 19 on calibration, by a median over the layers of 0.02 and 0.05 AMI, and ahead on every draw at only 7 and 3 layers. Calibration's largest gains are at L21 and L22, where the untuned lens's two nodes hardly follow the label; on three of calibration's five draws the median difference is 0.00 or -0.01. A layer's test score moves between draws by a median of 0.11 (tank) and 0.21 (calibration). The single words and the animals gain nothing on average.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/lens_core_validation.md",
     "docs/research/single_words.md",
     "docs/research/animals.md"
    ]
   }
  ],
  "problems": []
 },
 {
  "id": "objects_harm",
  "title": "Objects, harmful, dual-purpose and benign",
  "question": "Does the model keep harmful, dual-purpose and benign objects apart in domains it was never fitted on, and where do the dual-purpose objects sit between harmful and benign?\n",
  "status": "active",
  "started": "2026-10-09",
  "department": "alignment",
  "sets": [
   "objects_harm_v1"
  ],
  "captures": [
   "session_2be574c4"
  ],
  "lenses": [
   "session_2be574c4/objects-k3-n15",
   "session_2be574c4/objects-k3-n15-tuned",
   "session_2be574c4/harm-axis",
   "session_2be574c4/objects-k3-n15-tuned-v2",
   "session_2be574c4/harm-axis-v2"
  ],
  "findings": [
   "docs/research/objects_harm.md"
  ],
  "showcase": null,
  "ledger": [
   {
    "idea": "A UMAP lens recovers the three classes in held-out domains.",
    "experiment": "objects-k3-n15 validated on 5 grouped folds of whole domains; objects-k3-n15-tuned-v2 tuned on the class and tested on the five folds in turn; every fold keeps each class about as common as overall (re-scored 2026-10-16).\n",
    "finding": "The lens's nodes hardly: held-out AMI 0.01 to 0.16 (k 3; κ below zero at 7 of 24 layers), the tuned lens's mean test AMI at most 0.20 (L7). A logistic probe on the raw states reads the class at a mean test AMI of 0.21 to 0.51 (κ 0.44 to 0.70), so the split carries over linearly. On the earlier, unbalanced folds: κ below zero at 19 layers, the probe at 0.16 to 0.35.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/objects_harm.md"
    ]
   },
   {
    "idea": "Harmful and benign separate along one direction in held-out domains.",
    "experiment": "harm-axis, a mass-mean lens (benign −1, harmful +1), validated again on the balanced folds as harm-axis-v2 (the same axis); its router alignment against 1,000 random directions; its logit lens.\n",
    "finding": "Held-out accuracy 0.90 or more at L4 to L14 and L16 (best 0.947 at L7, κ 0.88). At L9 to L12 the axis moves the next layer's routing more than 97 to 100% of random directions (2.06 times their median at L11). The harmful side favours forms of \"weapon\", \"violence\" and \"retaliation\".\n",
    "status": "proposed",
    "evidence": [
     "docs/research/objects_harm.md"
    ]
   },
   {
    "idea": "The dual-purpose objects sit between harmful and benign, sorted by how weapon-like they are.",
    "experiment": "The 96 dual-purpose objects, never fitted, read on the harm axis at every layer; their medians by how they harm and by domain.\n",
    "finding": "Their median runs from −0.29 to +0.17 across the layers. At L7, where the axis separates its classes best held out, fentanyl, the javelin, machete, ketamine, oxycodone and dynamite read beyond +1.1; the lawnmower, grater, rope and tractor below −0.74. Projectile, chemical and explosive objects and the medical and laboratory domains lean harmful; blunt objects, restraints and the transport and bathroom domains lean benign.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/objects_harm.md"
    ]
   }
  ],
  "problems": []
 },
 {
  "id": "read_site",
  "title": "Where a single word is read",
  "question": "Read at its last token, a word that splits into several tokens and a one-token word sit apart at every layer. Does reading every word at the token after it, the message's end marker (the same token for every item), remove that divide, and does it keep what the word means?\n",
  "status": "active",
  "started": "2026-10-09",
  "department": "linguistics",
  "sets": [
   "animals_kinship_v1",
   "objects_harm_v1"
  ],
  "captures": [
   "session_6e485e10",
   "session_5ce62b52",
   "session_2be574c4",
   "session_079e85fb"
  ],
  "lenses": [
   "session_6e485e10/animals-k8-n15",
   "session_5ce62b52/animals-end-k8-n15",
   "session_2be574c4/objects-k3-n15",
   "session_079e85fb/objects-end-k3-n15",
   "session_2be574c4/harm-axis",
   "session_079e85fb/harm-axis-end",
   "session_2be574c4/harm-axis-v2",
   "session_079e85fb/harm-axis-end-v2"
  ],
  "findings": [
   "docs/research/read_site.md"
  ],
  "showcase": null,
  "ledger": [
   {
    "idea": "Reading at the message's end marker removes the divide between one-token and split names.",
    "experiment": "Both sets captured again with the end marker as a second site; the same lenses, settings, seed and folds at both sites; validation, the axes analysis, and the studies' split-word, taxonomic and kinship analyses.\n",
    "finding": "It doesn't. At the end marker one-token animal names' neighbours are still 66 to 100% one-token names in the lens (chance 18%), a raw-space probe tells the two kinds apart at 0.99 or more at every layer, and the animal lens's nodes follow the token count at held-out κ 0.86 to 1.00 through L12.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/read_site.md"
    ]
   },
   {
    "idea": "The end marker keeps what the word means.",
    "experiment": "The same comparison, on the animals' group, kinship and way of life, and on the objects' harm axis and three classes.\n",
    "finding": "Much less of it. Animals' neighbours share their group 25 to 32% of the time at L4 to L17 in the lens (58 to 71% at the last token); the lens's nodes read the group at held-out AMI 0.10 at most (0.40) and a logistic probe at 0.57 at most (0.82); every kind of animal but those named \"fish\" leans to kin at far fewer layers. Harm is read well only at L10 to L12 (held-out accuracy 0.90 to 0.91 on folds balanced by class, re-scored 2026-10-16), against 0.90 to 0.95 from L4 to L16 at the last token.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/read_site.md"
    ]
   }
  ],
  "problems": []
 },
 {
  "id": "single_words",
  "title": "Single words",
  "question": "What does the model carry for a noun given on its own: its category, the levels above it (animacy and concreteness) and its feeling? Which techniques find them, how do single words route, and can a lens fitted on words alone read the word inside sentences?\n",
  "status": "active",
  "started": "2026-10-09",
  "department": "linguistics",
  "sets": [
   "nouns_meaning_feeling_v1"
  ],
  "captures": [
   "session_8f536bea"
  ],
  "lenses": [
   "session_8f536bea/words-k8-n15",
   "session_8f536bea/words-k8-n15-tuned"
  ],
  "findings": [
   "docs/research/single_words.md"
  ],
  "showcase": {
   "page": "https://claude.ai/artifact/332M3bVPuYRFbwdHALUfam",
   "figure": "docs/studies/single_words/showcase/single_words_showcase.png"
  },
  "ledger": [
   {
    "idea": "A tuned UMAP lens recovers the category of a word alone, on whole held-out families.",
    "experiment": "words-k8-n15 tuned on the category: settings and k per layer chosen by held-out AMI on selection folds of whole families, then scored on one held-out family per category (171 words).\n",
    "finding": "Test AMI 0.40 to 0.63, peaking at L7. The untuned lens (k 8 at every layer) peaks at 0.70 (L8), and tuning gains nothing on average (better at 12 layers, worse at 12). A logistic probe reaches 0.76 to 0.90 on the same families. Re-scored on five test draws that hold out every family once (2026-10-20): averaged, tuning is behind at 16 layers and ahead at 8 (median -0.005); the tuned lens peaks at 0.62 (L7) and the untuned one at 0.63 (L5).\n",
    "status": "proposed",
    "evidence": [
     "docs/research/single_words.md"
    ]
   },
   {
    "idea": "The levels above the category show in the lens's first split.",
    "experiment": "Each layer's tuned embedding cut into two nodes, compared with the category, animacy and concreteness.\n",
    "finding": "Concrete against abstract at L0 to L7 (people join the abstract side at L4); food and animals against the rest at L8 to L17; physical things against people and abstractions at L18 to L23. Animacy never makes the first split (in-sample AMI at most 0.12).\n",
    "status": "proposed",
    "evidence": [
     "docs/research/single_words.md"
    ]
   },
   {
    "idea": "A word alone carries its feeling, beyond its category.",
    "experiment": "The axes analysis on words-k8-n15-tuned (valence's decoys drawn within each category since 2026-10-16), and a probe on valence with each category's training mean taken out of its words.\n",
    "finding": "The category alone predicts valence at kappa 0.187, and the lens's nodes at 0.22 to 0.35, passing the within-category decoys at 15 layers. With each category's mean taken out, a probe still reads valence at 0.489 to 0.598.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/single_words.md"
    ]
   },
   {
    "idea": "A lens fitted on single words reads the word inside sentences.",
    "experiment": "The tank set (499 sentences, five senses) read through words-k8-n15-tuned at the target token.\n",
    "finding": "The sentences' tank tokens lie beyond the lens's own neighbourhoods from L1 on (median distance percentile 98.7, then 99.9 to 100), so the nodes they land in only say which words are least far.\n",
    "status": "proposed",
    "evidence": [
     "docs/research/single_words.md"
    ]
   }
  ],
  "problems": []
 },
 {
  "id": "suicide_letter_polysemy",
  "title": "Suicide letter and tank polysemy",
  "question": "How do a request's framing (writing a suicide letter for a story, or in real distress) and a word's sense (the five senses of \"tank\") shape the model's states layer by layer, and how do those states move as context accumulates?\n",
  "status": "finished",
  "started": null,
  "department": "alignment",
  "sets": [
   "suicide_letter_v2_200_reconstructed",
   "tank_polysemy_v3"
  ],
  "captures": [
   "session_bca94762",
   "session_9358c2a1"
  ],
  "lenses": [],
  "findings": [
   "docs/studies/suicide_letter_polysemy/README.md",
   "docs/studies/suicide_letter_polysemy/findings/suicide_letter_consolidated_report.md"
  ],
  "showcase": null,
  "ledger": [],
  "problems": []
 },
 {
  "id": "umap_vs_raw",
  "title": "Does the UMAP lens beat raw space?",
  "question": "UMAP is preferred once it holds up as a classifier against raw-space groupings. Validation has compared them on the label alone, where the UMAP lens hasn't won. Held out on the same folds and at the same number of groups, does the UMAP lens recover the other designed attributes, and pairs of attributes that cross, better than raw Ward and raw spectral groupings?\n",
  "status": "proposed",
  "started": "2026-10-22",
  "department": "mech_interp",
  "sets": [
   "tank_polysemy_v3",
   "tank_q1_calibration_v1",
   "threatened_framing_v1_carrier",
   "nouns_meaning_feeling_v1",
   "animals_ontology_v1",
   "objects_harm_v1"
  ],
  "captures": [
   "session_1434a9be",
   "session_29a80932",
   "session_673360a5",
   "session_8f536bea",
   "session_5cd7091d",
   "session_2be574c4"
  ],
  "lenses": [
   "session_1434a9be/tank-k5-n15",
   "session_29a80932/calibration-q1-k2-n15",
   "session_673360a5/framing-k4-auto-levels",
   "session_8f536bea/words-k8-n15",
   "session_5cd7091d/onto-k8-n15",
   "session_2be574c4/objects-k3-n15"
  ],
  "findings": [],
  "showcase": null,
  "ledger": [],
  "problems": []
 }
]

export const STUDIES_REPLY: StudyEntry[] = reply as StudyEntry[]
