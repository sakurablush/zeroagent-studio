export type FlowPreset =
  | 'pass-through'
  | 'default-if-empty'
  | 'template'
  | 'prefix'
  | 'suffix'
  | 'merge-lines'

export function runFlowPreset(preset: FlowPreset, input: string, config: Record<string, string>): string {
  switch (preset) {
    case 'pass-through':
      return input
    case 'default-if-empty':
      return input.trim() || (config.default ?? '')
    case 'template': {
      const tpl = config.template ?? '{{input}}'
      return tpl.replace(/\{\{input\}\}/g, input)
    }
    case 'prefix':
      return `${config.prefix ?? ''}${input}`
    case 'suffix':
      return `${input}${config.suffix ?? ''}`
    case 'merge-lines':
      return input.split('\n').filter(Boolean).join(config.separator ?? ' ')
    default:
      return input
  }
}
