import type { AgentNodeData, ToolNodeData, ChatNodeData } from '../../types'
import { getDefaultAgentBrain } from '../../lib/brainResolver'
import { getTool } from '../../tools/registry'
import { useSettingsStore } from '../../stores/settingsStore'

let nodeIdCounter = 0

export function createAgentNode(position: { x: number; y: number }) {
  const id = `agent-${++nodeIdCounter}`
  const defaults = getDefaultAgentBrain(useSettingsStore.getState().apiKeys)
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
  const meta = getTool(toolType)
  return {
    id,
    type: 'tool',
    position,
    data: {
      label: meta.label,
      toolType,
      ...(toolType === 'text-output' ? { outputLog: [] as ToolNodeData['outputLog'] } : {}),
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
