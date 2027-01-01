// @vitest-environment jsdom
// The app's one connection to the MUD (MUD-11). A socket's own "closed" event comes a moment after it
// is closed, so it can arrive once a newer socket has taken its place: on the development server
// every page mounts its parts twice (a connect, a disconnect and a connect at once), and the same
// follows any reconnection made by hand. The old socket's late event must not act on the new one:
// one connection stays open, commands keep reaching it, and nothing reconnects. Whether a fresh page
// in the browser leaves one connection open is the walk's to check (docs/testing/walks/institute.js).
import '../test/dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useEvennia } from './useEvennia'

/** A stand-in for the browser's socket: it opens and closes when the test says so, as the network would. */
class StandInSocket {
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSING = 2
  static readonly CLOSED = 3
  static made: StandInSocket[] = []

  readonly url: string
  readyState = StandInSocket.CONNECTING
  sent: string[] = []
  onopen: (() => void) | null = null
  onmessage: ((event: { data: string }) => void) | null = null
  onclose: (() => void) | null = null
  onerror: (() => void) | null = null

  constructor(url: string) { this.url = url; StandInSocket.made.push(this) }
  send(data: string) { this.sent.push(data) }
  /** the page asks to close: the "closed" event comes later, with `closed()` */
  close() { if (this.readyState < StandInSocket.CLOSING) this.readyState = StandInSocket.CLOSING }
  /** the network says it is open */
  opened() { this.readyState = StandInSocket.OPEN; this.onopen?.() }
  /** the "closed" event arrives, asked for by the page or not */
  closed() { this.readyState = StandInSocket.CLOSED; this.onclose?.() }
  get live() { return this.readyState === StandInSocket.CONNECTING || this.readyState === StandInSocket.OPEN }
}

const sockets = () => StandInSocket.made
const live = () => sockets().filter(socket => socket.live)
const texts = (socket: StandInSocket) => socket.sent.map(line => JSON.parse(line)).filter(([name]) => name === 'text')

beforeEach(() => {
  StandInSocket.made = []
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', StandInSocket)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('useEvennia', () => {
  it('keeps one connection when an older socket\'s close arrives after a new one was opened', () => {
    const { result } = renderHook(() => useEvennia({ url: 'ws://mud.test' }))
    // what a page mounted twice does: connect, disconnect, connect, before any event has come
    act(() => { result.current.connect(); result.current.disconnect(); result.current.connect() })
    const [first, second] = sockets()
    act(() => { second.opened() })
    act(() => { first.closed() }) // the first socket's close, late
    act(() => { vi.advanceTimersByTime(60_000) })

    expect(sockets()).toHaveLength(2) // no third socket a second later
    expect(live()).toEqual([second])
    expect(result.current.status).toBe('connected')
    act(() => { result.current.sendCommand('look') })
    expect(texts(second)).toEqual([['text', ['look'], {}]]) // the command reaches the socket that is open
  })

  it('reconnects once, after a second, when the socket in use closes by itself', () => {
    const { result } = renderHook(() => useEvennia({ url: 'ws://mud.test' }))
    act(() => { result.current.connect() })
    act(() => { sockets()[0].opened() })
    act(() => { sockets()[0].closed() }) // the MUD went away
    expect(result.current.status).toBe('reconnecting')
    act(() => { vi.advanceTimersByTime(999) })
    expect(sockets()).toHaveLength(1)
    act(() => { vi.advanceTimersByTime(1) })
    expect(sockets()).toHaveLength(2)
    expect(live()).toEqual([sockets()[1]])
  })

  it('stays disconnected after a disconnect, whenever the close arrives', () => {
    const { result } = renderHook(() => useEvennia({ url: 'ws://mud.test' }))
    act(() => { result.current.connect() })
    act(() => { sockets()[0].opened() })
    act(() => { result.current.disconnect() })
    act(() => { sockets()[0].closed() })
    act(() => { vi.advanceTimersByTime(60_000) })
    expect(sockets()).toHaveLength(1)
    expect(live()).toEqual([])
    expect(result.current.status).toBe('disconnected')
  })

  it('hands on the text of the socket in use, and not what a replaced socket still says', () => {
    const heard: string[] = []
    const { result } = renderHook(() => useEvennia({ url: 'ws://mud.test', onText: text => heard.push(text) }))
    act(() => { result.current.connect(); result.current.disconnect(); result.current.connect() })
    const [first, second] = sockets()
    act(() => { second.opened() })
    act(() => {
      first.onmessage?.({ data: JSON.stringify(['text', ['from the replaced socket'], {}]) })
      second.onmessage?.({ data: JSON.stringify(['text', ['from the socket in use'], {}]) })
    })
    expect(heard).toEqual(['from the socket in use'])
  })
})
