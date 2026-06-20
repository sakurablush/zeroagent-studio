import type { BrainEngine, ChatMessage, EngineOptions, EngineResult } from './types'

export const GEMINI_MODELS = [
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-flash-8b',
]

export function createGeminiEngine(apiKey: string): BrainEngine {
  return {
    name: 'Gemini',

    isAvailable: () => !!apiKey,

    async chat(messages: ChatMessage[], options?: EngineOptions): Promise<EngineResult> {
      const model = options?.model ?? GEMINI_MODELS[0]

      const systemParts = messages
        .filter((m) => m.role === 'system')
        .map((m) => m.content)
      const conversation = messages.filter((m) => m.role !== 'system')

      const contents = conversation.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }))

      const body: Record<string, unknown> = {
        contents,
        generationConfig: {
          temperature: options?.temperature ?? 0.7,
          maxOutputTokens: options?.maxTokens ?? 1024,
        },
      }

      if (systemParts.length > 0) {
        body.systemInstruction = { parts: [{ text: systemParts.join('\n\n') }] }
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }
      )

      if (!response.ok) {
        const error = await response.text()
        throw new Error(`Gemini API error: ${response.status} - ${error}`)
      }

      const data = await response.json()
      const content =
        data.candidates?.[0]?.content?.parts
          ?.map((p: { text?: string }) => p.text ?? '')
          .join('') ?? ''

      const usage = data.usageMetadata
      return {
        content,
        model,
        usage: usage
          ? {
              promptTokens: usage.promptTokenCount ?? 0,
              completionTokens: usage.candidatesTokenCount ?? 0,
            }
          : undefined,
      }
    },
  }
}
