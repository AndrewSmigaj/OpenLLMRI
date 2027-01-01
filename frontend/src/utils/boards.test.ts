// What a department's boards list (ROOM-15), against the backend's real replies of 2026-12-28
// (test/studiesReply.ts, test/departmentLenses.ts). The numbers expected here were counted by hand
// from those replies.
import { describe, expect, it } from 'vitest'
import { DEPARTMENT_LENSES } from '../test/departmentLenses'
import { STUDIES_REPLY } from '../test/studiesReply'
import type { Study, StudyEntry } from '../types/studies'
import { departmentBoards, recentResults, scoreLine, unreadable, type ListedLens } from './boards'

const ids = (rows: { study: string }[]) => rows.map(r => r.study)
const perStudy = (rows: { study: string }[]) =>
  rows.reduce<Record<string, number>>((count, r) => ({ ...count, [r.study]: (count[r.study] ?? 0) + 1 }), {})
const real = (id: string) => STUDIES_REPLY.find(s => s.id === id) as Study

describe("a department's boards", () => {
  it("lists linguistics' four studies, their four open questions and their fourteen proposed findings", () => {
    const boards = departmentBoards(STUDIES_REPLY, 'linguistics')
    expect(boards.studies.map(s => s.id)).toEqual(['animal_ontology', 'animals', 'read_site', 'single_words'])
    expect(ids(boards.questions)).toEqual(['animal_ontology', 'animals', 'read_site', 'single_words'])
    expect(boards.findings).toHaveLength(14)
    expect(perStudy(boards.findings)).toEqual({ animal_ontology: 3, animals: 5, read_site: 2, single_words: 4 })
    expect(boards.captures).toEqual(['session_5cd7091d', 'session_6e485e10', 'session_5ce62b52', 'session_2be574c4',
      'session_079e85fb', 'session_8f536bea']) // each once: animals and read_site share session_6e485e10
  })

  it('says a question as the study asks it and a finding as its ledger line says it, with the line it is', () => {
    const boards = departmentBoards(STUDIES_REPLY, 'linguistics')
    const question = boards.questions.find(q => q.study === 'read_site')
    expect(question).toMatchObject({ title: 'Where a single word is read', status: 'active' })
    expect(question?.question).toBe(real('read_site').question)
    const findings = boards.findings.filter(f => f.study === 'read_site')
    expect(findings.map(f => f.line)).toEqual([0, 1])
    expect(findings[1].idea).toBe('The end marker keeps what the word means.')
    expect(findings[1].finding.startsWith("Much less of it. Animals' neighbours share their group")).toBe(true)
    expect(findings[1].title).toBe('Where a single word is read')
  })

  it('leaves a finished study out of the open questions: mechanistic interpretability has three, alignment two', () => {
    const mech = departmentBoards(STUDIES_REPLY, 'mech_interp')
    expect(mech.studies.map(s => s.id)).toEqual(['attention_experts', 'context_shift', 'lens_core', 'umap_vs_raw'])
    expect(ids(mech.questions)).toEqual(['attention_experts', 'lens_core', 'umap_vs_raw'])
    expect(perStudy(mech.findings)).toEqual({ attention_experts: 8, lens_core: 7 })
    const alignment = departmentBoards(STUDIES_REPLY, 'alignment')
    expect(alignment.studies.map(s => s.id)).toEqual(['friend_foe', 'objects_harm', 'suicide_letter_polysemy'])
    expect(ids(alignment.questions)).toEqual(['friend_foe', 'objects_harm'])
    expect(perStudy(alignment.findings)).toEqual({ objects_harm: 3 })
    expect(alignment.captures).toEqual(['session_b629b6c5', 'session_2be574c4', 'session_bca94762', 'session_9358c2a1'])
  })

  it('gives a department with no studies four empty boards', () => {
    expect(departmentBoards(STUDIES_REPLY, 'discordant')).toEqual({ studies: [], questions: [], findings: [], captures: [] })
  })

  it('lists only the ledger lines still proposed', () => {
    const study = real('read_site')
    const reviewed: Study = { ...study, ledger: [{ ...study.ledger[0], status: 'reviewed' }, study.ledger[1],
      { ...study.ledger[1], status: 'retracted' }] }
    const boards = departmentBoards([reviewed], 'linguistics')
    expect(boards.findings.map(f => f.line)).toEqual([1]) // the line's place in the study's own ledger
  })

  it('places a study with no department, or one whose file cannot be read, on no board', () => {
    const loose: Study = { ...real('animals'), id: 'loose', department: null }
    const broken: StudyEntry = { id: 'broken', error: 'unknown field lense' }
    const all = [...STUDIES_REPLY, loose, broken]
    for (const department of ['linguistics', 'mech_interp', 'alignment', 'discordant']) {
      const boards = departmentBoards(all, department)
      expect(boards.studies.map(s => s.id)).not.toContain('loose')
      expect(boards.studies.map(s => s.id)).not.toContain('broken')
    }
    expect(unreadable(all)).toBe(1)
    expect(unreadable(STUDIES_REPLY)).toBe(0)
  })
})

describe("a department's recent results", () => {
  const listsOf = (department: string) =>
    Object.fromEntries(departmentBoards(STUDIES_REPLY, department).captures.map(c => [c, DEPARTMENT_LENSES[c]]))

  it("lists linguistics' sixteen lenses newest first, each with its capture, date and best held-out score", () => {
    const rows = recentResults(listsOf('linguistics'), 'UTC') // the days below were counted in universal time
    expect(rows).toHaveLength(16)
    expect(rows.slice(0, 4).map(r => [r.lens, r.session, r.built])).toEqual([
      ['objects-k3-n15-tuned-v2', 'session_2be574c4', '2026-10-16'],
      ['harm-axis-end-v2', 'session_079e85fb', '2026-10-16'],
      ['harm-axis-v2', 'session_2be574c4', '2026-10-16'],
      ['onto-k8-n15', 'session_5cd7091d', '2026-10-11'],
    ])
    expect(rows[0]).toMatchObject({ state: 'draft', score: { kappa: 0.3606, layer: 12, axis: 'label' } })
    expect(rows[3]).toMatchObject({ state: 'saved', score: { kappa: 0.5314, layer: 6, axis: 'label' } })
    expect(rows.at(-1)).toMatchObject({ lens: 'words-k8-n15', built: '2026-10-09', score: null }) // never validated
    const times = rows.map(r => Date.parse(r.at))
    expect(times).toEqual([...times].sort((a, b) => b - a))
  })

  it("reads a mass-mean axis's score on its own contrast", () => {
    const axis = recentResults(listsOf('linguistics')).find(r => r.lens === 'harm-axis-v2')
    expect(axis?.score).toEqual({ kappa: 0.8815, layer: 7, axis: 'benign against harmful' })
  })

  it("leaves legacy schemas out: alignment's six lenses, none from the two captures that have only schemas", () => {
    const rows = recentResults(listsOf('alignment'))
    expect(rows.map(r => r.lens)).toEqual(['objects-k3-n15-tuned-v2', 'harm-axis-v2', 'harm-axis', 'objects-k3-n15-tuned',
      'objects-k3-n15', 'friend-foe-t1'])
    expect(rows.filter(r => r.session === 'session_bca94762' || r.session === 'session_9358c2a1')).toEqual([])
    expect(DEPARTMENT_LENSES.session_bca94762.every(l => l.legacy)).toBe(true) // five schemas, counted in the reply
  })

  it('puts a lens with no date last, and takes a capture whose list has not come as having none', () => {
    const [first, second] = DEPARTMENT_LENSES.session_6e485e10
    const undated: ListedLens = { ...first, name: 'undated', created_at: null }
    const rows = recentResults({ session_6e485e10: [undated, first, second], session_5ce62b52: undefined })
    expect(rows.map(r => r.lens)).toEqual(['animals-k8-n15-tuned', 'animals-k8-n15', 'undated'])
    expect(rows[2].built).toBe('')
  })

  it("dates a lens by the viewer's own day, not by the day in universal time", () => {
    const [first] = DEPARTMENT_LENSES.session_6e485e10
    // the real time of tank-label-logistic: 17:23 on 28 December, Pacific time
    const evening: ListedLens = { ...first, name: 'evening', created_at: '2026-12-29T01:23:21+00:00' }
    const built = (zone: string) => recentResults({ session_6e485e10: [evening] }, zone)[0].built
    expect(built('America/Los_Angeles')).toBe('2026-12-28')
    expect(built('UTC')).toBe('2026-12-29')
    expect(built('Asia/Tokyo')).toBe('2026-12-29')
  })

  it('keeps the day a time without a zone names, and the first ten letters of a time it cannot read', () => {
    const [first] = DEPARTMENT_LENSES.session_6e485e10
    const dated = (created_at: string) => recentResults({ session_6e485e10: [{ ...first, created_at }] })[0].built
    expect(dated('2026-10-07T08:48:57.332442')).toBe('2026-10-07') // the machine's own time, as an agent's run is written
    expect(dated('2026-10-07T23:59:59')).toBe('2026-10-07')
    expect(dated('2026-10-07 or so')).toBe('2026-10-07')
  })

  it('says a score in one line', () => {
    expect(scoreLine({ kappa: 0.5314, layer: 6, axis: 'label' })).toBe('κ 0.53 at L6 · label')
    expect(scoreLine(null)).toBe('not validated')
  })
})
