import type { BrainEngine, ChatMessage, EngineOptions, EngineResult } from './types'

const FREE_MODELS = [
  'meta-llama/llama-3.2-3b-instruct:free',
  'qwen/qwen-2-7b-instruct:free',
  'google/gemma-2-9b-it:free',
  'mistralai/mistral-7b-instruct:free',
]

export { FREE_MODELS as OPENROUTER_FREE_MODELS }
export const DEFAULT_OPENROUTER_FREE_MODEL = FREE_MODELS[0]

export function createOpenRouterEngine(apiKey: string): BrainEngine {
  return {
    name: 'OpenRouter',

    isAvailable: () => !!apiKey,

    async chat(messages: ChatMessage[], options?: EngineOptions): Promise<EngineResult> {
      const model = options?.model ?? DEFAULT_OPENROUTER_FREE_MODEL

      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': window.location.origin,
          'X-Title': 'ZeroAgent Studio',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 512,
        }),
      })

      if (!response.ok) {
        const error = await response.text()
        throw new Error(`OpenRouter API error: ${response.status} - ${error}`)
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
