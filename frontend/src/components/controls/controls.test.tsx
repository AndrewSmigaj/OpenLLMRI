// @vitest-environment jsdom
import '../../test/dom'
import { startTransition, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button, FoldingPanel, NumberSlider, Popover, Segmented, Slider, Tab, TabList, TabPanel, Tabs, Toggle, ValueChips } from '.'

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

  it('a slider with a number to type moves by the arrow keys and takes a typed number', async () => {
    const committed: number[] = []
    function Example() {
      const [n, setN] = useState(15)
      return <NumberSlider label="Neighbours" value={n} min={2} max={200} onValueChange={setN} onValueCommit={v => committed.push(v)} />
    }
    render(<Example />)
    const thumb = screen.getByRole('slider', { name: 'Neighbours' })
    const box = screen.getByRole('textbox', { name: 'Neighbours, typed' }) as HTMLInputElement
    expect(box.value).toBe('15')
    thumb.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(box.value).toBe('16') // the box reads the slider
    await userEvent.clear(box)
    await userEvent.type(box, '50{Enter}')
    expect(thumb.getAttribute('aria-valuenow')).toBe('50') // and the slider follows the box
    expect(box.value).toBe('50')
    expect(committed.at(-1)).toBe(50)
    await userEvent.clear(box)
    await userEvent.type(box, '7.6')
    await userEvent.tab() // leaving the box takes the number too, as a whole one here
    expect(thumb.getAttribute('aria-valuenow')).toBe('8')
  })

  it('a slider with stops moves along them, and a typed number may sit between two', async () => {
    const stops = [2, 3, 4, 5, 10, 15, 20, 30, 50, 100, 200]
    function Example() {
      const [n, setN] = useState(15)
      return <NumberSlider label="Neighbours" value={n} min={2} max={200} stops={stops} onValueChange={setN} />
    }
    render(<Example />)
    const thumb = screen.getByRole('slider', { name: 'Neighbours' })
    const box = screen.getByRole('textbox', { name: 'Neighbours, typed' }) as HTMLInputElement
    expect(thumb.getAttribute('aria-valuetext')).toBe('15') // read as its value, wherever it sits on the track
    thumb.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(box.value).toBe('20')
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(box.value).toBe('10')
    await userEvent.clear(box)
    await userEvent.type(box, '33{Enter}')
    expect(box.value).toBe('33') // kept as typed
    expect(thumb.getAttribute('aria-valuetext')).toBe('30') // the thumb rests at the nearest stop
    thumb.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(box.value).toBe('50')
    await userEvent.keyboard('{End}')
    expect(box.value).toBe('200')
  })

  it('a typed number stays inside the range, and a text that is not a number is dropped', async () => {
    const asked: number[] = []
    function Example() {
      const [d, setD] = useState(0.1)
      return <NumberSlider label="Min. distance" value={d} min={0} max={0.99} step={0.05} onValueChange={v => { asked.push(v); setD(v) }} />
    }
    render(<Example />)
    const box = screen.getByRole('textbox', { name: 'Min. distance, typed' }) as HTMLInputElement
    const type = async (text: string) => { await userEvent.clear(box); await userEvent.type(box, text) }
    await type('0.12{Enter}')
    expect(box.value).toBe('0.12') // between the slider's steps
    await type('5{Enter}')
    expect(box.value).toBe('0.99') // above the range
    await type('-3{Enter}')
    expect(box.value).toBe('0') // below it
    await type('0.123456{Enter}')
    expect(box.value).toBe('0.12') // at the step's precision
    await type('lots{Enter}')
    expect(box.value).toBe('0.12') // not a number: the value stays
    await type('0.5{Escape}')
    expect(box.value).toBe('0.12') // given up
    await userEvent.clear(box)
    await userEvent.tab()
    expect(box.value).toBe('0.12') // emptied and left: the value stays
    expect(asked).toEqual([0.12, 0.99, 0, 0.12])
  })

  it('values switch on and off, by mouse and by keyboard', async () => {
    function Example() {
      const [on, setOn] = useState([5, 15, 50])
      return <><ValueChips label="Neighbours" choices={[5, 15, 30, 50, 100]} value={on} onChange={setOn} /><output>{on.join(' ')}</output></>
    }
    render(<Example />)
    expect(screen.getByRole('group', { name: 'Neighbours' })).toBeTruthy()
    const chip = (n: number) => screen.getByRole('button', { name: String(n) })
    expect([5, 15, 30, 50, 100].map(n => chip(n).getAttribute('aria-pressed'))).toEqual(['true', 'true', 'false', 'true', 'false'])
    await userEvent.click(chip(15))
    expect(chip(15).getAttribute('aria-pressed')).toBe('false')
    await userEvent.click(chip(100))
    expect(screen.getByText('5 50 100')).toBeTruthy() // the owner hears the values on, in the row's order
    chip(5).focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight} ') // along the row to 30, and Space switches it
    expect(chip(30).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('5 30 50 100')).toBeTruthy()
  })

  it('a value the row does not hold is added from its box, and one its owner cannot take stays marked', async () => {
    function Example() {
      const [on, setOn] = useState([5, 15])
      const choices = [...new Set([5, 15, 50, ...on])].sort((a, b) => a - b)
      return <>
        <ValueChips label="Neighbours" choices={choices} value={on} onChange={next => setOn([...next].sort((a, b) => a - b))}
          add={{ label: 'Add a neighbours value', parse: text => (/^\d+$/.test(text) && Number(text) >= 2 && Number(text) <= 200 ? Number(text) : null) }} />
        <output>{on.join(' ')}</output>
      </>
    }
    render(<Example />)
    const box = screen.getByRole('textbox', { name: 'Add a neighbours value' }) as HTMLInputElement
    await userEvent.type(box, '8{Enter}')
    expect(screen.getByText('5 8 15')).toBeTruthy()
    expect(screen.getByRole('button', { name: '8' }).getAttribute('aria-pressed')).toBe('true')
    expect(box.value).toBe('')
    await userEvent.type(box, '50{Enter}') // a value of the row that is off: switched on, not added twice
    expect(screen.getByText('5 8 15 50')).toBeTruthy()
    await userEvent.type(box, '15{Enter}') // one already on: nothing changes
    expect(screen.getByText('5 8 15 50')).toBeTruthy()
    await userEvent.type(box, '900{Enter}')
    expect(box.getAttribute('aria-invalid')).toBe('true') // out of range: kept in the box, marked
    expect(box.value).toBe('900')
    expect(screen.getByText('5 8 15 50')).toBeTruthy()
    await userEvent.type(box, '{Backspace}')
    expect(box.getAttribute('aria-invalid')).toBeNull() // typing again clears the mark
    await userEvent.clear(box)
    await userEvent.type(box, '30')
    await userEvent.tab() // leaving the box adds too
    expect(screen.getByText('5 8 15 30 50')).toBeTruthy()
  })

  it('values with names switch the same way, with no box to add one', async () => {
    function Example() {
      const [on, setOn] = useState<string[]>(['euclidean'])
      return <ValueChips label="Metrics" choices={['euclidean', 'cosine', 'manhattan']} value={on} onChange={setOn} />
    }
    render(<Example />)
    await userEvent.click(screen.getByRole('button', { name: 'cosine' }))
    expect(screen.getByRole('button', { name: 'cosine' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.queryByRole('textbox')).toBeNull()
  })
})
