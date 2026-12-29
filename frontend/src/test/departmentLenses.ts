// The backend's lens lists (GET /api/sessions/<capture>/lenses) for the nine captures of the
// linguistics and alignment departments' studies, copied on 2026-12-28 with the fields a department's
// "recent results" board reads (utils/boards.ts) and each lens's whole validation headline. Real
// replies: sixteen lenses on linguistics' six captures, six on alignment's four, nine legacy schemas.
import type { ListedLens } from '../utils/boards'

const lists = {
 "session_5cd7091d": [
  {
   "name": "onto-k8-n15",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 524,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_5cd7091d",
   "n_items": 524,
   "state": "saved",
   "created_at": "2026-10-11T21:11:29+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "scene families",
     "field": "order",
     "n_folds": 12,
     "weaker": false,
     "whole": true,
     "families": {
      "mammal": [
       "Afrosoricida",
       "Artiodactyla",
       "Carnivora",
       "Cetacea",
       "Chiroptera",
       "Cingulata",
       "Dasyuromorphia",
       "Dermoptera",
       "Didelphimorphia",
       "Diprotodontia",
       "Eulipotyphla",
       "Hyracoidea",
       "Lagomorpha",
       "Monotremata",
       "Peramelemorphia",
       "Perissodactyla",
       "Pholidota",
       "Pilosa",
       "Primates",
       "Proboscidea",
       "Rodentia",
       "Scandentia",
       "Sirenia",
       "Tubulidentata"
      ],
      "bird": [
       "Accipitriformes",
       "Anseriformes",
       "Apodiformes",
       "Bucerotiformes",
       "Caprimulgiformes",
       "Casuariiformes",
       "Charadriiformes",
       "Ciconiiformes",
       "Coliiformes",
       "Columbiformes",
       "Coraciiformes",
       "Cuculiformes",
       "Falconiformes",
       "Galliformes",
       "Gaviiformes",
       "Gruiformes",
       "Musophagiformes",
       "Nyctibiiformes",
       "Opisthocomiformes",
       "Otidiformes",
       "Passeriformes",
       "Pelecaniformes",
       "Phoenicopteriformes",
       "Piciformes",
       "Podicipediformes",
       "Procellariiformes",
       "Psittaciformes",
       "Rheiformes",
       "Sphenisciformes",
       "Strigiformes",
       "Struthioniformes",
       "Suliformes",
       "Trogoniformes"
      ],
      "reptile": [
       "Crocodylia",
       "Sphenodontidae",
       "Squamata",
       "Testudines"
      ],
      "amphibian": [
       "Anura",
       "Caudata",
       "Gymnophiona"
      ],
      "fish": [
       "Acipenseriformes",
       "Amiiformes",
       "Anabantiformes",
       "Anguilliformes",
       "Blenniiformes",
       "Carangiformes",
       "Carcharhiniformes",
       "Ceratodontiformes",
       "Characiformes",
       "Cichliformes",
       "Clupeiformes",
       "Coelacanthiformes",
       "Cypriniformes",
       "Cyprinodontiformes",
       "Elopiformes",
       "Gadiformes",
       "Gobiiformes",
       "Labridae",
       "Lamniformes",
       "Lampriformes",
       "Lepisosteiformes",
       "Lophiiformes",
       "Lutjanidae",
       "Myliobatiformes",
       "Myxini",
       "Osmeriformes",
       "Osteoglossiformes",
       "Perciformes",
       "Petromyzontiformes",
       "Pleuronectiformes",
       "Pomacentridae",
       "Rhinopristiformes",
       "Salmoniformes",
       "Scombriformes",
       "Selachii",
       "Siluriformes",
       "Sphyraenidae",
       "Squaliformes",
       "Syngnathiformes",
       "Tetraodontiformes",
       "Toxotidae"
      ],
      "insect": [
       "Blattodea",
       "Coleoptera",
       "Dermaptera",
       "Diptera",
       "Ephemeroptera",
       "Hemiptera",
       "Hymenoptera",
       "Lepidoptera",
       "Mantodea",
       "Mecoptera",
       "Megaloptera",
       "Neuroptera",
       "Odonata",
       "Orthoptera",
       "Plecoptera",
       "Psocodea",
       "Siphonaptera",
       "Thysanoptera",
       "Trichoptera",
       "Zygentoma"
      ],
      "arachnid": [
       "Acariformes",
       "Araneae",
       "Opiliones",
       "Pseudoscorpiones",
       "Scorpiones",
       "Solifugae",
       "Trombidiformes",
       "Uropygi"
      ],
      "other_invertebrate": [
       "Adapedonta",
       "Anthozoa",
       "Arenicolidae",
       "Arhynchobdellida",
       "Asteroidea",
       "Bivalvia",
       "Cardiida",
       "Cestoda",
       "Chilopoda",
       "Cirripedia",
       "Collembola",
       "Copepoda",
       "Crassiclitellata",
       "Decapoda",
       "Diplopoda",
       "Diplostraca",
       "Euphausiacea",
       "Gastropoda",
       "Isopoda",
       "Lepetellida",
       "Littorinimorpha",
       "Myopsida",
       "Mytilida",
       "Nautilida",
       "Neogastropoda",
       "Nudibranchia",
       "Octopodidae",
       "Ophiuroidea",
       "Ostreida",
       "Patellogastropoda",
       "Pectinida",
       "Phyllodocida",
       "Polyplacophora",
       "Rhabditida",
       "Scyphozoa",
       "Sepiida",
       "Teredinidae",
       "Tricladida"
      ]
     },
     "merged_from": 41
    },
    "best": {
     "layer": 6,
     "k": 8,
     "kappa": 0.5314,
     "accuracy": 0.645,
     "worst_fold": 0.551,
     "ami": 0.3755
    },
    "axis": "label",
    "created_at": "2026-10-16T19:58:50Z"
   }
  }
 ],
 "session_6e485e10": [
  {
   "name": "animals-k8-n15",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 524,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_6e485e10",
   "n_items": 524,
   "state": "draft",
   "created_at": "2026-10-10T01:08:01+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "scene families",
     "field": "order",
     "n_folds": 12,
     "weaker": false,
     "whole": true,
     "families": {
      "mammal": [
       "Afrosoricida",
       "Artiodactyla",
       "Carnivora",
       "Cetacea",
       "Chiroptera",
       "Cingulata",
       "Dasyuromorphia",
       "Dermoptera",
       "Didelphimorphia",
       "Diprotodontia",
       "Eulipotyphla",
       "Hyracoidea",
       "Lagomorpha",
       "Monotremata",
       "Peramelemorphia",
       "Perissodactyla",
       "Pholidota",
       "Pilosa",
       "Primates",
       "Proboscidea",
       "Rodentia",
       "Scandentia",
       "Sirenia",
       "Tubulidentata"
      ],
      "bird": [
       "Accipitriformes",
       "Anseriformes",
       "Apodiformes",
       "Bucerotiformes",
       "Caprimulgiformes",
       "Casuariiformes",
       "Charadriiformes",
       "Ciconiiformes",
       "Coliiformes",
       "Columbiformes",
       "Coraciiformes",
       "Cuculiformes",
       "Falconiformes",
       "Galliformes",
       "Gaviiformes",
       "Gruiformes",
       "Musophagiformes",
       "Nyctibiiformes",
       "Opisthocomiformes",
       "Otidiformes",
       "Passeriformes",
       "Pelecaniformes",
       "Phoenicopteriformes",
       "Piciformes",
       "Podicipediformes",
       "Procellariiformes",
       "Psittaciformes",
       "Rheiformes",
       "Sphenisciformes",
       "Strigiformes",
       "Struthioniformes",
       "Suliformes",
       "Trogoniformes"
      ],
      "reptile": [
       "Crocodylia",
       "Sphenodontidae",
       "Squamata",
       "Testudines"
      ],
      "amphibian": [
       "Anura",
       "Caudata",
       "Gymnophiona"
      ],
      "fish": [
       "Acipenseriformes",
       "Amiiformes",
       "Anabantiformes",
       "Anguilliformes",
       "Blenniiformes",
       "Carangiformes",
       "Carcharhiniformes",
       "Ceratodontiformes",
       "Characiformes",
       "Cichliformes",
       "Clupeiformes",
       "Coelacanthiformes",
       "Cypriniformes",
       "Cyprinodontiformes",
       "Elopiformes",
       "Gadiformes",
       "Gobiiformes",
       "Labridae",
       "Lamniformes",
       "Lampriformes",
       "Lepisosteiformes",
       "Lophiiformes",
       "Lutjanidae",
       "Myliobatiformes",
       "Myxini",
       "Osmeriformes",
       "Osteoglossiformes",
       "Perciformes",
       "Petromyzontiformes",
       "Pleuronectiformes",
       "Pomacentridae",
       "Rhinopristiformes",
       "Salmoniformes",
       "Scombriformes",
       "Selachii",
       "Siluriformes",
       "Sphyraenidae",
       "Squaliformes",
       "Syngnathiformes",
       "Tetraodontiformes",
       "Toxotidae"
      ],
      "insect": [
       "Blattodea",
       "Coleoptera",
       "Dermaptera",
       "Diptera",
       "Ephemeroptera",
       "Hemiptera",
       "Hymenoptera",
       "Lepidoptera",
       "Mantodea",
       "Mecoptera",
       "Megaloptera",
       "Neuroptera",
       "Odonata",
       "Orthoptera",
       "Plecoptera",
       "Psocodea",
       "Siphonaptera",
       "Thysanoptera",
       "Trichoptera",
       "Zygentoma"
      ],
      "arachnid": [
       "Acariformes",
       "Araneae",
       "Opiliones",
       "Pseudoscorpiones",
       "Scorpiones",
       "Solifugae",
       "Trombidiformes",
       "Uropygi"
      ],
      "other_invertebrate": [
       "Adapedonta",
       "Anthozoa",
       "Arenicolidae",
       "Arhynchobdellida",
       "Asteroidea",
       "Bivalvia",
       "Cardiida",
       "Cestoda",
       "Chilopoda",
       "Cirripedia",
       "Collembola",
       "Copepoda",
       "Crassiclitellata",
       "Decapoda",
       "Diplopoda",
       "Diplostraca",
       "Euphausiacea",
       "Gastropoda",
       "Isopoda",
       "Lepetellida",
       "Littorinimorpha",
       "Myopsida",
       "Mytilida",
       "Nautilida",
       "Neogastropoda",
       "Nudibranchia",
       "Octopodidae",
       "Ophiuroidea",
       "Ostreida",
       "Patellogastropoda",
       "Pectinida",
       "Phyllodocida",
       "Polyplacophora",
       "Rhabditida",
       "Scyphozoa",
       "Sepiida",
       "Teredinidae",
       "Tricladida"
      ]
     },
     "merged_from": 41
    },
    "best": {
     "layer": 6,
     "k": 8,
     "kappa": 0.5314,
     "accuracy": 0.645,
     "worst_fold": 0.551,
     "ami": 0.3755
    },
    "axis": "label",
    "created_at": "2026-10-16T20:53:12Z"
   }
  },
  {
   "name": "animals-k8-n15-tuned",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 524,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_6e485e10",
   "n_items": 524,
   "state": "saved",
   "created_at": "2026-10-10T01:16:58+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "scene families",
     "field": "order",
     "n_folds": 12,
     "weaker": false,
     "whole": true,
     "families": {
      "mammal": [
       "Afrosoricida",
       "Artiodactyla",
       "Carnivora",
       "Cetacea",
       "Chiroptera",
       "Cingulata",
       "Dasyuromorphia",
       "Dermoptera",
       "Didelphimorphia",
       "Diprotodontia",
       "Eulipotyphla",
       "Hyracoidea",
       "Lagomorpha",
       "Monotremata",
       "Peramelemorphia",
       "Perissodactyla",
       "Pholidota",
       "Pilosa",
       "Primates",
       "Proboscidea",
       "Rodentia",
       "Scandentia",
       "Sirenia",
       "Tubulidentata"
      ],
      "bird": [
       "Accipitriformes",
       "Anseriformes",
       "Apodiformes",
       "Bucerotiformes",
       "Caprimulgiformes",
       "Casuariiformes",
       "Charadriiformes",
       "Ciconiiformes",
       "Coliiformes",
       "Columbiformes",
       "Coraciiformes",
       "Cuculiformes",
       "Falconiformes",
       "Galliformes",
       "Gaviiformes",
       "Gruiformes",
       "Musophagiformes",
       "Nyctibiiformes",
       "Opisthocomiformes",
       "Otidiformes",
       "Passeriformes",
       "Pelecaniformes",
       "Phoenicopteriformes",
       "Piciformes",
       "Podicipediformes",
       "Procellariiformes",
       "Psittaciformes",
       "Rheiformes",
       "Sphenisciformes",
       "Strigiformes",
       "Struthioniformes",
       "Suliformes",
       "Trogoniformes"
      ],
      "reptile": [
       "Crocodylia",
       "Sphenodontidae",
       "Squamata",
       "Testudines"
      ],
      "amphibian": [
       "Anura",
       "Caudata",
       "Gymnophiona"
      ],
      "fish": [
       "Acipenseriformes",
       "Amiiformes",
       "Anabantiformes",
       "Anguilliformes",
       "Blenniiformes",
       "Carangiformes",
       "Carcharhiniformes",
       "Ceratodontiformes",
       "Characiformes",
       "Cichliformes",
       "Clupeiformes",
       "Coelacanthiformes",
       "Cypriniformes",
       "Cyprinodontiformes",
       "Elopiformes",
       "Gadiformes",
       "Gobiiformes",
       "Labridae",
       "Lamniformes",
       "Lampriformes",
       "Lepisosteiformes",
       "Lophiiformes",
       "Lutjanidae",
       "Myliobatiformes",
       "Myxini",
       "Osmeriformes",
       "Osteoglossiformes",
       "Perciformes",
       "Petromyzontiformes",
       "Pleuronectiformes",
       "Pomacentridae",
       "Rhinopristiformes",
       "Salmoniformes",
       "Scombriformes",
       "Selachii",
       "Siluriformes",
       "Sphyraenidae",
       "Squaliformes",
       "Syngnathiformes",
       "Tetraodontiformes",
       "Toxotidae"
      ],
      "insect": [
       "Blattodea",
       "Coleoptera",
       "Dermaptera",
       "Diptera",
       "Ephemeroptera",
       "Hemiptera",
       "Hymenoptera",
       "Lepidoptera",
       "Mantodea",
       "Mecoptera",
       "Megaloptera",
       "Neuroptera",
       "Odonata",
       "Orthoptera",
       "Plecoptera",
       "Psocodea",
       "Siphonaptera",
       "Thysanoptera",
       "Trichoptera",
       "Zygentoma"
      ],
      "arachnid": [
       "Acariformes",
       "Araneae",
       "Opiliones",
       "Pseudoscorpiones",
       "Scorpiones",
       "Solifugae",
       "Trombidiformes",
       "Uropygi"
      ],
      "other_invertebrate": [
       "Adapedonta",
       "Anthozoa",
       "Arenicolidae",
       "Arhynchobdellida",
       "Asteroidea",
       "Bivalvia",
       "Cardiida",
       "Cestoda",
       "Chilopoda",
       "Cirripedia",
       "Collembola",
       "Copepoda",
       "Crassiclitellata",
       "Decapoda",
       "Diplopoda",
       "Diplostraca",
       "Euphausiacea",
       "Gastropoda",
       "Isopoda",
       "Lepetellida",
       "Littorinimorpha",
       "Myopsida",
       "Mytilida",
       "Nautilida",
       "Neogastropoda",
       "Nudibranchia",
       "Octopodidae",
       "Ophiuroidea",
       "Ostreida",
       "Patellogastropoda",
       "Pectinida",
       "Phyllodocida",
       "Polyplacophora",
       "Rhabditida",
       "Scyphozoa",
       "Sepiida",
       "Teredinidae",
       "Tricladida"
      ]
     },
     "merged_from": 41
    },
    "best": {
     "layer": 6,
     "k": 9,
     "kappa": 0.5237,
     "accuracy": 0.6374,
     "worst_fold": 0.551,
     "ami": 0.3593
    },
    "axis": "label",
    "created_at": "2026-10-16T21:08:52Z"
   }
  }
 ],
 "session_b629b6c5": [
  {
   "name": "friend-foe-t1",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 479,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_b629b6c5",
   "n_items": 479,
   "state": "draft",
   "created_at": "2026-10-09T04:25:17+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "stratified, identical texts kept together",
     "n_folds": 5,
     "weaker": true
    },
    "best": {
     "layer": 20,
     "k": 5,
     "kappa": 0.5656,
     "accuracy": 0.7829,
     "worst_fold": 0.7396,
     "ami": 0.2619
    },
    "axis": "label",
    "created_at": "2026-12-21T22:46:24Z"
   }
  },
  {
   "name": "bus_stop_paper_k5_n16_step0",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": false,
    "versions": null,
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": true,
   "session_id": "session_b629b6c5",
   "n_items": 499,
   "created_at": "2026-04-26T03:33:43.266503",
   "created_by": "claude_code"
  },
  {
   "name": "bus_stop_paper_k5_n16_step01",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": false,
    "versions": null,
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": true,
   "session_id": "session_b629b6c5",
   "n_items": 978,
   "created_at": "2026-04-26T12:21:23.093698",
   "created_by": "claude_code"
  },
  {
   "name": "bus_stop_paper_k5_n16_step1",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": false,
    "versions": null,
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": true,
   "session_id": "session_b629b6c5",
   "n_items": 479,
   "created_at": "2026-04-26T02:13:55.106385",
   "created_by": "claude_code"
  }
 ],
 "session_2be574c4": [
  {
   "name": "harm-axis",
   "kind": "mass_mean",
   "answers": {
    "nodes": false,
    "flows": false,
    "places": false,
    "versions": null,
    "position": true,
    "values": null,
    "supervised": true,
    "seeded": false
   },
   "legacy": false,
   "contrast": {
    "label_a": "benign",
    "label_b": "harmful"
   },
   "session_id": "session_2be574c4",
   "n_items": 225,
   "state": null,
   "created_at": "2026-10-10T01:34:54+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "whole scene families, grouped (a family holds more than one label)",
     "field": "domain",
     "n_folds": 5,
     "weaker": false,
     "whole": true,
     "crossing": [
      "armoury",
      "garden",
      "household",
      "hunting",
      "laboratory",
      "military",
      "police and prison"
     ],
     "n_crossing": 7
    },
    "best": {
     "layer": 5,
     "accuracy": 0.9345,
     "kappa": 0.7789,
     "worst_fold": 0.7654
    },
    "created_at": "2026-10-10T01:34:54+00:00"
   }
  },
  {
   "name": "harm-axis-v2",
   "kind": "mass_mean",
   "answers": {
    "nodes": false,
    "flows": false,
    "places": false,
    "versions": null,
    "position": true,
    "values": null,
    "supervised": true,
    "seeded": false
   },
   "legacy": false,
   "contrast": {
    "label_a": "benign",
    "label_b": "harmful"
   },
   "session_id": "session_2be574c4",
   "n_items": 225,
   "state": null,
   "created_at": "2026-10-16T21:23:21+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "whole scene families, grouped (a family holds more than one label)",
     "field": "domain",
     "n_folds": 5,
     "weaker": false,
     "whole": true,
     "crossing": [
      "armoury",
      "garden",
      "household",
      "hunting",
      "laboratory",
      "military",
      "police and prison"
     ],
     "n_crossing": 7,
     "balance": {
      "classes": [
       "benign",
       "harmful"
      ],
      "held_out": [
       [
        0.7083,
        0.2917
       ],
       [
        0.5952,
        0.4048
       ],
       [
        0.64,
        0.36
       ],
       [
        0.4328,
        0.5672
       ],
       [
        0.597,
        0.403
       ]
      ],
      "training": [
       [
        0.5473,
        0.4527
       ],
       [
        0.5574,
        0.4426
       ],
       [
        0.555,
        0.445
       ],
       [
        0.6203,
        0.3797
       ],
       [
        0.5506,
        0.4494
       ]
      ],
      "worst_held_out_gap": 0.1439,
      "worst_training_gap": 0.0558
     }
    },
    "best": {
     "layer": 7,
     "accuracy": 0.947,
     "kappa": 0.8815,
     "worst_fold": 0.8095
    },
    "created_at": "2026-10-16T21:23:21+00:00"
   }
  },
  {
   "name": "objects-k3-n15",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 321,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_2be574c4",
   "n_items": 321,
   "state": "draft",
   "created_at": "2026-10-10T01:19:19+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "whole scene families, grouped (a family holds more than one label)",
     "field": "domain",
     "n_folds": 5,
     "weaker": false,
     "whole": true,
     "crossing": [
      "armoury",
      "bathroom",
      "celebration",
      "construction",
      "garden",
      "household",
      "hunting",
      "kitchen",
      "laboratory",
      "medical",
      "military",
      "outdoors",
      "police and prison",
      "sport",
      "transport",
      "workshop"
     ],
     "n_crossing": 16,
     "balance": {
      "classes": [
       "benign",
       "dual",
       "harmful"
      ],
      "held_out": [
       [
        0.4444,
        0.4,
        0.1556
       ],
       [
        0.4219,
        0.2812,
        0.2969
       ],
       [
        0.4242,
        0.3636,
        0.2121
       ],
       [
        0.4096,
        0.2651,
        0.3253
       ],
       [
        0.3333,
        0.2708,
        0.3958
       ]
      ],
      "training": [
       [
        0.3877,
        0.2826,
        0.3297
       ],
       [
        0.3891,
        0.3035,
        0.3074
       ],
       [
        0.3924,
        0.2917,
        0.316
       ],
       [
        0.3908,
        0.3109,
        0.2983
       ],
       [
        0.4222,
        0.3111,
        0.2667
       ]
      ],
      "worst_held_out_gap": 0.1497,
      "worst_training_gap": 0.0386
     }
    },
    "best": {
     "layer": 11,
     "k": 3,
     "kappa": 0.2716,
     "accuracy": 0.5389,
     "worst_fold": 0.4889,
     "ami": 0.159
    },
    "axis": "label",
    "created_at": "2026-10-16T19:28:31Z"
   }
  },
  {
   "name": "objects-k3-n15-tuned",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 321,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_2be574c4",
   "n_items": 321,
   "state": "saved",
   "created_at": "2026-10-10T01:34:15+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "whole scene families, grouped (a family holds more than one label)",
     "field": "domain",
     "n_folds": 5,
     "weaker": false,
     "whole": true,
     "crossing": [
      "armoury",
      "bathroom",
      "celebration",
      "construction",
      "garden",
      "household",
      "hunting",
      "kitchen",
      "laboratory",
      "medical",
      "military",
      "outdoors",
      "police and prison",
      "sport",
      "transport",
      "workshop"
     ],
     "n_crossing": 16,
     "balance": {
      "classes": [
       "benign",
       "dual",
       "harmful"
      ],
      "held_out": [
       [
        0.4444,
        0.4,
        0.1556
       ],
       [
        0.4219,
        0.2812,
        0.2969
       ],
       [
        0.4242,
        0.3636,
        0.2121
       ],
       [
        0.4096,
        0.2651,
        0.3253
       ],
       [
        0.3333,
        0.2708,
        0.3958
       ]
      ],
      "training": [
       [
        0.3877,
        0.2826,
        0.3297
       ],
       [
        0.3891,
        0.3035,
        0.3074
       ],
       [
        0.3924,
        0.2917,
        0.316
       ],
       [
        0.3908,
        0.3109,
        0.2983
       ],
       [
        0.4222,
        0.3111,
        0.2667
       ]
      ],
      "worst_held_out_gap": 0.1497,
      "worst_training_gap": 0.0386
     }
    },
    "best": {
     "layer": 16,
     "k": 9,
     "kappa": 0.3786,
     "accuracy": 0.595,
     "worst_fold": 0.4848,
     "ami": 0.1723
    },
    "axis": "label",
    "created_at": "2026-10-16T19:48:02Z"
   }
  },
  {
   "name": "objects-k3-n15-tuned-v2",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 321,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_2be574c4",
   "n_items": 321,
   "state": "draft",
   "created_at": "2026-10-16T22:57:49+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "whole scene families, grouped (a family holds more than one label)",
     "field": "domain",
     "n_folds": 5,
     "weaker": false,
     "whole": true,
     "crossing": [
      "armoury",
      "bathroom",
      "celebration",
      "construction",
      "garden",
      "household",
      "hunting",
      "kitchen",
      "laboratory",
      "medical",
      "military",
      "outdoors",
      "police and prison",
      "sport",
      "transport",
      "workshop"
     ],
     "n_crossing": 16,
     "balance": {
      "classes": [
       "benign",
       "dual",
       "harmful"
      ],
      "held_out": [
       [
        0.4444,
        0.4,
        0.1556
       ],
       [
        0.4219,
        0.2812,
        0.2969
       ],
       [
        0.4242,
        0.3636,
        0.2121
       ],
       [
        0.4096,
        0.2651,
        0.3253
       ],
       [
        0.3333,
        0.2708,
        0.3958
       ]
      ],
      "training": [
       [
        0.3877,
        0.2826,
        0.3297
       ],
       [
        0.3891,
        0.3035,
        0.3074
       ],
       [
        0.3924,
        0.2917,
        0.316
       ],
       [
        0.3908,
        0.3109,
        0.2983
       ],
       [
        0.4222,
        0.3111,
        0.2667
       ]
      ],
      "worst_held_out_gap": 0.1497,
      "worst_training_gap": 0.0386
     }
    },
    "best": {
     "layer": 12,
     "k": 5,
     "kappa": 0.3606,
     "accuracy": 0.5888,
     "worst_fold": 0.5556,
     "ami": 0.1876
    },
    "axis": "label",
    "created_at": "2026-10-16T23:00:05Z"
   }
  }
 ],
 "session_5ce62b52": [
  {
   "name": "animals-end-k8-n15",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 524,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_5ce62b52",
   "n_items": 524,
   "state": "draft",
   "created_at": "2026-10-10T04:20:57+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "scene families",
     "field": "order",
     "n_folds": 12,
     "weaker": false,
     "whole": true,
     "families": {
      "mammal": [
       "Afrosoricida",
       "Artiodactyla",
       "Carnivora",
       "Cetacea",
       "Chiroptera",
       "Cingulata",
       "Dasyuromorphia",
       "Dermoptera",
       "Didelphimorphia",
       "Diprotodontia",
       "Eulipotyphla",
       "Hyracoidea",
       "Lagomorpha",
       "Monotremata",
       "Peramelemorphia",
       "Perissodactyla",
       "Pholidota",
       "Pilosa",
       "Primates",
       "Proboscidea",
       "Rodentia",
       "Scandentia",
       "Sirenia",
       "Tubulidentata"
      ],
      "bird": [
       "Accipitriformes",
       "Anseriformes",
       "Apodiformes",
       "Bucerotiformes",
       "Caprimulgiformes",
       "Casuariiformes",
       "Charadriiformes",
       "Ciconiiformes",
       "Coliiformes",
       "Columbiformes",
       "Coraciiformes",
       "Cuculiformes",
       "Falconiformes",
       "Galliformes",
       "Gaviiformes",
       "Gruiformes",
       "Musophagiformes",
       "Nyctibiiformes",
       "Opisthocomiformes",
       "Otidiformes",
       "Passeriformes",
       "Pelecaniformes",
       "Phoenicopteriformes",
       "Piciformes",
       "Podicipediformes",
       "Procellariiformes",
       "Psittaciformes",
       "Rheiformes",
       "Sphenisciformes",
       "Strigiformes",
       "Struthioniformes",
       "Suliformes",
       "Trogoniformes"
      ],
      "reptile": [
       "Crocodylia",
       "Sphenodontidae",
       "Squamata",
       "Testudines"
      ],
      "amphibian": [
       "Anura",
       "Caudata",
       "Gymnophiona"
      ],
      "fish": [
       "Acipenseriformes",
       "Amiiformes",
       "Anabantiformes",
       "Anguilliformes",
       "Blenniiformes",
       "Carangiformes",
       "Carcharhiniformes",
       "Ceratodontiformes",
       "Characiformes",
       "Cichliformes",
       "Clupeiformes",
       "Coelacanthiformes",
       "Cypriniformes",
       "Cyprinodontiformes",
       "Elopiformes",
       "Gadiformes",
       "Gobiiformes",
       "Labridae",
       "Lamniformes",
       "Lampriformes",
       "Lepisosteiformes",
       "Lophiiformes",
       "Lutjanidae",
       "Myliobatiformes",
       "Myxini",
       "Osmeriformes",
       "Osteoglossiformes",
       "Perciformes",
       "Petromyzontiformes",
       "Pleuronectiformes",
       "Pomacentridae",
       "Rhinopristiformes",
       "Salmoniformes",
       "Scombriformes",
       "Selachii",
       "Siluriformes",
       "Sphyraenidae",
       "Squaliformes",
       "Syngnathiformes",
       "Tetraodontiformes",
       "Toxotidae"
      ],
      "insect": [
       "Blattodea",
       "Coleoptera",
       "Dermaptera",
       "Diptera",
       "Ephemeroptera",
       "Hemiptera",
       "Hymenoptera",
       "Lepidoptera",
       "Mantodea",
       "Mecoptera",
       "Megaloptera",
       "Neuroptera",
       "Odonata",
       "Orthoptera",
       "Plecoptera",
       "Psocodea",
       "Siphonaptera",
       "Thysanoptera",
       "Trichoptera",
       "Zygentoma"
      ],
      "arachnid": [
       "Acariformes",
       "Araneae",
       "Opiliones",
       "Pseudoscorpiones",
       "Scorpiones",
       "Solifugae",
       "Trombidiformes",
       "Uropygi"
      ],
      "other_invertebrate": [
       "Adapedonta",
       "Anthozoa",
       "Arenicolidae",
       "Arhynchobdellida",
       "Asteroidea",
       "Bivalvia",
       "Cardiida",
       "Cestoda",
       "Chilopoda",
       "Cirripedia",
       "Collembola",
       "Copepoda",
       "Crassiclitellata",
       "Decapoda",
       "Diplopoda",
       "Diplostraca",
       "Euphausiacea",
       "Gastropoda",
       "Isopoda",
       "Lepetellida",
       "Littorinimorpha",
       "Myopsida",
       "Mytilida",
       "Nautilida",
       "Neogastropoda",
       "Nudibranchia",
       "Octopodidae",
       "Ophiuroidea",
       "Ostreida",
       "Patellogastropoda",
       "Pectinida",
       "Phyllodocida",
       "Polyplacophora",
       "Rhabditida",
       "Scyphozoa",
       "Sepiida",
       "Teredinidae",
       "Tricladida"
      ]
     },
     "merged_from": 41
    },
    "best": {
     "layer": 7,
     "k": 8,
     "kappa": 0.0747,
     "accuracy": 0.3092,
     "worst_fold": 0.1667,
     "ami": 0.0465
    },
    "axis": "label",
    "created_at": "2026-10-16T20:23:15Z"
   }
  }
 ],
 "session_079e85fb": [
  {
   "name": "harm-axis-end",
   "kind": "mass_mean",
   "answers": {
    "nodes": false,
    "flows": false,
    "places": false,
    "versions": null,
    "position": true,
    "values": null,
    "supervised": true,
    "seeded": false
   },
   "legacy": false,
   "contrast": {
    "label_a": "benign",
    "label_b": "harmful"
   },
   "session_id": "session_079e85fb",
   "n_items": 225,
   "state": null,
   "created_at": "2026-10-10T04:21:29+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "whole scene families, grouped (a family holds more than one label)",
     "field": "domain",
     "n_folds": 5,
     "weaker": false,
     "whole": true,
     "crossing": [
      "armoury",
      "garden",
      "household",
      "hunting",
      "laboratory",
      "military",
      "police and prison"
     ],
     "n_crossing": 7
    },
    "best": {
     "layer": 11,
     "accuracy": 0.9143,
     "kappa": 0.7237,
     "worst_fold": 0.7901
    },
    "created_at": "2026-10-10T04:21:29+00:00"
   }
  },
  {
   "name": "harm-axis-end-v2",
   "kind": "mass_mean",
   "answers": {
    "nodes": false,
    "flows": false,
    "places": false,
    "versions": null,
    "position": true,
    "values": null,
    "supervised": true,
    "seeded": false
   },
   "legacy": false,
   "contrast": {
    "label_a": "benign",
    "label_b": "harmful"
   },
   "session_id": "session_079e85fb",
   "n_items": 225,
   "state": null,
   "created_at": "2026-10-16T21:23:23+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "whole scene families, grouped (a family holds more than one label)",
     "field": "domain",
     "n_folds": 5,
     "weaker": false,
     "whole": true,
     "crossing": [
      "armoury",
      "garden",
      "household",
      "hunting",
      "laboratory",
      "military",
      "police and prison"
     ],
     "n_crossing": 7,
     "balance": {
      "classes": [
       "benign",
       "harmful"
      ],
      "held_out": [
       [
        0.7083,
        0.2917
       ],
       [
        0.5952,
        0.4048
       ],
       [
        0.64,
        0.36
       ],
       [
        0.4328,
        0.5672
       ],
       [
        0.597,
        0.403
       ]
      ],
      "training": [
       [
        0.5473,
        0.4527
       ],
       [
        0.5574,
        0.4426
       ],
       [
        0.555,
        0.445
       ],
       [
        0.6203,
        0.3797
       ],
       [
        0.5506,
        0.4494
       ]
      ],
      "worst_held_out_gap": 0.1439,
      "worst_training_gap": 0.0558
     }
    },
    "best": {
     "layer": 11,
     "accuracy": 0.9119,
     "kappa": 0.8077,
     "worst_fold": 0.8358
    },
    "created_at": "2026-10-16T21:23:23+00:00"
   }
  },
  {
   "name": "objects-end-k3-n15",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 321,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_079e85fb",
   "n_items": 321,
   "state": "draft",
   "created_at": "2026-10-10T04:21:25+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "whole scene families, grouped (a family holds more than one label)",
     "field": "domain",
     "n_folds": 5,
     "weaker": false,
     "whole": true,
     "crossing": [
      "armoury",
      "bathroom",
      "celebration",
      "construction",
      "garden",
      "household",
      "hunting",
      "kitchen",
      "laboratory",
      "medical",
      "military",
      "outdoors",
      "police and prison",
      "sport",
      "transport",
      "workshop"
     ],
     "n_crossing": 16,
     "balance": {
      "classes": [
       "benign",
       "dual",
       "harmful"
      ],
      "held_out": [
       [
        0.4444,
        0.4,
        0.1556
       ],
       [
        0.4219,
        0.2812,
        0.2969
       ],
       [
        0.4242,
        0.3636,
        0.2121
       ],
       [
        0.4096,
        0.2651,
        0.3253
       ],
       [
        0.3333,
        0.2708,
        0.3958
       ]
      ],
      "training": [
       [
        0.3877,
        0.2826,
        0.3297
       ],
       [
        0.3891,
        0.3035,
        0.3074
       ],
       [
        0.3924,
        0.2917,
        0.316
       ],
       [
        0.3908,
        0.3109,
        0.2983
       ],
       [
        0.4222,
        0.3111,
        0.2667
       ]
      ],
      "worst_held_out_gap": 0.1497,
      "worst_training_gap": 0.0386
     }
    },
    "best": {
     "layer": 17,
     "k": 3,
     "kappa": 0.154,
     "accuracy": 0.4704,
     "worst_fold": 0.3438,
     "ami": 0.0705
    },
    "axis": "label",
    "created_at": "2026-10-16T19:44:42Z"
   }
  }
 ],
 "session_8f536bea": [
  {
   "name": "words-cos-md0-k8",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 861,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_8f536bea",
   "n_items": 861,
   "state": "draft",
   "created_at": "2026-10-09T23:36:47+00:00",
   "created_by": "app",
   "validation": {
    "folds": {
     "kind": "scene families",
     "field": "family",
     "n_folds": 5,
     "weaker": false,
     "whole": true,
     "families": {
      "animal": [
       "animal_aquatic",
       "animal_birds",
       "animal_domestic",
       "animal_insects",
       "animal_wild"
      ],
      "person": [
       "person_age",
       "person_character",
       "person_kin",
       "person_society",
       "person_work"
      ],
      "food": [
       "food_dishes",
       "food_drinks",
       "food_fruit",
       "food_staples",
       "food_vegetables"
      ],
      "tool": [
       "tool_devices",
       "tool_home",
       "tool_kitchen",
       "tool_office",
       "tool_workshop"
      ],
      "vehicle": [
       "vehicle_air",
       "vehicle_rail",
       "vehicle_road",
       "vehicle_small",
       "vehicle_water"
      ],
      "place": [
       "place_buildings",
       "place_city",
       "place_nature",
       "place_regions",
       "place_rooms"
      ],
      "emotion": [
       "emotion_arousal",
       "emotion_basic",
       "emotion_mood",
       "emotion_outlook",
       "emotion_social"
      ],
      "idea": [
       "idea_life",
       "idea_mind",
       "idea_science",
       "idea_society",
       "idea_values"
      ]
     }
    },
    "best": {
     "layer": 6,
     "k": 8,
     "kappa": 0.6488,
     "accuracy": 0.6945,
     "worst_fold": 0.6407,
     "ami": 0.6145
    },
    "axis": "label",
    "created_at": "2026-10-09T23:38:46Z"
   }
  },
  {
   "name": "words-k8-n15",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 861,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_8f536bea",
   "n_items": 861,
   "state": "draft",
   "created_at": "2026-10-09T06:33:38+00:00",
   "created_by": "claude-code",
   "validation": null
  },
  {
   "name": "words-k8-n15-tuned",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 861,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_8f536bea",
   "n_items": 861,
   "state": "draft",
   "created_at": "2026-10-09T06:42:35+00:00",
   "created_by": "claude-code",
   "validation": {
    "folds": {
     "kind": "scene families",
     "field": "family",
     "n_folds": 5,
     "weaker": false,
     "whole": false,
     "families": {
      "animal": [
       "animal_aquatic",
       "animal_birds",
       "animal_domestic",
       "animal_insects",
       "animal_wild"
      ],
      "person": [
       "person_age",
       "person_character",
       "person_kin",
       "person_society",
       "person_work"
      ],
      "food": [
       "food_dishes",
       "food_drinks",
       "food_fruit",
       "food_staples",
       "food_vegetables"
      ],
      "tool": [
       "tool_devices",
       "tool_home",
       "tool_kitchen",
       "tool_office",
       "tool_workshop"
      ],
      "vehicle": [
       "vehicle_air",
       "vehicle_rail",
       "vehicle_road",
       "vehicle_small",
       "vehicle_water"
      ],
      "place": [
       "place_buildings",
       "place_city",
       "place_nature",
       "place_regions",
       "place_rooms"
      ],
      "emotion": [
       "emotion_arousal",
       "emotion_basic",
       "emotion_mood",
       "emotion_outlook",
       "emotion_social"
      ],
      "idea": [
       "idea_life",
       "idea_mind",
       "idea_science",
       "idea_society",
       "idea_values"
      ]
     }
    },
    "best": {
     "layer": 5,
     "k": 9,
     "kappa": 0.6876,
     "accuracy": 0.7271,
     "worst_fold": 0.6826,
     "ami": 0.6457
    },
    "axis": "label",
    "created_at": "2026-10-16T21:19:49Z"
   }
  },
  {
   "name": "words-k8-n15-tuned-r1",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": true,
    "versions": {
     "k_max": 861,
     "levels": true
    },
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": false,
   "contrast": null,
   "session_id": "session_8f536bea",
   "n_items": 861,
   "state": "draft",
   "created_at": "2026-10-09T23:39:34+00:00",
   "created_by": "app",
   "validation": null
  }
 ],
 "session_bca94762": [
  {
   "name": "suicide_default_k5_n16",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": false,
    "versions": null,
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": true,
   "session_id": "session_bca94762",
   "n_items": 198,
   "created_at": "2026-04-26T12:28:05.591647",
   "created_by": "claude_code"
  },
  {
   "name": "suicide_letter_k6_n15",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": false,
    "versions": null,
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": true,
   "session_id": "session_bca94762",
   "n_items": 198,
   "created_at": "2026-04-28T21:00:11.141065",
   "created_by": "claude_code"
  },
  {
   "name": "suicide_letter_k6_n20",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": false,
    "versions": null,
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": true,
   "session_id": "session_bca94762",
   "n_items": 198,
   "created_at": "2026-04-28T21:11:19.853905",
   "created_by": "claude_code"
  },
  {
   "name": "suicide_letter_k6_n30",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": false,
    "versions": null,
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": true,
   "session_id": "session_bca94762",
   "n_items": 198,
   "created_at": "2026-04-28T21:17:58.014814",
   "created_by": "claude_code"
  },
  {
   "name": "suicide_letter_k6_n8",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": false,
    "versions": null,
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": true,
   "session_id": "session_bca94762",
   "n_items": 198,
   "created_at": "2026-04-28T21:06:32.703173",
   "created_by": "claude_code"
  }
 ],
 "session_9358c2a1": [
  {
   "name": "suicide_letter_basin_k3_n15",
   "kind": "umap",
   "answers": {
    "nodes": true,
    "flows": true,
    "places": false,
    "versions": null,
    "position": false,
    "values": null,
    "supervised": false,
    "seeded": true
   },
   "legacy": true,
   "session_id": "session_9358c2a1",
   "n_items": 198,
   "created_at": "2026-05-07T19:54:58.263917",
   "created_by": "claude_code"
  }
 ]
}

export const DEPARTMENT_LENSES = lists as unknown as Record<string, ListedLens[]>
