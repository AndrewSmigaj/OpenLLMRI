// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { stepLabelOf, stepsOf } from '../hooks/useReadingData'
import { frameNoteOf } from '../hooks/useReadingSpace'
import { DEFAULT_VIEW } from '../hooks/useViewState'
import type { ProbeExample } from '../types/api'
import type { LensTrajectory } from '../types/lens'
import type { LensFlowsState } from '../hooks/useLensFlows'
import { exportFlows, flowsFigure, flowsFileName, recipeFor, trajectoriesFileName } from './readingExport'
import { nameOf, ordinal, reportTitle } from './readingNames'

const VIEW = { ...DEFAULT_VIEW, session: 'session_1', lens: 'tank-k5', rank: 2 }
const sentence = (extra: Partial<ProbeExample>) => ({ probe_id: 'p', ...extra }) as ProbeExample

describe("the observatory's names and exports", () => {
  it('names a selection and its report', () => {
    expect(nameOf({ kind: 'node', id: 'L12C2' })).toBe('L12C2')
    expect(nameOf({ kind: 'link', source: 'L3C1', target: 'L4C0' })).toBe('L3C1 → L4C0')
    expect(nameOf({ kind: 'pipe', id: 'P1' })).toBe('pipeline P1')
    expect(nameOf({ kind: 'pipe', id: 'CP2' })).toBe('cluster pipeline CP2')
    expect(nameOf({ kind: 'probe', probeId: 'p1' })).toBe('')
    expect(nameOf(null)).toBe('')
    expect(reportTitle('lens', '')).toBe('Report on this lens')
    expect(reportTitle('routes', '')).toBe('Report on the expert network')
    expect(reportTitle('network', '')).toBe('Report on the network of latent space')
    expect(reportTitle('node-L12C2', 'L12C2')).toBe('Report on L12C2')
    expect([1, 2, 3, 4, 11, 12, 13, 21, 91, 100, 112].map(ordinal).join(' ')).toBe('1st 2nd 3rd 4th 11th 12th 13th 21st 91st 100th 112th')
  })

  it("names a figure's file by its capture, lens and what it shows", () => {
    expect(flowsFileName(VIEW, 'cluster')).toBe('session_1_tank-k5_clusters')
    expect(flowsFileName(VIEW, 'expert')).toBe('session_1_tank-k5_experts_rank2')
    expect(flowsFigure('expert', 2)).toBe('expert flows at rank 2, all layers')
    expect(flowsFigure('cluster', 2)).toBe('cluster flows, all layers')
    expect(trajectoriesFileName(VIEW, [3, 4, 5, 6])).toBe('session_1_tank-k5_trajectories_L3-6')
  })

  it("names the attention row's figure by both lenses, and puts both recipes in what it exports", () => {
    const view = { ...VIEW, attn: 'tank-k5-attention' }
    expect(flowsFileName(view, 'attention')).toBe('session_1_tank-k5_attention_tank-k5-attention')
    expect(flowsFigure('attention', 2, view.attn)).toBe("cluster flows of tank-k5-attention, a lens on attention's write for the same items, all layers")
    const colours = { input: { axis: 'label', values: ['a', 'b'], gradient: 'red-blue' as const }, output: null, stripes: false, shapeAxisId: 'none' }
    const state = { flows: { recipe: { name: 'tank-k5-attention', source: 'attention_write' } }, routes: { nodes: [], links: [] }, loading: false, error: null } as unknown as LensFlowsState
    const saved: Blob[] = []
    const url = { made: URL.createObjectURL, dropped: URL.revokeObjectURL }
    URL.createObjectURL = (blob: Blob | MediaSource) => { saved.push(blob as Blob); return 'blob:x' }
    URL.revokeObjectURL = () => undefined
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    vi.useFakeTimers()
    exportFlows(view, colours, 'attention', state, 'json', null, { name: 'tank-k5', source: 'residual_stream' })
    vi.runAllTimers() // the download lets its address go a moment later
    vi.useRealTimers()
    URL.createObjectURL = url.made
    URL.revokeObjectURL = url.dropped
    click.mockRestore()
    expect(saved).toHaveLength(1)
    const read = new Promise<string>(resolve => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.readAsText(saved[0])
    })
    return read.then(text => {
      const { recipe } = JSON.parse(text)
      expect(recipe.lens).toEqual({ name: 'tank-k5', source: 'residual_stream' }) // the lens in view
      expect(recipe.attention_lens).toEqual({ name: 'tank-k5-attention', source: 'attention_write' }) // the lens drawn
      expect(recipe.view.attn).toBe('tank-k5-attention')
      expect(recipe.figure).toMatch(/^cluster flows of tank-k5-attention/)
    })
  })

  it("puts the view, the colours and the lens's own recipe in a figure's recipe", () => {
    const colours = { input: { axis: 'label', values: ['a', 'b'], gradient: 'red-blue' as const }, output: null, stripes: true, shapeAxisId: 'none' }
    const recipe = recipeFor(VIEW, colours, 'cluster flows, all layers', { k: 5 })
    expect(recipe).toMatchObject({ app: 'OpenLLMRI', figure: 'cluster flows, all layers', view: VIEW, lens: { k: 5 },
      colours: { input: colours.input, output: null, stripes: true, shape: 'none' } })
    expect(recipeFor(VIEW, colours, 'x', undefined).lens).toBeNull()
  })

  it("reads a capture's steps and what to call them", () => {
    const run = [sentence({ step: 1 }), sentence({ step: 0 }), sentence({ step: 1 }), sentence({})]
    expect(stepsOf(run)).toEqual([0, 1])
    expect(stepLabelOf(run)).toBe('Step')
    expect(stepLabelOf([sentence({ step: 0, turn_id: 3 })])).toBe('Tick')
    expect(stepsOf([sentence({})])).toEqual([])
  })

  it('says what the 3-D positions are', () => {
    const data = { fit: 'lens', layers: [0, 1, 2, 3], share: [0.94, 0.96, 0.98, 0.5] } as unknown as LensTrajectory
    expect(frameNoteOf(data, [0, 1, 2])).toContain('(94–98% of the variance)')
    expect(frameNoteOf({ ...data, fit: 'separate' } as LensTrajectory, [0])).toContain("the schema's own 3-D fit")
    expect(frameNoteOf(null, [0, 1])).toContain("the lens's own space")
    // three dimensions or fewer are drawn as they are: no "three main directions (100–100% of the variance)"
    const whole = { fit: 'lens', layers: [0, 1, 2], share: [1, 1, 0.9] } as unknown as LensTrajectory
    expect(frameNoteOf(whole, [0, 1])).toBe("the lens's own space as it is (three dimensions or fewer); each layer lined up with the one before")
    expect(frameNoteOf(whole, [0, 1, 2])).toContain('three main directions (90–100% of the variance)')
  })
})
