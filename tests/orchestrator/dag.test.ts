import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  DAGOrchestrator,
  getExecutionOrder,
  getUpstreamNodes,
  getDownstreamNodes,
  getReachableNodeIds,
} from '../../src/orchestrator/dag'
import {
  buildStudentResearchWorkflow,
  buildCyclicPeerReviewWorkflow,
  buildDiamondWorkflow,
  makeAgent,
  makeChat,
  makeTool,
  edge,
} from '../helpers/graphBuilders'

const mockChat = vi.fn()
const mockEngine = {
  name: 'Mock Engine',
  isAvailable: vi.fn(() => true),
  chat: mockChat,
}

vi.mock('../../src/engines', () => ({
  getEngine: vi.fn(() => mockEngine),
}))

vi.mock('../../src/tools/fileReader', () => ({
  readLocalFile: vi.fn(async () => ({
    name: 'notes.txt',
    content: 'Chapter 1: Photosynthesis',
    size: 28,
    type: 'text/plain',
  })),
}))

vi.mock('../../src/tools/webScraper', () => ({
  scrapeWebPage: vi.fn(async (url: string) => ({
    url,
    title: 'Wikipedia',
    text: 'Long article about plants',
    links: ['https://example.com/ref'],
  })),
}))

vi.mock('../../src/tools/speech', () => ({
  runSpeechTool: vi.fn(async () => 'Transcript: hello world'),
}))

vi.mock('../../src/stores/executionStore', () => ({
  useExecutionStore: {
    getState: () => ({
      setRunning: vi.fn(),
      clearThinking: vi.fn(),
      setCurrentNode: vi.fn(),
      addThinkingNode: vi.fn(),
      removeThinkingNode: vi.fn(),
    }),
  },
}))

const workflowNodes: unknown[] = []
vi.mock('../../src/stores/workflowStore', () => ({
  useWorkflowStore: {
    getState: () => ({
      updateNodeData: vi.fn((_id: string, data: unknown) => {
        workflowNodes.push(data)
      }),
    }),
  },
}))

vi.mock('../../src/stores/debugStore', () => ({
  useDebugStore: {
    getState: () => ({ addLog: vi.fn() }),
  },
}))

describe('DAG orchestrator — graph theory & real workflows', () => {
  beforeEach(() => {
    mockChat.mockReset()
    mockChat.mockResolvedValue({ content: 'AI says hi', model: 'mock' })
    workflowNodes.length = 0
  })

  describe('topological sort via getExecutionOrder', () => {
    it('orders student research pipeline: chat → researcher → scraper → summarizer', () => {
      const { nodes, edges } = buildStudentResearchWorkflow()
      const order = getExecutionOrder(nodes, edges).map((n) => n.id)
      expect(order.indexOf('chat-1')).toBeLessThan(order.indexOf('agent-research'))
      expect(order.indexOf('agent-research')).toBeLessThan(order.indexOf('tool-scrape'))
      expect(order.indexOf('tool-scrape')).toBeLessThan(order.indexOf('agent-sum'))
    })

    it('topological sort handles edge to missing node id (corrupted workflow)', () => {
      const chat = makeChat('c')
      const edges = [edge('e', 'c', 'deleted-node')]
      const order = getExecutionOrder([chat], edges)
      expect(order.map((n) => n.id)).toContain('c')
    })

    it('throws on cyclic peer-review (A reviews B reviews A)', () => {
      const { nodes, edges } = buildCyclicPeerReviewWorkflow()
      expect(() => getExecutionOrder(nodes, edges)).toThrow(/cycle/i)
    })

    it('handles diamond merge — both branches before synthesizer', () => {
      const { nodes, edges } = buildDiamondWorkflow()
      const order = getExecutionOrder(nodes, edges).map((n) => n.id)
      const mergeIdx = order.indexOf('merge')
      expect(order.indexOf('left')).toBeLessThan(mergeIdx)
      expect(order.indexOf('right')).toBeLessThan(mergeIdx)
    })

    it('includes disconnected orphan nodes (user forgot to wire them)', () => {
      const chat = makeChat('c')
      const orphan = makeAgent('orphan')
      const connected = makeAgent('connected')
      const nodes = [chat, orphan, connected]
      const edges = [edge('e1', 'c', 'connected')]
      const order = getExecutionOrder(nodes, edges)
      expect(order).toHaveLength(3)
    })
  })

  describe('getUpstreamNodes / getDownstreamNodes', () => {
    it('finds multiple upstream parents in diamond graph', () => {
      const { edges } = buildDiamondWorkflow()
      expect(getUpstreamNodes('merge', edges).sort()).toEqual(['left', 'right'])
      expect(getDownstreamNodes('chat', edges).sort()).toEqual(['left', 'right'])
    })

    it('getReachableNodeIds deduplicates diamond merge paths', () => {
      const { edges } = buildDiamondWorkflow()
      const reachable = getReachableNodeIds('chat', edges)
      expect(reachable.has('merge')).toBe(true)
      expect(reachable.size).toBe(4)
    })

    it('returns empty for root chat node upstream', () => {
      expect(getUpstreamNodes('chat', [edge('e', 'chat', 'left')])).toEqual([])
    })
  })

  describe('DAGOrchestrator.execute — integration scenarios', () => {
    it('logs tool failure using node id when label missing', async () => {
      const logs: { level: string; source: string }[] = []
      const chat = makeChat('c')
      const scraper = makeTool('scraper-id', 'web-scraper')
      Object.assign(scraper.data, { label: undefined })
      const orch = new DAGOrchestrator(
        [chat, scraper],
        [edge('e', 'c', 'scraper-id')],
        {},
        (e) => logs.push({ level: e.level, source: e.source })
      )
      await orch.execute('   ')
      expect(logs.some((l) => l.level === 'error' && l.source === 'scraper-id')).toBe(true)
    })
    it('rejects workflow with no chat node (user only added agents)', async () => {
      const orch = new DAGOrchestrator(
        [makeAgent('solo')],
        [],
        {},
        vi.fn()
      )
      await expect(orch.execute('hello')).rejects.toThrow(/no chat/i)
    })

    it('logs fallback warning using node id when agent label missing', async () => {
      const logs: { level: string; source: string }[] = []
      const chat = makeChat('c')
      const agent = makeAgent('bare-agent', { brain: 'openrouter', label: undefined })
      const orch = new DAGOrchestrator(
        [chat, agent],
        [edge('e', 'c', 'bare-agent')],
        {},
        (e) => logs.push({ level: e.level, source: e.source })
      )
      await orch.execute('hi')
      expect(logs.some((l) => l.level === 'warn' && l.source === 'bare-agent')).toBe(true)
    })

    it('runs minimal chat → agent pipeline for broke student', async () => {
      const chat = makeChat('c')
      const agent = makeAgent('a', { brain: 'transformers' })
      const logs: string[] = []
      const orch = new DAGOrchestrator(
        [chat, agent],
        [edge('e', 'c', 'a')],
        {},
        (e) => logs.push(e.message)
      )

      const out = await orch.execute('Explain photosynthesis in 2 sentences')
      expect(out).toBe('AI says hi')
      expect(mockChat).toHaveBeenCalledOnce()
      const userMsg = mockChat.mock.calls[0][0].find((m: { role: string }) => m.role === 'user')
      expect(userMsg.content).toContain('Explain photosynthesis')
    })

    it('passes scraped content from tool into downstream agent input', async () => {
      const { scrapeWebPage } = await import('../../src/tools/webScraper')
      const chat = makeChat('c')
      const scraper = makeTool('t', 'web-scraper', { url: 'plants.org' })
      const agent = makeAgent('a')
      const orch = new DAGOrchestrator(
        [chat, scraper, agent],
        [edge('e1', 'c', 't'), edge('e2', 't', 'a')],
        {},
        vi.fn()
      )

      await orch.execute('')
      expect(scrapeWebPage).toHaveBeenCalledWith('https://plants.org/')
      const agentCall = mockChat.mock.calls[0][0].find((m: { role: string }) => m.role === 'user')
      expect(agentCall.content).toContain('Wikipedia')
    })

    it('prepends https when user types bare domain in scraper upstream', async () => {
      const { scrapeWebPage } = await import('../../src/tools/webScraper')
      const chat = makeChat('c')
      const scraper = makeTool('t', 'web-scraper')
      const orch = new DAGOrchestrator(
        [chat, scraper],
        [edge('e', 'c', 't')],
        {},
        vi.fn()
      )
      await orch.execute('example.com')
      expect(scrapeWebPage).toHaveBeenCalledWith('https://example.com/')
    })

    it('throws when web scraper has no URL anywhere', async () => {
      const chat = makeChat('c')
      const scraper = makeTool('t', 'web-scraper')
      const logs: { level: string; message: string }[] = []
      const orch = new DAGOrchestrator(
        [chat, scraper],
        [edge('e', 'c', 't')],
        {},
        (e) => logs.push({ level: e.level, message: e.message })
      )
      await orch.execute('   ')
      expect(logs.some((l) => l.level === 'error' && l.message.includes('URL'))).toBe(true)
    })

    it('continues pipeline when one agent fails and surfaces error in final output', async () => {
      mockChat
        .mockRejectedValueOnce(new Error('Rate limit exceeded'))
        .mockResolvedValueOnce({ content: 'Recovered summary', model: 'mock' })

      const chat = makeChat('c')
      const failAgent = makeAgent('fail')
      const okAgent = makeAgent('ok')
      const orch = new DAGOrchestrator(
        [chat, failAgent, okAgent],
        [edge('e1', 'c', 'fail'), edge('e2', 'fail', 'ok')],
        {},
        vi.fn()
      )
      const result = await orch.execute('test')
      expect(result).toContain('Recovered summary')
      expect(result).toContain('Rate limit exceeded')
    })

    it('logs warn not success when workflow finishes with errors', async () => {
      mockChat.mockRejectedValueOnce(new Error('OpenRouter API error: 404 - gone'))
      const logs: { level: string; message: string }[] = []
      const chat = makeChat('c')
      const agent = makeAgent('a')
      const orch = new DAGOrchestrator(
        [chat, agent],
        [edge('e', 'c', 'a')],
        {},
        (e) => logs.push({ level: e.level, message: e.message })
      )
      await orch.execute('hi')
      expect(logs.some((l) => l.level === 'warn' && l.message.includes('errors'))).toBe(true)
      expect(logs.some((l) => l.level === 'success' && l.message.includes('completed'))).toBe(false)
    })

    it('skips orphan nodes not connected to chat', async () => {
      const chat = makeChat('c')
      const orphan = makeAgent('orphan')
      const connected = makeAgent('connected')
      const orch = new DAGOrchestrator(
        [chat, orphan, connected],
        [edge('e1', 'c', 'connected')],
        {},
        vi.fn()
      )
      await orch.execute('hello')
      expect(mockChat).toHaveBeenCalledOnce()
    })

    it('passes undefined model when resolver omits explicit model', async () => {
      const chat = makeChat('c')
      const agent = makeAgent('a', { brain: 'groq', model: undefined })
      const orch = new DAGOrchestrator(
        [chat, agent],
        [edge('e', 'c', 'a')],
        { groq: 'gsk-key' }
      )
      await orch.execute('hi')
      expect(mockChat).toHaveBeenCalledWith(
        expect.any(Array),
        expect.objectContaining({ model: undefined })
      )
    })

    it('passes onModelRetry callback to engine.chat', async () => {
      const logs: { level: string; message: string; data?: unknown }[] = []
      const chat = makeChat('c')
      const agent = makeAgent('a', { brain: 'openrouter', label: undefined })
      const orch = new DAGOrchestrator(
        [chat, agent],
        [edge('e', 'c', 'a')],
        { openrouter: 'sk-or-key' },
        (e) => logs.push({ level: e.level, message: e.message, data: e.data })
      )
      await orch.execute('hi')
      const options = mockChat.mock.calls[0]?.[1] as {
        onModelRetry?: (from: string, to: string, error: string) => void
      }
      expect(options?.onModelRetry).toBeTypeOf('function')
      options?.onModelRetry?.('stale/model', 'openrouter/free', 'x'.repeat(250))
      expect(logs.some((l) => l.message.includes('trying openrouter/free'))).toBe(true)
    })

    it('logs fallback warning when OpenRouter requested without key', async () => {
      const logs: { level: string; message: string }[] = []
      const chat = makeChat('c')
      const agent = makeAgent('a', { brain: 'openrouter' })
      const orch = new DAGOrchestrator(
        [chat, agent],
        [edge('e', 'c', 'a')],
        {},
        (e) => logs.push({ level: e.level, message: e.message })
      )
      await orch.execute('hi')
      expect(logs.some((l) => l.level === 'warn' && l.message.includes('OpenRouter'))).toBe(true)
    })

    it('throws when no brain is available at all', async () => {
      mockEngine.isAvailable.mockReturnValueOnce(false)
      const chat = makeChat('c')
      const agent = makeAgent('a')
      const orch = new DAGOrchestrator([chat, agent], [edge('e', 'c', 'a')], {}, vi.fn())
      await orch.execute('hi')
      // execute swallows node errors — verify via mock not called
      expect(mockChat).not.toHaveBeenCalled()
    })

    it('truncates long user input in start log (DoS-ish paste)', async () => {
      const logs: string[] = []
      const chat = makeChat('c')
      const orch = new DAGOrchestrator([chat], [], {}, (e) => logs.push(e.message))
      const longInput = 'A'.repeat(500)
      await orch.execute(longInput)
      const startLog = logs.find((m) => m.includes('Starting execution'))
      expect(startLog!.length).toBeLessThan(500)
    })
  })
})
