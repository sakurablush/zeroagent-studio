import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  pickBestFreeBrain,
  resolveAgentBrain,
  getDefaultAgentBrain,
  getBrainCostLabel,
  DEFAULT_TRANSFORMERS_MODEL,
  DEFAULT_LOCAL_WEBLLM_MODEL,
} from '../../src/lib/brainResolver'
import * as webllm from '../../src/engines/webllm'

vi.mock('../../src/engines/webllm', () => ({
  isWebGPUAvailable: vi.fn(),
}))

const mockedWebGPU = vi.mocked(webllm.isWebGPUAvailable)

describe('brainResolver — Prometheus access for users without money', () => {
  beforeEach(() => {
    mockedWebGPU.mockReturnValue(false)
  })

  describe('pickBestFreeBrain', () => {
    it('picks Transformers.js on a 2015 school laptop without WebGPU', () => {
      mockedWebGPU.mockReturnValue(false)
      const result = pickBestFreeBrain()
      expect(result.brain).toBe('transformers')
      expect(result.model).toBe(DEFAULT_TRANSFORMERS_MODEL)
    })

    it('picks WebLLM with smallest model when WebGPU is available', () => {
      mockedWebGPU.mockReturnValue(true)
      const result = pickBestFreeBrain()
      expect(result.brain).toBe('local')
      expect(result.model).toBe(DEFAULT_LOCAL_WEBLLM_MODEL)
    })
  })

  describe('resolveAgentBrain — real-life scenarios', () => {
    it('keeps OpenRouter when student pasted a free-tier key', () => {
      const result = resolveAgentBrain('openrouter', {
        openrouter: 'sk-or-free-tier-key',
      })
      expect(result.brain).toBe('openrouter')
      expect(result.fallbackNote).toBeUndefined()
    })

    it('falls back locally when user drags OpenRouter agent but has no key', () => {
      const result = resolveAgentBrain('openrouter', {})
      expect(result.brain).toBe('transformers')
      expect(result.fallbackNote).toContain('OpenRouter')
      expect(result.fallbackNote).toContain('openrouter.ai/keys')
      expect(result.fallbackNote).toContain('no key needed')
    })

    it('falls back when API key is only whitespace (user pressed spacebar)', () => {
      const result = resolveAgentBrain('groq', { groq: '   \t  ' })
      expect(result.brain).toBe('transformers')
      expect(result.fallbackNote).toContain('Groq')
    })

    it('guides Gemini users to free tier when key missing', () => {
      const result = resolveAgentBrain('gemini', {})
      expect(result.fallbackNote).toContain('aistudio.google.com')
    })

    it('falls back from WebLLM to Transformers when WebGPU missing', () => {
      mockedWebGPU.mockReturnValue(false)
      const result = resolveAgentBrain('local', {})
      expect(result.brain).toBe('transformers')
      expect(result.fallbackNote).toContain('WebGPU not detected')
    })

    it('preserves custom model when requested brain is available', () => {
      const result = resolveAgentBrain('transformers', {}, 'Xenova/custom-model')
      expect(result.brain).toBe('transformers')
      expect(result.model).toBe('Xenova/custom-model')
    })

    it('uses free fallback model when cloud brain unavailable and no model passed', () => {
      const result = resolveAgentBrain('openrouter', {})
      expect(result.model).toBe(DEFAULT_TRANSFORMERS_MODEL)
    })
    it('falls back for unknown brain type (corrupted saved workflow)', () => {
      mockedWebGPU.mockReturnValue(false)
      const result = resolveAgentBrain('legacy-brain' as never, {})
      expect(result.brain).toBe('transformers')
      expect(result.fallbackNote).toContain('no key needed')
    })
  })

  describe('getDefaultAgentBrain', () => {
    it('never returns a cloud brain that requires payment', () => {
      const defaults = getDefaultAgentBrain()
      expect(['local', 'transformers']).toContain(defaults.brain)
    })
  })

  describe('getBrainCostLabel', () => {
    it('labels local brains as $0', () => {
      expect(getBrainCostLabel('transformers')).toBe('$0 · local')
      expect(getBrainCostLabel('local')).toBe('$0 · local')
    })

    it('labels OpenRouter as free models not paid', () => {
      expect(getBrainCostLabel('openrouter')).toBe('$0 · free models')
    })

    it('returns free tier for optional cloud providers', () => {
      expect(getBrainCostLabel('groq')).toBe('free tier')
      expect(getBrainCostLabel('gemini')).toBe('free tier')
    })

    it('returns empty for unknown brain type', () => {
      expect(getBrainCostLabel('unknown' as never)).toBe('')
    })
  })
})
