import type { Edge, Node } from '@xyflow/react'
import type { ToolNodeData } from '../types'
import { createAgentNode, createChatNode, createToolNode } from '../components/canvas/nodeFactory'
import { createWorkflowEdgeWithHandles } from './workflowEdges'
import { useWorkflowStore } from '../stores/workflowStore'

export type ExampleWorkflowId =
  | 'parallel-context'
  | 'serial-message'
  | 'tool-only'
  | 'research-stack'
  | 'scraper-cleanup'
  | 'capture-only'

export interface ExampleWorkflowMeta {
  id: ExampleWorkflowId
  name: string
  description: string
}

export const EXAMPLE_WORKFLOWS: ExampleWorkflowMeta[] = [
  {
    id: 'parallel-context',
    name: 'Parallel context',
    description: 'Chat + Date & Time wired in parallel to Agent Context',
  },
  {
    id: 'serial-message',
    name: 'Serial + preserved message',
    description: 'Chat → Trim → Agent — your message still reaches the Agent',
  },
  {
    id: 'tool-only',
    name: 'Tool-only (no Chat)',
    description: 'Date & Time + Clipboard → Agent — run from Agent inspector',
  },
  {
    id: 'research-stack',
    name: 'Research stack',
    description: 'Chat + Web Scraper + Date & Time → Agent',
  },
  {
    id: 'scraper-cleanup',
    name: 'Scraper cleanup',
    description: 'Web Scraper → HTML to text → Agent → Speech',
  },
  {
    id: 'capture-only',
    name: 'Capture only',
    description: 'Web Scraper → HTML to text → Text Output — no Chat, Run capture',
  },
]

function buildParallelContextWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const chat = createChatNode({ x: 60, y: 200 })
  const datetime = createToolNode({ x: 60, y: 380 }, 'datetime')
  datetime.data = {
    label: 'Date & Time',
    toolType: 'datetime',
    config: { mode: 'format-now' },
    autoRun: true,
  } as ToolNodeData
  const agent = createAgentNode({ x: 440, y: 260 })
  agent.data = {
    ...agent.data,
    label: 'Context Assistant',
    role: 'Helper',
    systemPrompt:
      'You answer using all context blocks. When asked about the date or time, use the Date & Time block.',
  }

  const edges = [
    createWorkflowEdgeWithHandles(chat, agent, 'message', 'context', 'e-chat-agent'),
    createWorkflowEdgeWithHandles(datetime, agent, 'out', 'context', 'e-dt-agent'),
  ]
  return { nodes: [chat, datetime, agent], edges, name: 'Example — Parallel context' }
}

function buildSerialMessageWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const chat = createChatNode({ x: 60, y: 220 })
  const trim = createToolNode({ x: 280, y: 220 }, 'trim-text')
  trim.data = { label: 'Trim text', toolType: 'trim-text' } as ToolNodeData
  const agent = createAgentNode({ x: 520, y: 220 })
  agent.data = {
    ...agent.data,
    label: 'Echo Agent',
    role: 'Assistant',
    systemPrompt: 'Reply to the user message. Mention that their text was trimmed.',
  }

  const edges = [
    createWorkflowEdgeWithHandles(chat, trim, 'message', 'in', 'e-chat-trim'),
    createWorkflowEdgeWithHandles(trim, agent, 'out', 'context', 'e-trim-agent'),
  ]
  return { nodes: [chat, trim, agent], edges, name: 'Example — Serial + preserved message' }
}

function buildToolOnlyWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const datetime = createToolNode({ x: 80, y: 180 }, 'datetime')
  datetime.data = {
    label: 'Date & Time',
    toolType: 'datetime',
    config: { mode: 'format-now' },
    autoRun: true,
  } as ToolNodeData
  const clipboard = createToolNode({ x: 80, y: 360 }, 'clipboard')
  clipboard.data = {
    label: 'Clipboard',
    toolType: 'clipboard',
    config: { mode: 'read' },
    autoRun: true,
  } as ToolNodeData
  const agent = createAgentNode({ x: 460, y: 260 })
  agent.data = {
    ...agent.data,
    label: 'Standalone Agent',
    role: 'Reporter',
    systemPrompt:
      'Summarize the context blocks. No Chat block — the user runs this workflow from the Agent inspector Run button.',
  }

  const edges = [
    createWorkflowEdgeWithHandles(datetime, agent, 'out', 'context', 'e-dt-agent'),
    createWorkflowEdgeWithHandles(clipboard, agent, 'out', 'context', 'e-clip-agent'),
  ]
  return { nodes: [datetime, clipboard, agent], edges, name: 'Example — Tool-only' }
}

function buildResearchStackWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const chat = createChatNode({ x: 40, y: 200 })
  const scraper = createToolNode({ x: 40, y: 380 }, 'web-scraper')
  scraper.data = {
    label: 'Web Scraper',
    toolType: 'web-scraper',
    config: { url: 'https://en.wikipedia.org/wiki/Photosynthesis' },
    autoRun: true,
  } as ToolNodeData
  const datetime = createToolNode({ x: 260, y: 380 }, 'datetime')
  datetime.data = {
    label: 'Date & Time',
    toolType: 'datetime',
    config: { mode: 'format-now' },
    autoRun: true,
  } as ToolNodeData
  const agent = createAgentNode({ x: 520, y: 260 })
  agent.data = {
    ...agent.data,
    label: 'Research Agent',
    role: 'Researcher',
    systemPrompt:
      'Combine the user question, scraped page, and current timestamp into a concise research summary.',
  }

  const edges = [
    createWorkflowEdgeWithHandles(chat, agent, 'message', 'context', 'e-chat-agent'),
    createWorkflowEdgeWithHandles(scraper, agent, 'out', 'context', 'e-scrape-agent'),
    createWorkflowEdgeWithHandles(datetime, agent, 'out', 'context', 'e-dt-agent'),
  ]
  return { nodes: [chat, scraper, datetime, agent], edges, name: 'Example — Research stack' }
}

function buildScraperCleanupWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const scraper = createToolNode({ x: 40, y: 220 }, 'web-scraper')
  scraper.data = {
    label: 'Web Scraper',
    toolType: 'web-scraper',
    config: { url: 'https://en.wikipedia.org/wiki/Photosynthesis' },
    autoRun: true,
  } as ToolNodeData
  const html = createToolNode({ x: 300, y: 220 }, 'html-to-text')
  html.data = { label: 'HTML To Text', toolType: 'html-to-text' } as ToolNodeData
  const agent = createAgentNode({ x: 560, y: 200 })
  agent.data = {
    ...agent.data,
    label: 'Summary Agent',
    role: 'Narrator',
    systemPrompt: 'Summarize the cleaned page text in 2–3 sentences, plain language.',
  }
  const speech = createToolNode({ x: 560, y: 380 }, 'speech')
  speech.data = {
    label: 'Speech',
    toolType: 'speech',
    config: { mode: 'tts', language: 'en-US' },
  } as ToolNodeData

  const edges = [
    createWorkflowEdgeWithHandles(scraper, html, 'out', 'in', 'e-scrape-html'),
    createWorkflowEdgeWithHandles(html, agent, 'out', 'context', 'e-html-agent'),
    createWorkflowEdgeWithHandles(agent, speech, 'out', 'in', 'e-agent-speech'),
  ]
  return { nodes: [scraper, html, agent, speech], edges, name: 'Example — Scraper cleanup' }
}

function buildCaptureOnlyWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const scraper = createToolNode({ x: 40, y: 220 }, 'web-scraper')
  scraper.data = {
    label: 'Web Scraper',
    toolType: 'web-scraper',
    config: { url: 'https://en.wikipedia.org/wiki/Photosynthesis' },
    autoRun: true,
  } as ToolNodeData
  const html = createToolNode({ x: 300, y: 220 }, 'html-to-text')
  html.data = { label: 'HTML To Text', toolType: 'html-to-text' } as ToolNodeData
  const output = createToolNode({ x: 560, y: 220 }, 'text-output')
  output.data = {
    label: 'Text Output',
    toolType: 'text-output',
    outputLog: [],
  } as ToolNodeData

  const edges = [
    createWorkflowEdgeWithHandles(scraper, html, 'out', 'in', 'e-scrape-html'),
    createWorkflowEdgeWithHandles(html, output, 'out', 'in', 'e-html-output'),
  ]
  return { nodes: [scraper, html, output], edges, name: 'Example — Capture only' }
}

const BUILDERS: Record<
  ExampleWorkflowId,
  () => { nodes: Node[]; edges: Edge[]; name: string }
> = {
  'parallel-context': buildParallelContextWorkflow,
  'serial-message': buildSerialMessageWorkflow,
  'tool-only': buildToolOnlyWorkflow,
  'research-stack': buildResearchStackWorkflow,
  'scraper-cleanup': buildScraperCleanupWorkflow,
  'capture-only': buildCaptureOnlyWorkflow,
}

export function buildExampleWorkflow(id: ExampleWorkflowId): {
  nodes: Node[]
  edges: Edge[]
  name: string
} {
  return BUILDERS[id]()
}

export function loadExampleWorkflow(id: ExampleWorkflowId): void {
  const { nodes, edges, name } = buildExampleWorkflow(id)
  const store = useWorkflowStore.getState()
  store.setNodes(nodes)
  store.setEdges(edges)
  store.setWorkflowName(name)
  store.markDirty()
}
