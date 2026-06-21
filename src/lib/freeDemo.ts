import { createAgentNode, createChatNode } from '../components/canvas/nodeFactory'
import { createWorkflowEdge } from './workflowEdges'
import { useWorkflowStore } from '../stores/workflowStore'

/** Shared Free Demo canvas — same preset from header, welcome, and empty state. */
export function loadFreeDemoCanvas(edgeIdSuffix = 'demo'): void {
  const chat = createChatNode({ x: 80, y: 220 })
  const agent = createAgentNode({ x: 420, y: 200 })
  agent.data = {
    ...agent.data,
    label: 'Free Assistant',
    role: 'Helper',
    systemPrompt: 'You are a helpful assistant. Answer clearly and briefly.',
  }

  const store = useWorkflowStore.getState()
  store.setNodes([chat, agent])
  store.setEdges([createWorkflowEdge(chat, agent, `e-${edgeIdSuffix}`)])
  store.setWorkflowName('Free Demo — $0')
  store.markDirty()
}
