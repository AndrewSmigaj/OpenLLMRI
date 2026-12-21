// @vitest-environment jsdom
import '../../test/dom'
import { startTransition, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button, FoldingPanel, Popover, Segmented, Slider, Tab, TabList, TabPanel, Tabs, Toggle } from '.'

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

  it("a control shows a change at once while its owner answers late, then the owner's value", async () => {
    const asked: number[] = []
    const answers: (() => void)[] = []
    function Example() {
      const [k, setK] = useState(5)
      const [stripes, setStripes] = useState(false)
      // an owner that answers later, as a value kept in the page's address does
      const late = (set: () => void) => startTransition(async () => {
        await new Promise<void>(answer => { answers.push(answer) })
        startTransition(set)
      })
      return <>
        <Slider label="k" value={k} min={2} max={10} onValueChange={next => { asked.push(next); late(() => setK(next)) }} />
        <Toggle label="Stripes" checked={stripes} onCheckedChange={next => late(() => setStripes(next))} />
        <output>{`the owner has ${k}, ${stripes ? 'on' : 'off'}`}</output>
      </>
    }
    render(<Example />)
    const thumb = screen.getByRole('slider', { name: 'k' })
    thumb.focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowLeft}')
    expect(asked).toEqual([6, 7, 6]) // each step from where the thumb is, not from the owner's 5
    expect(thumb.getAttribute('aria-valuenow')).toBe('6')
    const toggle = screen.getByRole('switch', { name: 'Stripes' })
    await userEvent.click(toggle)
    await userEvent.click(toggle) // on and off again before the owner has answered once
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    expect(screen.getByText('the owner has 5, off')).toBeTruthy()
    await act(async () => { answers.forEach(answer => answer()) })
    expect(screen.getByText('the owner has 6, off')).toBeTruthy()
    expect(thumb.getAttribute('aria-valuenow')).toBe('6')
  })

  it("a control goes back to its owner's value when the owner doesn't take the change", async () => {
    render(<Segmented label="Rank" value={1} choices={[{ value: 1, label: '1' }, { value: 2, label: '2' }]} onChange={() => {}} />)
    await userEvent.click(screen.getByRole('radio', { name: '2' }))
    expect(screen.getByRole('radio', { name: '1' }).getAttribute('aria-checked')).toBe('true')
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

  it('a segmented control holds one choice, by mouse and by the arrow keys', async () => {
    function Example() {
      const [zoom, setZoom] = useState(6)
      return <Segmented label="Layers in view" value={zoom} onChange={setZoom}
        choices={[6, 12, 24].map(n => ({ value: n, label: String(n), name: `${n} layers` }))} />
    }
    render(<Example />)
    const group = screen.getByRole('radiogroup', { name: 'Layers in view' })
    const choice = (n: number) => screen.getByRole('radio', { name: `${n} layers` })
    expect(group).toBeTruthy()
    expect(choice(6).getAttribute('aria-checked')).toBe('true')
    await userEvent.click(choice(24))
    expect(choice(24).getAttribute('aria-checked')).toBe('true')
    expect(choice(6).getAttribute('aria-checked')).toBe('false')
    await userEvent.click(choice(24)) // pressing the chosen one again keeps it
    expect(choice(24).getAttribute('aria-checked')).toBe('true')
    choice(24).focus()
    await userEvent.keyboard('{ArrowLeft}{Enter}')
    expect(choice(12).getAttribute('aria-checked')).toBe('true')
  })

  it('a popover opens from its trigger and closes on Escape', async () => {
    render(<Popover trigger={<Button>Jobs</Button>} label="Jobs">two running</Popover>)
    expect(screen.queryByText('two running')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Jobs' }))
    expect(screen.getByText('two running')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByText('two running')).toBeNull()
  })

  it("a popover's label names its trigger, so two triggers with the same words are told apart", async () => {
    render(<>
      <Popover trigger={<Button>More ▾</Button>} label="More colour settings">the colours</Popover>
      <Popover trigger={<Button>More ▾</Button>} label="More settings of the 3-D view">the scene</Popover>
    </>)
    await userEvent.click(screen.getByRole('button', { name: 'More settings of the 3-D view' }))
    expect(screen.getByRole('dialog', { name: 'More settings of the 3-D view' })).toBeTruthy()
    expect(screen.queryByText('the colours')).toBeNull()
  })
})
