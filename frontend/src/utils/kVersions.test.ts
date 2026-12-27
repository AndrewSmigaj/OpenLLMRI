import { describe, expect, it } from 'vitest'
import type { KSuggestion } from '../types/lens'
import { HELD_OUT_BEST, changedLayers, kByMethod, keywordsOf, setLayerK, suggestionRows, takeRow } from './kVersions'

const s = (elbow: number, silhouette: number, levels: number[]) => ({ elbow, silhouette, levels }) as KSuggestion
const SUGGESTIONS = { 0: s(2, 3, [2, 6]), 1: s(2, 5, []) } // layer 2 has none
const LAYERS = [0, 1, 2]

describe("a built lens's k per layer", () => {
  it('reads a k from each method: the finest clear level, else the silhouette', () => {
    expect(kByMethod(s(2, 3, [2, 6]), 'levels')).toBe(6)
    expect(kByMethod(s(2, 5, []), 'levels')).toBe(5)
    expect([kByMethod(s(2, 5, []), 'elbow'), kByMethod(s(2, 5, []), 'silhouette')]).toEqual([2, 5])
  })

  it("lists each method's suggestions per layer, and the held-out best once validated", () => {
    const rows = suggestionRows(LAYERS, SUGGESTIONS, null)
    expect(rows.map(r => r.id)).toEqual(['elbow', 'silhouette', 'levels'])
    expect(rows[2].shown).toEqual(['2 6', '–', ''])
    expect(rows[2].picks).toEqual([6, 5, undefined])
    const validated = suggestionRows(LAYERS, SUGGESTIONS, { 0: 8, 2: 4 })
    expect(validated[3]).toMatchObject({ id: HELD_OUT_BEST, shown: ['8', '', '4'], picks: [8, undefined, 4] })
    expect(validated[3].title).toContain('selection-biased')
  })

  it("takes a whole row, keeping a layer's own k where the row has none", () => {
    const [elbow, , levels] = suggestionRows(LAYERS, SUGGESTIONS, null)
    expect(takeRow([5, 5, 5], elbow)).toEqual([2, 2, 5])
    expect(takeRow([5, 5, 7], levels)).toEqual([6, 5, 7])
  })

  it('sets one layer, and knows which layers differ from the version', () => {
    expect(setLayerK([5, 5, 5], 1, 8)).toEqual([5, 8, 5])
    expect(setLayerK([5, 5, 5], 0, 0)).toEqual([1, 5, 5])
    expect(setLayerK([5, 5, 5], 2, Number.NaN)).toEqual([5, 5, 1])
    expect(changedLayers([5, 8, 5], [5, 5, 5])).toEqual([1])
    expect(changedLayers([5, 5], [5, 5])).toEqual([])
    expect(changedLayers([5, 5], null)).toEqual([0, 1])
  })

  it("reads a save's keywords", () => {
    expect(keywordsOf(' tank,  polysemy ,,')).toEqual(['tank', 'polysemy'])
    expect(keywordsOf('')).toEqual([])
  })
})
