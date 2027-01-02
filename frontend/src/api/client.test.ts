// The app's client and the page it serves [APP-42]. A read asked by a room's page ends when that
// room is left, so the next room's reads don't wait behind it; a write is never ended, and neither
// are the frame's own reads (the layout, the pickers, the jobs), which last as long as the app.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiClient, frameClient } from './client'
import { leavePage, pageSignal } from './pageScope'

// What the client asked the backend, each still to be answered
interface Asked { url: string; method: string; answer: (body: unknown) => void }
let asked: Asked[]

beforeEach(() => {
  asked = []
  vi.stubGlobal('fetch', vi.fn((url: string, init: RequestInit) => new Promise<Response>((resolve, reject) => {
    const signal = init.signal!
    const ended = () => reject(new DOMException('The operation was aborted.', 'AbortError'))
    if (signal.aborted) { ended(); return }
    signal.addEventListener('abort', ended)
    asked.push({ url, method: init.method ?? 'GET', answer: body => resolve(new Response(JSON.stringify(body), { status: 200 })) })
  })))
})
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); vi.restoreAllMocks() })

// How a request ended: with the backend's answer, or with the client's error
const outcome = (request: Promise<unknown>) =>
  request.then(value => ({ value, error: null }), error => ({ value: null, error: error as ApiError }))

describe('a read asked by the page in view', () => {
  it('ends when the room is left, and says that the room was left, not that the backend was slow', async () => {
    const read = outcome(apiClient.listSessions())
    expect(asked).toHaveLength(1)
    leavePage()
    const { error } = await read
    expect(error).toBeInstanceOf(ApiError)
    expect(error!.message).toMatch(/room was left/)
    expect(error!.message).not.toMatch(/timed out/)
  })

  it('is not ended by a leaving that came before it was asked', async () => {
    leavePage()
    const read = outcome(apiClient.listSessions())
    asked[0].answer([])
    expect(await read).toEqual({ value: [], error: null })
  })

  it("still ends at its own time limit, in the timeout's words", async () => {
    vi.useFakeTimers()
    const read = outcome(apiClient.listSessions())
    await vi.advanceTimersByTimeAsync(300_000)
    const { error } = await read
    expect(error!.message).toMatch(/timed out/)
    expect(error!.message).not.toMatch(/room was left/)
  })

  it('stops listening to its page once it has come', async () => {
    const forgotten = vi.spyOn(pageSignal(), 'removeEventListener')
    const read = outcome(apiClient.listSessions())
    asked[0].answer([])
    await read
    expect(forgotten).toHaveBeenCalledWith('abort', expect.any(Function))
  })
})

describe('what leaving a room does not end', () => {
  it('a write: the job is cancelled, the version saved, whatever room is shown when the answer comes', async () => {
    const write = outcome(apiClient.cancelJob('job_1'))
    expect(asked[0].method).toBe('POST')
    leavePage()
    asked[0].answer({ id: 'job_1', state: 'cancelled' })
    expect(await write).toEqual({ value: { id: 'job_1', state: 'cancelled' }, error: null })
  })

  it("the frame's own reads", async () => {
    const read = outcome(frameClient.listSessions())
    leavePage()
    asked[0].answer([])
    expect(await read).toEqual({ value: [], error: null })
  })
})
