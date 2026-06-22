import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

describe('extract-changelog-section.mjs', () => {
  it('extracts the 1.0.0 section', () => {
    const out = execSync('node scripts/extract-changelog-section.mjs 1.0.0 --stdout', {
      encoding: 'utf8',
    })
    expect(out).toContain('202 tools')
    expect(out).toContain('First public open-source release')
    const changelog = readFileSync('CHANGELOG.md', 'utf8')
    expect(changelog).toContain('## [1.0.0]')
  })
})
