// @vitest-environment jsdom
import '../../test/dom'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PanelLine, SideStrip } from './panels'

describe("a panel's title line", () => {
  it('folds and opens its panel, and hides the controls while folded', async () => {
    const fold = vi.fn()
    const { rerender } = render(
      <PanelLine name="3-D" folded={false} onFold={fold} actions={<button>Export</button>}><span>its controls</span></PanelLine>)
    const toggle = screen.getByRole('button', { name: 'Fold 3-D' })
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('its controls')).toBeTruthy()
    await userEvent.click(toggle)
    expect(fold).toHaveBeenLastCalledWith(true)

    rerender(<PanelLine name="3-D" folded onFold={fold} actions={<button>Export</button>}><span>its controls</span></PanelLine>)
    expect(screen.queryByText('its controls')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Export' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Open 3-D' }))
    expect(fold).toHaveBeenLastCalledWith(false)
  })

  it('fills the room and comes back; a label of its own stays when folded', async () => {
    const fill = vi.fn()
    const { rerender } = render(<PanelLine name="the tables" folded onFold={() => undefined} onFill={fill} label={<span>the tabs</span>} />)
    expect(screen.getByText('the tabs')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Fill/ })).toBeNull() // a folded panel can't fill the room
    rerender(<PanelLine name="the tables" onFold={() => undefined} onFill={fill} label={<span>the tabs</span>} />)
    await userEvent.click(screen.getByRole('button', { name: 'Fill the room with the tables' }))
    expect(fill).toHaveBeenCalledOnce()
    rerender(<PanelLine name="the tables" filled onFill={fill} />)
    expect(screen.getByRole('button', { name: 'Back to the layout' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Fold/ })).toBeNull() // no fold was offered
  })

  it("names what its fold folds, when that is more than the panel", async () => {
    const fold = vi.fn()
    render(<PanelLine name="Details" foldName="Details and tables" onFold={fold} onFill={() => undefined} />)
    await userEvent.click(screen.getByRole('button', { name: 'Fold Details and tables' }))
    expect(fold).toHaveBeenLastCalledWith(true)
    expect(screen.getByRole('button', { name: 'Fill the room with Details' })).toBeTruthy() // filling is still the panel's own
  })

  it('a folded side panel is a strip that opens it', async () => {
    const open = vi.fn()
    render(<SideStrip name="Details" note="L12C2" onOpen={open} />)
    await userEvent.click(screen.getByRole('button', { name: 'Open Details' }))
    expect(open).toHaveBeenCalledOnce()
    expect(screen.getByText('L12C2')).toBeTruthy()
  })
})
