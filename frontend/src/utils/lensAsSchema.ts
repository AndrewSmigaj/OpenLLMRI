// A lens's summary in the shape the schema summary reads, so lenses and legacy schemas are
// described the same way.
import type { ClusteringSchema } from '../types/api'
import type { LensSummary } from '../types/lens'
import { groupingOf, ownSettings, reductionForm, reductionOf } from './lensKinds'

// The settings in words, when they say more than the summary's own "6D, n=15": per layer (tuned by
// a search, or set by hand), or settings those words don't hold (a minimum distance or metric other
// than UMAP's usual ones; any reduction's that are not dimensions and neighbours). Each reduction
// puts its own settings in words (utils/lensKinds.ts).
export function settingsNote(lens: LensSummary): string | undefined {
  const reduction = reductionForm(reductionOf(lens.settings))
  const perLayer = lens.settings.per_layer ?? []
  if (perLayer.length && lens.settings_origin !== 'form') {
    const how = lens.settings_origin === 'by hand' ? 'set by hand per layer' : 'tuned per layer'
    return `${how} (${reduction.span(perLayer.map(layer => ownSettings(reduction, layer)))})`
  }
  const own = ownSettings(reduction, lens.settings)
  return reduction.usual(own) ? undefined : reduction.span([own])
}

export function lensAsSchema(lens: LensSummary): ClusteringSchema {
  const settings = lens.settings
  const reduction = reductionForm(reductionOf(settings))
  return {
    name: lens.name,
    created_at: lens.created_at ?? '',
    created_by: lens.created_by ?? '',
    params: {
      clustering_method: groupingOf(settings) === 'ward' ? 'hierarchical' : groupingOf(settings),
      reduction_method: lens.kind,
      reduction_dimensions: reduction.width(ownSettings(reduction, settings)),
      n_neighbors: settings.n_neighbors,
      settings_note: settingsNote(lens),
      embedding_source: lens.site?.source ?? 'residual_stream',
      layer_cluster_counts: Object.fromEntries((lens.k_per_layer ?? []).map((k, i) => [String(i), k])),
    },
    sample_size: lens.n_items ?? undefined,
    last_occurrence_only: lens.filters?.last_occurrence_only,
    steps: lens.filters?.steps ?? undefined,
    max_probes: lens.filters?.max_items ?? undefined,
  }
}
