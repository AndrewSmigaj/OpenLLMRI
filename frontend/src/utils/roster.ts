// The institute's people (MUD-33 to MUD-39): the AI scientists, the guests and the greeter, as the
// roster serves them, with the room each one stands in (`where`, worked out by the backend by the same
// rule the MUD places them with). Pure, so it is unit-tested.
import type { Greeter, Guest, RosterReport, Scientist } from '../types/institute'

export type Person =
  | { kind: 'scientist'; id: string; department: string; onDuty: boolean; card: Scientist }
  | { kind: 'guest'; id: string; card: Guest }
  | { kind: 'greeter'; id: string; card: Greeter }

// Everyone who stands somewhere: scientists with a card (a view only listed so far is nobody yet), the
// guests and the greeter, in the roster's order
export function people(report: RosterReport | null): Person[] {
  const roster = report?.roster
  if (!roster) return []
  const placed = (id: string) => id in report.where
  const out: Person[] = []
  if (roster.greeter && placed(roster.greeter.id)) out.push({ kind: 'greeter', id: roster.greeter.id, card: roster.greeter })
  for (const d of roster.departments) {
    for (const s of d.scientists) {
      if (placed(s.id)) out.push({ kind: 'scientist', id: s.id, department: d.department, onDuty: d.on_duty.includes(s.id), card: s })
    }
  }
  for (const g of roster.guests) if (placed(g.id)) out.push({ kind: 'guest', id: g.id, card: g })
  return out
}

export const peopleIn = (report: RosterReport | null, roomId: string): Person[] =>
  people(report).filter(p => report?.where[p.id] === roomId)

export function personName(p: Person): string {
  if (p.kind === 'greeter') return p.card.name ?? 'The greeter'
  return p.card.name ?? p.card.label
}

export const personLabel = (p: Person): string => (p.kind === 'greeter' ? 'the greeter' : p.card.label)

// Name and label, for lists: "Ines Varga (circuits)"
export const personLine = (p: Person): string => (p.kind === 'greeter' ? personName(p) : `${personName(p)} (${personLabel(p)})`)

// A search over names and labels, ignoring case
export function matches(p: Person, query: string): boolean {
  const q = query.trim().toLowerCase()
  return !q || personName(p).toLowerCase().includes(q) || personLabel(p).toLowerCase().includes(q)
}
