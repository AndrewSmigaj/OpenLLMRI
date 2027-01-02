// The page in view, as the app's client knows it [APP-42]. A room's page asks the backend through
// `apiClient` (api/client.ts), whose reads carry this signal. The shell calls `leavePage` when the
// room shown changes: the reads that page still has out end there, so the next room's reads don't
// wait behind them, and a new scope opens for the next page.
let scope = new AbortController()

export const pageSignal = (): AbortSignal => scope.signal

export function leavePage(): void {
  scope.abort()
  scope = new AbortController()
}
