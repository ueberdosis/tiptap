import { Plugin, PluginKey } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'

import { isAndroid } from '../utilities/isAndroid.js'

export function createAndroidDeletePlugin() {
  return new Plugin({
    key: new PluginKey('androidDelete'),
    props: {
      handleDOMEvents: {
        input(view, event) {
          if (!isAndroid() || event.inputType !== 'deleteContentBackward') {
            return false
          }

          const { domObserver } = view as EditorView & {
            domObserver: {
              started?: boolean
              queue?: Array<{
                type: string
                target: Node
                addedNodes?: Node[]
                removedNodes?: Node[]
              }>
              forceFlush: () => void
              flush: () => void
            }
          }

          // External views that disable MutationObserver still need the mutated target queued.
          if (!domObserver.started && Array.isArray(domObserver.queue)) {
            const target = view.domSelection()?.anchorNode
            if (target && view.dom.contains(target)) {
              domObserver.queue.push(
                target.nodeType === 3
                  ? { type: 'characterData', target }
                  : { type: 'childList', target, addedNodes: [], removedNodes: [] },
              )
            }
          }

          // Reconcile native deletion before the delayed focus handler restores the caret.
          domObserver.forceFlush()
          domObserver.flush()

          return false
        },
      },
    },
  })
}
