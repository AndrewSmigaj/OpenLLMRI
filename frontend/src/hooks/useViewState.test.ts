// @vitest-environment jsdom
import '../test/dom'
import { describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { DEFAULT_VIEW, parseView, readFolds, readOpen, useViewState, viewQuery } from './useViewState'

const parse = (query: string) => parseView(new URLSearchParams(query))

describe('the view state in the address', () => {
  it('keeps only what differs from the defaults', () => {
    expect(viewQuery(DEFAULT_VIEW).toString()).toBe('')
    expect(viewQuery({ ...DEFAULT_VIEW, session: 's1', lens: 'tank', zoom: 12, d3: false }).toString())
      .toBe('session=s1&lens=tank&zoom=12&d3=0')
  })

  it('reads back what it wrote', () => {
    const view = { ...DEFAULT_VIEW, session: 's1', lens: 'tank', legacy: true, layer: 5, rank: 0, top: null, sel: 'L3C2>L4C1',
      step: 1, tab: 'routes' as const, fill: 'side' as const, fold: ['experts' as const, 'lower' as const] }
    expect(parse(viewQuery(view).toString())).toEqual(view)
  })

  it("keeps the attention row's lens: none while the row is folded", () => {
    expect(parse('').attn).toBe('')
    const view = { ...DEFAULT_VIEW, session: 's1', lens: 'tank', attn: 'tank-attention', sel: 'L3A2>L4A0' }
    expect(viewQuery(view).toString()).toBe('session=s1&lens=tank&attn=tank-attention&sel=L3A2%3EL4A0')
    expect(parse(viewQuery(view).toString())).toEqual(view)
  })

  it('names the folded panels in a fixed order, and drops what is no panel', () => {
    expect(viewQuery({ ...DEFAULT_VIEW, fold: ['experts', 'side'] }).toString()).toBe('fold=experts+side')
    expect(parse('fold=side+clusters').fold).toEqual(['clusters', 'side'])
    expect(parse('fold=side,side,attic').fold).toEqual(['side'])
    expect(parse('').fold).toEqual([])
    expect(readFolds(['lower', 7, 'experts'])).toEqual(['experts', 'lower']) // a command's list
    expect(readFolds(null)).toEqual([])
  })

  it("names the workshop's open panels in the bench's order, and drops what is no panel", () => {
    expect(viewQuery({ ...DEFAULT_VIEW, open: ['validation', 'versions'] }).toString()).toBe('open=validation+versions')
    expect(parse('open=versions+validation').open).toEqual(['validation', 'versions'])
    expect(parse('open=axes,axes,cellar').open).toEqual(['axes'])
    expect(parse('').open).toEqual([])
    expect(readOpen(['report', 7, 'compare'])).toEqual(['compare', 'report']) // a command's list
    expect(readOpen(null)).toEqual([])
    const view = { ...DEFAULT_VIEW, session: 's1', lens: 'tank', open: ['build' as const, 'preview' as const, 'tune' as const] }
    expect(parse(viewQuery(view).toString())).toEqual(view)
  })

  it('opens the new-lens panel on one form: of its two ids the first named wins', () => {
    expect(readOpen('massmean build')).toEqual(['massmean'])
    expect(readOpen(['build', 'massmean', 'compare'])).toEqual(['build', 'compare'])
  })

  it('keeps the form for designed values among them: of the three ids the first named wins', () => {
    expect(readOpen('values results')).toEqual(['values', 'results'])
    expect(readOpen('values build massmean')).toEqual(['values'])
    expect(readOpen(['massmean', 'values', 'compare'])).toEqual(['massmean', 'compare'])
    expect(parse('open=values+preview').open).toEqual(['values', 'preview']) // the address as written; the page folds the preview with its form
  })
})

describe('changing the view', () => {
  it('composes two changes made before the page has drawn the first', () => {
    window.history.replaceState(null, '', '/rooms/observatory?session=s1&lens=tank')
    const { result } = renderHook(() => useViewState(), { wrapper: BrowserRouter })
    const [, update] = result.current
    act(() => {
      update({ d3: false })
      // worked out from the address as it is now, not from the view this render saw
      update(current => ({ fold: [...current.fold, 'lower'] }))
      update(current => ({ fold: [...current.fold, 'side'] }), { replace: true })
    })
    expect(window.location.search).toBe('?session=s1&lens=tank&d3=0&fold=lower+side')
    expect(result.current[0]).toMatchObject({ session: 's1', d3: false, fold: ['lower', 'side'] })
  })
})
