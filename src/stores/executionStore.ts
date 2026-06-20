import { create } from 'zustand'

interface ExecutionState {
  isRunning: boolean
  currentNodeId: string | null
  thinkingNodes: Set<string>
  setRunning: (running: boolean) => void
  setCurrentNode: (nodeId: string | null) => void
  addThinkingNode: (nodeId: string) => void
  removeThinkingNode: (nodeId: string) => void
  clearThinking: () => void
}

export const useExecutionStore = create<ExecutionState>((set, get) => ({
  isRunning: false,
  currentNodeId: null,
  thinkingNodes: new Set(),

  setRunning: (running) => set({ isRunning: running }),
  setCurrentNode: (nodeId) => set({ currentNodeId: nodeId }),

  addThinkingNode: (nodeId) => {
    const next = new Set(get().thinkingNodes)
    next.add(nodeId)
    set({ thinkingNodes: next })
  },

  removeThinkingNode: (nodeId) => {
    const next = new Set(get().thinkingNodes)
    next.delete(nodeId)
    set({ thinkingNodes: next })
  },

  clearThinking: () => set({ thinkingNodes: new Set() }),
}))
