import { describe, it, expect } from 'vitest'

// Extract the isCustomElement function logic for testing
// (it is defined inline in config.ts, so we test the same logic here)
const customElements = [
  'Badge', 'center', 'font', 'big', 'small', 'strike', 'tt',
  'marquee', 'blink', 'applet', 'frameset', 'frame', 'dir',
]
const isCustomElement = (tag: string) => customElements.includes(tag)

describe('isCustomElement', () => {
  it('treats deprecated HTML tags as custom elements', () => {
    const deprecatedTags = [
      'center', 'font', 'big', 'small', 'strike', 'tt',
      'marquee', 'blink', 'applet', 'frameset', 'frame', 'dir',
    ]
    for (const tag of deprecatedTags) {
      expect(isCustomElement(tag)).toBe(true)
    }
  })

  it('treats Badge as a custom element', () => {
    expect(isCustomElement('Badge')).toBe(true)
  })

  it('does not treat standard HTML tags as custom elements', () => {
    const standardTags = ['div', 'span', 'p', 'a', 'img', 'h1', 'ul', 'li', 'table']
    for (const tag of standardTags) {
      expect(isCustomElement(tag)).toBe(false)
    }
  })

  it('does not treat Vue built-in components as custom elements', () => {
    expect(isCustomElement('component')).toBe(false)
    expect(isCustomElement('transition')).toBe(false)
    expect(isCustomElement('slot')).toBe(false)
  })

  it('is case-sensitive', () => {
    expect(isCustomElement('badge')).toBe(false)
    expect(isCustomElement('CENTER')).toBe(false)
    expect(isCustomElement('Badge')).toBe(true)
  })
})
