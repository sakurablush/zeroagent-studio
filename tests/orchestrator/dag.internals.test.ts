import { describe, it, expect } from 'vitest'
import { __testOnly } from '../../src/orchestrator/dag'
import type { ExecutionContext } from '../../src/types'

describe('dag internals', () => {
  it('getNodeOutputValue reads non-out ports and legacy fallback', () => {
    const { getNodeOutputValue } = __testOnly
    const ctx: ExecutionContext = {
      variables: { c: { message: { type: 'text', value: 'from-message' } } },
      toolResults: { t: { custom: { type: 'text', value: 'from-custom' } } },
      legacyVariables: { x: 'legacy' },
    }
    expect(getNodeOutputValue('c', ctx)).toBe('from-message')
    expect(getNodeOutputValue('t', ctx)).toBe('from-custom')
    expect(getNodeOutputValue('x', ctx)).toBe('legacy')
    expect(getNodeOutputValue('missing', ctx)).toBe('')
    expect(
      getNodeOutputValue('o', {
        variables: { o: { out: { type: 'text', value: 'from-out' } } },
        toolResults: {},
        legacyVariables: {},
      })
    ).toBe('from-out')
    expect(
      getNodeOutputValue('empty', {
        variables: { empty: {} },
        toolResults: {},
        legacyVariables: {},
      })
    ).toBe('')
  })
})
