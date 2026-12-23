import { describe, expect, it } from 'vitest'
import { onAttentionWrite, sourceLabel, writeRead } from './lensSource'

describe('a lens source in words', () => {
  it('names the stored sources as before and says the third is worked out', () => {
    expect(sourceLabel('residual_stream')).toBe('residual stream')
    expect(sourceLabel('expert_output')).toBe('expert output')
    expect(sourceLabel('attention_write')).toBe("attention's write (worked out)")
  })

  it('tells a lens on attention\'s write from the others', () => {
    expect(onAttentionWrite({ site: { source: 'attention_write' } })).toBe(true)
    expect(onAttentionWrite({ site: { source: 'residual_stream' } })).toBe(false)
    expect(onAttentionWrite({ site: null })).toBe(false)
    expect(onAttentionWrite(null)).toBe(false)
  })

  it('says what a lens on a write groups, and nothing for a lens on the state', () => {
    expect(writeRead('attention_write')).toBe('what attention writes at each layer')
    expect(writeRead('expert_output')).toBe('what the experts write at each layer')
    expect(writeRead('residual_stream')).toBeNull()
    expect(writeRead(undefined)).toBeNull()
  })
})
