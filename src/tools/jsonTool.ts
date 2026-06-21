export function getJsonPath(obj: unknown, path: string): unknown {
  const parts = path.split('.').filter(Boolean)
  let current: unknown = obj
  for (const part of parts) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined
    }
    current = (current as Record<string, unknown>)[part]
  }
  return current
}

export function runJsonTool(input: string, config: Record<string, string>): string {
  const mode = config.mode ?? 'pretty'

  if (mode === 'pretty') {
    const parsed = JSON.parse(input)
    return JSON.stringify(parsed, null, 2)
  }

  if (mode === 'get') {
    const path = config.path ?? ''
    if (!path) throw new Error('Get mode requires config.path (dot notation)')
    const parsed = JSON.parse(input)
    const value = getJsonPath(parsed, path)
    if (value === undefined) return ''
    return typeof value === 'string' ? value : JSON.stringify(value, null, 2)
  }

  if (mode === 'minify') {
    const parsed = JSON.parse(input)
    return JSON.stringify(parsed)
  }

  throw new Error(`Unknown JSON tool mode: ${mode}`)
}
