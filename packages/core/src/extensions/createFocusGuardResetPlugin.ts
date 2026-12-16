import { Plugin, PluginKey } from '@tiptap/pm/state'

const focusGuardResetPluginKey = new PluginKey('focusGuardReset')

type FocusGuardView = {
  input?: { lastFocus?: number; mouseDown?: unknown }
  domSel?: {
    active?: boolean
    synced?: boolean
    read?: () => boolean
    sync?: (force?: boolean) => void
  }
}

export function createFocusGuardResetPlugin() {
  return new Plugin({
    key: focusGuardResetPluginKey,
    props: {
      handleDOMEvents: {
        // Sync pending post-focus selection and clear prosemirror-view's reset guard on keydown.
        keydown(view) {
          const { input, domSel } = view as unknown as FocusGuardView

          if (input && typeof input.lastFocus === 'number' && input.lastFocus > 0) {
            if (!input.mouseDown && domSel) {
              domSel.read?.()
              if (!domSel.active || !domSel.synced) {
                domSel.sync?.(true)
              }
            }
            input.lastFocus = 0
          }

          return false
        },
      },
    },
  })
}
