import type { Node, Edge } from '@xyflow/react'

export type BrainType = 'local' | 'transformers' | 'openrouter' | 'groq' | 'gemini'

export type ToolType = 'file-reader' | 'web-scraper' | 'speech'

export interface AgentNodeData extends Record<string, unknown> {
  label: string
  role: string
  systemPrompt: string
  brain: BrainType
  model?: string
  isThinking?: boolean
  lastOutput?: string
}

export interface ToolNodeData extends Record<string, unknown> {
  label: string
  toolType: ToolType
  config?: Record<string, string>
  isActive?: boolean
}

export interface ChatNodeData extends Record<string, unknown> {
  label: string
  messages: ChatMessage[]
  inputValue?: string
  isRunning?: boolean
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
}

export type WorkflowNode = Node<AgentNodeData | ToolNodeData | ChatNodeData>
export type WorkflowEdge = Edge

export interface Workflow {
  id?: number
  name: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
  createdAt: number
  updatedAt: number
}

export interface ApiKeys {
  openrouter?: string
  groq?: string
  gemini?: string
}

export interface DebugLogEntry {
  id: string
  timestamp: number
  level: 'info' | 'warn' | 'error' | 'success' | 'thought'
  source: string
  message: string
  data?: unknown
}

export interface ExecutionContext {
  variables: Record<string, string>
  toolResults: Record<string, string>
}
