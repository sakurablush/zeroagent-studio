import { describe, it, expect, beforeEach } from 'vitest'
import { useWorkflowStore } from '../../src/stores/workflowStore'
import { loadFreeDemoCanvas } from '../../src/lib/freeDemo'
import { getQuestCatalog } from '../../src/lib/tutorialQuests'

describe('freeDemo', () => {
  beforeEach(() => {
    useWorkflowStore.getState().setNodes([])
    useWorkflowStore.getState().setEdges([])
    useWorkflowStore.getState().setWorkflowName('Untitled')
  })

  it('loads a preset chat and agent workflow', () => {
    loadFreeDemoCanvas('test')
    const { nodes, edges, workflowName } = useWorkflowStore.getState()
    expect(nodes).toHaveLength(2)
    expect(edges).toHaveLength(1)
    expect(workflowName).toBe('Free Demo — $0')
    const agent = nodes.find((n) => n.type === 'agent')
    expect(agent?.data).toMatchObject({
      label: 'Free Assistant',
      role: 'Helper',
    })
  })
})

describe('getQuestCatalog', () => {
  it('returns four quests with consistent flows from TUTORIAL_QUESTS', () => {
    const catalog = getQuestCatalog()
    expect(catalog).toHaveLength(4)
    expect(catalog[0].flow).toContain('Web Scraper')
    expect(catalog[1].flow).toContain('Custom Script')
    expect(catalog[2].flow).toContain('Base64')
    expect(catalog[3].flow).toContain('Date & Time')
  })
})
