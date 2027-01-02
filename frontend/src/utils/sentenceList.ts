// Which sentences the observatory's tables list while nothing is picked, and the count its line sets
// beside them (APP-40). Pure, so it is unit-tested.
import type { ProbeExample } from '../types/api'

// The list holds the lens's own sentences and those of a step read through the lens; in a narrowed
// view, the kept ones of both. A lens built on part of its capture so lists its own items, not the
// capture's. `own`: the lens's items, null while they are not known (then every sentence is listed).
// `kept`: the items a narrowed view keeps, null when the view is not narrowed. `read`: the items of a
// step read through the lens (in a narrowed view, its kept ones).
export function listedSentences(
  sentences: ProbeExample[], own: ReadonlySet<string> | null, kept: ReadonlySet<string> | null, read: ReadonlySet<string>,
): ProbeExample[] {
  const lens = kept ?? own
  if (!lens) return sentences
  return sentences.filter(sentence => lens.has(sentence.probe_id) || read.has(sentence.probe_id))
}

// The capture's count to set beside the list's own ("100 of 499"), when the lens holds fewer sentences
// than its capture. A narrowed view says what it holds on its own line, so it gets none.
export function captureCount(listed: number, all: number, narrowed: boolean): number | undefined {
  return !narrowed && listed < all ? all : undefined
}
