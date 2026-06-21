export type HashPreset = 'sha-256' | 'sha-1' | 'sha-384' | 'sha-512'

async function digest(algorithm: string, text: string): Promise<string> {
  const data = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest(algorithm, data)
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function runHashPreset(preset: HashPreset, input: string): Promise<string> {
  switch (preset) {
    case 'sha-256':
      return digest('SHA-256', input)
    case 'sha-1':
      return digest('SHA-1', input)
    case 'sha-384':
      return digest('SHA-384', input)
    case 'sha-512':
      return digest('SHA-512', input)
    default:
      return digest('SHA-256', input)
  }
}
