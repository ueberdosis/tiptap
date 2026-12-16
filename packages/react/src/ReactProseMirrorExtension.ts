import { reactKeys, reorderSiblings } from '@handlewithcare/react-prosemirror'
import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    reactProseMirror: {
      /**
       * Reorder adjacent sibling nodes starting at the given parent start position
       * while preserving React component state and keys.
       */
      reorderSiblings: (pos: number, order: number[]) => ReturnType
    }
  }
}

const focusGuardResetPluginKey = new PluginKey('reactProseMirrorFocusGuardReset')

function createFocusGuardResetPlugin() {
  return new Plugin({
    key: focusGuardResetPluginKey,
    props: {
      handleDOMEvents: {
        // Clear prosemirror-view's post-focus reset guard once the user presses a key
        // so intentional navigation to position 1 (e.g. Home) is not reverted.
        keydown(view) {
          const input = (view as unknown as { input?: { lastFocus?: number } }).input
          if (input && typeof input.lastFocus === 'number') {
            input.lastFocus = 0
          }
          return false
        },
      },
    },
  })
}

export const ReactProseMirror = Extension.create({
  name: 'reactProseMirror',

  addProseMirrorPlugins() {
    return [reactKeys(), createFocusGuardResetPlugin()]
  },

  addCommands() {
    return {
      reorderSiblings:
        (pos, order) =>
        ({ state, dispatch }) =>
          reorderSiblings(pos, order)(state, dispatch),
    }
  },
})
