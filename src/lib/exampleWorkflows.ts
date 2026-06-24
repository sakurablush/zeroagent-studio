import type { Edge, Node } from '@xyflow/react'
import type { ToolNodeData } from '../types'
import { createAgentNode, createChatNode, createToolNode } from '../components/canvas/nodeFactory'
import { createWorkflowEdgeWithHandles } from './workflowEdges'
import { useWorkflowStore } from '../stores/workflowStore'
import { layoutWorkflowNodes } from './workflowLayout'
import { fitWorkflowView } from './flowCanvasRegistry'

const PLACEHOLDER_POSITION = { x: 0, y: 0 }

export type ExampleWorkflowId =
  | 'quick-start'
  | 'meme-math'
  | 'encode-boomerang'
  | 'json-glow-up'
  | 'parallel-context'
  | 'serial-message'
  | 'research-stack'
  | 'scraper-cleanup'
  | 'id-factory'
  | 'tool-only'
  | 'capture-only'

export interface ExampleWorkflowMeta {
  id: ExampleWorkflowId
  name: string
  description: string
  featured?: boolean
}

export const EXAMPLE_WORKFLOWS: ExampleWorkflowMeta[] = [
  {
    id: 'quick-start',
    name: 'Hello, Agent',
    description: 'Chat + Agent wired up — type and get a reply in seconds',
    featured: true,
  },
  {
    id: 'meme-math',
    name: 'Math hotline',
    description: 'Chat → Calculator → Agent — send an expression, get a witty answer',
  },
  {
    id: 'encode-boomerang',
    name: 'Encode boomerang',
    description: 'Chat → Base64 encode → decode → Agent — text round-trips before the reply',
  },
  {
    id: 'json-glow-up',
    name: 'JSON glow-up',
    description: 'Chat → JSON pretty-print → Agent — paste messy JSON, get a clean summary',
  },
  {
    id: 'parallel-context',
    name: 'Double context',
    description: 'Chat + Date & Time in parallel to Agent Context',
  },
  {
    id: 'serial-message',
    name: 'Trim & deliver',
    description: 'Chat → Trim → Agent — your message still reaches the Agent',
  },
  {
    id: 'research-stack',
    name: 'Research party',
    description: 'Chat + Web Scraper + Date & Time → Agent',
  },
  {
    id: 'scraper-cleanup',
    name: 'Wiki to podcast',
    description: 'Web Scraper → HTML to text → Agent → Speech',
  },
  {
    id: 'id-factory',
    name: 'ID factory',
    description: 'Date & Time + UUID v4 → Agent → Text Output — run Agent, then check capture',
  },
  {
    id: 'tool-only',
    name: 'No chat needed',
    description: 'Date & Time + Clipboard → Agent — run from Agent inspector',
  },
  {
    id: 'capture-only',
    name: 'Silent scraper',
    description: 'Web Scraper → HTML to text → Text Output — Run capture, no Chat',
  },
]

export function sortExampleWorkflows(workflows: ExampleWorkflowMeta[]): ExampleWorkflowMeta[] {
  return [...workflows].sort((a, b) => {
    if (a.featured && !b.featured) return -1
    if (!a.featured && b.featured) return 1
    return 0
  })
}

export function listExampleWorkflows(): ExampleWorkflowMeta[] {
  return sortExampleWorkflows(EXAMPLE_WORKFLOWS)
}

function buildQuickStartWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const chat = createChatNode(PLACEHOLDER_POSITION)
  const agent = createAgentNode(PLACEHOLDER_POSITION)
  agent.data = {
    ...agent.data,
    label: 'Hello Agent',
    role: 'Helper',
    systemPrompt: 'You are a helpful assistant. Answer clearly and briefly.',
  }

  const edges = [createWorkflowEdgeWithHandles(chat, agent, 'message', 'context', 'e-quick-agent')]
  return { nodes: [chat, agent], edges, name: 'Example — Hello, Agent' }
}

function buildMemeMathWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const chat = createChatNode(PLACEHOLDER_POSITION)
  const calculator = createToolNode(PLACEHOLDER_POSITION, 'calculator')
  calculator.data = { label: 'Calculator', toolType: 'calculator' } as ToolNodeData
  const agent = createAgentNode(PLACEHOLDER_POSITION)
  agent.data = {
    ...agent.data,
    label: 'Math Hotline',
    role: 'Tutor',
    systemPrompt:
      'You are a witty math tutor. Use the calculator result in your answer. Keep it short and fun.',
  }

  const edges = [
    createWorkflowEdgeWithHandles(chat, calculator, 'message', 'in', 'e-chat-calc'),
    createWorkflowEdgeWithHandles(calculator, agent, 'out', 'context', 'e-calc-agent'),
  ]
  return { nodes: [chat, calculator, agent], edges, name: 'Example — Math hotline' }
}

function buildEncodeBoomerangWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const chat = createChatNode(PLACEHOLDER_POSITION)
  const encode = createToolNode(PLACEHOLDER_POSITION, 'base64-encode')
  encode.data = { label: 'Base64 Encode', toolType: 'base64-encode' } as ToolNodeData
  const decode = createToolNode(PLACEHOLDER_POSITION, 'base64-decode')
  decode.data = { label: 'Base64 Decode', toolType: 'base64-decode' } as ToolNodeData
  const agent = createAgentNode(PLACEHOLDER_POSITION)
  agent.data = {
    ...agent.data,
    label: 'Decode Detective',
    role: 'Encoder',
    systemPrompt:
      'Confirm the user text survived a Base64 round-trip. Mention encode → decode briefly, then answer their question.',
  }

  const edges = [
    createWorkflowEdgeWithHandles(chat, encode, 'message', 'in', 'e-chat-encode'),
    createWorkflowEdgeWithHandles(encode, decode, 'out', 'in', 'e-encode-decode'),
    createWorkflowEdgeWithHandles(decode, agent, 'out', 'context', 'e-decode-agent'),
  ]
  return { nodes: [chat, encode, decode, agent], edges, name: 'Example — Encode boomerang' }
}

function buildJsonGlowUpWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const chat = createChatNode(PLACEHOLDER_POSITION)
  const json = createToolNode(PLACEHOLDER_POSITION, 'json-tool')
  json.data = {
    label: 'JSON Tool',
    toolType: 'json-tool',
    config: { mode: 'pretty' },
  } as ToolNodeData
  const agent = createAgentNode(PLACEHOLDER_POSITION)
  agent.data = {
    ...agent.data,
    label: 'JSON Stylist',
    role: 'Analyst',
    systemPrompt:
      'Summarize the pretty-printed JSON in plain language. If the user pasted invalid JSON, say so kindly.',
  }

  const edges = [
    createWorkflowEdgeWithHandles(chat, json, 'message', 'in', 'e-chat-json'),
    createWorkflowEdgeWithHandles(json, agent, 'out', 'context', 'e-json-agent'),
  ]
  return { nodes: [chat, json, agent], edges, name: 'Example — JSON glow-up' }
}

function buildParallelContextWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const chat = createChatNode(PLACEHOLDER_POSITION)
  const datetime = createToolNode(PLACEHOLDER_POSITION, 'datetime')
  datetime.data = {
    label: 'Date & Time',
    toolType: 'datetime',
    config: { mode: 'format-now' },
    autoRun: true,
  } as ToolNodeData
  const agent = createAgentNode(PLACEHOLDER_POSITION)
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
  return { nodes: [chat, datetime, agent], edges, name: 'Example — Double context' }
}

function buildSerialMessageWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const chat = createChatNode(PLACEHOLDER_POSITION)
  const trim = createToolNode(PLACEHOLDER_POSITION, 'trim-text')
  trim.data = { label: 'Trim text', toolType: 'trim-text' } as ToolNodeData
  const agent = createAgentNode(PLACEHOLDER_POSITION)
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
  return { nodes: [chat, trim, agent], edges, name: 'Example — Trim & deliver' }
}

function buildToolOnlyWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const datetime = createToolNode(PLACEHOLDER_POSITION, 'datetime')
  datetime.data = {
    label: 'Date & Time',
    toolType: 'datetime',
    config: { mode: 'format-now' },
    autoRun: true,
  } as ToolNodeData
  const clipboard = createToolNode(PLACEHOLDER_POSITION, 'clipboard')
  clipboard.data = {
    label: 'Clipboard',
    toolType: 'clipboard',
    config: { mode: 'read' },
    autoRun: true,
  } as ToolNodeData
  const agent = createAgentNode(PLACEHOLDER_POSITION)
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
  return { nodes: [datetime, clipboard, agent], edges, name: 'Example — No chat needed' }
}

function buildResearchStackWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const chat = createChatNode(PLACEHOLDER_POSITION)
  const scraper = createToolNode(PLACEHOLDER_POSITION, 'web-scraper')
  scraper.data = {
    label: 'Web Scraper',
    toolType: 'web-scraper',
    config: { url: 'https://en.wikipedia.org/wiki/Photosynthesis' },
    autoRun: true,
  } as ToolNodeData
  const datetime = createToolNode(PLACEHOLDER_POSITION, 'datetime')
  datetime.data = {
    label: 'Date & Time',
    toolType: 'datetime',
    config: { mode: 'format-now' },
    autoRun: true,
  } as ToolNodeData
  const agent = createAgentNode(PLACEHOLDER_POSITION)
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
  return { nodes: [chat, scraper, datetime, agent], edges, name: 'Example — Research party' }
}

function buildScraperCleanupWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const scraper = createToolNode(PLACEHOLDER_POSITION, 'web-scraper')
  scraper.data = {
    label: 'Web Scraper',
    toolType: 'web-scraper',
    config: { url: 'https://en.wikipedia.org/wiki/Photosynthesis' },
    autoRun: true,
  } as ToolNodeData
  const html = createToolNode(PLACEHOLDER_POSITION, 'html-to-text')
  html.data = { label: 'HTML To Text', toolType: 'html-to-text' } as ToolNodeData
  const agent = createAgentNode(PLACEHOLDER_POSITION)
  agent.data = {
    ...agent.data,
    label: 'Summary Agent',
    role: 'Narrator',
    systemPrompt: 'Summarize the cleaned page text in 2–3 sentences, plain language.',
  }
  const speech = createToolNode(PLACEHOLDER_POSITION, 'speech')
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
  return { nodes: [scraper, html, agent, speech], edges, name: 'Example — Wiki to podcast' }
}

function buildIdFactoryWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const datetime = createToolNode(PLACEHOLDER_POSITION, 'datetime')
  datetime.data = {
    label: 'Date & Time',
    toolType: 'datetime',
    config: { mode: 'format-now' },
    autoRun: true,
  } as ToolNodeData
  const uuid = createToolNode(PLACEHOLDER_POSITION, 'uuid-v4')
  uuid.data = {
    label: 'UUID v4',
    toolType: 'uuid-v4',
    autoRun: true,
  } as ToolNodeData
  const agent = createAgentNode(PLACEHOLDER_POSITION)
  agent.data = {
    ...agent.data,
    label: 'ID Clerk',
    role: 'Registrar',
    systemPrompt:
      'Report the current timestamp and generated UUID from context. Format as a short log line the user could paste into a ticket.',
  }
  const output = createToolNode(PLACEHOLDER_POSITION, 'text-output')
  output.data = {
    label: 'Text Output',
    toolType: 'text-output',
    outputLog: [],
  } as ToolNodeData

  const edges = [
    createWorkflowEdgeWithHandles(datetime, agent, 'out', 'context', 'e-dt-agent'),
    createWorkflowEdgeWithHandles(uuid, agent, 'out', 'context', 'e-uuid-agent'),
    createWorkflowEdgeWithHandles(agent, output, 'out', 'in', 'e-agent-output'),
  ]
  return { nodes: [datetime, uuid, agent, output], edges, name: 'Example — ID factory' }
}

function buildCaptureOnlyWorkflow(): { nodes: Node[]; edges: Edge[]; name: string } {
  const scraper = createToolNode(PLACEHOLDER_POSITION, 'web-scraper')
  scraper.data = {
    label: 'Web Scraper',
    toolType: 'web-scraper',
    config: { url: 'https://en.wikipedia.org/wiki/Photosynthesis' },
    autoRun: true,
  } as ToolNodeData
  const html = createToolNode(PLACEHOLDER_POSITION, 'html-to-text')
  html.data = { label: 'HTML To Text', toolType: 'html-to-text' } as ToolNodeData
  const output = createToolNode(PLACEHOLDER_POSITION, 'text-output')
  output.data = {
    label: 'Text Output',
    toolType: 'text-output',
    outputLog: [],
  } as ToolNodeData

  const edges = [
    createWorkflowEdgeWithHandles(scraper, html, 'out', 'in', 'e-scrape-html'),
    createWorkflowEdgeWithHandles(html, output, 'out', 'in', 'e-html-output'),
  ]
  return { nodes: [scraper, html, output], edges, name: 'Example — Silent scraper' }
}

const BUILDERS: Record<
  ExampleWorkflowId,
  () => { nodes: Node[]; edges: Edge[]; name: string }
> = {
  'quick-start': buildQuickStartWorkflow,
  'meme-math': buildMemeMathWorkflow,
  'encode-boomerang': buildEncodeBoomerangWorkflow,
  'json-glow-up': buildJsonGlowUpWorkflow,
  'parallel-context': buildParallelContextWorkflow,
  'serial-message': buildSerialMessageWorkflow,
  'tool-only': buildToolOnlyWorkflow,
  'research-stack': buildResearchStackWorkflow,
  'scraper-cleanup': buildScraperCleanupWorkflow,
  'id-factory': buildIdFactoryWorkflow,
  'capture-only': buildCaptureOnlyWorkflow,
}

export function buildExampleWorkflow(id: ExampleWorkflowId): {
  nodes: Node[]
  edges: Edge[]
  name: string
} {
  const built = BUILDERS[id]()
  return {
    ...built,
    nodes: layoutWorkflowNodes(built.nodes, built.edges),
  }
}

export function loadExampleWorkflow(id: ExampleWorkflowId): void {
  const { nodes, edges, name } = buildExampleWorkflow(id)
  const store = useWorkflowStore.getState()
  store.setNodes(nodes)
  store.setEdges(edges)
  store.setWorkflowName(name)
  useWorkflowStore.setState({ workflowId: null })
  fitWorkflowView()
}
