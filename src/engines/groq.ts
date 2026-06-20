import type { BrainEngine, ChatMessage, EngineOptions, EngineResult } from './types'

export const GROQ_MODELS = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'gemma2-9b-it',
]

export function createGroqEngine(apiKey: string): BrainEngine {
  return {
    name: 'Groq',

    isAvailable: () => !!apiKey,

    async chat(messages: ChatMessage[], options?: EngineOptions): Promise<EngineResult> {
      const model = options?.model ?? GROQ_MODELS[1]

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 1024,
        }),
      })

      if (!response.ok) {
        const error = await response.text()
        throw new Error(`Groq API error: ${response.status} - ${error}`)
      }

      const data = await response.json()
      return {
        content: data.choices?.[0]?.message?.content ?? '',
        model: data.model ?? model,
        usage: data.usage
          ? {
              promptTokens: data.usage.prompt_tokens ?? 0,
              completionTokens: data.usage.completion_tokens ?? 0,
            }
          : undefined,
      }
    },
  }
}
