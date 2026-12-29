// The agent's runs as the backend serves them (GET /api/agent/runs…): the captures an agent made,
// with their counts, and one run's results. The list is asked for again when the event stream
// connects (`retry`).
import { apiClient } from '../api/client'
import type { RunSheet, RunSummary } from '../types/simulation'
import { useReply, type Reply } from './useReply'

export const useAgentRuns = (retry: unknown): Reply<RunSummary[]> =>
  useReply('runs', () => apiClient.getAgentRuns(), retry)

export const useAgentRun = (sessionId: string): Reply<RunSheet> =>
  useReply(sessionId || null, () => apiClient.getAgentRun(sessionId))
