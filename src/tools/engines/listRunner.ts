export type ListPreset =
  | 'split-lines'
  | 'join-lines'
  | 'dedupe-lines'
  | 'sort-lines'
  | 'sort-lines-desc'
  | 'reverse-lines'
  | 'head'
  | 'tail'
  | 'nth-line'
  | 'filter-empty'
  | 'numbered-lines'
  | 'shuffle-lines'

function lines(input: string): string[] {
  return input.split('\n')
}

export function runListPreset(preset: ListPreset, input: string, config: Record<string, string>): string {
  switch (preset) {
    case 'split-lines':
      return lines(input).join('\n---\n')
    case 'join-lines': {
      const sep = config.separator ?? '\n'
      return lines(input).join(sep)
    }
    case 'dedupe-lines':
      return [...new Set(lines(input))].join('\n')
    case 'sort-lines':
      return [...lines(input)].sort((a, b) => a.localeCompare(b)).join('\n')
    case 'sort-lines-desc':
      return [...lines(input)].sort((a, b) => b.localeCompare(a)).join('\n')
    case 'reverse-lines':
      return [...lines(input)].reverse().join('\n')
    case 'head': {
      const n = Number(config.n ?? 5)
      return lines(input).slice(0, n).join('\n')
    }
    case 'tail': {
      const n = Number(config.n ?? 5)
      return lines(input).slice(-n).join('\n')
    }
    case 'nth-line': {
      const n = Number(config.n ?? 0)
      const arr = lines(input)
      return arr[n] ?? ''
    }
    case 'filter-empty':
      return lines(input).filter((l) => l.trim()).join('\n')
    case 'numbered-lines':
      return lines(input).map((l, i) => `${i + 1}. ${l}`).join('\n')
    case 'shuffle-lines': {
      const arr = [...lines(input)]
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
      }
      return arr.join('\n')
    }
    default:
      return input
  }
}
