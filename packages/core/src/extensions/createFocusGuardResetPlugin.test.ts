import { describe, expect, it, vi } from 'vite-plus/test'

import { createFocusGuardResetPlugin } from './createFocusGuardResetPlugin.js'

describe('createFocusGuardResetPlugin', () => {
  it('clears lastFocus on keydown without touching domSel', () => {
    const plugin = createFocusGuardResetPlugin()
    const sync = vi.fn()
    const read = vi.fn(() => true)
    const view = {
      input: { lastFocus: Date.now() },
      domSel: { active: true, synced: false, read, sync },
    }

    const handled = plugin.props.handleDOMEvents?.keydown?.(
      view as any,
      new KeyboardEvent('keydown'),
    )

    expect(handled).toBe(false)
    expect(read).not.toHaveBeenCalled()
    expect(sync).not.toHaveBeenCalled()
    expect(view.input.lastFocus).toBe(0)
  })

  it('ignores views without a pending lastFocus timestamp', () => {
    const plugin = createFocusGuardResetPlugin()
    const view = { input: { lastFocus: 0 } }

    const handled = plugin.props.handleDOMEvents?.keydown?.(
      view as any,
      new KeyboardEvent('keydown'),
    )

    expect(handled).toBe(false)
    expect(view.input.lastFocus).toBe(0)
  })
})
