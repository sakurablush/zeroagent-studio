import { describe, it, expect } from 'vitest'
import { TOOL_REGISTRY, getToolCount, listTools, getTool } from '../../src/tools/registry'
import { canConnect } from '../../src/lib/ports'
import { MANIFEST_TOOLS } from '../../src/tools/manifests/index'

describe('tool catalog', () => {
  it('has 102 unique registry tools (13 curated + 89 manifest)', () => {
    expect(getToolCount()).toBe(102)
    expect(TOOL_REGISTRY.length).toBe(102)
    const ids = new Set(TOOL_REGISTRY.map((t) => t.id))
    expect(ids.size).toBe(102)
  })

  it('every tool has inputs and outputs', () => {
    for (const tool of listTools()) {
      expect(tool.inputs.length).toBeGreaterThan(0)
      expect(tool.outputs.length).toBeGreaterThan(0)
      expect(tool.paletteDragType).toMatch(/^tool-/)
    }
  })

  it('manifest count matches manifest file', () => {
    expect(MANIFEST_TOOLS.length).toBe(89)
  })

  it('text tools can connect text to text', () => {
    const trim = getTool('trim-text')
    const inPort = trim.inputs.find((p) => p.direction === 'in')!
    const outPort = trim.outputs.find((p) => p.direction === 'out')!
    expect(canConnect(outPort, inPort)).toBe(true)
  })
})
