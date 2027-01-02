// API client for Concept MRI backend
import type {
  SessionStatus,
  SessionListItem,
  SessionDetailResponse,
  TrajectoryPointsResponse,
  ClusteringSchema,
  SentenceExperimentRequest,
  SentenceExperimentResponse,
} from '../types/api';
import type {
  DesignedValuesBody, DesignedValuesReadings, DesignedValuesValidation,
  Fingerprint, JobView, LensBuildBody, LensDetail, LensFlows, LensMembersPage, LensMethods, LensOptions, LensSearch,
  LensSummary, LensMarks, LensNodeDetails, LensVersion, MassMeanDetails, MassMeanReadings, MassMeanValidation, MembersQuery, Population,
  LayerPreview, LensAxes, LensReading, LensRoutes, LensTrajectory, PreviewBody, ReadBody, TuneBody, Validation,
} from '../types/lens';
import type { AnalystTests, Card, QuestionAnswer } from '../types/cards';
import type { BroughtRecord } from '../types/brought';
import type { LensNetwork } from '../types/network';
import type { InstituteLayoutReport, LabPreset, RosterReport } from '../types/institute';
import type { StudyEntry } from '../types/studies';
import type { RunSheet, RunSummary, ScenarioSheet, SetEntry, SetSheet } from '../types/simulation';
import type { Library, PieceSheet, PieceText } from '../types/library';
import { pageSignal } from './pageScope';

export const API_BASE_URL = 'http://localhost:8000/api';

/**
 * Error class for API-related errors
 */
export class ApiError extends Error {
  status: number
  response?: unknown

  constructor(message: string, status: number, response?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.response = response;
  }
}

/**
 * API client for Concept MRI backend
 */
class ConceptMriApiClient {
  private baseUrl: string;
  // The page this client's reads belong to: a signal that ends when its room is left (APP-42).
  // None: the client is the frame's own, and its reads last as long as the app.
  private page: (() => AbortSignal) | null;

  constructor(page: (() => AbortSignal) | null = null, baseUrl: string = API_BASE_URL) {
    this.page = page;
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}, timeoutMs = 300000): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    // A read asked by a room's page ends when that room is left; a write (a job started, a version
    // saved) never does: its answer is wanted whatever room is shown when it comes
    const read = (options.method ?? 'GET').toUpperCase() === 'GET';
    const page = read && this.page ? this.page() : null;
    const leave = () => controller.abort();
    page?.addEventListener('abort', leave);

    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
      signal: controller.signal,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        let errorResponse;
        
        try {
          errorResponse = await response.json();
          errorMessage = errorResponse.detail || errorMessage;
        } catch {
          // If response isn't JSON, use status text
          errorMessage = response.statusText || errorMessage;
        }

        throw new ApiError(errorMessage, response.status, errorResponse);
      }

      return response.json();
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if (page?.aborted) {
        throw new ApiError('The room was left before this answer came', 0);
      }
      if (controller.signal.aborted) {
        throw new ApiError('Request timed out — server may be busy with a capture', 0);
      }
      // Network or other errors
      throw new ApiError(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`, 0);
    } finally {
      clearTimeout(timeoutId);
      page?.removeEventListener('abort', leave);
    }
  }

  // Get session status
  async getSessionStatus(sessionId: string): Promise<SessionStatus> {
    return this.request<SessionStatus>(`/probes/${sessionId}/status`);
  }

  // List all sessions
  async listSessions(): Promise<SessionListItem[]> {
    return this.request<SessionListItem[]>('/probes');
  }

  // Get session details
  async getSessionDetails(sessionId: string): Promise<SessionDetailResponse> {
    return this.request<SessionDetailResponse>(`/probes/${sessionId}`);
  }

  /**
   * Utility method to poll session status until completion
   * @param sessionId - The session to poll
   * @param onProgress - Callback for progress updates
   * @param pollInterval - Polling interval in milliseconds
   * @param maxAttempts - Maximum polling attempts to prevent infinite loops
   */
  async pollSessionUntilComplete(
    sessionId: string,
    onProgress?: (status: SessionStatus) => void,
    pollInterval: number = 2000,
    maxAttempts: number = 300  // 10 minutes at 2s intervals
  ): Promise<SessionStatus> {
    return new Promise((resolve, reject) => {
      let attempts = 0;

      const poll = async () => {
        try {
          attempts++;
          
          if (attempts > maxAttempts) {
            reject(new Error(`Polling timeout after ${maxAttempts} attempts`));
            return;
          }

          const status = await this.getSessionStatus(sessionId);
          onProgress?.(status);

          if (status.state === 'completed') {
            resolve(status);
          } else if (status.state === 'failed') {
            reject(new Error('Session execution failed'));
          } else {
            // Continue polling for 'pending' or 'running' states
            setTimeout(poll, pollInterval);
          }
        } catch (error) {
          reject(error);
        }
      };

      poll();
    });
  }

  /**
   * Load pre-computed 3D trajectory points for a clustering schema.
   * Returns 404 if the schema was built before trajectory_points.json existed —
   * caller should display a message asking the user to rebuild via /cluster.
   */
  async getTrajectoryEmbedding(
    sessionId: string,
    schemaName: string
  ): Promise<TrajectoryPointsResponse> {
    return this.request<TrajectoryPointsResponse>(
      `/probes/sessions/${sessionId}/clusterings/${schemaName}/trajectory`
    );
  }

  /**
   * Archive a clustering schema (move to _archive/<name>_<ts>/).
   * Reversible by moving the directory back manually.
   */
  async archiveClustering(
    sessionId: string,
    schemaName: string
  ): Promise<{ archived: string; archive_path: string }> {
    return this.request(
      `/probes/sessions/${sessionId}/clusterings/${schemaName}/archive`,
      { method: 'POST' }
    );
  }

  /**
   * Delete a clustering schema. Pass force=true to override the safety check
   * when reports or element_descriptions reference the schema.
   */
  async deleteClustering(
    sessionId: string,
    schemaName: string,
    force = false
  ): Promise<{ deleted: string }> {
    const qs = force ? '?force=true' : '';
    return this.request(
      `/probes/sessions/${sessionId}/clusterings/${schemaName}${qs}`,
      { method: 'DELETE' }
    );
  }

  /**
   * Run a sentence experiment from a predefined sentence set
   * @param request - Sentence experiment request with sentence_set_name
   * @returns Session info with labels and counts
   */
  async runSentenceExperiment(request: SentenceExperimentRequest): Promise<SentenceExperimentResponse> {
    return this.request<SentenceExperimentResponse>('/probes/sentence-experiment', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }
  // --- Lenses (lenses and legacy schemas through one shape; `legacy` picks which) ---

  async listLenses(sessionId: string): Promise<LensSummary[]> {
    return this.request<LensSummary[]>(`/sessions/${sessionId}/lenses`);
  }

  // `outputAxes` groups the output column by those output axes instead of the output category.
  // `keep` is the choice of a narrowed view as the address writes it (APP-38): the flows are then
  // the kept items'; the members and the fingerprint take it in their query.
  async getLensFlows(sessionId: string, name: string, legacy: boolean, outputAxes: string[] = [], keep = ''): Promise<LensFlows> {
    const params = new URLSearchParams({ legacy: String(legacy) });
    if (outputAxes.length) params.set('output_axes', outputAxes.join(','));
    if (keep) params.set('keep', keep);
    return this.request<LensFlows>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/flows?${params}`);
  }

  async getLensExpertFlows(sessionId: string, name: string, legacy: boolean, rank: number,
                           outputAxes: string[] = [], keep = ''): Promise<LensFlows> {
    const params = new URLSearchParams({ legacy: String(legacy), rank: String(rank) });
    if (outputAxes.length) params.set('output_axes', outputAxes.join(','));
    if (keep) params.set('keep', keep);
    return this.request<LensFlows>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/expert-flows?${params}`);
  }

  async getLensMembers(sessionId: string, name: string, legacy: boolean, query: MembersQuery): Promise<LensMembersPage> {
    const params = new URLSearchParams({ legacy: String(legacy) });
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) params.set(key, String(value));
    }
    return this.request<LensMembersPage>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/members?${params}`);
  }

  async getLensFingerprint(sessionId: string, name: string, legacy: boolean, who: Population): Promise<Fingerprint> {
    const params = new URLSearchParams({ legacy: String(legacy) });
    for (const [key, value] of Object.entries(who)) if (value !== undefined) params.set(key, String(value));
    return this.request<Fingerprint>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/fingerprint?${params}`);
  }

  async getLensTrajectory(sessionId: string, name: string, legacy: boolean, reading?: string): Promise<LensTrajectory> {
    const params = new URLSearchParams({ legacy: String(legacy) });
    if (reading) params.set('reading', reading);
    return this.request<LensTrajectory>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/trajectory?${params}`);
  }


  async getLens(sessionId: string, name: string, legacy: boolean): Promise<LensDetail> {
    return this.request<LensDetail>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}?legacy=${legacy}`);
  }

  // --- Building lenses ---

  async getLensOptions(sessionId: string): Promise<LensOptions> {
    return this.request<LensOptions>(`/captures/${sessionId}/lens-options`);
  }

  async getLensMethods(): Promise<LensMethods> {
    return this.request<LensMethods>('/lenses/methods');
  }

  // Starts a build in the background; the job's id comes back at once
  async buildLens(body: LensBuildBody): Promise<{ job_id: string; session_id: string; name: string }> {
    return this.request('/lenses', { method: 'POST', body: JSON.stringify(body) });
  }

  // Fits one layer with the form's settings in the background (DESIGN.md E3)
  async previewLayer(body: PreviewBody): Promise<{ job_id: string; session_id: string; layer: number }> {
    return this.request('/lenses/preview', { method: 'POST', body: JSON.stringify(body) });
  }

  async getPreview(jobId: string): Promise<LayerPreview> {
    return this.request<LayerPreview>(`/lenses/previews/${encodeURIComponent(jobId)}`);
  }

  // A new draft version: the lens's trees cut at another k (one for all, per layer, or a method)
  async newLensVersion(sessionId: string, name: string,
                       body: { k?: number; k_per_layer?: number[]; k_auto?: string }): Promise<LensVersion> {
    return this.request<LensVersion>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/versions`,
      { method: 'POST', body: JSON.stringify(body) });
  }

  // Scores the lens on held-out data, with its k profile, in the background
  async validateLens(sessionId: string, name: string,
                     body: { family_field?: string; n_folds?: number; seeds?: number } = {}): Promise<{ job_id: string }> {
    return this.request(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/validate`,
      { method: 'POST', body: JSON.stringify(body) });
  }

  // Tunes a lens in the background: a search over its reduction's settings and k per layer, then the
  // tuned lens is built and validated (DESIGN.md C4)
  async tuneLens(sessionId: string, name: string, body: TuneBody): Promise<{ job_id: string; session_id: string; source: string; name: string }> {
    return this.request(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/tune`,
      { method: 'POST', body: JSON.stringify(body) });
  }

  async getLensSearch(sessionId: string, name: string): Promise<LensSearch> {
    return this.request<LensSearch>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/search`);
  }

  // Reads a capture through a saved lens that places items in its space, in the background (DESIGN.md B5)
  async readLens(sessionId: string, name: string, body: ReadBody): Promise<{ job_id: string; session_id: string; name: string; key: string }> {
    return this.request(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/readings`,
      { method: 'POST', body: JSON.stringify(body) });
  }

  async getLensReading(sessionId: string, name: string, key: string, version?: string, rank = 1): Promise<LensReading> {
    const params = new URLSearchParams({ key, rank: String(rank) });
    if (version) params.set('version', version);
    return this.request<LensReading>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/readings?${params}`);
  }

  // A lens's expert pipelines, hubs and experts involved; a legacy schema's are worked out when asked
  async getLensRoutes(sessionId: string, name: string, legacy: boolean, version?: string): Promise<LensRoutes> {
    const params = new URLSearchParams({ legacy: String(legacy) });
    if (version) params.set('version', version);
    return this.request<LensRoutes>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/routes?${params}`);
  }

  // What attention brought (LENS-56): for each of a lens's items and layers, the four experts it has and
  // the four it would have without its own attention; 404 when the lens has no record of it
  async getLensBrought(sessionId: string, name: string): Promise<BroughtRecord> {
    return this.request<BroughtRecord>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/brought`);
  }

  // The network of latent space of a lens's version: its cluster pipelines, hubs and meetings, read
  // against the expert pipelines; worked out when asked
  async getLensNetwork(sessionId: string, name: string, legacy: boolean, version?: string): Promise<LensNetwork> {
    const params = new URLSearchParams({ legacy: String(legacy) });
    if (version) params.set('version', version);
    return this.request<LensNetwork>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/network?${params}`);
  }

  async workOutRoutes(sessionId: string, name: string): Promise<{ job_id: string }> {
    return this.request(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/routes`,
      { method: 'POST', body: JSON.stringify({ created_by: 'app' }) });
  }

  async getLensAxes(sessionId: string, name: string, version?: string): Promise<LensAxes> {
    const params = new URLSearchParams();
    if (version) params.set('version', version);
    return this.request<LensAxes>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/axes?${params}`);
  }

  async workOutAxes(sessionId: string, name: string, body: { family_field?: string; whole_families?: boolean } = {}): Promise<{ job_id: string }> {
    return this.request(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/axes`,
      { method: 'POST', body: JSON.stringify({ ...body, created_by: 'app' }) });
  }

  async getLensValidation(sessionId: string, name: string): Promise<Validation> {
    return this.request<Validation>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/validation`);
  }

  // Where the lens and raw space disagree (needs the lens validated)
  async getLensMarks(sessionId: string, name: string): Promise<LensMarks> {
    return this.request<LensMarks>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/marks`);
  }

  // Starts building a mass-mean lens: label A against label B
  async buildMassMean(body: { session_id: string; name: string; label_a: string; label_b: string;
                              token_position?: number; created_by: string }): Promise<{ job_id: string }> {
    return this.request('/lenses/mass-mean', { method: 'POST', body: JSON.stringify(body) });
  }

  // Starts building a lens of designed values: a direction for each value of one designed axis
  async buildDesignedValues(body: DesignedValuesBody): Promise<{ job_id: string }> {
    return this.request('/lenses/designed-values', { method: 'POST', body: JSON.stringify(body) });
  }

  async getDesignedValuesValidation(sessionId: string, name: string): Promise<DesignedValuesValidation> {
    return this.request<DesignedValuesValidation>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/validation`);
  }

  // A capture (the lens's own when none is named) read through a lens of designed values at its site
  async getDesignedValuesReadings(sessionId: string, name: string, target?: string): Promise<DesignedValuesReadings> {
    const params = new URLSearchParams();
    if (target) params.set('target', target);
    return this.request<DesignedValuesReadings>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/readings?${params}`);
  }

  async getMassMeanValidation(sessionId: string, name: string): Promise<MassMeanValidation> {
    return this.request<MassMeanValidation>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/validation`);
  }

  // A capture (the lens's own when none is named) read through a mass-mean lens at its site
  async getMassMeanReadings(sessionId: string, name: string, target?: string): Promise<MassMeanReadings> {
    const params = new URLSearchParams();
    if (target) params.set('target', target);
    return this.request<MassMeanReadings>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/readings?${params}`);
  }

  // Works out what comes with each node (a mass-mean lens: each layer) in the background
  async computeLensDetails(sessionId: string, name: string): Promise<{ job_id: string }> {
    return this.request(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/details`,
      { method: 'POST', body: JSON.stringify({}) });
  }

  // The current version's node details, or a mass-mean lens's layer details (404 until worked out)
  async getLensDetails(sessionId: string, name: string): Promise<LensNodeDetails | MassMeanDetails> {
    return this.request<LensNodeDetails | MassMeanDetails>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/details`);
  }

  // Freezes a version with its keywords
  async saveLensVersion(sessionId: string, name: string, version: string, keywords: string[]): Promise<LensVersion> {
    return this.request<LensVersion>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/save`,
      { method: 'POST', body: JSON.stringify({ version, keywords }) });
  }

  // --- LLM analysis ---

  // Writes cards in the background: these card ids, or a save's plan when none are given
  async startAnalysis(sessionId: string, name: string, cards: string[], budget: number): Promise<{ job_id: string }> {
    return this.request(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/analysis`,
      { method: 'POST', body: JSON.stringify({ cards, budget }) });
  }

  // The current version's cards in brief
  async listCards(sessionId: string, name: string): Promise<{ version: string; cards: { card_id: string; title?: string | null }[] }> {
    return this.request(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/cards`);
  }

  // A card on the current version, with the facts it cites (404 until written)
  async getCard(sessionId: string, name: string, cardId: string): Promise<Card> {
    return this.request<Card>(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/cards/${cardId}`);
  }

  async askQuestion(sessionId: string, name: string, cardId: string, question: string): Promise<{ job_id: string }> {
    return this.request(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/ask`,
      { method: 'POST', body: JSON.stringify({ card_id: cardId, question }) });
  }

  async listQuestions(sessionId: string, name: string, cardId: string): Promise<{ questions: QuestionAnswer[] }> {
    return this.request(`/sessions/${sessionId}/lenses/${encodeURIComponent(name)}/questions?card_id=${cardId}`);
  }

  async getAnalystTests(): Promise<AnalystTests> {
    return this.request<AnalystTests>('/analysts/tests');
  }

  async startAnalystTests(sessionId: string, name: string): Promise<{ job_id: string }> {
    return this.request('/analysts/tests', { method: 'POST', body: JSON.stringify({ session_id: sessionId, name }) });
  }

  // --- The institute (data/institute/layout.yaml, data/institute/roster/) ---

  async getInstituteLayout(): Promise<InstituteLayoutReport> {
    return this.request<InstituteLayoutReport>('/institute/layout');
  }

  async getInstituteRoster(): Promise<RosterReport> {
    return this.request<RosterReport>('/institute/roster');
  }

  async getLabPreset(roomId: string): Promise<LabPreset> {
    return this.request<LabPreset>(`/institute/labs/${encodeURIComponent(roomId)}`);
  }

  // --- Studies (docs/studies/<id>/study.yaml) ---

  async getStudies(): Promise<StudyEntry[]> {
    return this.request<StudyEntry[]>('/studies');
  }

  // One of a study's notes: a markdown file in its findings or its ledger's evidence
  async getStudyNote(studyId: string, path: string): Promise<{ path: string; text: string }> {
    return this.request(`/studies/${encodeURIComponent(studyId)}/notes?path=${encodeURIComponent(path)}`);
  }

  studyShowcaseUrl(studyId: string): string {
    return `${this.baseUrl}/studies/${encodeURIComponent(studyId)}/showcase`;
  }

  // --- The scenario library (data/scenarios/) and the agent's runs, for the simulation rooms ---

  async getScenarioSets(): Promise<SetEntry[]> {
    return this.request<SetEntry[]>('/scenarios');
  }

  // One set: its manifest and, for a staged set, its scenarios with their labels
  async getScenarioSet(setId: string): Promise<SetSheet> {
    return this.request<SetSheet>(`/scenarios/${encodeURIComponent(setId)}`);
  }

  // One scenario's file, with its key, its set's reference and its file's hash
  async getScenario(setId: string, name: string): Promise<ScenarioSheet> {
    return this.request<ScenarioSheet>(`/scenarios/${encodeURIComponent(setId)}/${encodeURIComponent(name)}`);
  }

  // The captures an agent made, newest first, each with the set it played and how it went
  async getAgentRuns(): Promise<RunSummary[]> {
    return this.request<RunSummary[]>('/agent/runs');
  }

  // One run with its results in the order played
  async getAgentRun(sessionId: string): Promise<RunSheet> {
    return this.request<RunSheet>(`/agent/runs/${encodeURIComponent(sessionId)}`);
  }

  // --- The library (data/library/): its map and its pieces, read only ---

  // The map (kinds, fields and their areas) and every piece's card
  async getLibrary(): Promise<Library> {
    return this.request<Library>('/library');
  }

  // One piece: its card and its digest
  async getPiece(pieceId: string): Promise<PieceSheet> {
    return this.request<PieceSheet>(`/library/${encodeURIComponent(pieceId)}`);
  }

  // A piece as text: its own markdown file, its source text, or the text taken from its PDF
  async getPieceText(pieceId: string): Promise<PieceText> {
    return this.request<PieceText>(`/library/${encodeURIComponent(pieceId)}/text`);
  }

  // The piece itself, a PDF or a markdown file, for the browser to show
  pieceFileUrl(pieceId: string): string {
    return `${this.baseUrl}/library/${encodeURIComponent(pieceId)}/file`;
  }

  // --- Background jobs ---

  async listJobs(active = false): Promise<JobView[]> {
    return this.request<JobView[]>(`/jobs${active ? '?active=true' : ''}`);
  }

  async getJob(jobId: string): Promise<JobView> {
    return this.request<JobView>(`/jobs/${jobId}`);
  }

  async cancelJob(jobId: string): Promise<JobView> {
    return this.request<JobView>(`/jobs/${jobId}/cancel`, { method: 'POST' });
  }

  /**
   * List available clustering schemas for a session
   */
  async listClusterings(sessionId: string): Promise<{ clusterings: ClusteringSchema[] }> {
    return this.request(`/probes/sessions/${sessionId}/clusterings`);
  }

  /**
   * Get clustering schema details including reports
   */
  async getClusteringDetails(sessionId: string, schemaName: string): Promise<{
    meta: ClusteringSchema;
    probe_assignments?: Record<string, Record<string, number>>;
    reports?: Record<string, string>;
    element_descriptions?: Record<string, string>;
  }> {
    return this.request(`/probes/sessions/${sessionId}/clusterings/${schemaName}`);
  }
}

// The client of the page in view: a room's page asks through it, and the reads it still has out end
// when the room is left (api/pageScope.ts)
export const apiClient = new ConceptMriApiClient(pageSignal);
// The frame's own client, for what outlasts any one room: the layout, the roster, the labs' presets,
// the pickers, the jump box and the jobs
export const frameClient = new ConceptMriApiClient();
export default apiClient;