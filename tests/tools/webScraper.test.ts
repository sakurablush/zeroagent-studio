import { describe, it, expect, vi, beforeEach } from 'vitest'
import { scrapeWebPage, fetchUrl } from '../../src/tools/webScraper'

const SAMPLE_HTML = `
<!DOCTYPE html>
<html>
<head><title>Free AI Resources</title></head>
<body>
  <script>alert('xss')</script>
  <style>.hidden{display:none}</style>
  <h1>  Community   Guide  </h1>
  <p>Open source models for everyone.</p>
  <a href="https://huggingface.co">HF</a>
  <a href="/relative">skip</a>
</body>
</html>
`

describe('webScraper — real-world fetch failures', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  it('uses direct fetch when CORS allows (same-origin style success)', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      text: async () => SAMPLE_HTML,
    } as Response)

    const result = await scrapeWebPage('https://example.com/guide')
    expect(result.title).toBe('Free AI Resources')
    expect(result.text).toContain('Community Guide')
    expect(result.text).not.toContain('alert')
    expect(result.links).toEqual(['https://huggingface.co'])
  })

  it('falls back to CORS proxy when direct fetch throws (typical GitHub Pages scenario)', async () => {
    vi.mocked(fetch)
      .mockRejectedValueOnce(new Error('CORS blocked'))
      .mockResolvedValueOnce({
        ok: true,
        text: async () => SAMPLE_HTML,
      } as Response)

    const result = await scrapeWebPage('https://blocked-site.org')
    expect(result.url).toBe('https://blocked-site.org')
    expect(fetch).toHaveBeenCalledTimes(2)
    const proxyUrl = String(vi.mocked(fetch).mock.calls[1][0])
    expect(proxyUrl).toMatch(/allorigins|corsproxy/)
  })

  it('tries second proxy when first returns 502', async () => {
    vi.mocked(fetch)
      .mockRejectedValueOnce(new Error('CORS'))
      .mockResolvedValueOnce({ ok: false, status: 502, text: async () => '' } as Response)
      .mockResolvedValueOnce({ ok: true, text: async () => SAMPLE_HTML } as Response)

    const result = await scrapeWebPage('https://fragile-proxy.test')
    expect(result.title).toBe('Free AI Resources')
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it('handles HTML without title or body (broken scraper target)', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      text: async () => '<html><head></head></html>',
    } as Response)

    const result = await scrapeWebPage('https://empty-shell.dev')
    expect(result.title).toBe('')
    expect(result.text).toBe('')
    expect(result.links).toEqual([])
  })

  it('records non-Error proxy failure as lastError', async () => {
    vi.mocked(fetch)
      .mockRejectedValueOnce(new Error('CORS'))
      .mockImplementationOnce(() => {
        throw 'string failure'
      })
      .mockResolvedValueOnce({ ok: true, text: async () => SAMPLE_HTML } as Response)

    const result = await scrapeWebPage('https://weird-proxy.test')
    expect(result.title).toBe('Free AI Resources')
  })

  it('throws when all proxies fail (user offline)', async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('Network down'))
    await expect(scrapeWebPage('https://offline.test')).rejects.toThrow()
  })

  it('uses proxy when direct fetch returns non-ok without throwing', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: false, status: 403, text: async () => '' } as Response)
      .mockResolvedValueOnce({ ok: true, text: async () => SAMPLE_HTML } as Response)

    const result = await scrapeWebPage('https://forbidden.com')
    expect(result.title).toBe('Free AI Resources')
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('truncates huge pages to 8000 chars (protects browser memory on weak PC)', async () => {
    const huge = '<html><body>' + 'word '.repeat(5000) + '</body></html>'
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      text: async () => huge,
    } as Response)

    const result = await scrapeWebPage('https://huge.com')
    expect(result.text.length).toBeLessThanOrEqual(8000)
  })

  it('fetchUrl returns formatted summary string', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      text: async () => SAMPLE_HTML,
    } as Response)

    const out = await fetchUrl('https://example.com')
    expect(out).toContain('Title: Free AI Resources')
    expect(out).toContain('Open source')
  })
})
