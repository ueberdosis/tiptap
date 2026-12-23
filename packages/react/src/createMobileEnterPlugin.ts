import type { Editor } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'

import { createCompositionEnterHandler } from './handleCompositionEnter.js'
import { handleMobileEnter } from './handleMobileEnter.js'

export const mobileEnterPluginKey = new PluginKey('reactMobileEnter')

/** Handles Enter from mobile keyboards inside React node views. */
export function createMobileEnterPlugin(editor: Editor): Plugin {
  const compositionEnter = createCompositionEnterHandler(editor)

  return new Plugin({
    key: mobileEnterPluginKey,
    view: view => {
      const { defaultView } = view.dom.ownerDocument

      // Capture on the window to read the caret before the editor's listeners
      defaultView?.addEventListener('beforeinput', compositionEnter.saveCaret, true)
      compositionEnter.hideSelection()

      return {
        update: compositionEnter.hideSelection,
        destroy: () =>
          defaultView?.removeEventListener('beforeinput', compositionEnter.saveCaret, true),
      }
    },
    props: {
      handleDOMEvents: {
        beforeinput: (_view, event) => {
          compositionEnter.beforeInput(event)
          handleMobileEnter(editor, event)
          return false
        },
        compositionupdate: (_view, event) => {
          compositionEnter.compositionUpdate(event)
          return false
        },
        compositionend: () => {
          compositionEnter.compositionEnd()
          return false
        },
      },
    },
  })
}
