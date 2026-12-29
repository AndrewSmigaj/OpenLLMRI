// The scenario library as the backend serves it (GET /api/scenarios…): every set, one set with its
// scenarios, and one scenario's file. Each is asked for when what it names changes; the list of sets
// again when the event stream connects (`retry`), in case the backend wasn't up.
import { apiClient } from '../api/client'
import type { ScenarioSheet, SetEntry, SetSheet } from '../types/simulation'
import { useReply, type Reply } from './useReply'

export const useScenarioSets = (retry: unknown): Reply<SetEntry[]> =>
  useReply('sets', () => apiClient.getScenarioSets(), retry)

export const useScenarioSet = (setId: string): Reply<SetSheet> =>
  useReply(setId || null, () => apiClient.getScenarioSet(setId))

export const useScenario = (setId: string, name: string): Reply<ScenarioSheet> =>
  useReply(setId && name ? `${setId}/${name}` : null, () => apiClient.getScenario(setId, name))
