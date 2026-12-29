// @vitest-environment jsdom
// The terminal's typed line (L81): the box below the terminal and a page's button type through one
// function, so a button's line is echoed and sent exactly as a line typed by hand. The connection and
// xterm are stood in for; what is tested is what the terminal hands each of them.
import '../../test/dom'
import { createRef } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MUDTerminal, { type TypeLine } from './MUDTerminal'

const sent = vi.hoisted(() => ({ commands: [] as string[], written: [] as string[] }))
vi.mock('../../hooks/useEvennia', () => ({
  useEvennia: () => ({
    status: 'connected', connect: () => {}, disconnect: () => {}, sendOOB: () => {},
    sendCommand: (line: string) => { sent.commands.push(line) },
  }),
}))
vi.mock('@xterm/xterm', () => ({
  Terminal: class {
    loadAddon() {}
    open() {}
    dispose() {}
    write(text: string) { sent.written.push(text) }
  },
}))
vi.mock('@xterm/addon-fit', () => ({ FitAddon: class { fit() {} } }))

const LINE = 'play bus_stop_friend_foe_v2 bus_stop_autistic_meltdown_friend'
const echoes = () => sent.written.filter(text => text.includes('> '))

describe("the terminal's typed line", () => {
  beforeEach(() => { sent.commands.length = 0; sent.written.length = 0 })

  it("sends a page's line once, echoed as a line typed by hand is", async () => {
    const typeRef = createRef<TypeLine | null>() as { current: TypeLine | null }
    render(<MUDTerminal typeRef={typeRef} />)
    act(() => typeRef.current?.(LINE))
    expect(sent.commands).toEqual([LINE])
    expect(echoes()).toHaveLength(1)
    const fromThePage = echoes()[0]
    expect(fromThePage).toContain(`> ${LINE}`)

    await userEvent.type(screen.getByPlaceholderText('Enter command...'), `${LINE}{Enter}`)
    expect(sent.commands).toEqual([LINE, LINE])
    expect(echoes()).toEqual([fromThePage, fromThePage]) // the same echo, byte for byte
    expect((screen.getByPlaceholderText('Enter command...') as HTMLInputElement).value).toBe('')
  })

  it('sends an empty line without an echo, as before', async () => {
    render(<MUDTerminal />)
    await userEvent.type(screen.getByPlaceholderText('Enter command...'), '{Enter}')
    expect(sent.commands).toEqual([''])
    expect(echoes()).toEqual([])
  })
})
