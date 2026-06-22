import { describe, it, expect } from 'vitest'
import {
  upstreamClosure,
  forwardReachableAgents,
  resolveExecutionScope,
  getReachableNodeIds,
} from '../../src/orchestrator/executionScope'
import {
  makeChat,
  makeAgent,
  makeTool,
  edge,
  edgeWithHandles,
  buildDiamondWorkflow,
} from '../helpers/graphBuilders'

describe('executionScope', () => {
  it('upstreamClosure collects parallel tool feeding agent', () => {
    const edges = [
      edgeWithHandles('e1', 'c', 'a', 'message', 'context'),
      edgeWithHandles('e2', 'dt', 'a', 'out', 'context'),
    ]
    const closure = upstreamClosure('a', edges)
    expect(closure.has('c')).toBe(true)
    expect(closure.has('dt')).toBe(true)
    expect(closure.size).toBe(2)
  })

  it('forwardReachableAgents finds agents downstream from chat', () => {
    const chat = makeChat('c')
    const agent = makeAgent('a')
    const edges = [edge('e', 'c', 'a')]
    const agents = forwardReachableAgents('c', [chat, agent], edges)
    expect(agents).toEqual(['a'])
  })

  it('resolveExecutionScope includes parallel datetime for chat trigger', () => {
    const chat = makeChat('c')
    const dt = makeTool('dt', 'datetime')
    const agent = makeAgent('a')
    const nodes = [chat, dt, agent]
    const edges = [
      edgeWithHandles('e1', 'c', 'a', 'message', 'context'),
      edgeWithHandles('e2', 'dt', 'a', 'out', 'context'),
    ]
    const scope = resolveExecutionScope(
      { kind: 'chat', nodeId: 'c', userInput: 'hi' },
      nodes,
      edges
    )
    expect(scope.has('dt')).toBe(true)
    expect(scope.has('a')).toBe(true)
    expect(scope.has('c')).toBe(true)
  })

  it('resolveExecutionScope for agent trigger omits chat', () => {
    const dt = makeTool('dt', 'datetime')
    const agent = makeAgent('a')
    const nodes = [dt, agent]
    const edges = [edgeWithHandles('e', 'dt', 'a', 'out', 'context')]
    const scope = resolveExecutionScope({ kind: 'agent', nodeId: 'a' }, nodes, edges)
    expect(scope.has('dt')).toBe(true)
    expect(scope.has('a')).toBe(true)
    expect(scope.size).toBe(2)
  })

  it('getReachableNodeIds stays downstream-only for backward compat', () => {
    const edges = [
      edgeWithHandles('e1', 'c', 'a', 'message', 'context'),
      edgeWithHandles('e2', 'dt', 'a', 'out', 'context'),
    ]
    const reachable = getReachableNodeIds('c', edges)
    expect(reachable.has('a')).toBe(true)
    expect(reachable.has('dt')).toBe(false)
  })

  it('resolveExecutionScope falls back when chat has no agent sinks', () => {
    const chat = makeChat('c')
    const tool = makeTool('t', 'trim-text')
    const scope = resolveExecutionScope(
      { kind: 'chat', nodeId: 'c', userInput: 'x' },
      [chat, tool],
      [edge('e', 'c', 't')]
    )
    expect(scope.has('t')).toBe(true)
  })

  it('forwardReachableAgents tolerates missing node metadata', () => {
    const agents = forwardReachableAgents('ghost', [{ id: 'ghost', type: 'chat', position: { x: 0, y: 0 }, data: {} }], [])
    expect(agents).toEqual([])
  })

  it('forwardReachableAgents deduplicates diamond paths', () => {
    const { nodes, edges } = buildDiamondWorkflow()
    const agents = forwardReachableAgents('chat', nodes, edges)
    expect(agents).toContain('merge')
  })

  it('forwardReachableAgents deduplicates converging branches', () => {
    const chat = makeChat('c')
    const left = makeAgent('left')
    const right = makeAgent('right')
    const sink = makeAgent('sink')
    const nodes = [chat, left, right, sink]
    const edges = [
      edge('e1', 'c', 'left'),
      edge('e2', 'c', 'right'),
      edge('e3', 'left', 'sink'),
      edge('e4', 'right', 'sink'),
    ]
    expect(forwardReachableAgents('c', nodes, edges).sort()).toEqual(['left', 'right', 'sink'])
  })
})
