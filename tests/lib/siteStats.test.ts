import { describe, it, expect } from 'vitest'
import { getSiteStats, GUIDED_QUEST_COUNT } from '../../src/lib/siteStats'
import { MANIFEST_TOOLS } from '../../src/tools/manifests/index'
import { getToolCount, TOOL_REGISTRY } from '../../src/tools/registry'

describe('siteStats', () => {
  it('derives counts from the live registry', () => {
    const stats = getSiteStats()

    expect(stats.totalTools).toBe(getToolCount())
    expect(stats.totalTools).toBe(102)
    expect(stats.manifestPresets).toBe(MANIFEST_TOOLS.length)
    expect(stats.manifestPresets).toBe(89)
    expect(stats.curatedModules).toBe(13)
    expect(stats.browserTools).toBe(97)
    expect(stats.cloudTools).toBe(4)
    expect(stats.customTools).toBe(1)
    expect(stats.paletteBuildingBlocks).toBe(104)
    expect(stats.guidedQuests).toBe(GUIDED_QUEST_COUNT)
  })

  it('matches registry grouping invariants', () => {
    const stats = getSiteStats()
    const browser = TOOL_REGISTRY.filter((t) => t.paletteGroup === 'browser').length
    const cloud = TOOL_REGISTRY.filter((t) => t.paletteGroup === 'cloud').length
    const custom = TOOL_REGISTRY.filter((t) => t.paletteGroup === 'custom').length

    expect(stats.browserTools + stats.cloudTools + stats.customTools).toBe(stats.totalTools)
    expect(browser).toBe(stats.browserTools)
    expect(cloud).toBe(stats.cloudTools)
    expect(custom).toBe(stats.customTools)
    expect(stats.curatedModules + stats.manifestPresets).toBe(stats.totalTools)
  })
})
