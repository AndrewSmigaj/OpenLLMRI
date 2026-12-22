// Everything the observatory fetches to read one lens across its layers (ROOM-3): the cluster and
// expert flows, the colour axes, the lens's own listing and summary, its marks, node details, pipes
// and hubs, the network of latent space, report cards, and the reading of a step the lens wasn't built on. Also what follows from
// those alone: the layers, the columns in view and the capture's steps.
import { useMemo, useState } from 'react'
import type { DynamicAxis, ProbeExample } from '../types/api'
import { isOutputNode, stripOutputPrefix } from '../constants/outputNodes'
import { columnsOf, lastFirst, stepsInView } from '../utils/layerGeometry'
import { DEFAULT_OUTPUT_COLOUR, outputGroupingOf, useAxisControls, type OutputColour } from './useAxisControls'
import { useCardList } from './useCard'
import { useLensContext } from './useLensContext'
import { useLensDetails } from './useLensDetails'
import { useLensFlows } from './useLensFlows'
import { useLensMarks } from './useLensMarks'
import { useLensNetwork } from './useLensNetwork'
import { useLensRoutes } from './useLensRoutes'
import { useStepReading } from './useStepReading'
import type { UpdateView, ViewState } from './useViewState'

const NO_AXES: DynamicAxis[] = []
const NO_SENTENCES: ProbeExample[] = []
const NO_LAYERS: number[] = []

const stepOf = (sentence: ProbeExample) => (sentence.step === undefined || sentence.step === null ? [] : [sentence.step])

// The steps a set of sentences holds, in order (ticks for an agent run, context steps for a sentence run)
export const stepsOf = (sentences: ProbeExample[]) => [...new Set(sentences.flatMap(stepOf))].sort((a, b) => a - b)

// An agent run counts ticks; a sentence run counts steps
export const stepLabelOf = (sentences: ProbeExample[]) =>
  sentences.some(s => s.turn_id !== undefined && s.turn_id !== null) ? 'Tick' : 'Step'

export function useReadingData(view: ViewState, update: UpdateView) {
  const [output, setOutput] = useState<OutputColour>(DEFAULT_OUTPUT_COLOUR)
  const grouping = outputGroupingOf(output)
  const cluster = useLensFlows(view.session, view.lens, view.legacy, 'cluster', 1, grouping)
  const expert = useLensFlows(view.session, view.lens, view.legacy, 'expert', view.rank, grouping)
  const routes = cluster.routes
  const axes = useAxisControls(routes?.available_axes ?? NO_AXES, routes?.output_available_axes ?? NO_AXES,
    view, update, output, setOutput)
  const context = useLensContext(view.session, view.lens, view.legacy)
  const listing = context.lens
  const version = view.legacy ? undefined : listing?.current ?? undefined
  const outlined = useLensMarks(view.session, view.lens, view.legacy, listing && !!listing.validation)
  const nodeDetails = useLensDetails(view.session, view.lens, view.legacy,
    listing && !!listing.current && !!listing.details?.includes(listing.current))
  // A step the lens doesn't cover is read through it (DESIGN.md B5); then its items light too
  const stepReading = useStepReading(view.session, view.lens, view.legacy ? undefined : listing, view.step,
    listing?.current ?? undefined, view.rank)
  // The lens's pipes and hubs (DESIGN.md C7)
  const pipes = useLensRoutes(view.session, view.lens, view.legacy, version)
  // The network of latent space: cluster pipelines, hubs and meetings (DESIGN.md C7, E8)
  const network = useLensNetwork(view.session, view.lens, view.legacy, version)
  const cards = useCardList(view.session, view.lens, !view.legacy)

  const sentences = context.details?.sentences ?? NO_SENTENCES
  const layers = routes?.window_layers ?? NO_LAYERS
  const columns = useMemo(() => columnsOf(routes), [routes])
  const answers = useMemo(() => (routes?.nodes ?? []).filter(n => isOutputNode(n.name)).map(n => stripOutputPrefix(n.name)),
    [routes])
  const steps = stepsInView(columns.length, view.zoom)
  const first = Math.min(view.layer, lastFirst(columns.length, steps))
  const layersInView = useMemo(() => layers.slice(first, first + steps + 1), [layers, first, steps])
  const allSteps = useMemo(() => stepsOf(sentences), [sentences])

  return {
    cluster, expert, routes, axes, context, listing, outlined, nodeDetails, stepReading, reading: stepReading.reading,
    pipes, network, cards, sentences, layers, columns, answers, steps, first, layersInView, allSteps,
    stepLabel: stepLabelOf(sentences), byOutputCategory: grouping.length === 0,
  }
}

export type ReadingData = ReturnType<typeof useReadingData>
