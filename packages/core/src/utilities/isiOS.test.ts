import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { isiOS } from './isiOS.js'

function mockNavigator(platform: string, userAgent: string) {
  vi.stubGlobal('navigator', { platform, userAgent })
}

describe('isiOS', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('detects iOS via platform', () => {
    mockNavigator('iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')
    expect(isiOS()).toBe(true)
  })

  it('detects iPadOS via a Mac user agent and touch support', () => {
    mockNavigator('MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')
    vi.stubGlobal('document', { ontouchend: null })
    expect(isiOS()).toBe(true)
  })

  it('returns false for macOS without touch support', () => {
    mockNavigator('MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')
    vi.stubGlobal('document', {})
    expect(isiOS()).toBe(false)
  })

  it('returns false without a document', () => {
    mockNavigator('MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')
    vi.stubGlobal('document', undefined)
    expect(isiOS()).toBe(false)
  })

  it('returns false without a navigator', () => {
    vi.stubGlobal('navigator', undefined)
    expect(isiOS()).toBe(false)
  })
})
