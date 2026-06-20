import type { AgentNodeData, ToolNodeData, ChatNodeData } from '../../types'
import { getDefaultAgentBrain } from '../../lib/brainResolver'

let nodeIdCounter = 0

export function createAgentNode(position: { x: number; y: number }) {
  const id = `agent-${++nodeIdCounter}`
  const defaults = getDefaultAgentBrain()
  return {
    id,
    type: 'agent',
    position,
    data: {
      label: 'New Agent',
      role: 'Assistant',
      systemPrompt: 'You are a helpful AI assistant. Be concise and practical.',
      brain: defaults.brain,
      model: defaults.model,
    } satisfies AgentNodeData,
  }
}

export function createToolNode(
  position: { x: number; y: number },
  toolType: ToolNodeData['toolType'] = 'file-reader'
) {
  const id = `tool-${++nodeIdCounter}`
  const labels: Record<string, string> = {
    'file-reader': 'Read File',
    'web-scraper': 'Web Scraper',
    speech: 'Speech I/O',
  }
  return {
    id,
    type: 'tool',
    position,
    data: {
      label: labels[toolType],
      toolType,
    } satisfies ToolNodeData,
  }
}

export function createChatNode(position: { x: number; y: number }) {
  const id = `chat-${++nodeIdCounter}`
  return {
    id,
    type: 'chat',
    position,
    data: {
      label: 'Chat',
      messages: [],
      inputValue: '',
    } satisfies ChatNodeData,
  }
}
