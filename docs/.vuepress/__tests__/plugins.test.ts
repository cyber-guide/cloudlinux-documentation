import { describe, it, expect, vi } from 'vitest'

// Mock VuePress dependencies that are not available in test environment
vi.mock('@vuepress/plugin-container', () => ({
  containerPlugin: (opts: any) => opts,
}))
vi.mock('@vuepress/plugin-register-components', () => ({
  registerComponentsPlugin: (opts: any) => ({ type: 'register-components', ...opts }),
}))
vi.mock('@vuepress/utils', () => ({
  path: { resolve: (...args: string[]) => args.join('/') },
}))

const plugins = (await import('../config-user/plugins')).default

describe('plugins config', () => {
  it('exports an array of plugins', () => {
    expect(Array.isArray(plugins)).toBe(true)
    expect(plugins.length).toBe(4)
  })

  describe('warning container plugin', () => {
    const warningPlugin = plugins[0] as any

    it('has type "warning"', () => {
      expect(warningPlugin.type).toBe('warning')
    })

    it('before() wraps info in a warning div', () => {
      const result = warningPlugin.before('Caution')
      expect(result).toContain('class="warning custom-block"')
      expect(result).toContain('Caution')
    })

    it('after() closes the div', () => {
      expect(warningPlugin.after()).toBe('</div>')
    })
  })

  describe('tip container plugin', () => {
    const tipPlugin = plugins[1] as any

    it('has type "tip"', () => {
      expect(tipPlugin.type).toBe('tip')
    })

    it('before() wraps info in a tip div', () => {
      const result = tipPlugin.before('Note')
      expect(result).toContain('class="tip custom-block"')
      expect(result).toContain('Note')
    })

    it('after() closes the div', () => {
      expect(tipPlugin.after()).toBe('</div>')
    })
  })

  describe('danger container plugin', () => {
    const dangerPlugin = plugins[2] as any

    it('has type "danger"', () => {
      expect(dangerPlugin.type).toBe('danger')
    })

    it('before() wraps info in a danger div', () => {
      const result = dangerPlugin.before('Critical')
      expect(result).toContain('class="danger custom-block"')
      expect(result).toContain('Critical')
    })

    it('after() closes the div', () => {
      expect(dangerPlugin.after()).toBe('</div>')
    })
  })

  describe('container before() with empty info', () => {
    it('produces valid HTML when info is empty string', () => {
      const warningPlugin = plugins[0] as any
      const result = warningPlugin.before('')
      expect(result).toContain('class="warning custom-block"')
      expect(result).toContain('<p class="custom-block-title">')
    })
  })

  describe('container before() with HTML characters in info', () => {
    it('passes through the info text', () => {
      const tipPlugin = plugins[1] as any
      const result = tipPlugin.before('Use <code> tags')
      expect(result).toContain('Use <code> tags')
    })
  })

  describe('register-components plugin', () => {
    const registerPlugin = plugins[3] as any

    it('has register-components type', () => {
      expect(registerPlugin.type).toBe('register-components')
    })

    it('has a componentsDir', () => {
      expect(typeof registerPlugin.componentsDir).toBe('string')
      expect(registerPlugin.componentsDir).toContain('components')
    })
  })
})
