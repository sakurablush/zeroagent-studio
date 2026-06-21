export type ValidatePreset =
  | 'is-json'
  | 'is-url'
  | 'is-email'
  | 'matches-regex'
  | 'not-empty'
  | 'is-number'
  | 'is-integer'
  | 'in-range'

export function runValidatePreset(preset: ValidatePreset, input: string, config: Record<string, string>): string {
  const text = input.trim()

  switch (preset) {
    case 'is-json':
      try {
        JSON.parse(text)
        return 'true'
      } catch {
        return 'false'
      }
    case 'is-url':
      try {
        const u = new URL(text)
        return String(u.protocol === 'http:' || u.protocol === 'https:')
      } catch {
        return 'false'
      }
    case 'is-email':
      return String(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text))
    case 'matches-regex': {
      const pattern = config.pattern ?? ''
      if (!pattern) throw new Error('matches-regex requires config.pattern')
      const flags = config.flags ?? ''
      return String(new RegExp(pattern, flags).test(text))
    }
    case 'not-empty':
      return String(text.length > 0)
    case 'is-number':
      return String(Number.isFinite(Number(text)))
    case 'is-integer':
      return String(Number.isInteger(Number(text)))
    case 'in-range': {
      const n = Number(text)
      const min = Number(config.min ?? 0)
      const max = Number(config.max ?? 100)
      return String(Number.isFinite(n) && n >= min && n <= max)
    }
    default:
      return 'false'
  }
}
