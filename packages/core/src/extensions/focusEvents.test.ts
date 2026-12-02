import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { expect, it } from 'vite-plus/test'

import { Editor } from '../Editor.js'
import { deferFocusEvents } from './focusEvents.js'

it.each(['refocus', 'destroy'])(
  'handles pending focus events when a blur handler calls %s',
  action => {
    const element = document.createElement('div')
    const button = document.createElement('button')
    document.body.append(element, button)
    const editor = new Editor({ element, extensions: [Document, Paragraph, Text] })
    const { view } = editor

    try {
      view.dom.focus()
      const events: string[] = []
      editor.on('focus', () => events.push('focus'))
      editor.on('blur', ({ event }) => {
        expect(event.relatedTarget).toBe(button)
        events.push('blur')
        if (events.length === 1) {
          if (action === 'refocus') {
            view.dom.focus()
          } else {
            editor.destroy()
          }
        }
      })

      deferFocusEvents(editor, () => {
        button.focus()
        view.dom.focus()
        button.focus()
        expect(events).toEqual([])
      })

      if (action === 'refocus') {
        expect(events).toEqual(['blur', 'focus', 'blur', 'focus'])
        expect(editor.isFocused).toBe(true)
        expect(document.activeElement).toBe(view.dom)
      } else {
        expect(events).toEqual(['blur'])
        expect(editor.isDestroyed).toBe(true)
      }
    } finally {
      editor.destroy()
      element.remove()
      button.remove()
    }
  },
)
