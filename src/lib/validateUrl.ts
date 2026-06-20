/** Normalize and validate a user-provided URL for http(s) fetching only. */
export function normalizeHttpUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) {
    throw new Error('No URL provided for web scraper')
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    throw new Error('Only http and https URLs are supported')
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`

  let parsed: URL
  try {
    parsed = new URL(withProtocol)
  } catch {
    throw new Error(`Invalid URL: ${trimmed}`)
  }

  return parsed.href
}
