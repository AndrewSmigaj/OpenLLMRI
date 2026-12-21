import { describe, expect, it } from 'vitest'
import { chartsFolded, foldPatch, shownFolds, stackFolded } from './readingFolds'

const OPEN = { fold: [], d3: true }

describe("folding the observatory's panels", () => {
  it('folds and opens each panel in the address', () => {
    expect(foldPatch(OPEN, 'experts', true)).toEqual({ fold: ['experts'], d3: true })
    expect(foldPatch({ fold: ['experts'], d3: true }, 'side', true)).toEqual({ fold: ['experts', 'side'], d3: true })
    expect(foldPatch({ fold: ['experts', 'side'], d3: true }, 'experts', false)).toEqual({ fold: ['side'], d3: true })
    expect(foldPatch(OPEN, 'd3', true)).toEqual({ fold: [], d3: false }) // the 3-D view keeps its own key
    expect(foldPatch({ fold: [], d3: false }, 'd3', false)).toEqual(OPEN)
  })

  it('folds both charts at once when their panel is dragged shut', () => {
    const shut = foldPatch(OPEN, 'charts', true)
    expect(shut.fold).toEqual(['clusters', 'experts'])
    expect(chartsFolded(shut)).toBe(true)
    expect(chartsFolded({ fold: ['clusters'], d3: true })).toBe(false)
    expect(foldPatch(shut, 'charts', false)).toEqual(OPEN)
  })

  it('keeps one panel of the stack open: the charts, or the tables when the charts were what folded', () => {
    const tablesOnly = { fold: ['clusters', 'experts'] as const, d3: false }
    expect(foldPatch({ ...tablesOnly, fold: [...tablesOnly.fold] }, 'lower', true)).toEqual({ fold: ['lower'], d3: false })
    const chartOnly = { fold: ['experts' as const, 'lower' as const], d3: false }
    expect(foldPatch(chartOnly, 'clusters', true)).toEqual({ fold: ['clusters', 'experts'], d3: false })
    const spaceOnly = { fold: ['clusters' as const, 'experts' as const, 'lower' as const], d3: true }
    expect(foldPatch(spaceOnly, 'd3', true)).toEqual({ fold: ['lower'], d3: false })
    expect(stackFolded({ fold: ['clusters', 'experts', 'lower'], d3: false })).toBe(true)
    expect(stackFolded({ fold: ['clusters', 'experts', 'lower', 'side'], d3: true })).toBe(false)
  })

  it('shows the charts when an address folds the whole stack, and leaves any other address alone', () => {
    expect(shownFolds({ fold: ['clusters', 'experts', 'lower', 'side'], d3: false })).toEqual({ fold: ['lower', 'side'], d3: false })
    expect(shownFolds({ fold: ['clusters', 'experts', 'lower'], d3: true })).toEqual({ fold: ['clusters', 'experts', 'lower'], d3: true })
  })

  it('folds the details panel without touching the stack', () => {
    expect(foldPatch({ fold: ['clusters', 'experts'], d3: false }, 'side', true)).toEqual({ fold: ['clusters', 'experts', 'side'], d3: false })
  })
})
