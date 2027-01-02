import { describe, expect, it } from 'vitest'
import type { InstituteLayout } from '../types/institute'
import type { Study, StudyEntry } from '../types/studies'
import { findStudy, groupByDepartment, lensParts, visible } from './studies'

const study = (id: string, title: string, department: string | null, status: Study['status'] = 'active'): Study => ({
  id, title, question: `What does ${title} ask?`, status, started: null, department, sets: [], captures: [],
  lenses: [], findings: [], showcase: null, ledger: [], problems: [],
})

const LAYOUT = {
  departments: [{ id: 'ling', name: 'Linguistics' }, { id: 'mi', name: 'Mech interp' }, { id: 'al', name: 'Alignment' }],
} as InstituteLayout

const STUDIES: StudyEntry[] = [
  study('animals', 'Animals, kinship and way of life', 'ling'),
  study('lens_core', 'The lens core', 'mi'),
  study('umap_vs_raw', 'Does the UMAP lens beat raw space?', 'mi', 'proposed'),
  study('loose', 'A study with no department', null),
  { id: 'broken', error: 'unknown field lense' },
]

describe('the studies room list', () => {
  it("groups studies by department in the layout's order, the rest last, empty departments left out", () => {
    const groups = groupByDepartment(STUDIES, LAYOUT)
    expect(groups.map(g => [g.name, g.studies.map(s => s.id)])).toEqual([
      ['Linguistics', ['animals']], ['Mech interp', ['lens_core', 'umap_vs_raw']], ['No department', ['loose', 'broken']],
    ])
  })

  it('filters by status and by words in the title, question or id', () => {
    expect(visible(STUDIES, 'proposed', '').map(s => s.id)).toEqual(['umap_vs_raw'])
    expect(visible(STUDIES, 'all', 'KINSHIP').map(s => s.id)).toEqual(['animals'])
    expect(visible(STUDIES, 'all', 'lense').map(s => s.id)).toEqual([]) // a broken file's error isn't searched
    expect(visible(STUDIES, 'active', '').map(s => s.id)).toEqual(['animals', 'lens_core', 'loose'])
  })

  it('reads a typed name as a study: its id, or the one title holding every word', () => {
    expect(findStudy(STUDIES, 'lens core')?.id).toBe('lens_core') // the id, spaces for underscores
    expect(findStudy(STUDIES, 'kinship way')?.id).toBe('animals')
    expect(findStudy(STUDIES, 'lens')).toBeNull() // two titles hold it
    expect(findStudy(STUDIES, '  ')).toBeNull()
  })

  it('splits a lens reference into what the observatory opens', () => {
    expect(lensParts('session_1434a9be/tank-k5-n15@v1')).toEqual({ session: 'session_1434a9be', lens: 'tank-k5-n15', version: 'v1' })
    expect(lensParts('session_6e485e10/animals-k8-n15')).toEqual({ session: 'session_6e485e10', lens: 'animals-k8-n15', version: '' })
  })
})
