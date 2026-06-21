import type { Node, Edge } from '@xyflow/react'
import type { AgentNodeData, ToolNodeData, ChatNodeData, ApiKeys, ExecutionContext } from '../types'
import { getEngine } from '../engines'
import { resolveAgentBrain } from '../lib/brainResolver'
import type { ChatMessage } from '../engines/types'
import { getTool, isToolRequirementMet, getToolRequirementMessage } from '../tools/registry'
import type { ToolType } from '../tools/registry'
import { useDebugStore } from '../stores/debugStore'
import { useExecutionStore } from '../stores/executionStore'
import { useWorkflowStore } from '../stores/workflowStore'
import { getPrimaryInput, textPortValue, type PortValue } from '../lib/ports'
import { getPrimaryOutputValue } from '../tools/registryHelpers'
import { resolveEdgeSourceHandle, resolveEdgeTargetHandle } from '../lib/nodePorts'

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
    for (const neighbor of adjacency.get(node.id)!) {
      const deg = inDegree.get(neighbor)! - 1
      inDegree.set(neighbor, deg)
      if (deg === 0) {
        const n = nodes.find((nd) => nd.id === neighbor)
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

function getUpstreamEdges(nodeId: string, edges: Edge[]): Edge[] {
  return edges.filter((e) => e.target === nodeId)
}

function getDownstreamNodes(nodeId: string, edges: Edge[]): string[] {
  return edges.filter((e) => e.source === nodeId).map((e) => e.target)
}

function getNodeOutputValue(nodeId: string, context: ExecutionContext): string {
  const toolPorts = context.toolResults[nodeId]
  const varPorts = context.variables[nodeId]
  const map = toolPorts ?? varPorts
  if (map) {
    if (map.out) return map.out.value
    const first = Object.values(map)[0]
    return first?.value ?? ''
  }
  return context.legacyVariables?.[nodeId] ?? ''
}

export const __testOnly = { getNodeOutputValue }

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
    this.context = { variables: {}, toolResults: {}, legacyVariables: {} }
  }

  async execute(userInput: string, startNodeId?: string): Promise<string> {
    const executionStore = useExecutionStore.getState()
    const workflowStore = useWorkflowStore.getState()

    executionStore.setRunning(true)
    executionStore.clearThinking()
    this.context = { variables: {}, toolResults: {}, legacyVariables: {} }

    try {
      const chatNode = startNodeId
        ? this.nodes.find((n) => n.id === startNodeId)
        : this.nodes.find((n) => n.type === 'chat')

      if (!chatNode) {
        throw new Error('No chat/trigger node found in workflow')
      }

      this.log({ level: 'info', source: 'Orchestrator', message: `Starting execution with input: "${userInput.slice(0, 100)}..."` })
      this.context.variables[chatNode.id] = { message: textPortValue(userInput) }
      this.context.legacyVariables![chatNode.id] = userInput

      const reachable = getReachableNodeIds(chatNode.id, this.edges)
      const sorted = topologicalSort(this.nodes, this.edges).filter((n) => reachable.has(n.id))
      const nodeErrors: string[] = []
      let finalOutput = userInput

      for (const node of sorted) {
        if (node.id === chatNode.id && node.type === 'chat') continue

        executionStore.setCurrentNode(node.id)
        executionStore.addThinkingNode(node.id)
        workflowStore.updateNodeData(node.id, {
          isThinking: true,
          isActive: node.type === 'tool',
        } as Partial<AgentNodeData>)

        try {
          const output = await this.executeNode(node)
          finalOutput = output

          if (node.type === 'agent') {
            workflowStore.updateNodeData(node.id, {
              isThinking: false,
              isActive: false,
              lastOutput: output,
            } as Partial<AgentNodeData>)
          } else if (node.type === 'tool') {
            workflowStore.updateNodeData(node.id, {
              isThinking: false,
              isActive: false,
              lastOutput: output,
            } as Partial<ToolNodeData>)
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
              isActive: false,
              lastOutput: `Error: ${message}`,
            } as Partial<AgentNodeData>)
          } else {
            workflowStore.updateNodeData(node.id, {
              isThinking: false,
              isActive: false,
              lastOutput: `Error: ${message}`,
            } as Partial<ToolNodeData>)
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

      this.log({
        level: nodeErrors.length > 0 ? 'warn' : 'success',
        source: 'Orchestrator',
        message:
          nodeErrors.length > 0
            ? 'Workflow finished with errors'
            : 'Workflow execution completed',
      })
      return outputWithErrors
    } finally {
      executionStore.setRunning(false)
      executionStore.setCurrentNode(null)
    }
  }

  private getPortInputs(nodeId: string, inputPortIds: string[]): Record<string, PortValue> {
    const inputs: Record<string, PortValue> = {}
    const upstreamEdges = getUpstreamEdges(nodeId, this.edges)

    for (const portId of inputPortIds) {
      const matching = upstreamEdges.filter((e) => resolveEdgeTargetHandle(e, this.nodes) === portId)

      if (matching.length === 0) continue

      const values = matching.map((e) => {
        const sourceHandle = resolveEdgeSourceHandle(e, this.nodes)
        const fromTool = this.context.toolResults[e.source]?.[sourceHandle]
        const fromVar = this.context.variables[e.source]?.[sourceHandle]
        return fromTool ?? fromVar ?? textPortValue(getNodeOutputValue(e.source, this.context))
      })

      inputs[portId] = {
        type: values[0].type,
        value: values.map((v) => v.value).filter(Boolean).join('\n\n'),
      }
    }

    if (Object.keys(inputs).length === 0) {
      const legacy = upstreamEdges
        .map((e) => getNodeOutputValue(e.source, this.context))
        .filter(Boolean)
        .join('\n\n')
      if (legacy && inputPortIds[0]) {
        inputs[inputPortIds[0]] = textPortValue(legacy)
      }
    }

    return inputs
  }

  private storeNodeOutput(nodeId: string, outputs: Record<string, PortValue>, isTool: boolean): string {
    const primary = getPrimaryOutputValue(outputs)
    if (isTool) {
      this.context.toolResults[nodeId] = outputs
    } else {
      this.context.variables[nodeId] = outputs
    }
    this.context.legacyVariables![nodeId] = primary
    return primary
  }

  private async executeNode(node: Node): Promise<string> {
    switch (node.type) {
      case 'agent':
        return this.executeAgent(node)
      case 'tool':
        return this.executeTool(node)
      case 'chat':
        return this.context.legacyVariables?.[node.id] ?? ''
      default:
        return ''
    }
  }

  private async executeAgent(node: Node): Promise<string> {
    const data = node.data as AgentNodeData
    const inputs = this.getPortInputs(node.id, ['context', 'in'])
    const input = getPrimaryInput(inputs)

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
      model: resolved.model ?? data.model,
      onModelRetry: (from, to, error) => {
        this.log({
          level: 'info',
          source: data.label || node.id,
          message: `${engine.name}: ${from} unavailable, trying ${to}…`,
          data: { error: error.slice(0, 200) },
        })
      },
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

    return this.storeNodeOutput(node.id, { out: textPortValue(result.content) }, false)
  }

  private async executeTool(node: Node): Promise<string> {
    const data = node.data as ToolNodeData
    const tool = getTool(data.toolType as ToolType)
    const inputPortIds = tool.inputs.map((p) => p.id)
    const portInputs = this.getPortInputs(node.id, inputPortIds)

    this.log({
      level: 'info',
      source: data.label || node.id,
      message: `Running tool: ${tool.id}`,
    })

    if (!isToolRequirementMet(tool.requirement, this.apiKeys)) {
      throw new Error(getToolRequirementMessage(tool.requirement))
    }

    const ctx = {
      apiKeys: this.apiKeys,
      log: (level: 'info' | 'warn' | 'error', message: string) => {
        this.log({ level, source: data.label || node.id, message })
      },
    }

    const outputs = await tool.run(portInputs, data.config ?? {}, ctx)
    const primary = this.storeNodeOutput(node.id, outputs, true)

    this.log({
      level: 'success',
      source: data.label || node.id,
      message: `Tool completed (${primary.length} chars output)`,
    })

    return primary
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

export function getUpstreamNodes(nodeId: string, edges: Edge[]): string[] {
  return edges.filter((e) => e.target === nodeId).map((e) => e.source)
}

export { getDownstreamNodes, getReachableNodeIds }
