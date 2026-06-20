import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createOpenRouterEngine, OPENROUTER_FREE_MODELS } from '../../src/engines/openrouter'

describe('OpenRouter engine — free tier for users without budget', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
    vi.stubGlobal('window', { location: { origin: 'http://localhost' } } as Window & typeof globalThis)
  })

  it('is unavailable without key (forces Prometheus fallback)', () => {
    const engine = createOpenRouterEngine('')
    expect(engine.isAvailable()).toBe(false)
  })

  it('defaults to first :free model so users never hit paid models accidentally', async () => {
    const fetchMock = vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Free response' } }],
        model: OPENROUTER_FREE_MODELS[0],
        usage: { prompt_tokens: 10, completion_tokens: 5 },
      }),
    } as Response)

    const engine = createOpenRouterEngine('sk-or-test')
    const result = await engine.chat([{ role: 'user', content: 'Hi' }])

    expect(result.content).toBe('Free response')
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string)
    expect(body.model).toBe(OPENROUTER_FREE_MODELS[0])
    expect(body.model).toContain(':free')
  })

  it('surfaces 402 payment required with readable error (student hit paid model)', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 402,
      text: async () => 'Insufficient credits',
    } as Response)

    const engine = createOpenRouterEngine('sk-or-test')
    await expect(engine.chat([{ role: 'user', content: 'Hi' }])).rejects.toThrow(/402/)
  })

  it('omits usage when API response has no usage field', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Bare' } }],
        model: OPENROUTER_FREE_MODELS[0],
      }),
    } as Response)

    const result = await createOpenRouterEngine('sk-or-test').chat([
      { role: 'user', content: 'Hi' },
    ])
    expect(result.usage).toBeUndefined()
  })

  it('handles empty choices gracefully (malformed API response)', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({ choices: [] }),
    } as Response)

    const engine = createOpenRouterEngine('sk-or-test')
    const result = await engine.chat([{ role: 'user', content: 'Hi' }])
    expect(result.content).toBe('')
  })

  it('respects custom model override for power users', async () => {
    const fetchMock = vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'OK' } }],
        model: 'custom',
      }),
    } as Response)

    const engine = createOpenRouterEngine('sk-or-test')
    await engine.chat([{ role: 'user', content: 'Hi' }], {
      model: 'qwen/qwen-2-7b-instruct:free',
    })
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string)
    expect(body.model).toBe('qwen/qwen-2-7b-instruct:free')
  })
})
