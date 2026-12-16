import { describe, expect, it, vi } from 'vite-plus/test'

import { createFocusGuardResetPlugin } from './createFocusGuardResetPlugin.js'

describe('createFocusGuardResetPlugin', () => {
  it('syncs pending post-focus selection and clears lastFocus on keydown', () => {
    const plugin = createFocusGuardResetPlugin()
    const sync = vi.fn()
    const read = vi.fn(() => true)
    const view = {
      input: { lastFocus: Date.now(), mouseDown: null },
      domSel: { active: true, synced: false, read, sync },
    }

    const handled = plugin.props.handleDOMEvents?.keydown?.(
      view as any,
      new KeyboardEvent('keydown'),
    )

    expect(handled).toBe(false)
    expect(read).toHaveBeenCalledTimes(1)
    expect(sync).toHaveBeenCalledWith(true)
    expect(view.input.lastFocus).toBe(0)
  })

  it('does not force-sync while a mouse selection is active', () => {
    const plugin = createFocusGuardResetPlugin()
    const sync = vi.fn()
    const view = {
      input: { lastFocus: Date.now(), mouseDown: {} },
      domSel: { active: true, synced: false, read: vi.fn(), sync },
    }

    plugin.props.handleDOMEvents?.keydown?.(view as any, new KeyboardEvent('keydown'))

    expect(sync).not.toHaveBeenCalled()
    expect(view.input.lastFocus).toBe(0)
  })
})
