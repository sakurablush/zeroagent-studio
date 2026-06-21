export type EncodingPreset =
  | 'base64-encode'
  | 'base64-decode'
  | 'url-encode'
  | 'url-decode'
  | 'html-encode'
  | 'html-decode'
  | 'hex-encode'
  | 'hex-decode'
  | 'unicode-escape'
  | 'unicode-unescape'
  | 'rot13'
  | 'binary-encode'

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function htmlEncode(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => HTML_ENTITIES[ch]!)
}

function htmlDecode(text: string): string {
  const el = document.createElement('textarea')
  el.innerHTML = text
  return el.value
}

function rot13(text: string): string {
  return text.replace(/[a-zA-Z]/g, (c) => {
    const base = c <= 'Z' ? 65 : 97
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base)
  })
}

export function runEncodingPreset(preset: EncodingPreset, input: string): string {
  const text = input

  switch (preset) {
    case 'base64-encode':
      return btoa(unescape(encodeURIComponent(text)))
    case 'base64-decode':
      try {
        return decodeURIComponent(escape(atob(text.trim())))
      } catch {
        throw new Error('Invalid Base64 input')
      }
    case 'url-encode':
      return encodeURIComponent(text)
    case 'url-decode':
      return decodeURIComponent(text)
    case 'html-encode':
      return htmlEncode(text)
    case 'html-decode':
      return htmlDecode(text)
    case 'hex-encode':
      return [...new TextEncoder().encode(text)].map((b) => b.toString(16).padStart(2, '0')).join('')
    case 'hex-decode': {
      const hex = text.replace(/\s/g, '')
      const bytes = new Uint8Array(hex.match(/.{1,2}/g)?.map((h) => parseInt(h, 16)) ?? [])
      return new TextDecoder().decode(bytes)
    }
    case 'unicode-escape':
      return text.replace(/[^\x20-\x7E]/g, (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`)
    case 'unicode-unescape':
      return text.replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    case 'rot13':
      return rot13(text)
    case 'binary-encode':
      return [...new TextEncoder().encode(text)].map((b) => b.toString(2).padStart(8, '0')).join(' ')
    default:
      return text
  }
}
