import { describe, it, expect } from 'vitest'
import { normalizeHttpUrl } from '../../src/lib/validateUrl'

describe('normalizeHttpUrl', () => {
  it('adds https to bare domains', () => {
    expect(normalizeHttpUrl('example.com')).toBe('https://example.com/')
  })

  it('preserves existing https URLs', () => {
    expect(normalizeHttpUrl('https://already.secure.com/path')).toBe(
      'https://already.secure.com/path'
    )
  })

  it('accepts http URLs', () => {
    expect(normalizeHttpUrl('http://localhost:8080')).toBe('http://localhost:8080/')
  })

  it('rejects empty input', () => {
    expect(() => normalizeHttpUrl('   ')).toThrow(/no url/i)
  })

  it('rejects non-http schemes', () => {
    expect(() => normalizeHttpUrl('javascript:alert(1)')).toThrow(/only http/i)
    expect(() => normalizeHttpUrl('file:///etc/passwd')).toThrow(/only http/i)
  })

  it('rejects malformed URLs', () => {
    expect(() => normalizeHttpUrl('not a url!!!')).toThrow(/invalid url/i)
  })
})
