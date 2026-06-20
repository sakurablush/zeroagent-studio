import type { BrainType } from '../types'

/** Human names for UI — avoid raw engine ids in front of users */
export function getBrainDisplayName(brain: BrainType): string {
  switch (brain) {
    case 'transformers':
      return 'Transformers.js — runs on any PC'
    case 'local':
      return 'WebLLM — faster, needs modern graphics'
    case 'openrouter':
      return 'OpenRouter — free cloud models'
    case 'groq':
      return 'Groq — fast free tier'
    case 'gemini':
      return 'Gemini — Google free tier'
    default:
      return brain
  }
}
