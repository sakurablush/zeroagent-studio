export type DatePreset =
  | 'now-iso'
  | 'now-unix'
  | 'format'
  | 'parse-iso'
  | 'add-days'
  | 'diff-days'
  | 'to-utc'
  | 'weekday'

export function runDatePreset(preset: DatePreset, input: string, config: Record<string, string>): string {
  const now = new Date()

  switch (preset) {
    case 'now-iso':
      return now.toISOString()
    case 'now-unix':
      return String(Math.floor(now.getTime() / 1000))
    case 'format': {
      const d = input.trim() ? new Date(input) : now
      if (Number.isNaN(d.getTime())) throw new Error('Invalid date')
      const fmt = config.format ?? 'en-US'
      return d.toLocaleString(fmt)
    }
    case 'parse-iso': {
      const d = new Date(input.trim())
      if (Number.isNaN(d.getTime())) throw new Error('Invalid ISO date')
      return d.toISOString()
    }
    case 'add-days': {
      const d = input.trim() ? new Date(input) : now
      const days = Number(config.days ?? 1)
      d.setDate(d.getDate() + days)
      return d.toISOString()
    }
    case 'diff-days': {
      const a = new Date(input.trim())
      const b = new Date(config.other ?? now.toISOString())
      if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) throw new Error('Invalid date')
      return String(Math.round((a.getTime() - b.getTime()) / 86400000))
    }
    case 'to-utc': {
      const d = new Date(input.trim())
      if (Number.isNaN(d.getTime())) throw new Error('Invalid date')
      return d.toUTCString()
    }
    case 'weekday': {
      const d = input.trim() ? new Date(input) : now
      if (Number.isNaN(d.getTime())) throw new Error('Invalid date')
      return d.toLocaleDateString('en-US', { weekday: 'long' })
    }
    default:
      return now.toISOString()
  }
}
