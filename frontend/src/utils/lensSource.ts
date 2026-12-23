// What a lens is built on, in words. A capture stores two sources at the read token: each layer's
// output (the residual stream) and the experts' write. The third, attention's write, is worked out
// from them by the backend: the layer's output, less the layer before, less the experts' write
// (LENS-55).

export const ATTENTION_WRITE = 'attention_write'

// The source as the build form's list names it
export function sourceLabel(source: string): string {
  return source === ATTENTION_WRITE ? "attention's write (worked out)" : source.replace('_', ' ')
}

export const onAttentionWrite = (lens: { site?: { source?: string } | null } | null | undefined): boolean =>
  lens?.site?.source === ATTENTION_WRITE
