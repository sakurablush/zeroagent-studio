import { describe, it, expect } from 'vitest'
import {
  getTool,
  listTools,
  isToolRequirementMet,
  getToolRequirementMessage,
  getPaletteItemLock,
  getToolBadge,
  getPaletteTutorialTarget,
  listToolsForPalette,
  paletteDragTypeToToolId,
  TOOL_REGISTRY,
  getBrowserSubcategorySortIndex,
} from '../../src/tools/registry'

describe('tool registry', () => {
  it('lists all registered tools', () => {
    expect(listTools().length).toBe(TOOL_REGISTRY.length)
    expect(TOOL_REGISTRY.length).toBe(102)
    expect(getTool('web-scraper').label).toBe('Web Scraper')
  })

  it('throws for unknown tool id', () => {
    expect(() => getTool('missing' as never)).toThrow(/Unknown tool/)
  })

  it('checks API key requirements', () => {
    const groq = getTool('groq-transcribe')
    expect(isToolRequirementMet(groq.requirement, {})).toBe(false)
    expect(isToolRequirementMet(groq.requirement, { groq: 'gsk' })).toBe(true)
    expect(getToolRequirementMessage(groq.requirement)).toContain('Groq')
    expect(getToolRequirementMessage(groq.requirement)).toContain('Keys')
  })

  it('locks palette cloud tools without keys', () => {
    const lock = getPaletteItemLock('tool-groq-transcribe', {})
    expect(lock.locked).toBe(true)
    if (lock.locked) expect(lock.reason).toContain('Groq')
    expect(getPaletteItemLock('tool-web-scraper', {}).locked).toBe(false)
    expect(getPaletteItemLock('chat', {}).locked).toBe(false)
  })

  it('maps palette drag types', () => {
    expect(paletteDragTypeToToolId('tool-web-scraper')).toBe('web-scraper')
    expect(paletteDragTypeToToolId('chat')).toBeNull()
  })

  it('returns friendly palette tutorial targets', () => {
    expect(getPaletteTutorialTarget('chat')).toBe('palette-chat')
    expect(getPaletteTutorialTarget('agent')).toBe('palette-agent')
    expect(getPaletteTutorialTarget('tool-web-scraper')).toBe('palette-scraper')
    expect(getPaletteTutorialTarget('tool-json-tool')).toBe('palette-json-tool')
    expect(getPaletteTutorialTarget('tool-custom-script')).toBe('palette-custom-script')
    expect(getPaletteTutorialTarget('unknown-drag')).toBe('unknown-drag')
  })

  it('sorts palette tools with unlocked cloud tools first', () => {
    const partial = listToolsForPalette({ groq: 'gsk_test' })
    const groqIdx = partial.findIndex((t) => t.id === 'groq-transcribe')
    const geminiIdx = partial.findIndex((t) => t.id === 'gemini-vision')
    expect(groqIdx).toBeGreaterThan(-1)
    expect(geminiIdx).toBeGreaterThan(groqIdx)

    const allKeys = listToolsForPalette({ groq: 'g', gemini: 'g', openrouter: 'o' })
    const cloudStart = allKeys.findIndex((t) => t.paletteGroup === 'cloud')
    const customStart = allKeys.findIndex((t) => t.paletteGroup === 'custom')
    expect(cloudStart).toBeGreaterThan(0)
    expect(customStart).toBeGreaterThan(cloudStart)

    const geminiOnly = listToolsForPalette({ gemini: 'gem-key' })
    const cloudOnly = geminiOnly.filter((t) => t.paletteGroup === 'cloud').map((t) => t.id)
    expect(cloudOnly.indexOf('gemini-embeddings')).toBeLessThan(cloudOnly.indexOf('groq-transcribe'))

    const browserTools = listToolsForPalette({})
    const textIdx = browserTools.findIndex((t) => t.id === 'trim-text')
    const encIdx = browserTools.findIndex((t) => t.id === 'base64-encode')
    expect(textIdx).toBeGreaterThan(-1)
    expect(encIdx).toBeGreaterThan(textIdx)
  })

  it('treats missing browser subcategory as curated when sorting', () => {
    expect(getBrowserSubcategorySortIndex(undefined)).toBe(0)
    expect(getBrowserSubcategorySortIndex('encoding')).toBeGreaterThan(0)
  })

  it('returns badges for cloud and custom tools', () => {
    const cloud = getTool('gemini-vision')
    expect(getToolBadge(cloud, {})).toBe('locked')
    expect(getToolBadge(cloud, { gemini: 'key' })).toBe('key ✓')
    expect(getToolBadge(getTool('custom-script'), {})).toBe('sandbox')
    expect(getToolBadge(getTool('file-reader'), {})).toBe('$0')
  })

  it('covers browser requirement messages', () => {
    expect(getToolRequirementMessage({ kind: 'browser', feature: 'speechRecognition' })).toContain(
      'Chrome'
    )
    expect(getToolRequirementMessage({ kind: 'browser', feature: 'speechSynthesis' })).toContain(
      'synthesis'
    )
    expect(getToolRequirementMessage({ kind: 'browser', feature: 'clipboard' })).toContain(
      'Clipboard'
    )
  })
})
