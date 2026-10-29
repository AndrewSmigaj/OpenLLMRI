import { describe, expect, it } from 'vitest'
import type { RosterReport, Scientist } from '../types/institute'
import { matches, people, peopleIn, personLine, personName } from './roster'

const card = (id: string, name: string | null, label: string, status: Scientist['status'] = 'draft'): Scientist => ({
  id, name, label, label_status: 'accepted', asks: '?', believes: '', evidence: '', doubts: '', reads_our_work: '',
  reaches_for: [], draws_on: [], disagrees_with: [], status,
})

const REPORT: RosterReport = {
  roster: {
    departments: [{ department: 'mi', on_duty: ['circuits'], scientists: [
      card('circuits', 'Ines Varga', 'circuits'), card('linear', 'Lior Ben-Ami', 'linear representations'),
      card('later', null, 'a view still listed', 'listed'),
    ] }],
    guests: [],
    greeter: { id: 'greeter', name: null, room: 'hall', form: 'f', does: 'd', status: 'draft' },
  },
  where: { greeter: 'hall', circuits: 'mi', linear: 'cold' },
  problems: [], error: null,
}

describe('the roster', () => {
  it('places everyone with a card, and nobody whose view is only listed', () => {
    expect(people(REPORT).map(p => p.id)).toEqual(['greeter', 'circuits', 'linear'])
    expect(peopleIn(REPORT, 'mi').map(p => p.id)).toEqual(['circuits'])
    expect(peopleIn(REPORT, 'cold').map(p => p.id)).toEqual(['linear'])
    expect(people(null)).toEqual([])
  })

  it('names people with their view, and the greeter until it has a name', () => {
    const [greeter, circuits] = people(REPORT)
    expect(personName(greeter)).toBe('The greeter')
    expect(personLine(circuits)).toBe('Ines Varga (circuits)')
    expect(circuits.kind === 'scientist' && circuits.onDuty).toBe(true)
  })

  it('searches names and labels', () => {
    const [, circuits, linear] = people(REPORT)
    expect(matches(circuits, 'VARGA')).toBe(true)
    expect(matches(linear, 'linear rep')).toBe(true)
    expect(matches(linear, 'circuits')).toBe(false)
    expect(matches(linear, '  ')).toBe(true)
  })
})
