// Everything the observatory fetches to read one lens across its layers (ROOM-3): the cluster and
// expert flows, the colour axes, the lens's own listing and summary, its marks, node details, pipes
// and hubs, the network of latent space, report cards, the 3-D view's points, and the reading of a
// step the lens wasn't built on. Also what follows from those alone: the layers, the columns in view
// and the capture's steps. A view narrowed to chosen values (APP-38) is narrowed here, once: the
// flows, the points, the reading, the outlines and the listed sentences hold the kept items only,
// and everything after reads them as it reads a whole lens. The axes, the layers and the legend's
// categories stay the whole lens's. With them, the attention row (APP-37): the capture's lenses on
// attention's write that hold this lens's items, and, while the row is open, the flows, node details
// and reports of the one it shows.
import { useCallback, useMemo, useState } from 'react'
import type { DynamicAxis, ProbeExample } from '../types/api'
import { asAttentionFlows, pairedAttentionLenses } from '../utils/attentionRow'
import { countBrought } from '../utils/brought'
import { isOutputNode, stripOutputPrefix } from '../constants/outputNodes'
import { flowsToRoutes } from '../utils/flowsToRoutes'
import { onAttentionWrite } from '../utils/lensSource'
import { columnsOf, lastFirst, stepsInView } from '../utils/layerGeometry'
import { formatKeep, isNarrowed, keeps, keptIds, narrowFlows, narrowReading, narrowTrajectory, parseKeep, validKeep, valueCounts,
  valueOn, type Keep, type Valued } from '../utils/narrowing'
import { DEFAULT_OUTPUT_COLOUR, outputGroupingOf, useAxisControls, type OutputColour } from './useAxisControls'
import { useBrought } from './useBrought'
import { useCardList } from './useCard'
import { useLensContext } from './useLensContext'
import { useLensDetails } from './useLensDetails'
import { useLensFlows, type LensFlowsState } from './useLensFlows'
import { useLensMarks } from './useLensMarks'
import { useLensNetwork } from './useLensNetwork'
import { useLensRoutes } from './useLensRoutes'
import { useLensTrajectory } from './useLensTrajectory'
import { useStepReading } from './useStepReading'
import { ALL_RANKS, type UpdateView, type ViewState } from './useViewState'

const NO_AXES: DynamicAxis[] = []
const NO_SENTENCES: ProbeExample[] = []
const NO_LAYERS: number[] = []

// Why a chart is not drawn while the view is narrowed
export const NOTHING_KEPT = 'No item of the lens has these values.'
export const BROUGHT_MISSING = 'Not worked out for this lens. The record is written when a lens is built, and when its pipes and hubs '
  + "are worked out again, from the model's files."
export const ALL_RANKS_WHOLE = "All four ranks weigh every item's four experts by their gate weights, which the app does not hold "
  + 'item by item, so this view cannot be narrowed yet. Choose rank 1 to 4, or show every item.'
const notDrawn = (note: string): LensFlowsState => ({ flows: null, routes: null, loading: false, error: null, note })
const WAITING: LensFlowsState = { flows: null, routes: null, loading: true, error: null }

// What a narrowed view keeps: the choice, the kept items of the lens, and the rule for any other item
interface Kept {
  keep: Keep
  ids: ReadonlySet<string>
  has: (item: Valued) => boolean
  valued: ReadonlyMap<string, Valued>
}

// A chart's flows for the kept items; `outputOf` is each item's output node
function narrowed(state: LensFlowsState, kept: Kept, session: string, outputOf: Record<string, string> | undefined): LensFlowsState {
  if (kept.ids.size === 0) return notDrawn(NOTHING_KEPT) // said at once, whether or not the flows have come
  if (!state.flows) return state
  const flows = narrowFlows(state.flows, kept.ids, kept.valued, kept.keep, outputOf)
  return { ...state, flows, routes: flowsToRoutes(flows, session) }
}

const stepOf = (sentence: ProbeExample) => (sentence.step === undefined || sentence.step === null ? [] : [sentence.step])

// The steps a set of sentences holds, in order (ticks for an agent run, context steps for a sentence run)
export const stepsOf = (sentences: ProbeExample[]) => [...new Set(sentences.flatMap(stepOf))].sort((a, b) => a - b)

// An agent run counts ticks; a sentence run counts steps
export const stepLabelOf = (sentences: ProbeExample[]) =>
  sentences.some(s => s.turn_id !== undefined && s.turn_id !== null) ? 'Tick' : 'Step'

export function useReadingData(view: ViewState, update: UpdateView) {
  const [output, setOutput] = useState<OutputColour>(DEFAULT_OUTPUT_COLOUR)
  const grouping = outputGroupingOf(output)
  const wholeCluster = useLensFlows(view.session, view.lens, view.legacy, 'cluster', 1, grouping)
  const wholeExpert = useLensFlows(view.session, view.lens, view.legacy, 'expert', view.rank, grouping)
  const whole = wholeCluster.routes
  const axes = useAxisControls(whole?.available_axes ?? NO_AXES, whole?.output_available_axes ?? NO_AXES,
    view, update, output, setOutput)
  const context = useLensContext(view.session, view.lens, view.legacy)
  const listing = context.lens
  const version = view.legacy ? undefined : listing?.current ?? undefined
  const nodeDetails = useLensDetails(view.session, view.lens, view.legacy,
    listing && !!listing.current && !!listing.details?.includes(listing.current))
  // A step the lens doesn't cover is read through it (DESIGN.md B5); then its items light too
  const stepReading = useStepReading(view.session, view.lens, view.legacy ? undefined : listing, view.step,
    listing?.current ?? undefined, view.rank)
  // The 3-D view's points; with them come the lens's items and their designed values
  const points = useLensTrajectory(view.session, view.lens, view.legacy, stepReading.reading ? stepReading.listed?.key : undefined)

  // The view narrowed to chosen values of the designed axes (APP-38)
  const keep = useMemo(() => validKeep(parseKeep(view.keep), axes.axisValues), [view.keep, axes.axisValues])
  const lensItems = points.data?.items
  const kept = useMemo<Kept | null>(() => (isNarrowed(keep) && lensItems
    ? { keep, ids: keptIds(lensItems, keep), has: keeps(keep), valued: new Map(lensItems.map(item => [item.probe_id, item])) }
    : null), [keep, lensItems])
  // a narrowed address shows nothing until the items' values are there, never the whole lens in its place
  const waiting = isNarrowed(keep) && !kept
  const itemsError = waiting && !points.loading
    ? notDrawn(`The items' values could not be loaded, so the view cannot be narrowed${points.error ? `: ${points.error}` : '.'}`) : null
  const outputOf = wholeCluster.flows?.output_of
  const cluster = useMemo(() => (itemsError ?? (waiting ? WAITING : kept ? narrowed(wholeCluster, kept, view.session, outputOf) : wholeCluster)),
    [itemsError, waiting, kept, wholeCluster, view.session, outputOf])
  const expert = useMemo(() => {
    if (itemsError || waiting) return itemsError ?? WAITING
    if (!kept) return wholeExpert
    return view.rank === ALL_RANKS && kept.ids.size > 0 ? notDrawn(ALL_RANKS_WHOLE) : narrowed(wholeExpert, kept, view.session, outputOf)
  }, [itemsError, waiting, kept, wholeExpert, view.rank, view.session, outputOf])
  // The attention row: the lenses that pair with this one, and the flows of the one the address names
  // (none: the row is folded). Narrowed as the other charts are, then named as the row names its nodes
  const viewed = view.legacy ? undefined : listing
  const pairs = useMemo(() => pairedAttentionLenses(viewed, context.lenses), [viewed, context.lenses])
  const rowLens = pairs.find(lens => lens.name === view.attn) ?? null
  const rowName = rowLens?.name ?? ''
  const wholeAttention = useLensFlows(view.session, rowName, false, 'cluster', 1, grouping)
  const rowFlows = useMemo<LensFlowsState | null>(() => {
    if (!rowName) return null
    if (itemsError || waiting) return itemsError ?? WAITING
    if (kept && kept.ids.size === 0) return notDrawn(NOTHING_KEPT)
    if (!wholeAttention.flows) return wholeAttention
    const flows = asAttentionFlows(kept ? narrowFlows(wholeAttention.flows, kept.ids, kept.valued, kept.keep) : wholeAttention.flows)
    return { ...wholeAttention, flows, routes: flowsToRoutes(flows, view.session) }
  }, [rowName, itemsError, waiting, kept, wholeAttention, view.session])
  const rowDetails = useLensDetails(view.session, rowName, false,
    !!rowLens && !!rowLens.current && !!rowLens.details?.includes(rowLens.current))
  const rowCards = useCardList(view.session, rowName, !!rowLens)
  const attention = {
    viewed, // the lens in view, unless it is a legacy schema
    onWrite: !!viewed && onAttentionWrite(viewed), // the lens in view is itself on attention's write: no row
    pairs, lens: rowLens, state: rowFlows, details: rowDetails, cards: rowCards,
  }
  const routes = cluster.routes
  const trajectory = useMemo(() => (kept && points.data ? { ...points, data: narrowTrajectory(points.data, kept.has) } : points), [kept, points])
  const reading = useMemo(() => (kept && stepReading.reading ? narrowReading(stepReading.reading, kept.has) : stepReading.reading),
    [kept, stepReading.reading])
  const assignments = whole?.probe_assignments
  const keptMarks = useMemo(() => (kept && assignments ? { kept: kept.ids, assignments } : null), [kept, assignments])
  const outlined = useLensMarks(view.session, view.lens, view.legacy, listing && !!listing.validation, keptMarks)
  const setKeep = useCallback((next: Keep, also?: Partial<ViewState>) => update({ keep: formatKeep(next), ...also }), [update])
  const axisIds = useMemo(() => Object.keys(axes.axisValues), [axes.axisValues])
  const narrowing = useMemo(() => ({
    keep, on: isNarrowed(keep), kept: kept?.ids ?? null,
    count: kept ? kept.ids.size : lensItems?.length ?? null, // the items shown
    total: lensItems?.length ?? null, // the lens's items
    counts: lensItems ? valueCounts(lensItems, axisIds) : null, // how many of the lens's items have each value
    set: setKeep,
  }), [keep, kept, lensItems, axisIds, setKeep])
  // The lens's pipes and hubs (DESIGN.md C7)
  const pipes = useLensRoutes(view.session, view.lens, view.legacy, version)
  // The network of latent space: cluster pipelines, hubs and meetings (DESIGN.md C7, E8)
  const network = useLensNetwork(view.session, view.lens, view.legacy, version)
  const cards = useCardList(view.session, view.lens, !view.legacy)
  // What attention brought to each expert (LENS-56), counted for the items shown, with the brought
  // items' values on the colour axis
  const broughtRecord = useBrought(view.session, view.lens, view.legacy)
  const colourAxis = axes.input.axis
  const brought = useMemo(() => {
    const valued = new Map((lensItems ?? []).map(item => [item.probe_id, item]))
    const valueOf = (probeId: string) => { const item = valued.get(probeId); return item ? valueOn(item, colourAxis) : undefined }
    const { index, missing, error } = broughtRecord
    return {
      count: (layer: number, expert: number, rank: number) => (index ? countBrought(index, layer, expert, rank, kept?.ids, valueOf) : null),
      why: missing ? BROUGHT_MISSING : error ?? undefined, // why there is no count; nothing while it loads
    }
  }, [broughtRecord, lensItems, colourAxis, kept])

  const sentences = context.details?.sentences ?? NO_SENTENCES
  // The sentences the tables list: every one, or the kept items' (the lens's, and a read step's)
  const listed = useMemo(() => {
    if (!kept) return sentences
    const read = new Set(reading?.items.map(item => item.probe_id))
    return sentences.filter(sentence => kept.ids.has(sentence.probe_id) || read.has(sentence.probe_id))
  }, [kept, sentences, reading])
  const layers = whole?.window_layers ?? NO_LAYERS
  const columns = useMemo(() => columnsOf(routes ?? whole), [routes, whole])
  const answers = useMemo(() => (whole?.nodes ?? []).filter(n => isOutputNode(n.name)).map(n => stripOutputPrefix(n.name)),
    [whole])
  const steps = stepsInView(columns.length, view.zoom)
  const first = Math.min(view.layer, lastFirst(columns.length, steps))
  const layersInView = useMemo(() => layers.slice(first, first + steps + 1), [layers, first, steps])
  const allSteps = useMemo(() => stepsOf(sentences), [sentences])

  return {
    cluster, expert, attention, routes, axes, context, listing, outlined, nodeDetails, stepReading, reading, trajectory, narrowing,
    pipes, network, cards, brought, sentences, listed, layers, columns, answers, steps, first, layersInView, allSteps,
    stepLabel: stepLabelOf(sentences), byOutputCategory: grouping.length === 0,
  }
}

export type ReadingData = ReturnType<typeof useReadingData>
