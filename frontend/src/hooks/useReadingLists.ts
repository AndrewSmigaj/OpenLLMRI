// The observatory's lists and its card: the parsed selection, the members the tables list for it (a
// node's or a link's from the backend, a pipeline's and a read step's from the capture's sentences;
// in a narrowed view a node's and a link's kept members too, since the backend lists every member),
// the item picked from a list, the card the details panel shows, and which reports belong to it.
import { useMemo, useState } from 'react'
import { cardIdFor, splitCardFor } from '../utils/cardId'
import { atStep, litItems } from '../utils/lighting'
import { membersQuery, parseNodeId, parseSelection, probeSelection } from '../utils/selection'
import { cardFor } from '../utils/selectionCard'
import type { ReadingData } from './useReadingData'
import type { ReadingLight } from './useReadingLight'
import { useSelectionMembers } from './useSelectionMembers'
import type { UpdateView, ViewState } from './useViewState'

export function useReadingLists(view: ViewState, update: UpdateView, data: ReadingData, light: ReadingLight) {
  const { routes, sentences, layers, reading } = data
  const { maps, pipeMembers, litList } = light
  const selection = parseSelection(view.sel)
  // A sentence picked from a node's or a link's members keeps that list in view, so the others can
  // be picked in turn; picked anywhere else (a 3-D point, the address), the list is every sentence
  const [pickedFrom, setPickedFrom] = useState('')
  const listSel = selection?.kind === 'probe' ? pickedFrom : view.sel
  const listSelection = parseSelection(listSel)
  const pick = (probeId: string, from: string) => {
    setPickedFrom(from)
    update({ sel: probeSelection(probeId) })
  }
  const narrowed = data.narrowing.kept !== null
  const query = listSelection && !narrowed ? membersQuery(listSelection, layers[layers.length - 1] ?? 0, view.rank) : null
  const members = useSelectionMembers(view.session, view.lens, view.legacy, query)

  const selectedProbe = selection?.kind === 'probe' ? selection.probeId : null
  // An item's card shows the lit item: with a step chosen, its run's item at that step
  const shownProbe = selectedProbe && view.step !== null ? litList[0] ?? selectedProbe : selectedProbe
  // Members listed from the capture's sentences: a pipeline's, and in a narrowed view a node's or a
  // link's kept ones
  const ownList = useMemo(() => {
    if (!listSelection || listSelection.kind === 'probe' || (listSelection.kind !== 'pipe' && !narrowed)) return null
    const wanted = new Set(litItems(listSel, routes?.probe_assignments, routes?.output_of, data.expert.routes?.probe_assignments, pipeMembers))
    return sentences.filter(sentence => wanted.has(sentence.probe_id))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- listSel stands for the parsed list selection
  }, [listSel, narrowed, routes, data.expert.routes, pipeMembers, sentences])
  const examples = ownList ?? members.items
  const card = useMemo(
    () => (selection ? cardFor(shownProbe ? { kind: 'probe', probeId: shownProbe } : selection,
                               data.cluster.routes, data.expert.routes, sentences, examples) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- view.sel stands for the parsed selection
    [view.sel, shownProbe, data.cluster.routes, data.expert.routes, sentences, examples])
  // At a step read through the lens: that step's items the list's selection stands for (every read
  // item when nothing is selected)
  const readList = useMemo(() => {
    if (!reading) return null
    const ids = listSel ? atStep(litItems(listSel, maps.assignments, maps.outputOf, maps.experts), listSel, view.step, maps.places)
      : reading.items.map(item => item.probe_id)
    const bySentence = new Map(sentences.map(sentence => [sentence.probe_id, sentence]))
    return ids.flatMap(id => bySentence.get(id) ?? [])
  }, [reading, listSel, maps, view.step, sentences])

  const shownRead = shownProbe && reading ? reading.items.findIndex(item => item.probe_id === shownProbe) : -1
  const shownRun = shownProbe ? maps.places[shownProbe]?.run : null
  // The shown item's run's steps in the capture, read or not (an unread one offers its reading)
  const runSteps = useMemo(() => (shownRun ? [...new Set(sentences.flatMap(sentence =>
    sentence.run === shownRun && sentence.step !== undefined && sentence.step !== null ? [sentence.step] : []))]
    .sort((a, b) => a - b) : []), [sentences, shownRun])
  const pickedNode = selection?.kind === 'node' ? parseNodeId(selection.id) : null
  // The reports (DESIGN.md E8): on the selection, or on the lens when nothing is selected (on its
  // two networks, of latent space and of experts, while the pipes and hubs are open); and for a node
  // whose items part ways, on the split point
  const flows = data.cluster.flows
  const selectionCard = cardIdFor(selection, view.rank)
  const reportIds = view.legacy ? [] : !selection && view.tab === 'routes' ? ['network', 'routes'] : selectionCard ? [selectionCard] : []
  const splitId = !view.legacy && selection?.kind === 'node' && flows ? splitCardFor(selection.id, flows.nodes, flows.links) : null

  return {
    selection, listSel, listSelection, pick, members, shownProbe, card, ownList, readList, shownRead, runSteps, pickedNode,
    reportIds, splitId,
    clusterNode: pickedNode?.kind === 'cluster' ? { layer: pickedNode.layer, node: pickedNode.index } : undefined,
    clusterPath: shownProbe ? routes?.probe_assignments?.[shownProbe] : undefined,
  }
}

export type ReadingLists = ReturnType<typeof useReadingLists>
