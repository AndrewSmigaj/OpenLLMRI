// @vitest-environment jsdom
import '../../test/dom'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button, FoldingPanel, Popover, Slider, Tab, TabList, TabPanel, Tabs, Toggle } from '.'

describe('the control kit', () => {
  it('a button is a button, and lends its look to a link', async () => {
    const pressed = vi.fn()
    render(<><Button onClick={pressed}>Go</Button><Button asChild look="main"><a href="/rooms/x">Open</a></Button></>)
    await userEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(pressed).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Go' }).getAttribute('type')).toBe('button')
    const link = screen.getByRole('link', { name: 'Open' })
    expect(link.getAttribute('href')).toBe('/rooms/x')
    expect(link.className).toContain('bg-accent')
  })

  it('a toggle is a labelled switch, by mouse and by keyboard', async () => {
    function Example() {
      const [on, setOn] = useState(false)
      return <Toggle label="Stripes" checked={on} onCheckedChange={setOn} />
    }
    render(<Example />)
    const toggle = screen.getByRole('switch', { name: 'Stripes' })
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    await userEvent.click(toggle)
    expect(toggle.getAttribute('aria-checked')).toBe('true')
    await userEvent.click(screen.getByText('Stripes')) // the label works it too
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    toggle.focus()
    await userEvent.keyboard(' ')
    expect(toggle.getAttribute('aria-checked')).toBe('true')
  })

  it('a slider moves with the arrow keys and shows its value', async () => {
    function Example() {
      const [k, setK] = useState(5)
      return <Slider label="k" value={k} min={2} max={10} onValueChange={setK} />
    }
    render(<Example />)
    const thumb = screen.getByRole('slider', { name: 'k' })
    expect(thumb.getAttribute('aria-valuenow')).toBe('5')
    thumb.focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(thumb.getAttribute('aria-valuenow')).toBe('7')
    await userEvent.keyboard('{End}')
    expect(thumb.getAttribute('aria-valuenow')).toBe('10')
    expect(screen.getByText('10')).toBeTruthy()
  })

  it('tabs show the chosen panel', async () => {
    render(
      <Tabs defaultValue="members">
        <TabList aria-label="Lower tabs"><Tab value="members">Members</Tab><Tab value="output">Output</Tab></TabList>
        <TabPanel value="members">the sentences</TabPanel>
        <TabPanel value="output">the table</TabPanel>
      </Tabs>,
    )
    expect(screen.getByText('the sentences')).toBeTruthy()
    expect(screen.queryByText('the table')).toBeNull()
    await userEvent.click(screen.getByRole('tab', { name: 'Output' }))
    expect(screen.getByText('the table')).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'Output' }).getAttribute('aria-selected')).toBe('true')
  })

  it('a folding panel folds to its title and opens again', async () => {
    render(<FoldingPanel title="Advanced" actions={<Button>Export</Button>}>the settings</FoldingPanel>)
    const title = screen.getByRole('button', { name: /Advanced/ })
    expect(title.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('the settings')).toBeTruthy()
    await userEvent.click(title)
    expect(title.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByText('the settings')).toBeNull()
    expect(screen.getByRole('button', { name: 'Export' })).toBeTruthy() // actions stay on the title line
  })

  it('a popover opens from its trigger and closes on Escape', async () => {
    render(<Popover trigger={<Button>Jobs</Button>} label="Jobs">two running</Popover>)
    expect(screen.queryByText('two running')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Jobs' }))
    expect(screen.getByText('two running')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByText('two running')).toBeNull()
  })
})
