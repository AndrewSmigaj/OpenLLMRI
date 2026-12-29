// The observatory's lists and its card: the parsed selection, the members the tables list for it (a
// node's or a link's from the backend, in a narrowed view its kept members; a pipeline's and a read
// step's from the capture's sentences), the item picked from a list, the card the details panel
// shows, and which reports belong to it (none for a lens that has no reports: a legacy schema, and a
// lens fitted on the designed values).
// A selection in the attention row (L3A2, L3A2>L4A0; APP-37) is a node or a route of the row's lens:
// its members, its card, its node details and its report are read from that lens, where it is L3C2.
import { useMemo, useState } from 'react'
import { asClusterSelection, isAttentionSelection } from '../utils/attentionRow'
import { cardIdFor, splitCardFor } from '../utils/cardId'
import { atStep, litItems } from '../utils/lighting'
import { formatKeep } from '../utils/narrowing'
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
  // The lens the list's selection is read in: the row's for a selection in the row, else the lens in view
  const rowLens = data.attention.lens?.name
  const rowRoutes = data.attention.state?.routes ?? null
  const listInRow = isAttentionSelection(listSel)
  const asked = listInRow ? parseSelection(asClusterSelection(listSel)) : listSelection
  // in a narrowed view the backend lists the selection's members among the kept items
  const keep = data.narrowing.kept !== null ? formatKeep(data.narrowing.keep) : ''
  const every = asked && !(listInRow && !rowLens) ? membersQuery(asked, layers[layers.length - 1] ?? 0, view.rank) : null
  const query = every && keep ? { ...every, keep } : every
  const members = useSelectionMembers(view.session, listInRow && rowLens ? rowLens : view.lens, listInRow ? false : view.legacy, query)

  const selectedProbe = selection?.kind === 'probe' ? selection.probeId : null
  // An item's card shows the lit item: with a step chosen, its run's item at that step
  const shownProbe = selectedProbe && view.step !== null ? litList[0] ?? selectedProbe : selectedProbe
  // A pipeline's members are listed from the capture's sentences (in a narrowed view, its kept ones:
  // the flows hold the kept items only)
  const ownList = useMemo(() => {
    if (listSelection?.kind !== 'pipe') return null
    const wanted = new Set(litItems(listSel, routes?.probe_assignments, routes?.output_of, data.expert.routes?.probe_assignments, pipeMembers,
      rowRoutes?.probe_assignments))
    return sentences.filter(sentence => wanted.has(sentence.probe_id))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- listSel stands for the parsed list selection
  }, [listSel, routes, data.expert.routes, rowRoutes, pipeMembers, sentences])
  const examples = ownList ?? members.items
  // A selection in the row is carded from the row's flows, as a cluster node or route of its lens
  const inRow = isAttentionSelection(view.sel)
  const card = useMemo(
    () => (selection ? cardFor(shownProbe ? { kind: 'probe', probeId: shownProbe } : selection,
                               inRow ? rowRoutes : data.cluster.routes, data.expert.routes, sentences, examples) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- view.sel stands for the parsed selection
    [view.sel, shownProbe, inRow, rowRoutes, data.cluster.routes, data.expert.routes, sentences, examples])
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
  const reportIds = !data.reported ? [] : !selection && view.tab === 'routes' ? ['network', 'routes'] : selectionCard ? [selectionCard] : []
  const splitId = data.reported && selection?.kind === 'node' && flows ? splitCardFor(selection.id, flows.nodes, flows.links) : null
  // The row's selection in its own lens: the lens, the node (for its details) and the report on it
  const rowSelection = inRow && rowLens ? parseSelection(asClusterSelection(view.sel)) : null
  const rowCard = rowSelection ? cardIdFor(rowSelection, view.rank) : null
  const row = rowSelection && rowLens ? {
    lens: rowLens, sel: asClusterSelection(view.sel),
    node: rowSelection.kind === 'node' ? parseNodeId(rowSelection.id) : null,
    reportIds: rowCard && data.attention.reported ? [rowCard] : [],
  } : null

  return {
    selection, listSel, listSelection, pick, members, shownProbe, card, ownList, readList, shownRead, runSteps, pickedNode,
    reportIds, splitId, row,
    clusterNode: pickedNode?.kind === 'cluster' ? { layer: pickedNode.layer, node: pickedNode.index } : undefined,
    clusterPath: shownProbe ? routes?.probe_assignments?.[shownProbe] : undefined,
  }
}

export type ReadingLists = ReturnType<typeof useReadingLists>
