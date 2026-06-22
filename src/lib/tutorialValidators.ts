import type { Node, Edge } from '@xyflow/react'
import type { AgentNodeData, ToolNodeData, ChatNodeData } from '../types'
import { resolveEdgeSourceHandle, resolveEdgeTargetHandle } from './nodePorts'

export const DEFAULT_WORKFLOW_NAME = 'Untitled Workflow'
export const DEFAULT_AGENT_ROLE = 'Assistant'

export interface TutorialSnapshot {
  nodes: Node[]
  edges: Edge[]
  workflowName: string
  isRunning: boolean
  runAttempted: boolean
  runFinished: boolean
  connectionRejectionCount: number
}

export function hasNodeType(
  nodes: Node[],
  type: string,
  toolType?: ToolNodeData['toolType']
): boolean {
  return nodes.some((n) => {
    if (n.type !== type) return false
    if (type === 'tool' && toolType) {
      return (n.data as ToolNodeData).toolType === toolType
    }
    return true
  })
}

export function hasValidEdge(
  nodes: Node[],
  edges: Edge[],
  fromId: string,
  toId: string,
  sourceHandle: string,
  targetHandle: string
): boolean {
  return edges.some((e) => {
    if (e.source !== fromId || e.target !== toId) return false
    return (
      resolveEdgeSourceHandle(e, nodes) === sourceHandle &&
      resolveEdgeTargetHandle(e, nodes) === targetHandle
    )
  })
}

export function hasSnackInvestigatorPath(nodes: Node[], edges: Edge[]): boolean {
  const chat = nodes.find((n) => n.type === 'chat')
  const scraper = nodes.find(
    (n) => n.type === 'tool' && (n.data as ToolNodeData).toolType === 'web-scraper'
  )
  const agent = nodes.find((n) => n.type === 'agent')
  if (!chat || !scraper || !agent) return false

  return (
    hasValidEdge(nodes, edges, chat.id, scraper.id, 'message', 'in') &&
    hasValidEdge(nodes, edges, scraper.id, agent.id, 'out', 'context')
  )
}

export function hasDataPipelinePath(nodes: Node[], edges: Edge[]): boolean {
  const chat = nodes.find((n) => n.type === 'chat')
  const jsonTool = nodes.find(
    (n) => n.type === 'tool' && (n.data as ToolNodeData).toolType === 'json-tool'
  )
  const script = nodes.find(
    (n) => n.type === 'tool' && (n.data as ToolNodeData).toolType === 'custom-script'
  )
  const agent = nodes.find((n) => n.type === 'agent')
  if (!chat || !jsonTool || !script || !agent) return false

  return (
    hasValidEdge(nodes, edges, chat.id, jsonTool.id, 'message', 'in') &&
    hasValidEdge(nodes, edges, jsonTool.id, script.id, 'out', 'in') &&
    hasValidEdge(nodes, edges, script.id, agent.id, 'out', 'context')
  )
}

export function hasEncodingChainPath(nodes: Node[], edges: Edge[]): boolean {
  const chat = nodes.find((n) => n.type === 'chat')
  const encoder = nodes.find(
    (n) => n.type === 'tool' && (n.data as ToolNodeData).toolType === 'base64-encode'
  )
  const decoder = nodes.find(
    (n) => n.type === 'tool' && (n.data as ToolNodeData).toolType === 'base64-decode'
  )
  const agent = nodes.find((n) => n.type === 'agent')
  if (!chat || !encoder || !decoder || !agent) return false

  return (
    hasValidEdge(nodes, edges, chat.id, encoder.id, 'message', 'in') &&
    hasValidEdge(nodes, edges, encoder.id, decoder.id, 'out', 'in') &&
    hasValidEdge(nodes, edges, decoder.id, agent.id, 'out', 'context')
  )
}

export function customScriptConfigured(nodes: Node[]): boolean {
  const script = nodes.find(
    (n) => n.type === 'tool' && (n.data as ToolNodeData).toolType === 'custom-script'
  )
  if (!script) return false
  const code = ((script.data as ToolNodeData).config?.script ?? '').trim()
  return code.length > 0
}

export function chatJsonEvidenceDropped(nodes: Node[]): boolean {
  const chat = nodes.find((n) => n.type === 'chat')
  if (!chat) return false
  const input = ((chat.data as ChatNodeData).inputValue ?? '').trim()
  if (!input) return false
  try {
    const parsed = JSON.parse(input) as unknown
    return typeof parsed === 'object' && parsed !== null
  } catch {
    return false
  }
}

export function hasParallelContextPath(nodes: Node[], edges: Edge[]): boolean {
  const chat = nodes.find((n) => n.type === 'chat')
  const datetime = nodes.find(
    (n) => n.type === 'tool' && (n.data as ToolNodeData).toolType === 'datetime'
  )
  const agent = nodes.find((n) => n.type === 'agent')
  if (!chat || !datetime || !agent) return false

  return (
    hasValidEdge(nodes, edges, chat.id, agent.id, 'message', 'context') &&
    hasValidEdge(nodes, edges, datetime.id, agent.id, 'out', 'context')
  )
}

export function parallelQuestionDropped(nodes: Node[]): boolean {
  const chat = nodes.find((n) => n.type === 'chat')
  if (!chat) return false
  const input = ((chat.data as ChatNodeData).inputValue ?? '').trim().toLowerCase()
  return /what day|today|date/.test(input)
}

export function chatTextEvidenceDropped(nodes: Node[]): boolean {
  const chat = nodes.find((n) => n.type === 'chat')
  if (!chat) return false
  return Boolean(((chat.data as ChatNodeData).inputValue ?? '').trim())
}

export function agentRoleBriefed(nodes: Node[]): boolean {
  const agents = nodes.filter((n) => n.type === 'agent')
  return agents.some((n) => {
    const role = (n.data as AgentNodeData).role?.trim() ?? ''
    if (!role) return false
    if (/critic/i.test(role)) return true
    return role !== DEFAULT_AGENT_ROLE
  })
}

export function workflowNamed(snapshot: TutorialSnapshot): boolean {
  return snapshot.workflowName.trim() !== DEFAULT_WORKFLOW_NAME
}

export function chatEvidenceDropped(nodes: Node[]): boolean {
  const chat = nodes.find((n) => n.type === 'chat')
  if (!chat) return false
  const input = ((chat.data as ChatNodeData).inputValue ?? '').trim().toLowerCase()
  if (!input) return false
  return /wiki|\.org|\.com|http/.test(input)
}

export function portBlockingLessonSeen(snapshot: TutorialSnapshot): boolean {
  return snapshot.connectionRejectionCount > 0
}

const WORKFLOW_ERROR_MARKER = '⚠ Some workflow steps failed'

export function isSuccessfulAssistantReply(content: string, messageId?: string): boolean {
  if (messageId?.endsWith('-err')) return false
  const trimmed = content.trim()
  if (!trimmed) return false
  if (trimmed.includes(WORKFLOW_ERROR_MARKER)) return false
  if (/^(workflow failed|no free brain|could not fetch)/i.test(trimmed)) return false
  return true
}

export function investigationLaunched(snapshot: TutorialSnapshot): boolean {
  if (!snapshot.runFinished) return false
  const chat = snapshot.nodes.find((n) => n.type === 'chat')
  if (!chat) return false
  const messages = (chat.data as ChatNodeData).messages ?? []
  const assistant = [...messages].reverse().find((m) => m.role === 'assistant')
  if (!assistant) return false
  return isSuccessfulAssistantReply(assistant.content, assistant.id)
}

export function getStepValidator(
  stepId: string
): ((snapshot: TutorialSnapshot) => boolean) | null {
  switch (stepId) {
    case 'drag-chat':
      return (s) => hasNodeType(s.nodes, 'chat')
    case 'drag-scraper':
      return (s) => hasNodeType(s.nodes, 'tool', 'web-scraper')
    case 'drag-agent':
      return (s) => hasNodeType(s.nodes, 'agent')
    case 'wire-nodes':
      return (s) => hasSnackInvestigatorPath(s.nodes, s.edges)
    case 'brief-agent':
      return (s) => agentRoleBriefed(s.nodes)
    case 'name-quest':
      return (s) => workflowNamed(s)
    case 'drop-evidence':
      return (s) => chatEvidenceDropped(s.nodes)
    case 'launch':
      return (s) => investigationLaunched(s)
    case 'pipeline-drag-chat':
      return (s) => hasNodeType(s.nodes, 'chat')
    case 'pipeline-drag-json':
      return (s) => hasNodeType(s.nodes, 'tool', 'json-tool')
    case 'pipeline-drag-script':
      return (s) => hasNodeType(s.nodes, 'tool', 'custom-script')
    case 'pipeline-drag-agent':
      return (s) => hasNodeType(s.nodes, 'agent')
    case 'pipeline-ports-lesson':
      return (s) => portBlockingLessonSeen(s)
    case 'pipeline-wire':
      return (s) => hasDataPipelinePath(s.nodes, s.edges)
    case 'pipeline-script':
      return (s) => customScriptConfigured(s.nodes)
    case 'pipeline-drop-json':
      return (s) => chatJsonEvidenceDropped(s.nodes)
    case 'pipeline-launch':
      return (s) => investigationLaunched(s)
    case 'encoding-drag-chat':
      return (s) => hasNodeType(s.nodes, 'chat')
    case 'encoding-drag-encode':
      return (s) => hasNodeType(s.nodes, 'tool', 'base64-encode')
    case 'encoding-drag-decode':
      return (s) => hasNodeType(s.nodes, 'tool', 'base64-decode')
    case 'encoding-drag-agent':
      return (s) => hasNodeType(s.nodes, 'agent')
    case 'encoding-wire':
      return (s) => hasEncodingChainPath(s.nodes, s.edges)
    case 'encoding-drop-text':
      return (s) => chatTextEvidenceDropped(s.nodes)
    case 'encoding-launch':
      return (s) => investigationLaunched(s)
    case 'parallel-drag-chat':
      return (s) => hasNodeType(s.nodes, 'chat')
    case 'parallel-drag-datetime':
      return (s) => hasNodeType(s.nodes, 'tool', 'datetime')
    case 'parallel-drag-agent':
      return (s) => hasNodeType(s.nodes, 'agent')
    case 'parallel-wire':
      return (s) => hasParallelContextPath(s.nodes, s.edges)
    case 'parallel-drop-question':
      return (s) => parallelQuestionDropped(s.nodes)
    case 'parallel-launch':
      return (s) => investigationLaunched(s)
    default:
      return null
  }
}

export function isStepComplete(stepId: string, snapshot: TutorialSnapshot): boolean {
  const validator = getStepValidator(stepId)
  if (!validator) return false
  return validator(snapshot)
}
