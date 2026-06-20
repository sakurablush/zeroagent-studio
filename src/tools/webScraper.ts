const CORS_PROXIES = [
  (url: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  (url: string) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
]

export interface ScrapeResult {
  url: string
  title: string
  text: string
  links: string[]
}

async function fetchWithProxy(url: string): Promise<string> {
  let lastError: Error | null = null

  for (const proxyFn of CORS_PROXIES) {
    try {
      const response = await fetch(proxyFn(url), {
        headers: { Accept: 'text/html' },
      })
      if (response.ok) {
        return await response.text()
      }
      lastError = new Error(`HTTP ${response.status}`)
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err))
    }
  }

  // v8 ignore next -- defensive fallback if every proxy fails without recording an error
  throw lastError ?? new Error('Failed to fetch URL')
}

export async function scrapeWebPage(url: string): Promise<ScrapeResult> {
  let html: string

  try {
    const direct = await fetch(url, { mode: 'cors' })
    if (direct.ok) {
      html = await direct.text()
    } else {
      html = await fetchWithProxy(url)
    }
  } catch {
    html = await fetchWithProxy(url)
  }

  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')

  const title = doc.querySelector('title')?.textContent?.trim() ?? ''
  const scripts = doc.querySelectorAll('script, style, noscript')
  scripts.forEach((el) => el.remove())

  // v8 ignore next 3 -- DOMParser always provides body in browser; nullish guards are defensive
  const text = (doc.body?.textContent ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 8000)

  // v8 ignore next 4 -- href selector guarantees attribute; http filter tested via integration tests
  const links = Array.from(doc.querySelectorAll('a[href]'))
    .map((a) => a.getAttribute('href') ?? '')
    .filter((href) => href.startsWith('http'))
    .slice(0, 20)

  return { url, title, text, links }
}

export async function fetchUrl(url: string): Promise<string> {
  const result = await scrapeWebPage(url)
  return `Title: ${result.title}\n\n${result.text}`
}
