import { describe, it, expect, beforeEach } from 'vitest'
import { useExecutionStore } from '../../src/stores/executionStore'

describe('executionStore — visual feedback during run', () => {
  beforeEach(() => {
    useExecutionStore.setState({
      isRunning: false,
      currentNodeId: null,
      thinkingNodes: new Set(),
    })
  })

  it('tracks multiple thinking nodes in parallel branches', () => {
    useExecutionStore.getState().addThinkingNode('a')
    useExecutionStore.getState().addThinkingNode('b')
    expect(useExecutionStore.getState().thinkingNodes.size).toBe(2)
    useExecutionStore.getState().removeThinkingNode('a')
    expect(useExecutionStore.getState().thinkingNodes.has('b')).toBe(true)
  })

  it('clearThinking resets animated edges', () => {
    useExecutionStore.getState().addThinkingNode('x')
    useExecutionStore.getState().clearThinking()
    expect(useExecutionStore.getState().thinkingNodes.size).toBe(0)
  })

  it('setRunning guards UI while workflow executes', () => {
    useExecutionStore.getState().setRunning(true)
    expect(useExecutionStore.getState().isRunning).toBe(true)
  })
})
