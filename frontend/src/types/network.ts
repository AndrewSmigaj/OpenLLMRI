// The network of latent space of one version of a lens (DESIGN.md C7, E8; the backend's
// services/lenses/network.py): its cluster pipelines, its cluster hubs, the nodes where cluster
// pipelines meet, and each cluster pipeline read against the lens's expert pipelines.

export interface NetworkStep { layer: number; node: number; share: number }

export interface ClusterPipeline {
  id: string // CP1, CP2, ... strongest first
  layers: number[]
  nodes: number[] // the chain, one node per layer
  members: number // items staying in every node of the chain
  makeup: Record<string, Record<string, number>>
  replicated: boolean // found again in both halves of the folds
  before: NetworkStep[] // where its members sit at the layer before the chain, and after it
  after: NetworkStep[]
  experts: { id: string; members: number; share: number }[] // per expert pipeline: its members that keep it
  member_ids: string[]
}

// A cluster pipeline running into a node: how many of its members, and the node it comes from
export interface Arriving { id: string; items: number; from: number }

export interface ClusterHub {
  id: string // CH1, CH2, ... the most sources first
  layer: number
  node: number
  items: number
  sources: number // effective number of source nodes
  from: { node: number; share: number }[]
  to: { node: number; share: number }[]
  pipelines: Arriving[]
}

export interface ClusterMeeting {
  id: string // CM1, CM2, ... the larger second stream first
  layer: number
  node: number
  items: number
  pipelines: Arriving[] // from two nodes or more of the layer before
  hub: string | null // the hub it also is, when the hub rule keeps it
}

export interface LensNetwork {
  version: string | null
  n_items: number
  layers: number[]
  min_items: number
  base: Record<string, Record<string, number>> // all items by axis value
  pipelines: ClusterPipeline[]
  hubs: ClusterHub[]
  meetings: ClusterMeeting[]
  expert_pipelines: { id: string; members: number; share: number }[] // each with all items' share keeping it
}
