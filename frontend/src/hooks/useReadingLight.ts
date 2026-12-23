// What a selection lights in the observatory (DESIGN.md E5): its items' paths in both charts, and in
// the attention row while it is open (APP-37), over faded flows, the chain of a chosen expert pipeline, a chosen cluster pipeline's members, and, while
// a step is read through the lens, the paths only the read items take (drawn as ghosts). In a
// narrowed view (APP-38) the flows hold the kept items only, so a selection lights its kept items,
// and a pipeline its kept members. A step read through the lens lights the two charts only: its items
// have no place in the row's lens.
import { useMemo } from 'react'
import type { RouteAnalysisResponse } from '../types/api'
import { attentionPath } from '../utils/attentionRow'
import { atStep, chainLit, clusterPath, expertPath, ghostFlows, linkKey, litFlows, litItems, placesOf, readMaps,
  type Lit } from '../utils/lighting'
import type { ReadingData } from './useReadingData'
import type { ViewState } from './useViewState'

const DARK: { cluster: Lit | null; expert: Lit | null; attention: Lit | null } = { cluster: null, expert: null, attention: null }
const NO_GHOSTS: { cluster: Lit | null; expert: Lit | null } = { cluster: null, expert: null }

const present = (routes: RouteAnalysisResponse) => [new Set(routes.nodes.flatMap(n => [n.id, n.name])),
  new Set(routes.links.map(l => linkKey(l.source, l.target)))] as const

export function useReadingLight(view: ViewState, data: ReadingData) {
  const { routes, reading, sentences, layers, byOutputCategory } = data
  const expertRoutes = data.expert.routes
  const rowRoutes = data.attention.state?.routes
  // Every item lighting can use: the lens's own, and a read step's items with their voted nodes
  const maps = useMemo(() => {
    const read = reading ? readMaps(reading) : null
    // read items know their output category, not other output keys
    const outputOf = routes?.output_of ? { ...routes.output_of, ...(byOutputCategory ? read?.outputOf : {}) } : undefined
    return {
      read, outputOf, readOutputOf: routes?.output_of && byOutputCategory ? read?.outputOf : undefined,
      assignments: { ...routes?.probe_assignments, ...read?.assignments },
      experts: { ...expertRoutes?.probe_assignments, ...read?.experts },
      attention: rowRoutes?.probe_assignments, // each item's node in the row's lens: the lens's own items only
      // only items with a path: a tick writes several records, and only the lens's and the reading's have nodes
      places: placesOf(sentences.filter(sentence => routes?.probe_assignments?.[sentence.probe_id]), reading?.items ?? []),
    }
  }, [reading, routes, expertRoutes, rowRoutes, sentences, byOutputCategory])

  // A pipeline lights its members: an expert pipeline (P1) its own chain in the expert chart too, a
  // cluster pipeline (CP1) its members' paths in both charts
  const pipelines = data.pipes.routes?.pipelines
  const clusterPipelines = data.network.network?.pipelines
  const kept = data.narrowing.kept
  const pipeMembers = useMemo(() => Object.fromEntries([...(pipelines ?? []), ...(clusterPipelines ?? [])]
    .map(p => [p.id, kept ? p.member_ids.filter(id => kept.has(id)) : p.member_ids])), [pipelines, clusterPipelines, kept])
  // With a step chosen, the selection's items at that step (an item stands for its run's item there)
  const litList = useMemo(() => atStep(litItems(view.sel, maps.assignments, maps.outputOf, maps.experts, pipeMembers, maps.attention),
    view.sel, view.step, maps.places), [view.sel, view.step, maps, pipeMembers])
  const chosenPipe = view.sel.startsWith('pipe:') ? pipelines?.find(p => `pipe:${p.id}` === view.sel) : undefined
  const lit = useMemo(() => (litList.length ? {
    cluster: litFlows(litList, clusterPath(maps.assignments, layers, maps.outputOf)),
    expert: chosenPipe ? chainLit(chosenPipe, litList.length) : litFlows(litList, expertPath(maps.experts, layers, maps.outputOf)),
    attention: maps.attention && !maps.read ? litFlows(litList, attentionPath(maps.attention, layers, maps.outputOf)) : null,
  } : DARK), [litList, maps, layers, chosenPipe])
  const ghosts = useMemo(() => {
    if (!maps.read || !routes || !expertRoutes) return NO_GHOSTS
    return {
      cluster: ghostFlows(maps.read.ids, clusterPath(maps.read.assignments, layers, maps.readOutputOf), ...present(routes)),
      expert: ghostFlows(maps.read.ids, expertPath(maps.read.experts, layers, maps.readOutputOf), ...present(expertRoutes)),
    }
  }, [maps, routes, expertRoutes, layers])
  const litSet = useMemo(() => new Set(litList), [litList])

  return { maps, pipelines, clusterPipelines, pipeMembers, litList, litSet, lit, ghosts }
}

export type ReadingLight = ReturnType<typeof useReadingLight>
