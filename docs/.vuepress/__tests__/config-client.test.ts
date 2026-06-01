import { describe, it, expect } from 'vitest'

import sidebar from '../config-client/sidebar'
import documents from '../config-client/documents'
import social from '../config-client/social'
import bottomLinks from '../config-client/bottomLinks'
import navbarLinks from '../config-client/navbarLinks'

// ---------------------------------------------------------------------------
// sidebar
// ---------------------------------------------------------------------------

describe('sidebar config', () => {
  it('is an object with string keys', () => {
    expect(typeof sidebar).toBe('object')
    expect(Array.isArray(sidebar)).toBe(false)
  })

  it('has entries for the expected documentation sections', () => {
    const keys = Object.keys(sidebar)
    expect(keys).toContain('/user-docs/')
    expect(keys).toContain('/introduction/')
    expect(keys).toContain('/cln/')
    expect(keys).toContain('/ubuntu/')
    expect(keys).toContain('/cloudlinuxos/')
    expect(keys).toContain('/sub-system-ubuntu/')
  })

  it('each section contains an array with at least one group', () => {
    for (const key of Object.keys(sidebar)) {
      const section = (sidebar as Record<string, any[]>)[key]
      expect(Array.isArray(section)).toBe(true)
      expect(section.length).toBeGreaterThanOrEqual(1)
    }
  })

  it('each group has a children array of strings', () => {
    for (const key of Object.keys(sidebar)) {
      const section = (sidebar as Record<string, any[]>)[key]
      for (const group of section) {
        expect(Array.isArray(group.children)).toBe(true)
        for (const child of group.children) {
          expect(typeof child).toBe('string')
          expect(child.startsWith('/')).toBe(true)
        }
      }
    }
  })

  it('all sidebar paths end with a trailing slash', () => {
    for (const key of Object.keys(sidebar)) {
      const section = (sidebar as Record<string, any[]>)[key]
      for (const group of section) {
        for (const child of group.children) {
          expect(child.endsWith('/')).toBe(true)
        }
      }
    }
  })
})

// ---------------------------------------------------------------------------
// documents
// ---------------------------------------------------------------------------

describe('documents config', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(documents)).toBe(true)
    expect(documents.length).toBeGreaterThan(0)
  })

  it('each document has title, description, and link', () => {
    for (const doc of documents) {
      expect(typeof doc.title).toBe('string')
      expect(doc.title.length).toBeGreaterThan(0)
      expect(typeof doc.description).toBe('string')
      expect(doc.description.length).toBeGreaterThan(0)
      expect(typeof doc.link).toBe('string')
      expect(doc.link.startsWith('/')).toBe(true)
    }
  })
})

// ---------------------------------------------------------------------------
// social
// ---------------------------------------------------------------------------

describe('social config', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(social)).toBe(true)
    expect(social.length).toBeGreaterThan(0)
  })

  it('each entry has a valid url and icon', () => {
    for (const entry of social) {
      expect(typeof entry.url).toBe('string')
      expect(entry.url).toMatch(/^https?:\/\//)
      expect(typeof entry.icon).toBe('string')
      expect(entry.icon.length).toBeGreaterThan(0)
    }
  })
})

// ---------------------------------------------------------------------------
// bottomLinks
// ---------------------------------------------------------------------------

describe('bottomLinks config', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(bottomLinks)).toBe(true)
    expect(bottomLinks.length).toBeGreaterThan(0)
  })

  it('each entry has text and url', () => {
    for (const link of bottomLinks) {
      expect(typeof link.text).toBe('string')
      expect(link.text.length).toBeGreaterThan(0)
      expect(typeof link.url).toBe('string')
      expect(link.url).toMatch(/^https?:\/\//)
    }
  })
})

// ---------------------------------------------------------------------------
// navbarLinks
// ---------------------------------------------------------------------------

describe('navbarLinks config', () => {
  it('is a non-empty array', () => {
    expect(Array.isArray(navbarLinks)).toBe(true)
    expect(navbarLinks.length).toBeGreaterThan(0)
  })

  it('each entry has text, url, and class', () => {
    for (const link of navbarLinks) {
      expect(typeof link.text).toBe('string')
      expect(link.text.length).toBeGreaterThan(0)
      expect(typeof link.url).toBe('string')
      expect(link.url).toMatch(/^https?:\/\//)
      expect(typeof link.class).toBe('string')
    }
  })
})
