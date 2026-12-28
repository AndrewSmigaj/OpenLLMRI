// The lens API (backend/src/api/routers/lenses.py): lenses and legacy schemas share these shapes.

export type AxisCounts = Record<string, Record<string, number>>

// UMAP's distance metrics (a lens built before the metric existed reads as Euclidean)
export type Metric = 'euclidean' | 'cosine' | 'correlation' | 'manhattan'

// One layer's UMAP settings
export interface UmapSettings {
  n_neighbors: number
  dimensions: number
  min_dist: number
  metric: Metric
}

// Where a layer's settings came from: the form, the per-layer table, a preview (in-sample or held
// out) or a search. Held-out previews and searches make the lens's own validation selection-biased.
export type SettingsSource = 'form' | 'table' | 'preview' | 'preview held out' | 'tuned'

// One layer's settings of one reduction, by the names the backend gives them (UMAP: n_neighbors,
// dimensions, min_dist, metric; PCA: components). Forms and words read them through
// utils/reductions.ts, which says what each reduction's are.
export type SettingValue = number | string
export type ReductionSettings = Record<string, SettingValue>

// A lens's settings, as its manifest holds them: its reduction's own, lens-wide and flat (a UMAP
// lens's four, a PCA lens's components), its grouping, and each layer's own when they differ.
// `per_layer` is typed as UMAP's for Build's frozen forms, which build UMAP lenses only; a lens of
// another reduction holds its own there (read them with utils/reductions.ts).
export interface LensSettings extends Partial<UmapSettings> {
  reduction?: string // 'umap' or 'pca'; settings written before reductions were named are UMAP's
  components?: number // a PCA lens's
  seed?: number
  grouping?: string // 'ward', 'spectral' or 'kmeans'
  grouping_neighbors?: number | null // spectral's graph; no other grouping has one
  per_layer?: UmapSettings[] | null
  sources?: SettingsSource[] | null
}

// What a lens can answer (LENS-61), worked out by the backend from the lens's record. Whatever
// reads a lens asks this, in place of testing which kind it is.
export interface LensAnswers {
  nodes: boolean // items belong to a node at every layer
  flows: boolean // items flow between nodes from layer to layer
  places: boolean // another capture can be placed in its space (a reading made by a job)
  versions: { k_max: number; levels: boolean } | null // a new k with no refit, up to k_max; whether its grouping has a tree's levels
  position: boolean // each item has a position on one contrast (a mass-mean lens)
  // a lens of designed values: each item has a position on every value of one designed axis, and its
  // nodes are those values, in this order; null: its nodes, if it has any, are groups it found
  values: { axis: string; values: string[]; method: string } | null
  supervised: boolean // fitted on the designed values and validated as it was built: nothing to validate again, tune or check against the design
  seeded: boolean // another seed would give another lens
}

// What a lens of designed values was fitted on (LENS-62, LENS-63): one designed axis, its values in
// the order of the lens's nodes, the method that fitted a direction for each, and the folds its own
// items were held out on
export interface FittedOn {
  axis: string
  values: string[]
  method: string // 'mass_mean' or 'logistic'
  seed: number
  n_folds: number
}

// How a lens is held out (DESIGN.md C4): whole families by a categories field (null: stratified
// folds, marked weaker), at most max_folds family folds, and the share a search's test portion takes
export interface HoldoutDesign {
  family_field: string | null
  whole_families: boolean
  max_folds: number | null
  test_share: number
}

export interface LensSummary {
  name: string
  kind: string // what makes the lens's space: 'umap', 'pca', 'mass_mean' or 'designed_values'
  answers: LensAnswers
  legacy: boolean
  contrast?: { label_a: string; label_b: string } | null
  fitted_on?: FittedOn | null // a lens of designed values
  session_id: string
  n_items: number | null
  settings: LensSettings // a lens fitted on the designed values has none: an empty object
  settings_origin?: 'tuned' | 'by hand' | 'form' | null // only a search's settings read as tuned; null for a mass-mean lens
  selection_biased?: boolean // some layer's settings were chosen on held-out scores of these items
  holdout?: HoldoutDesign // the lens's own design (older lenses: the one their validation used)
  site?: { source: string; token_position: number }
  filters?: { labels?: string[] | null; steps?: number[] | null; last_occurrence_only?: boolean; max_items?: number | null }
  current?: string | null
  versions?: string[]
  state?: string | null
  k_per_layer?: number[] | null
  created_at?: string | null
  created_by?: string | null
  self_check?: SelfCheck | null
  validation?: ValidationHeadline | null
  tuning?: TuningHeadline | null // a tuned lens: its headline layer (picked on selection folds) and that layer's test scores
  details?: string[] // the versions with node details worked out ('mass_mean' for a mass-mean lens)
  readings?: ReadingListing[] // a lens that places: the captures read through it
  axes?: boolean // a lens with nodes: whether the axes analysis has run on it
}

// A capture read through a lens (DESIGN.md B5), as the lens's summary lists it
export interface ReadingListing {
  key: string
  target: string // the capture read
  n_items: number
  n_in_lens: number // of them, the lens's own items (they keep their stored nodes)
  filters: { labels?: string[] | null; steps?: number[] | null; last_occurrence_only?: boolean; max_items?: number | null }
  steps: number[] | null
  far_out: boolean // the capture's median sits beyond the 75th percentile of the lens's own at some layer
  max_median_percentile: number | null
  created_at: string
}

export interface ReadingItem {
  probe_id: string
  label: string | null
  categories: Record<string, string>
  output_category: string | null
  input_text: string | null
  target_word: string | null
  step: number | null
  run: string | null
}

// A reading at one of the lens's versions: per item and layer, its node (voted from its nearest
// lens items, or stored for the lens's own), the winner's share of the vote (null for lens items),
// how far out it sits (a percentile, in the residual stream) and its expert at the rank
export interface LensReading {
  key: string
  lens: string
  version: string
  target: string
  site: { source: string; token_position: number }
  layers: number[]
  rank: number
  items: ReadingItem[]
  in_lens: number[]
  nodes: number[][]
  shares: (number | null)[][]
  pct: number[][]
  experts: number[][]
  distance: { median_percentile: number[]; far_out: boolean[]; threshold: number; measure: string }
}

// A lens's expert pipelines, hubs and the experts involved in each designed value (DESIGN.md C7)
export interface RouteStep { layer: number; expert: number; share: number }
export interface RoutePipeline {
  id: string // P1, P2, ... strongest first
  layers: number[]
  experts: number[] // the chain, one expert per layer
  members: number // items keeping every expert of the chain among their four
  weighted: number // the members' credit: the geometric mean of their weights along the chain
  mean_weight: number
  rank1: number // members taking the chain as their top expert all the way
  makeup: Record<string, Record<string, number>>
  replicated: boolean // found again by following the bundle in each half of the folds
  before: RouteStep[]
  after: RouteStep[]
  member_ids: string[]
  nodes: Record<string, number>[] // at each of its layers: node -> members, at the served version
}
export interface RouteHub {
  id: string
  layer: number
  expert: number
  weighted: number
  items: number
  sources: number // effective number of sources, between items
  from: { expert: number; share: number }[]
  to: { expert: number; share: number }[]
}
export interface InvolvedExpert { layer: number; expert: number; diff: number; favours: string; auc: number }
export interface LensRoutes {
  version: string | null
  n_items: number
  layers: number[]
  min_items: number
  base: Record<string, Record<string, number>>
  pipelines: RoutePipeline[]
  hubs: RouteHub[]
  involved: Record<string, Record<string, { n: number; threshold: number; permuted: string; experts: InvolvedExpert[] }>>
}

// The axes analysis (DESIGN.md C8): per layer and designed attribute, each technique's held-out
// kappa against decoys; the spectrum; the partial axes' angles beside the design's correlations
export type AxesTechnique = 'raw_ward' | 'raw_spectral' | 'probe' | 'directions' | 'component'
export interface AxesSpectrum { shares: number[]; participation_ratio: number; for_half: number; for_90: number }
export interface AxesGeometry {
  names: string[] // one row per two-valued attribute, one per value of a larger one
  cosines: number[][]
  null_cosines?: { low: number[][]; high: number[][] } // permuted design rows: each pair's 5th and 95th percentile
  independent: number // the independent directions among the partial axes (participation ratio)
  null: [number, number, number] // the same with design rows permuted: 5th, 50th, 95th percentile
}
export interface LensAxes {
  format_version: number
  lens: string
  version: string
  layers: number[]
  attributes: Record<string, string[]>
  folds: { kind: string; n_folds: number; weaker: boolean; field?: string }
  techniques: AxesTechnique[]
  level: number
  // within: decoys drawn in each attribute's proportions within each label value (LENS-23); grain:
  // whether an attribute's decoy values go per family or per text; nested: attributes the label
  // determines, whose decoys keep the overall proportions. Older analyses carry count and given_per only.
  decoys: { count: number; given_per: 'families' | 'texts'; within?: 'label' | null;
    grain?: Record<string, 'families' | 'texts'>; nested?: string[] }
  probe_decoy_layers: number[]
  scores: Record<AxesTechnique, Record<string, Record<string, number>>[]> // per layer: code set (real, decoy1…) → attribute → kappa
  chosen_component: Record<string, number>[] // per layer: attribute → its best-matching component, from 1
  thresholds: Record<AxesTechnique, Record<string, number | null>>
  spectrum: AxesSpectrum[]
  geometry: AxesGeometry[]
  design: { names: string[]; correlations: number[][] }
  provenance: { commit: string; dirty: boolean; job_id: string; seconds: number }
  raw_pca?: RawPca // the PCA under the raw-space rows
  nodes: { // the lens's own rows (its nodes scored on each attribute), from its validation (none before it is validated)
    at_k: Record<string, number>[]
    best_k: Record<string, { k: number; kappa: number }>[]
    thresholds: { at_k: Record<string, number | null>; best_k: Record<string, number | null> }
    decoys: boolean // whether the lens's validation scored decoys (else its rows have no threshold)
  } | null
  k_per_layer: number[]
  recovered: Record<string, number[]> // per technique (and nodes_at_k, nodes_best_k): attributes recovered per layer
  // The stricter line beside the decoys' (LENS-22): strict_share of the best κ the probe reaches for
  // each attribute at any layer; recovered_strict counts the attributes past both lines
  recovered_strict?: Record<string, number[]>
  strict_limits?: Record<string, number | null>
  strict_share?: number
}

// The 3-D view's points (DESIGN.md E5): every item at every layer in the lens's own frame, each
// layer lined up with the one before; a reading's items in the same frame
export interface TrajectoryItem {
  probe_id: string
  label: string | null
  categories: Record<string, string>
  step: number | null
  target_word: string | null
}

export interface LensTrajectory {
  lens: string
  legacy: boolean
  fit: 'lens' | 'separate' // a legacy schema's own 3-D fit is separate from the space it clusters in
  layers: number[]
  share: number[] // per layer, the share of the embedding's variance the three directions hold
  items: TrajectoryItem[]
  points: [number, number, number][][] // [item][layer]
  read?: { key: string; items: TrajectoryItem[]; points: [number, number, number][][] }
}

export interface ReadBody {
  target?: string // the capture to read; the lens's own (its other steps) by default
  key?: string
  filters?: { steps?: number[] | null; labels?: string[] | null; last_occurrence_only?: boolean; max_items?: number | null }
  position?: number
  created_by?: string
}

// One layer's settings as a search's record holds them: of the searched lens's own reduction
export type SearchedSettings = { reduction?: string } & Partial<UmapSettings> & { components?: number }

// The PCA that made a record's raw-space lines (LENS-5): the exact method since 2026-12-27; a
// record made before is served as the approximate one, and keeps its numbers until run again
export type RawPca = 'exact' | 'approximate'

export interface SearchScores {
  ami: number | null
  kappa: number | null
  accuracy: number | null
  worst_fold: number | null
}

export interface TuningHeadline {
  source: { name: string; version: string | null }
  target_axis: string
  layer: number
  k: number
  test: SearchScores | null
  test_items: number
  weaker: boolean
  test_spread?: SearchSpread | null // the winner's test scores over the search's draws, when it drew several
  draws?: number
}

// A score's mean, minimum and maximum over a search's test draws (LENS-21), and how many draws had it
export interface ScoreSpread { mean: number; min: number; max: number; n: number }
export type SearchSpread = Partial<Record<'ami' | 'kappa' | 'accuracy', ScoreSpread>>

// UMAP's grid, as the methods list's top-level tuning defaults and Build's tune form hold it
export interface SearchGrid {
  n_neighbors: number[]
  dimensions: number[]
  min_dist: number[]
  metric?: Metric[] | null // none: the source lens's own metric
}

// A search's grid: lists of the searched lens's own reduction's settings, by the backend's names
// (a list left out or null takes the lens's own value)
export type ReductionGrid = Record<string, SettingValue[] | null>

// What a lens search starts from, and the numbers its time estimate uses (GET /lenses/methods)
export interface TuningDefaults {
  grid: SearchGrid
  k_min: number
  k_max: number
  test_share: number
  n_folds: number
  family_field: string | null // null: each lens's own hold-out design
  max_settings: number
  seconds_per_fit: [number, number]
  workers: number
  draws?: number // test portions a search draws by default
}

export interface TuneBody {
  name?: string
  target_axis?: string
  grid?: SearchGrid | ReductionGrid // of the lens's own reduction: another's settings are refused
  k_min?: number
  k_max?: number
  test_share?: number
  family_field?: string
  n_folds?: number
  seed?: number | null
  draws?: number
  created_by?: string
}

// A tuned lens's search (search.json): every candidate's scores, the winners and their test scores
export interface LensSearch {
  format: number
  source: { name: string; version: string | null }
  tuned: string
  target_axis: string
  values: string[]
  n_items: number
  grid: ReductionGrid // as the search read it
  // the source lens's grouping, kept throughout (searches made before 2026-12-27 name none: Ward)
  grouping?: Pick<LensSettings, 'grouping' | 'grouping_neighbors'>
  raw_pca?: RawPca
  ks: number[]
  configs: (SearchedSettings & { id: number; eligible: boolean; self_check: { passed: boolean; ari_k5: number; ami_k5: number } })[]
  split: {
    test: { kind: string; weaker: boolean; n_items: number; share: number; families: Record<string, string[]> | null }
    selection: { n_items: number; folds: { kind: string; n_folds: number; weaker: boolean; merged_from?: number } }
  }
  layers: number[]
  winners: {
    layer: number
    config: number
    settings: SearchedSettings
    k: number
    selection: SearchScores
    test: SearchScores | null
    runners_up: { config: number; settings: SearchedSettings; k: number; ami: number }[]
  }[]
  baseline: { name: string; version: string | null; layers: { settings: SearchedSettings; k: number; test: SearchScores | null }[] }
  comparison: { k: number; raw_ward: SearchScores | null; raw_spectral: SearchScores | null; neurons: SearchScores | null; ceiling: SearchScores | null }[]
  // Every test draw (LENS-21; searches made before draws have none): its portion, winners and test
  // scores, and per layer each score's spread over the draws. The tuned lens comes from draw 1.
  draws_requested?: number
  draws?: {
    draw: number
    test: { kind: string; weaker: boolean; n_items: number; share: number; families: Record<string, string[]> | null }
    winners: { layer: number; config: number; settings: SearchedSettings; k: number; selection: SearchScores; test: SearchScores | null }[]
    baseline: (SearchScores | null)[]
    baseline_selection_biased: boolean
  }[]
  spread?: {
    layer: number
    winner: SearchSpread | null
    baseline: SearchSpread | null
    raw_ward: SearchSpread | null
    raw_spectral: SearchSpread | null
    neurons: SearchSpread | null
    ceiling: SearchSpread | null
  }[]
  rescored?: { job_id: string; earlier: string }
  notes: string[]
  provenance: Record<string, unknown>
}

export interface FlowNode {
  id: string
  layer: number
  index: number
  count: number
  counts: AxisCounts
  weight?: number
}

export interface FlowLink {
  source: string
  target: string
  count: number
  counts?: AxisCounts
  output_counts?: AxisCounts // links into the output column: counts on the output's own axes
}

// The column after the last layer: each item's generated output, by its category or by its
// values on chosen output axes; `axes` are the outputs' own axes with their values.
export interface OutputColumn {
  axes: Record<string, string[]>
  nodes: (FlowNode & { value: string; output_counts?: AxisCounts })[]
  links: FlowLink[]
}

export interface LensFlows {
  kind: 'cluster' | 'expert'
  layers: number[]
  axes: Record<string, string[]>
  nodes: FlowNode[]
  links: FlowLink[]
  output: OutputColumn | null
  assignments?: Record<string, Record<string, number>> // each item's node (or expert at the rank) per layer
  output_of?: Record<string, string> // cluster flows: each item's output node
  order?: number[][] // experts: each layer's experts top to bottom, the same at every rank
  recipe: Record<string, unknown>
}

export interface LensMember {
  probe_id: string
  label: string | null
  categories: Record<string, unknown>
  output_category: string | null
  input_text: string
  target_word: string
  step?: number | null
  // Display fields read from the capture with each page
  generated_text?: string | null
  target_char_offset?: number | null
  turn_id?: number | null
  capture_type?: string | null
  game_text?: string | null
  analysis?: string | null
  action?: string | null
  previous_action?: string | null
  system_prompt?: string | null
}

export interface LensMembersPage {
  total: number
  offset: number
  items: LensMember[]
}

// A background job (backend/src/services/jobs/store.py), as GET /api/jobs returns it.
export type JobState = 'queued' | 'running' | 'done' | 'failed' | 'cancelled' | 'interrupted'

export interface JobView {
  id: string
  kind: string
  lane: string
  params: Record<string, unknown>
  state: JobState
  created_by: string
  created_at: string
  started_at?: string | null
  finished_at?: string | null
  progress: { stage: string; done: number; total: number }
  result?: Record<string, unknown> | null
  error?: string | null
  log_tail?: string | null
}

// What a members query can filter on: a node or an expert at a layer, a link to the next
// layer's node or expert, and the output column's category.
export interface MembersQuery {
  layer: number
  node?: number
  expert?: number
  rank?: number
  to_node?: number
  to_expert?: number
  output?: string
  offset?: number
  limit?: number
  keep?: string // a narrowed view's choice, as the address writes it: the members among the kept items
}

// What a capture offers a lens (GET /captures/{sid}/lens-options)
export interface LensOptions {
  session_id: string
  n_records: number
  target_words: Record<string, number>
  labels: Record<string, number>
  steps: Record<string, number>
  sources: Record<string, number[]> // each captured source, with its token positions
  default_items: number
  max_items: number
  layers: number[] // the captured layers
  category_fields: Record<string, number> // each categories field, with its number of values
  designed_axes: AxisCounts // each designed axis (the label, each categories field): its values, with their items among those the default filters keep
  declared_holdout: HoldoutDesign | null // the hold-out design the capture's sentence set declared
}

// The methods a build can use (GET /lenses/methods)
// One setting's range, as the methods list gives it: a number between two ends, or one of some choices
export type SettingRange = { default: number; min: number; max: number } | { default: string; choices: string[] }

// A reduction a lens can be built on: its own settings with their ranges and defaults, what a
// search of it tries to start with, a rough cost of one fit (seconds per item, and per fit), and
// one sentence on what its space can be read for
export interface ReductionMethod {
  id: string
  label: string
  reads: string
  seeded: boolean
  defaults: ReductionSettings
  settings: Record<string, SettingRange>
  search: ReductionGrid
  seconds_per_fit: [number, number]
}

// A grouping a lens's layers can be cut into nodes by: whether every k is a cut of a tree (so its
// clear levels can suggest k), the largest k it keeps when it has none, and its own settings
export interface GroupingMethod {
  id: string
  label: string
  note: string
  tree: boolean
  seeded: boolean
  k_max: number | null // null: any k
  settings: Record<string, { default: number; min: number; max: number }>
}

// What a lens of designed values can be fitted by, and the limits of one (how many values, how many
// items of each)
export interface DesignedValuesMethods {
  methods: { id: string; name: string; note: string }[]
  min_values: number
  max_values: number
  min_per_value: number
  defaults: { axis: string; n_folds: number; seed: number }
}

export interface LensMethods {
  reductions: ReductionMethod[]
  groupings: GroupingMethod[]
  designed_values: DesignedValuesMethods
  k_auto: { id: string; note: string }[]
  defaults: UmapSettings & { k: number; seed: number; source: string; token_position: number; last_occurrence_only: boolean;
    reduction: string; grouping: string }
  metrics: Metric[]
  holdout: HoldoutDesign // the defaults for a capture that declares none
  tuning?: TuningDefaults
}

export interface LensFiltersBody {
  labels?: string[] | null
  steps?: number[] | null
  last_occurrence_only?: boolean
  max_items?: number | null
}

// POST /lenses: exactly one of k, k_per_layer or k_auto chooses each layer's k
// The request is flat: it names its reduction (UMAP when left out) beside that reduction's own
// settings, and its grouping (Ward when left out). Another reduction's settings in it are refused.
export interface LensBuildBody extends Partial<UmapSettings> {
  session_id: string
  name: string
  reduction?: string
  components?: number // a PCA lens's
  grouping?: string
  grouping_neighbors?: number // spectral's graph; refused for a grouping without one
  per_layer?: (UmapSettings | ReductionSettings)[] | null // each layer's own settings, with where each came from in sources
  sources?: SettingsSource[] | null
  holdout?: HoldoutDesign
  k?: number
  k_per_layer?: number[]
  k_auto?: string
  source: string
  token_position: number
  filters: LensFiltersBody
  seed: number
  created_by: string
}

// POST /lenses/preview: one layer of a capture fitted with these settings (DESIGN.md E3)
export interface PreviewBody {
  session_id: string
  layer: number
  settings: UmapSettings | ReductionSettings // one layer's, naming its reduction (UMAP when left out)
  grouping?: string
  grouping_neighbors?: number
  k: number
  seed: number
  source: string
  token_position: number
  filters: LensFiltersBody
  holdout?: HoldoutDesign
  held_out: boolean
  created_by: string
}

// A finished preview (GET /lenses/previews/{job}): the layer's points on its three main directions,
// its nodes at k, and its scores, none of them taken on the test portion a tune would hold out
// `settings` is typed as UMAP's for Build's frozen preview; a preview of another reduction holds
// that reduction's own (read them with utils/reductions.ts).
export interface LayerPreview {
  layer: number
  settings: UmapSettings & { reduction?: string }
  grouping?: string // previews made before groupings were named: Ward
  grouping_neighbors?: number | null
  k: number
  n_items: number
  axes: Record<string, string[]>
  share: number // the layer's variance its three main directions hold
  ks: number[]
  items: { probe_id: string; label: string | null; categories: Record<string, string>; input_text: string | null }[]
  points: [number, number, number][]
  nodes: number[]
  in_sample: { ami: Record<string, Record<string, number>>; silhouette: Record<string, number> }
  test: { n_items: number; weaker: boolean; kind: string; families?: Record<string, string[]> | null }
  heldout: Record<string, Record<string, { ami: number; kappa: number; accuracy: number }>> | null
  folds: Folding | null
  holdout: HoldoutDesign
  seconds: number
}

export interface LensVersion {
  version: string
  k_per_layer: number[]
  k_source: string[]
  state: 'draft' | 'saved'
  keywords: string[]
  created_at: string
  saved_at?: string | null
  analysis_job_id?: string // a save's reports, being written in the background
}

// A layer's in-sample k suggestions, from the build
export interface KSuggestion {
  elbow: number
  silhouette: number
  levels: number[]
  silhouette_by_k: Record<string, number>
}

export interface LensDetail {
  name: string
  legacy: boolean
  layers: number[]
  axes: Record<string, string[]>
  n_items: number
  manifest?: { suggestions: Record<string, KSuggestion>; versions: string[]; current: string | null } & Record<string, unknown>
}

// A population's mean gate weight on each expert at each layer; each row sums to 1
export interface Fingerprint {
  layers: number[]
  experts: number
  grid: number[][]
  n_items: number
  recipe: Record<string, unknown>
}

// Every item, a node at a layer, or an axis value
// `keep` is a narrowed view's choice, as the address writes it: the population is taken among the kept items
export type Population = { layer?: number; node?: number; axis?: string; value?: string; keep?: string }

// The self-check every build runs: planted classes found, nothing found in noise
export interface SelfCheck {
  passed: boolean
  items: number
  dims: number
  planted: { ari_k5: number; passed: boolean; groups_ari_k2: number; levels: number[] }
  null: { ami_k5: number; passed: boolean }
  thresholds: { planted_ari: number; null_ami: number }
}

export interface HeldOut {
  kappa: number
  accuracy: number
  worst_fold: number
  ami: number
}

// One k at one layer: in-sample measures and held-out scores per axis
export interface KProfileEntry {
  silhouette: number
  seed_ari: number | null
  agreement: Record<string, number> // per axis and per pair of axes ("a×b")
  heldout: Record<string, HeldOut>
}

// The fair comparison at one layer, on the label: raw groupings at every k, and the ceiling
export type Comparison = Partial<Record<'raw_ward' | 'raw_spectral' | 'neurons', Record<string, HeldOut | null>>> & { ceiling?: HeldOut | null }

export interface Folding {
  kind: string
  n_folds: number
  weaker: boolean
  field?: string
  whole?: boolean
  families?: Record<string, string[]>
  merged_from?: number // family folds merged round-robin beyond the lens's fold cap
  balance?: FoldBalance // grouped folds: how near each fold's class shares are to the overall ones
}

// Folds of whole families that hold several labels: each fold's class shares, held out and in
// training, and the worst gap of each from the overall shares (DESIGN.md C4, LENS-24)
export interface FoldBalance {
  classes: string[]
  held_out: number[][]
  training: number[][]
  worst_held_out_gap: number
  worst_training_gap: number
}

// A lens's validation.json: per layer, per k
export interface Validation {
  format: number
  folds: Folding
  axes: Record<string, string[]>
  seeds: number | null // null: nothing in the lens depends on a seed, so no other seed was fitted
  raw_pca?: RawPca // the PCA under the comparison's raw-space lines
  vote_neighbours: number
  layers: Record<string, Record<string, KProfileEntry>>
  comparison?: Record<string, Comparison>
  provenance: { commit: string; dirty: boolean; job_id: string; seconds: number; created_at: string }
}

export interface ValidationHeadline {
  folds: Folding
  best: ({ layer: number; k?: number; accuracy: number; kappa: number; worst_fold: number; ami?: number }) | null
  axis?: string // the axis the best layer is read on: the label, or the axis a lens of designed values was fitted on
  created_at: string
}

// Where the lens and the best raw grouping disagree, per layer (GET .../marks)
export interface LensMarks {
  threshold: number
  layers: Record<string, { method: string; k: number; marked: string[]; nodes: Record<string, number> }>
}

// A mass-mean lens's validation.json: held-out scores per layer (the paper's algorithm)
export interface MassMeanValidation {
  format: number
  kind: 'mass_mean'
  contrast: { label_a: string; label_b: string }
  folds: Folding
  layers: Record<string, { accuracy: number; pooled_accuracy: number; kappa: number; worst_fold: number;
    folds: number; n_a: number; n_b: number; axis_norm: number }>
  provenance: { seconds: number; created_at: string }
}

// A capture read through a mass-mean lens (GET .../readings?target=): each item's position along the
// contrast at every layer, `readings[item][layer index]` (the lens's own classes average -1 and +1)
export interface MassMeanReadings {
  lens: string
  contrast: { label_a: string; label_b: string }
  target: string
  position: number
  layers: number[]
  items: { probe_id: string; label: string; categories: Record<string, string> | null; step: number | null }[]
  readings: number[][]
}

// A lens of designed values' validation.json: per layer, at its one k (the number of values), the
// held-out scores on its own axis, how its answers agree with every designed axis, and the table of
// answers (`confusion[i][j]`: items of the i-th value answered as the j-th)
export interface DesignedValuesValidation {
  format: number
  kind: 'designed_values'
  fitted_on: FittedOn
  folds: Folding
  axes: Record<string, string[]>
  seeds: null
  holdout: HoldoutDesign
  selection_biased: boolean
  layers: Record<string, Record<string, { heldout: Record<string, HeldOut>; agreement: Record<string, number>; confusion: number[][] }>>
  provenance: { commit: string | null; dirty: boolean; job_id: string | null; seconds: number; created_at: string }
}

// A capture read through a lens of designed values (GET .../readings?target=): each item's position
// on every value's direction at every layer, `positions[item][layer index][value index]`, and the
// value it sits highest on, `answers[item][layer index]`. The lens's own items (`held_out`) are read
// by the fits that did not see them.
export interface DesignedValuesReadings {
  lens: string
  fitted_on: FittedOn
  values: string[]
  target: string
  position: number
  layers: number[]
  items: { probe_id: string; label: string; categories: Record<string, string> | null; step: number | null; held_out: boolean }[]
  positions: number[][][]
  answers: number[][]
}

// What the workshop's form asks for a lens of designed values (POST /lenses/designed-values)
export interface DesignedValuesBody {
  session_id: string
  name: string
  axis: string
  method: string
  values: string[] | null // null: every value of the axis
  token_position: number
  created_by: string
}

// A token and its logit (or its logit above a baseline), as the logit lens reads them
export type TokenScore = [string, number]

export interface Provenance {
  commit: string
  dirty: boolean
  job_id: string
  seconds: number
  created_at: string
}

// What comes with one cluster node (DESIGN.md C5)
export interface NodeDetail {
  neurons: [number, number][] // neuron index, correlation of its value with membership
  logit_lens: { top: TokenScore[]; distinctive: TokenScore[] }
  surface: {
    flagged: boolean
    feature: string // the numeric surface feature that separates the node most
    auc: number
    members_mean: number | null
    others_mean: number | null
    first_word: { word: string; in_node: number; outside: number }
  } | null
  routing: { share: number; shift: number } | null // null at the last layer
}

// A version's node details, of a lens with nodes (GET .../details); `kind` is the lens's own
export interface LensNodeDetails {
  kind: 'umap' | 'pca'
  read_from?: string // what the lens is built on, so what the details were read from; records from before the field lack it
  layers: Record<string, {
    surface_kappa: number | null // surface features alone predicting the layer's nodes, held out
    routing_effect: number | null // the nodes' share of the next layer's routing variance
    nodes: Record<string, NodeDetail>
  }>
  provenance: Provenance
}

// The routing change an axis predicts through the next layer's router, against random directions
// of the same length (ratio to their median; the share of them it exceeds)
export interface RouterAlignment {
  ratio: number
  percentile: number
  random_95: number
}

// A mass-mean lens's layer details (GET .../details)
export interface MassMeanDetails {
  kind: 'mass_mean'
  layers: Record<string, {
    router_alignment?: RouterAlignment // absent at the last layer
    logit_lens: { b_over_a: TokenScore[]; a_over_b: TokenScore[] }
  }>
  provenance: Provenance
}
