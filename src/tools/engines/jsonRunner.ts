import { getJsonPath } from '../jsonTool'

export type JsonPreset =
  | 'pretty'
  | 'minify'
  | 'get-path'
  | 'keys'
  | 'values'
  | 'type-check'
  | 'stringify-string'
  | 'parse-string'
  | 'array-length'
  | 'is-array'
  | 'is-object'

export function runJsonPreset(preset: JsonPreset, input: string, config: Record<string, string>): string {
  switch (preset) {
    case 'pretty': {
      const parsed = JSON.parse(input)
      return JSON.stringify(parsed, null, 2)
    }
    case 'minify': {
      const parsed = JSON.parse(input)
      return JSON.stringify(parsed)
    }
    case 'get-path': {
      const path = config.path ?? ''
      if (!path) throw new Error('Get path requires config.path')
      const parsed = JSON.parse(input)
      const value = getJsonPath(parsed, path)
      if (value === undefined) return ''
      return typeof value === 'string' ? value : JSON.stringify(value, null, 2)
    }
    case 'keys': {
      const parsed = JSON.parse(input)
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new Error('Input must be a JSON object')
      }
      return Object.keys(parsed as Record<string, unknown>).join('\n')
    }
    case 'values': {
      const parsed = JSON.parse(input)
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new Error('Input must be a JSON object')
      }
      return Object.values(parsed as Record<string, unknown>)
        .map((v) => (typeof v === 'string' ? v : JSON.stringify(v)))
        .join('\n')
    }
    case 'type-check': {
      const parsed = JSON.parse(input)
      if (Array.isArray(parsed)) return 'array'
      if (parsed === null) return 'null'
      return typeof parsed
    }
    case 'stringify-string':
      return JSON.stringify(input)
    case 'parse-string': {
      const parsed = JSON.parse(input)
      if (typeof parsed !== 'string') throw new Error('JSON value is not a string')
      return parsed
    }
    case 'array-length': {
      const parsed = JSON.parse(input)
      if (!Array.isArray(parsed)) throw new Error('Input must be a JSON array')
      return String(parsed.length)
    }
    case 'is-array': {
      try {
        return String(Array.isArray(JSON.parse(input)))
      } catch {
        return 'false'
      }
    }
    case 'is-object': {
      try {
        const parsed = JSON.parse(input)
        return String(typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed))
      } catch {
        return 'false'
      }
    }
    default:
      return input
  }
}
