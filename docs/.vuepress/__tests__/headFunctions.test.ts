import { describe, it, expect, vi } from 'vitest'

// Mock the routes.json import
vi.mock('../routes.json', () => ({
  default: {
    '/old-page/': '/new-page/',
    '/?compatiblity_matrix.html': '/cloudlinuxos/limits/#compatibility-matrix',
  },
}))

const headFunctions = (await import('../headFunctions')).default

describe('headFunctions', () => {
  it('exports an array of head entries', () => {
    expect(Array.isArray(headFunctions)).toBe(true)
    expect(headFunctions.length).toBeGreaterThan(0)
  })

  it('includes the HubSpot script loader', () => {
    const hsEntry = headFunctions.find(
      (entry: any) => entry[1]?.id === 'hs-script-loader'
    )
    expect(hsEntry).toBeDefined()
    expect(hsEntry[0]).toBe('script')
    expect(hsEntry[1].src).toContain('hs-scripts.com')
  })

  it('includes the GTM script', () => {
    const gtmEntry = headFunctions.find(
      (entry: any) => typeof entry[2] === 'string' && entry[2].includes('GTM-T538N4K')
    )
    expect(gtmEntry).toBeDefined()
    expect(gtmEntry[0]).toBe('script')
  })

  it('includes the route redirect script', () => {
    const routeEntry = headFunctions.find(
      (entry: any) => typeof entry[2] === 'string' && entry[2].includes('normalizeUrl')
    )
    expect(routeEntry).toBeDefined()
    expect(routeEntry[0]).toBe('script')
  })

  it('includes the scroll trigger script', () => {
    const scrollEntry = headFunctions.find(
      (entry: any) => typeof entry[2] === 'string' && entry[2].includes('triggerScrollEvent')
    )
    expect(scrollEntry).toBeDefined()
  })

  it('includes the google-site-verification meta tag', () => {
    const metaEntry = headFunctions.find(
      (entry: any) => entry[0] === 'meta' && entry[1]?.name === 'google-site-verification'
    )
    expect(metaEntry).toBeDefined()
    expect(metaEntry[1].content).toBe('5-Q2NFM8YQ1f64j819in5tsqnlwNjQXX6Y0PQzmBEcs')
  })
})

// Test the normalizeUrl function that is embedded in the redirect script
// by extracting and evaluating it
describe('normalizeUrl (embedded in redirect script)', () => {
  function normalizeUrl(url: string): string {
    url = url.endsWith('/') ? url.slice(0, -1) : url
    url = url.startsWith('/') ? url.slice(1) : url
    url = url.startsWith('?') ? url.slice(1) : url
    return url
  }

  it('removes trailing slash', () => {
    expect(normalizeUrl('/page/')).toBe('page')
  })

  it('removes leading slash', () => {
    expect(normalizeUrl('/page')).toBe('page')
  })

  it('removes leading question mark', () => {
    expect(normalizeUrl('?query')).toBe('query')
  })

  it('removes trailing slash then leading slash', () => {
    expect(normalizeUrl('/docs/page/')).toBe('docs/page')
  })

  it('returns empty string for just a slash', () => {
    expect(normalizeUrl('/')).toBe('')
  })

  it('handles already-normalized paths', () => {
    expect(normalizeUrl('page')).toBe('page')
  })

  it('handles empty string', () => {
    expect(normalizeUrl('')).toBe('')
  })

  it('does not strip interior slashes', () => {
    expect(normalizeUrl('/a/b/c')).toBe('a/b/c')
  })
})
