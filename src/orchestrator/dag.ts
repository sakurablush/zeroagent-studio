import type { Node, Edge } from '@xyflow/react'
import type { AgentNodeData, ToolNodeData, ChatNodeData, ApiKeys, ExecutionContext } from '../types'
import { getEngine } from '../engines'
import { resolveAgentBrain } from '../lib/brainResolver'
import type { ChatMessage } from '../engines/types'
import { readLocalFile, scrapeWebPage, runSpeechTool } from '../tools'
import type { SpeechMode } from '../tools/speech'
import { normalizeHttpUrl } from '../lib/validateUrl'
import { useDebugStore } from '../stores/debugStore'
import { useExecutionStore } from '../stores/executionStore'
import { useWorkflowStore } from '../stores/workflowStore'

type LogFn = (entry: { level: 'info' | 'warn' | 'error' | 'success' | 'thought'; source: string; message: string; data?: unknown }) => void

function topologicalSort(nodes: Node[], edges: Edge[]): Node[] {
  const adjacency = new Map<string, string[]>()
  const inDegree = new Map<string, number>()

  nodes.forEach((n) => {
    adjacency.set(n.id, [])
    inDegree.set(n.id, 0)
  })

  edges.forEach((e) => {
    adjacency.get(e.source)?.push(e.target)
    inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1)
  })

  const queue = nodes.filter((n) => inDegree.get(n.id) === 0)
  const sorted: Node[] = []

  while (queue.length > 0) {
    const node = queue.shift()!
    sorted.push(node)
    // v8 ignore next -- all queued nodes are initialized in adjacency; empty list is defensive
    for (const neighbor of adjacency.get(node.id) ?? []) {
      // v8 ignore next -- external neighbor ids from corrupted edges default to degree 1
      const deg = (inDegree.get(neighbor) ?? 1) - 1
      inDegree.set(neighbor, deg)
      if (deg === 0) {
        const n = nodes.find((nd) => nd.id === neighbor)
        // v8 ignore next -- neighbor id may reference a deleted node in corrupted graphs
        if (n) queue.push(n)
      }
    }
  }

  if (sorted.length !== nodes.length) {
    throw new Error('Workflow contains a cycle. Remove circular connections before running.')
  }

  return sorted
}

function getReachableNodeIds(startId: string, edges: Edge[]): Set<string> {
  const reachable = new Set<string>([startId])
  const queue = [startId]

  while (queue.length > 0) {
    const current = queue.shift()!
    for (const next of getDownstreamNodes(current, edges)) {
      if (!reachable.has(next)) {
        reachable.add(next)
        queue.push(next)
      }
    }
  }

  return reachable
}

function formatWorkflowErrors(errors: string[]): string {
  if (errors.length === 0) return ''
  return `\n\n⚠ Some workflow steps failed:\n${errors.map((e) => `• ${e}`).join('\n')}`
}

function getUpstreamNodes(nodeId: string, edges: Edge[]): string[] {
  return edges.filter((e) => e.target === nodeId).map((e) => e.source)
}

function getDownstreamNodes(nodeId: string, edges: Edge[]): string[] {
  return edges.filter((e) => e.source === nodeId).map((e) => e.target)
}

export class DAGOrchestrator {
  private nodes: Node[]
  private edges: Edge[]
  private apiKeys: ApiKeys
  private log: LogFn
  private context: ExecutionContext

  constructor(nodes: Node[], edges: Edge[], apiKeys: ApiKeys, log?: LogFn) {
    this.nodes = nodes
    this.edges = edges
    this.apiKeys = apiKeys
    this.log = log ?? (() => {})
    this.context = { variables: {}, toolResults: {} }
  }

  async execute(userInput: string, startNodeId?: string): Promise<string> {
    const executionStore = useExecutionStore.getState()
    const workflowStore = useWorkflowStore.getState()

    executionStore.setRunning(true)
    executionStore.clearThinking()
    this.context = { variables: {}, toolResults: {} }

    try {
      const chatNode = startNodeId
        ? this.nodes.find((n) => n.id === startNodeId)
        : this.nodes.find((n) => n.type === 'chat')

      if (!chatNode) {
        throw new Error('No chat/trigger node found in workflow')
      }

      this.log({ level: 'info', source: 'Orchestrator', message: `Starting execution with input: "${userInput.slice(0, 100)}..."` })
      this.context.variables[chatNode.id] = userInput

      const reachable = getReachableNodeIds(chatNode.id, this.edges)
      const sorted = topologicalSort(this.nodes, this.edges).filter((n) => reachable.has(n.id))
      const nodeErrors: string[] = []
      let finalOutput = userInput

      for (const node of sorted) {
        if (node.id === chatNode.id && node.type === 'chat') continue

        executionStore.setCurrentNode(node.id)
        executionStore.addThinkingNode(node.id)
        workflowStore.updateNodeData(node.id, { isThinking: true } as Partial<AgentNodeData>)

        try {
          const output = await this.executeNode(node)
          this.context.variables[node.id] = output
          finalOutput = output

          if (node.type === 'agent') {
            workflowStore.updateNodeData(node.id, {
              isThinking: false,
              lastOutput: output,
            } as Partial<AgentNodeData>)
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err)
          const label =
            (node.data as AgentNodeData | ToolNodeData).label || node.id
          nodeErrors.push(`${label}: ${message}`)
          this.log({ level: 'error', source: label, message })
          if (node.type === 'agent') {
            workflowStore.updateNodeData(node.id, {
              isThinking: false,
              lastOutput: `Error: ${message}`,
            } as Partial<AgentNodeData>)
          } else {
            workflowStore.updateNodeData(node.id, { isThinking: false } as Partial<AgentNodeData>)
          }
        } finally {
          executionStore.removeThinkingNode(node.id)
        }
      }

      const outputWithErrors = finalOutput + formatWorkflowErrors(nodeErrors)
      const storeNodes = useWorkflowStore.getState().nodes ?? this.nodes
      const freshChat = storeNodes.find((n) => n.id === chatNode.id)
      const chatMessages =
        (freshChat?.data as ChatNodeData | undefined)?.messages ??
        (chatNode.data as ChatNodeData).messages ??
        []

      const assistantMessage = {
        id: `msg-${Date.now()}`,
        role: 'assistant' as const,
        content: outputWithErrors,
        timestamp: Date.now(),
      }

      workflowStore.updateNodeData(chatNode.id, {
        messages: [...chatMessages, assistantMessage],
        isRunning: false,
      } as Partial<ChatNodeData>)

      this.log({ level: 'success', source: 'Orchestrator', message: 'Workflow execution completed' })
      return outputWithErrors
    } finally {
      executionStore.setRunning(false)
      executionStore.setCurrentNode(null)
    }
  }

  private getNodeInput(nodeId: string): string {
    const upstream = getUpstreamNodes(nodeId, this.edges)
    // v8 ignore next -- reachable nodes always have upstream from the chat trigger
    if (upstream.length === 0) return ''

    return upstream
      .map((id) => this.context.variables[id] ?? this.context.toolResults[id] ?? '')
      .filter(Boolean)
      .join('\n\n')
  }

  private async executeNode(node: Node): Promise<string> {
    switch (node.type) {
      case 'agent':
        return this.executeAgent(node)
      case 'tool':
        return this.executeTool(node)
      case 'chat':
        return this.context.variables[node.id] ?? ''
      default:
        return ''
    }
  }

  private async executeAgent(node: Node): Promise<string> {
    const data = node.data as AgentNodeData
    const input = this.getNodeInput(node.id)

    this.log({
      level: 'thought',
      source: data.label || node.id,
      message: `Agent "${data.role}" processing...`,
      data: { brain: data.brain, input: input.slice(0, 200) },
    })

    const resolved = resolveAgentBrain(data.brain, this.apiKeys, data.model)

    if (resolved.fallbackNote) {
      this.log({
        level: 'warn',
        source: data.label || node.id,
        message: resolved.fallbackNote,
      })
    }

    const engine = getEngine(resolved.brain, this.apiKeys)
    const available = await engine.isAvailable()

    if (!available) {
      throw new Error(
        `No free brain available. Try Transformers.js (works on any PC) or add a free API key in Settings.`
      )
    }

    const messages: ChatMessage[] = []
    if (data.systemPrompt) {
      messages.push({ role: 'system', content: data.systemPrompt })
    }
    messages.push({
      role: 'user',
      content: `Role: ${data.role}\n\nInput:\n${input}`,
    })

    this.log({
      level: 'info',
      source: data.label || node.id,
      message: `Calling ${engine.name}...`,
      data: { requested: data.brain, using: resolved.brain, model: resolved.model },
    })

    const result = await engine.chat(messages, {
      // v8 ignore next -- resolved.model is set when configured; data.model is the fallback
      model: resolved.model ?? data.model,
    })

    this.log({
      level: 'success',
      source: data.label || node.id,
      message: `Response received (${result.content.length} chars)`,
      data: { model: result.model, usage: result.usage },
    })

    this.log({
      level: 'thought',
      source: data.label || node.id,
      message: result.content.slice(0, 500) + (result.content.length > 500 ? '...' : ''),
    })

    return result.content
  }

  private async executeTool(node: Node): Promise<string> {
    const data = node.data as ToolNodeData
    const input = this.getNodeInput(node.id)

    this.log({
      level: 'info',
      source: data.label || node.id,
      message: `Running tool: ${data.toolType}`,
    })

    let result: string

    switch (data.toolType) {
      case 'file-reader': {
        const file = await readLocalFile()
        result = `File: ${file.name}\nSize: ${file.size} bytes\n\n${file.content.slice(0, 4000)}`
        break
      }
      case 'web-scraper': {
        const url = input.trim() || data.config?.url || ''
        const normalized = normalizeHttpUrl(url)
        const scraped = await scrapeWebPage(normalized)
        result = `Title: ${scraped.title}\nURL: ${scraped.url}\n\n${scraped.text}`
        break
      }
      case 'speech': {
        const mode = (data.config?.mode as SpeechMode) ?? 'stt'
        const language = data.config?.language ?? 'en-US'
        result = await runSpeechTool(input, { mode, language, text: input })
        break
      }
      default:
        result = input
    }

    this.context.toolResults[node.id] = result
    this.log({
      level: 'success',
      source: data.label || node.id,
      message: `Tool completed (${result.length} chars output)`,
    })

    return result
  }
}

export async function runWorkflow(
  nodes: Node[],
  edges: Edge[],
  userInput: string,
  apiKeys: ApiKeys
): Promise<string> {
  const log = useDebugStore.getState().addLog
  const orchestrator = new DAGOrchestrator(nodes, edges, apiKeys, log)
  return orchestrator.execute(userInput)
}

export function getExecutionOrder(nodes: Node[], edges: Edge[]): Node[] {
  return topologicalSort(nodes, edges)
}

export { getUpstreamNodes, getDownstreamNodes, getReachableNodeIds }
