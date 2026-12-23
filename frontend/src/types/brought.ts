// What attention brought (LENS-56), as the backend serves a lens's record (GET .../brought;
// backend/src/services/lenses/brought.py). `without` and `experts` hold, per item, layers × 4 experts
// with rank 1 first: the four the item would have with its own attention replaced by its mean over
// the lens's items, and the four it has (captured). `apart` lists the items and layers where the four
// worked out from the stored states are not the captured four.
export interface BroughtRecord {
  layers: number[]
  probe_ids: string[]
  without: number[][]
  experts: number[][]
  apart: { item: number; layer: number; worked_out: number[] }[]
  baseline?: string // the rule the "without" routing follows, in words
  summary?: { match_four_min: number; match_first_min: number; apart: number }
}
