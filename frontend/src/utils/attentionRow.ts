// The attention row (APP-37, LENS-57): a third chart under the clusters and the experts, the Sankey
// of a lens built on what attention writes for the same items. Here, as pure functions: which
// lenses pair with the lens in view, the row's node ids (L3A2: node 2 of the attention lens at layer
// 3, beside L3C2 and L3E17), its flows and paths in those ids, and the build the row offers when no
// lens pairs. The names (`attention_write`, L3A2, `-attention`) are proposals waiting for a decision.
import type { LensBuildBody, LensFlows, LensSummary } from '../types/lens'
import { groupingOf, ownSettings, reductionForm, reductionOf } from './lensKinds'
import { ATTENTION_WRITE, onAttentionWrite } from './lensSource'
import { nodePath, type PathOf } from './lighting'

type Filters = NonNullable<LensSummary['filters']>

// A filter's list: none given and an empty one keep everything alike
const listed = (values: readonly (string | number)[] | null | undefined) => (values?.length ? [...values].map(String).sort().join('\u0000') : '')

const sameFilters = (a: Filters | undefined, b: Filters | undefined) =>
  listed(a?.labels) === listed(b?.labels) && listed(a?.steps) === listed(b?.steps)
  && (a?.last_occurrence_only ?? true) === (b?.last_occurrence_only ?? true) && (a?.max_items ?? null) === (b?.max_items ?? null)

// Two lenses of one capture hold the same items when they read the same token with the same filters
export const sameItems = (a: LensSummary, b: LensSummary) =>
  (a.site?.token_position ?? 1) === (b.site?.token_position ?? 1) && sameFilters(a.filters, b.filters) && a.n_items === b.n_items

// The capture's lenses on attention's write that hold the items of the lens in view, the newest
// first. None for a legacy schema, and none for a lens that is itself on attention's write (its
// cluster chart is the attention chart)
export function pairedAttentionLenses(viewed: LensSummary | undefined, all: LensSummary[]): LensSummary[] {
  if (!viewed || viewed.legacy || !viewed.answers.nodes || onAttentionWrite(viewed)) return []
  return all
    .filter(lens => !lens.legacy && lens.answers.nodes && onAttentionWrite(lens) && !!lens.current && sameItems(viewed, lens))
    .sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
}

const CLUSTER_ID = /^L(\d+)C(\d+)$/
const ATTENTION_ID = /^L(\d+)A(\d+)$/

export const toAttentionId = (id: string) => id.replace(CLUSTER_ID, 'L$1A$2')
export const toClusterId = (id: string) => id.replace(ATTENTION_ID, 'L$1C$2')

// A selection in the row: one of its nodes (L3A2), or a route from one (L3A2>L4A0, L23A1>Generated:yes)
export const isAttentionSelection = (sel: string) => ATTENTION_ID.test(sel.split('>')[0])

// The same selection as the attention lens itself names it (L3C2, L3C2>L4C0), for its members, its
// card and its reports
export const asClusterSelection = (sel: string) => sel.split('>').map(toClusterId).join('>')

// The attention lens's cluster flows with its nodes named as the row names them
export function asAttentionFlows(flows: LensFlows): LensFlows {
  return {
    ...flows,
    nodes: flows.nodes.map(node => ({ ...node, id: toAttentionId(node.id) })),
    links: flows.links.map(link => ({ ...link, source: toAttentionId(link.source), target: toAttentionId(link.target) })),
    output: flows.output && { ...flows.output, links: flows.output.links.map(link => ({ ...link, source: toAttentionId(link.source) })) },
  }
}

// The row's path for one item: its node in the attention lens at each layer, then its output node
export const attentionPath = (assignments: Record<string, Record<string, number>> | undefined, layers: number[],
                              outputOf?: Record<string, string>): PathOf => nodePath('A', assignments, layers, outputOf)

const NAME_MAX = 64 // a lens's name at its longest (backend/src/services/lenses/store.py)
const SUFFIX = '-attention'

export const attentionLensName = (viewed: string) => `${viewed.slice(0, NAME_MAX - SUFFIX.length)}${SUFFIX}`

// The build the row offers when no lens pairs: the lens in view's items (its filters and read
// position), its hold-out design, seed, its own reduction with its lens-wide settings, its grouping
// and k per layer, on attention's write. A lens tuned layer by layer gives its lens-wide settings:
// its layers' own were chosen for the state, not for what attention writes. Nothing is offered from
// a lens of designed values: it has no reduction or grouping to copy, and its items are chosen by
// its values, so its filters alone would take every item of the capture.
// Why the row offers no build from the lens in view, for the lenses it is shown for; null when it offers one
export function attentionBuildRefusal(viewed: LensSummary): string | null {
  if (viewed.answers.values) {
    return 'A lens of designed values has no settings or grouping to copy, and it chooses its items by its values, not by filters: '
      + 'the row offers no build from it'
  }
  return viewed.k_per_layer?.length ? null : 'This lens has no k per layer to copy'
}

export function attentionBuild(viewed: LensSummary, createdBy: string): LensBuildBody | null {
  const { settings } = viewed
  const k = viewed.k_per_layer
  if (viewed.legacy || !viewed.answers.nodes || onAttentionWrite(viewed) || attentionBuildRefusal(viewed) || !k?.length) return null
  const reduction = reductionOf(settings)
  return {
    session_id: viewed.session_id,
    name: attentionLensName(viewed.name),
    reduction, ...ownSettings(reductionForm(reduction), settings),
    grouping: groupingOf(settings),
    ...(typeof settings.grouping_neighbors === 'number' ? { grouping_neighbors: settings.grouping_neighbors } : {}),
    ...(viewed.holdout ? { holdout: viewed.holdout } : {}),
    k_per_layer: k,
    source: ATTENTION_WRITE,
    token_position: viewed.site?.token_position ?? 1,
    filters: {
      labels: viewed.filters?.labels ?? null, steps: viewed.filters?.steps ?? null,
      last_occurrence_only: viewed.filters?.last_occurrence_only ?? true, max_items: viewed.filters?.max_items ?? null,
    },
    seed: settings.seed ?? 42,
    created_by: createdBy,
  }
}
