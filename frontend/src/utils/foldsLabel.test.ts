// The folds' line: the families named by their own field, in the three foldings the backend makes.
import { describe, expect, it } from 'vitest'
import type { Folding } from '../types/lens'
import { foldsBrief, foldsCount, foldsLabel } from './foldsLabel'

const STRATIFIED: Folding = { kind: 'stratified, identical texts kept together', n_folds: 5, weaker: true }
const BY_ORDER: Folding = { kind: 'scene families', n_folds: 12, weaker: false, field: 'order', whole: true, merged_from: 41 }
const GROUPED: Folding = { kind: 'whole scene families, grouped (a family holds more than one label)', n_folds: 5, weaker: false,
  field: 'domain', whole: true, balance: { classes: ['a', 'b'], overall: [0.5, 0.5], held_out: [], training: [],
    worst_held_out_gap: 0.04, worst_training_gap: 0.01 } as unknown as Folding['balance'] }

describe('how a validation folds are named', () => {
  it('names the families by their field, never by "scene" when the field is another', () => {
    expect(foldsLabel(BY_ORDER)).toBe('whole families by "order", 12 folds (merged from 41)')
    expect(foldsLabel(BY_ORDER)).not.toContain('scene')
    expect(foldsLabel({ ...BY_ORDER, field: 'scene', merged_from: undefined })).toBe('whole families by "scene", 12 folds')
    expect(foldsLabel({ ...BY_ORDER, field: undefined, merged_from: undefined })).toBe('whole families by "scene", 12 folds') // older validations
  })

  it('says when whole families are grouped across labels', () => {
    expect(foldsLabel(GROUPED)).toBe('whole families by "domain", grouped across labels (a family holds more than one label), 5 folds')
    expect(foldsLabel({ ...GROUPED, balance: undefined })).toContain('grouped across labels') // a validation from before the balance was kept
  })

  it('marks stratified folds weaker, without a word about scenes', () => {
    expect(foldsLabel(STRATIFIED)).toBe('stratified, identical texts kept together, 5 folds (weaker: no families held out)')
  })

  it('says the same in a few words, as the badges and the comparison did', () => {
    expect(foldsBrief(BY_ORDER)).toBe('12 folds (merged from 41), whole families by "order"')
    expect(foldsBrief(GROUPED)).toBe('5 folds, whole families by "domain"')
    expect(foldsBrief(STRATIFIED)).toBe('5 folds, stratified')
    expect(foldsCount(STRATIFIED)).toBe('5 folds')
  })
})
