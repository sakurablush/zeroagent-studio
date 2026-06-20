import type { BrainType, ApiKeys } from '../types'
import { isWebGPUAvailable } from '../engines/webllm'
import { DEFAULT_OPENROUTER_FREE_MODEL } from '../engines/openrouter'

export const DEFAULT_LOCAL_WEBLLM_MODEL = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC'
export const DEFAULT_TRANSFORMERS_MODEL = 'Xenova/distilgpt2'
export { DEFAULT_OPENROUTER_FREE_MODEL }

export interface ResolvedBrain {
  brain: BrainType
  model?: string
  fallbackNote?: string
}

function isBrainConfigured(brain: BrainType, apiKeys: ApiKeys): boolean {
  switch (brain) {
    case 'local':
      return isWebGPUAvailable()
    case 'transformers':
      return true
    case 'openrouter':
      return !!apiKeys.openrouter?.trim()
    case 'groq':
      return !!apiKeys.groq?.trim()
    case 'gemini':
      return !!apiKeys.gemini?.trim()
    default:
      return false
  }
}

/** Best fully-free brain for this device — no API key, no credit card. */
export function pickBestFreeBrain(): ResolvedBrain {
  if (isWebGPUAvailable()) {
    return {
      brain: 'local',
      model: DEFAULT_LOCAL_WEBLLM_MODEL,
      fallbackNote: undefined,
    }
  }
  return {
    brain: 'transformers',
    model: DEFAULT_TRANSFORMERS_MODEL,
  }
}

/** Default for newly created agent nodes — always $0. */
export function getDefaultAgentBrain(): ResolvedBrain {
  return pickBestFreeBrain()
}

/**
 * Resolve requested brain; if unavailable, fall back to a free local engine
 * instead of failing the whole workflow.
 */
export function resolveAgentBrain(
  requested: BrainType,
  apiKeys: ApiKeys,
  model?: string
): ResolvedBrain {
  if (isBrainConfigured(requested, apiKeys)) {
    return { brain: requested, model }
  }

  const free = pickBestFreeBrain()
  const labels: Record<BrainType, string> = {
    local: 'WebLLM (WebGPU)',
    transformers: 'Transformers.js',
    openrouter: 'OpenRouter',
    groq: 'Groq',
    gemini: 'Gemini',
  }

  let hint = ''
  switch (requested) {
    case 'openrouter':
      hint = ' Add a free key at openrouter.ai/keys — their :free models cost $0.'
      break
    case 'groq':
      hint = ' Groq offers a generous free tier at console.groq.com.'
      break
    case 'gemini':
      hint = ' Gemini API has a free tier at aistudio.google.com.'
      break
    case 'local':
      hint = ' WebGPU not detected — using CPU-friendly Transformers.js instead.'
      break
    default:
      break
  }

  return {
    ...free,
    // v8 ignore next -- free.model is always set by pickBestFreeBrain; model is a legacy fallback
    model: free.model ?? model,
    fallbackNote:
      `${labels[requested]} unavailable on this device.${hint} ` +
      `Using free ${labels[free.brain]} — no key needed.`,
  }
}

export function getBrainCostLabel(brain: BrainType): string {
  switch (brain) {
    case 'local':
    case 'transformers':
      return '$0 · local'
    case 'openrouter':
      return '$0 · free models'
    case 'groq':
    case 'gemini':
      return 'free tier'
    default:
      return ''
  }
}
