import { safeEvaluateMath } from '../calculator'

export type MathPreset =
  | 'eval'
  | 'round'
  | 'floor'
  | 'ceil'
  | 'abs'
  | 'sqrt'
  | 'min'
  | 'max'
  | 'percent'
  | 'mod'

export function runMathPreset(preset: MathPreset, input: string, config: Record<string, string>): string {
  const expr = config.expression?.trim() || input.trim()
  const num = Number(expr)

  switch (preset) {
    case 'eval':
      return String(safeEvaluateMath(expr))
    case 'round':
      if (!Number.isFinite(num)) throw new Error('Input must be a number')
      return String(Math.round(num))
    case 'floor':
      if (!Number.isFinite(num)) throw new Error('Input must be a number')
      return String(Math.floor(num))
    case 'ceil':
      if (!Number.isFinite(num)) throw new Error('Input must be a number')
      return String(Math.ceil(num))
    case 'abs':
      if (!Number.isFinite(num)) throw new Error('Input must be a number')
      return String(Math.abs(num))
    case 'sqrt':
      if (!Number.isFinite(num)) throw new Error('Input must be a number')
      return String(Math.sqrt(num))
    case 'min': {
      const b = Number(config.b ?? 0)
      return String(Math.min(num, b))
    }
    case 'max': {
      const b = Number(config.b ?? 0)
      return String(Math.max(num, b))
    }
    case 'percent': {
      const pct = Number(config.percent ?? 10)
      return String((num * pct) / 100)
    }
    case 'mod': {
      const b = Number(config.b ?? 1)
      return String(num % b)
    }
    default:
      return String(safeEvaluateMath(expr))
  }
}
