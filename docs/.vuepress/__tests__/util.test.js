import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock the sidebar import used inside util.js
vi.mock('../config-client/sidebar', () => ({
  default: {
    '/user-docs/': [
      {
        collapsable: false,
        children: ['/user-docs/user-docs-shared-pro-cloudlinux/'],
      },
    ],
    '/cln/': [
      {
        collapsable: false,
        children: ['/cln/introduction/', '/cln/billing/'],
      },
    ],
  },
}))

const {
  hashRE,
  extRE,
  endingSlashRE,
  outboundRE,
  normalize,
  getHash,
  isExternal,
  ensureExt,
  isActive,
  resolvePage,
  resolveSidebarItems,
  groupHeaders,
  resolveMatchingConfig,
} = await import('../theme/util.js')

// ---------------------------------------------------------------------------
// Regular expressions
// ---------------------------------------------------------------------------

describe('hashRE', () => {
  it('matches hash fragments', () => {
    expect(hashRE.test('/page#heading')).toBe(true)
    expect(hashRE.test('#anchor')).toBe(true)
  })
  it('does not match paths without a hash', () => {
    expect(hashRE.test('/page')).toBe(false)
  })
})

describe('extRE', () => {
  it('matches .md extension', () => {
    expect(extRE.test('README.md')).toBe(true)
  })
  it('matches .html extension', () => {
    expect(extRE.test('index.html')).toBe(true)
  })
  it('does not match other extensions', () => {
    expect(extRE.test('style.css')).toBe(false)
  })
})

describe('endingSlashRE', () => {
  it('matches a trailing slash', () => {
    expect(endingSlashRE.test('/foo/')).toBe(true)
  })
  it('does not match paths without trailing slash', () => {
    expect(endingSlashRE.test('/foo')).toBe(false)
  })
})

describe('outboundRE', () => {
  it('matches http links', () => {
    expect(outboundRE.test('http://example.com')).toBe(true)
  })
  it('matches https links', () => {
    expect(outboundRE.test('https://example.com')).toBe(true)
  })
  it('matches mailto links', () => {
    expect(outboundRE.test('mailto:user@example.com')).toBe(true)
  })
  it('matches tel links', () => {
    expect(outboundRE.test('tel:+123456')).toBe(true)
  })
  it('does not match relative paths', () => {
    expect(outboundRE.test('/internal/page')).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// normalize()
// ---------------------------------------------------------------------------

describe('normalize', () => {
  it('removes hash from path', () => {
    expect(normalize('/page#heading')).toBe('/page')
  })
  it('removes .md extension', () => {
    expect(normalize('/guide/README.md')).toBe('/guide/README')
  })
  it('removes .html extension', () => {
    expect(normalize('/guide/index.html')).toBe('/guide/index')
  })
  it('decodes URI-encoded characters', () => {
    expect(normalize('/caf%C3%A9')).toBe('/café')
  })
  it('removes both hash and extension', () => {
    expect(normalize('/guide/page.html#section')).toBe('/guide/page')
  })
  it('returns path unchanged when nothing to strip', () => {
    expect(normalize('/plain/path')).toBe('/plain/path')
  })
})

// ---------------------------------------------------------------------------
// getHash()
// ---------------------------------------------------------------------------

describe('getHash', () => {
  it('returns hash from a path', () => {
    expect(getHash('/page#heading')).toBe('#heading')
  })
  it('returns hash with nested anchors', () => {
    expect(getHash('/page#heading#sub')).toBe('#heading#sub')
  })
  it('returns undefined when no hash', () => {
    expect(getHash('/page')).toBeUndefined()
  })
  it('handles null/undefined gracefully', () => {
    expect(getHash(null)).toBeUndefined()
    expect(getHash(undefined)).toBeUndefined()
  })
})

// ---------------------------------------------------------------------------
// isExternal()
// ---------------------------------------------------------------------------

describe('isExternal', () => {
  it('returns true for http URLs', () => {
    expect(isExternal('http://example.com')).toBe(true)
  })
  it('returns true for https URLs', () => {
    expect(isExternal('https://example.com')).toBe(true)
  })
  it('returns true for mailto links', () => {
    expect(isExternal('mailto:a@b.com')).toBe(true)
  })
  it('returns true for tel links', () => {
    expect(isExternal('tel:+1234')).toBe(true)
  })
  it('returns false for relative paths', () => {
    expect(isExternal('/internal')).toBe(false)
  })
  it('returns false for bare paths', () => {
    expect(isExternal('page')).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// ensureExt()
// ---------------------------------------------------------------------------

describe('ensureExt', () => {
  it('returns external URLs unchanged', () => {
    expect(ensureExt('https://example.com/page')).toBe('https://example.com/page')
  })
  it('appends .html to paths without extension', () => {
    expect(ensureExt('/guide/page')).toBe('/guide/page.html')
  })
  it('preserves hash while appending .html', () => {
    expect(ensureExt('/guide/page#section')).toBe('/guide/page.html#section')
  })
  it('returns paths ending with slash unchanged', () => {
    expect(ensureExt('/guide/')).toBe('/guide/')
  })
  it('strips .md and appends .html', () => {
    expect(ensureExt('/guide/page.md')).toBe('/guide/page.html')
  })
  it('strips .html and re-appends .html (idempotent)', () => {
    expect(ensureExt('/guide/page.html')).toBe('/guide/page.html')
  })
  it('handles .md with hash', () => {
    expect(ensureExt('/guide/page.md#top')).toBe('/guide/page.html#top')
  })
})

// ---------------------------------------------------------------------------
// isActive()
// ---------------------------------------------------------------------------

describe('isActive', () => {
  it('returns true for matching paths', () => {
    const route = { hash: '', path: '/guide/page.html' }
    expect(isActive(route, '/guide/page')).toBe(true)
  })
  it('returns false for non-matching paths', () => {
    const route = { hash: '', path: '/guide/page.html' }
    expect(isActive(route, '/guide/other')).toBe(false)
  })
  it('returns true when hashes also match', () => {
    const route = { hash: '#section', path: '/guide/page.html' }
    expect(isActive(route, '/guide/page#section')).toBe(true)
  })
  it('returns false when hashes differ', () => {
    const route = { hash: '#section-a', path: '/guide/page.html' }
    expect(isActive(route, '/guide/page#section-b')).toBe(false)
  })
  it('returns true when link has no hash and paths match', () => {
    const route = { hash: '#something', path: '/guide/page.html' }
    expect(isActive(route, '/guide/page')).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// resolvePage()
// ---------------------------------------------------------------------------

describe('resolvePage', () => {
  const pages = [
    { path: '/guide/page.html', title: 'Page' },
    { path: '/intro/', title: 'Intro' },
  ]

  it('resolves a matching page', () => {
    const result = resolvePage(pages, '/guide/page')
    expect(result).not.toBeNull()
    expect(result.type).toBe('page')
    expect(result.title).toBe('Page')
    expect(result.path).toBe('/guide/page.html')
  })

  it('returns null for non-existent page', () => {
    expect(resolvePage(pages, '/nonexistent')).toBeNull()
  })

  it('resolves with a base path', () => {
    const pagesWithBase = [{ path: '/docs/guide/page.html', title: 'Nested' }]
    const result = resolvePage(pagesWithBase, 'guide/page', '/docs/')
    expect(result).not.toBeNull()
    expect(result.title).toBe('Nested')
  })

  it('sets regularPath and relativePath correctly', () => {
    const result = resolvePage(pages, '/guide/page')
    expect(result.regularPath).toBe('/guide/page')
    expect(result.relativePath).toBe('guide/pageREADME.md')
  })
})

// ---------------------------------------------------------------------------
// groupHeaders()
// ---------------------------------------------------------------------------

describe('groupHeaders', () => {
  it('filters out level-1 headers that follow a non-level-1 header', () => {
    const headers = [
      { level: 2, title: 'H2', slug: 'h2' },
      { level: 1, title: 'H1-child', slug: 'h1-child' },
    ]
    const result = groupHeaders(headers)
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe('H2')
    expect(result[0].children).toHaveLength(1)
    expect(result[0].children[0].title).toBe('H1-child')
  })

  it('returns empty array for empty input', () => {
    expect(groupHeaders([])).toEqual([])
  })

  it('keeps only non-level-1 headers at the top level', () => {
    const headers = [
      { level: 2, title: 'A', slug: 'a' },
      { level: 2, title: 'B', slug: 'b' },
    ]
    const result = groupHeaders(headers)
    expect(result).toHaveLength(2)
  })

  it('nests level-1 headers under the preceding non-level-1 header', () => {
    const headers = [
      { level: 3, title: 'H3', slug: 'h3' },
      { level: 1, title: 'Sub1', slug: 'sub1' },
      { level: 1, title: 'Sub2', slug: 'sub2' },
    ]
    const result = groupHeaders(headers)
    expect(result).toHaveLength(1)
    expect(result[0].children).toHaveLength(2)
  })

  it('does not mutate the original headers array', () => {
    const headers = [
      { level: 2, title: 'H2', slug: 'h2' },
      { level: 1, title: 'H1', slug: 'h1' },
    ]
    const original = JSON.parse(JSON.stringify(headers))
    groupHeaders(headers)
    expect(headers).toEqual(original)
  })
})

// ---------------------------------------------------------------------------
// resolveMatchingConfig()
// ---------------------------------------------------------------------------

describe('resolveMatchingConfig', () => {
  it('returns base and config for an array config', () => {
    const config = [{ title: 'Item' }]
    const result = resolveMatchingConfig({ path: '/any' }, config)
    expect(result.base).toBe('/')
    expect(result.config).toBe(config)
  })

  it('returns matching config for an object config', () => {
    const config = {
      '/guide/': [{ title: 'Guide' }],
      '/api/': [{ title: 'API' }],
    }
    const result = resolveMatchingConfig({ path: '/guide/page' }, config)
    expect(result.base).toBe('/guide/')
    expect(result.config).toEqual([{ title: 'Guide' }])
  })

  it('returns null when no config matches', () => {
    const config = {
      '/guide/': [{ title: 'Guide' }],
    }
    const result = resolveMatchingConfig({ path: '/api/page' }, config)
    expect(result).toBeNull()
  })

  it('matches route path without trailing slash', () => {
    const config = {
      '/docs/': [{ title: 'Docs' }],
    }
    const result = resolveMatchingConfig({ path: '/docs/page' }, config)
    expect(result).not.toBeNull()
    expect(result.base).toBe('/docs/')
  })

  it('matches route path ending in .html', () => {
    const config = {
      '/guide/': [{ title: 'Guide' }],
    }
    const result = resolveMatchingConfig({ path: '/guide/page.html' }, config)
    expect(result).not.toBeNull()
  })
})

// ---------------------------------------------------------------------------
// resolveSidebarItems()
// ---------------------------------------------------------------------------

describe('resolveSidebarItems', () => {
  it('returns an array of resolved items for a matching route', () => {
    const route = { path: '/cln/introduction/' }
    const pages = [
      { path: '/cln/introduction/', title: 'CLN Intro' },
      { path: '/cln/billing/', title: 'CLN Billing' },
    ]
    const result = resolveSidebarItems({}, route, pages)
    expect(Array.isArray(result)).toBe(true)
    expect(result.length).toBeGreaterThan(0)
  })

  it('throws when route does not match any sidebar config (resolveMatchingConfig returns null)', () => {
    const route = { path: '/nonexistent/' }
    expect(() => resolveSidebarItems({}, route, [])).toThrow()
  })
})
