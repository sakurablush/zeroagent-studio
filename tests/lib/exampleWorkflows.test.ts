import { describe, it, expect } from 'vitest'
import { buildExampleWorkflow, EXAMPLE_WORKFLOWS, loadExampleWorkflow } from '../../src/lib/exampleWorkflows'
import { resolveExecutionScope } from '../../src/orchestrator/executionScope'
import { useWorkflowStore } from '../../src/stores/workflowStore'
import type { ToolNodeData } from '../../src/types'

describe('exampleWorkflows', () => {
  it('lists six example workflows', () => {
    expect(EXAMPLE_WORKFLOWS).toHaveLength(6)
  })

  it.each(EXAMPLE_WORKFLOWS.map((e) => e.id))('builds %s with nodes and edges', (id) => {
    const { nodes, edges, name } = buildExampleWorkflow(id)
    expect(nodes.length).toBeGreaterThan(1)
    expect(edges.length).toBeGreaterThan(0)
    expect(name).toMatch(/^Example —/)
  })

  it('parallel-context wires chat and datetime to agent context', () => {
    const { nodes, edges } = buildExampleWorkflow('parallel-context')
    const agent = nodes.find((n) => n.type === 'agent')
    const contextEdges = edges.filter((e) => e.target === agent?.id)
    expect(contextEdges.length).toBeGreaterThanOrEqual(2)
  })

  it('tool-only has no chat node', () => {
    const { nodes } = buildExampleWorkflow('tool-only')
    expect(nodes.some((n) => n.type === 'chat')).toBe(false)
    expect(nodes.some((n) => n.type === 'agent')).toBe(true)
  })

  it('capture-only has text-output sink without chat or agent', () => {
    const { nodes } = buildExampleWorkflow('capture-only')
    expect(nodes.some((n) => n.type === 'chat')).toBe(false)
    expect(nodes.some((n) => n.type === 'agent')).toBe(false)
    expect(
      nodes.some((n) => n.type === 'tool' && (n.data as ToolNodeData).toolType === 'text-output')
    ).toBe(true)
  })

  it('scraper-cleanup includes Speech in agent trigger scope', () => {
    const { nodes, edges } = buildExampleWorkflow('scraper-cleanup')
    const agent = nodes.find((n) => n.type === 'agent')
    const speech = nodes.find(
      (n) => n.type === 'tool' && (n.data as ToolNodeData).toolType === 'speech'
    )
    expect(agent).toBeDefined()
    expect(speech).toBeDefined()
    const scope = resolveExecutionScope({ kind: 'agent', nodeId: agent!.id }, nodes, edges)
    expect(scope.has(speech!.id)).toBe(true)
  })

  it('loadExampleWorkflow updates workflow store', () => {
    useWorkflowStore.getState().setNodes([])
    loadExampleWorkflow('parallel-context')
    const state = useWorkflowStore.getState()
    expect(state.workflowName).toContain('Parallel context')
    expect(state.nodes.length).toBeGreaterThan(1)
  })
})
