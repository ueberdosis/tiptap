import { Plugin, PluginKey } from '@tiptap/pm/state'

const focusGuardResetPluginKey = new PluginKey('focusGuardReset')

type FocusGuardView = {
  input?: { lastFocus?: number }
}

export function createFocusGuardResetPlugin() {
  return new Plugin({
    key: focusGuardResetPluginKey,
    props: {
      handleDOMEvents: {
        // Clear prosemirror-view's post-focus selection reset guard on keydown.
        keydown(view) {
          const { input } = view as unknown as FocusGuardView

          if (input?.lastFocus) {
            input.lastFocus = 0
          }

          return false
        },
      },
    },
  })
}
