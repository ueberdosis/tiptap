import { Plugin, PluginKey } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'

import type { Editor } from '../Editor.js'
import { Extension } from '../Extension.js'

export const focusEventsPluginKey = new PluginKey('focusEvents')

const pendingFocusEvents = new WeakMap<EditorView, Event[]>()

function dispatchFocusEvent(editor: Editor, view: EditorView, event: Event) {
  editor.isFocused = event.type === 'focus'
  view.dispatch(editor.state.tr.setMeta(event.type, { event }).setMeta('addToHistory', false))
}

export function deferFocusEvents(editor: Editor, redraw: () => void) {
  const view = editor.view

  if (pendingFocusEvents.has(view)) {
    redraw()

    return
  }

  const events: Event[] = []
  pendingFocusEvents.set(view, events)

  try {
    redraw()
    // A focus callback can move focus again while this queue is draining.
    for (const event of events) {
      if (view.isDestroyed || editor.view !== view) {
        break
      }
      dispatchFocusEvent(editor, view, event)
    }
  } finally {
    pendingFocusEvents.delete(view)
  }
}

export const FocusEvents = Extension.create({
  name: 'focusEvents',

  addProseMirrorPlugins() {
    const { editor } = this
    const handleFocusEvent = (view: EditorView, event: Event) => {
      const pending = pendingFocusEvents.get(view)

      if (pending) {
        editor.isFocused = event.type === 'focus'
        pending.push(event)
      } else {
        dispatchFocusEvent(editor, view, event)
      }

      return false
    }

    return [
      new Plugin({
        key: focusEventsPluginKey,
        props: {
          handleDOMEvents: {
            focus: handleFocusEvent,
            blur: handleFocusEvent,
          },
        },
      }),
    ]
  },
})
