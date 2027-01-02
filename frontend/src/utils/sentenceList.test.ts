import { describe, expect, it } from 'vitest'
import type { ProbeExample } from '../types/api'
import { captureCount, listedSentences } from './sentenceList'

// only a sentence's id matters to the rule
const sentence = (id: string) => ({ probe_id: id }) as ProbeExample
const CAPTURE = ['a', 'b', 'c', 'd', 'e'].map(sentence)
const ids = (list: ProbeExample[]) => list.map(s => s.probe_id)
const NONE: ReadonlySet<string> = new Set()

describe('the sentences the tables list with nothing picked (APP-40)', () => {
  it("lists the lens's own sentences when the lens was built on part of its capture", () => {
    expect(ids(listedSentences(CAPTURE, new Set(['b', 'd']), null, NONE))).toEqual(['b', 'd'])
  })

  it('lists every sentence when the lens holds them all', () => {
    expect(ids(listedSentences(CAPTURE, new Set(['a', 'b', 'c', 'd', 'e']), null, NONE))).toEqual(['a', 'b', 'c', 'd', 'e'])
  })

  it("keeps the sentences of a step read through the lens beside the lens's own", () => {
    expect(ids(listedSentences(CAPTURE, new Set(['b', 'd']), null, new Set(['e'])))).toEqual(['b', 'd', 'e'])
  })

  it('holds the kept items in a narrowed view, as before: the kept ones of the lens and of a read step', () => {
    expect(ids(listedSentences(CAPTURE, new Set(['a', 'b', 'd']), new Set(['b']), new Set(['e'])))).toEqual(['b', 'e'])
    expect(ids(listedSentences(CAPTURE, new Set(['a', 'b', 'd']), new Set(), NONE))).toEqual([])
  })

  it("lists every sentence while the lens's items are not known, as before", () => {
    expect(listedSentences(CAPTURE, null, null, NONE)).toBe(CAPTURE)
  })
})

describe("the count beside the list's own", () => {
  it("is the capture's, when the lens holds fewer sentences than its capture", () => {
    expect(captureCount(100, 499, false)).toBe(499)
  })

  it('is left out when the lens holds every sentence, as before', () => {
    expect(captureCount(499, 499, false)).toBeUndefined()
  })

  it('is left out in a narrowed view, which says what it holds on its own line', () => {
    expect(captureCount(40, 499, true)).toBeUndefined()
  })
})
