import { DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { expect, it } from 'vite-plus/test'

import { Editor } from '../Editor.js'

it('focuses the start after an earlier command moves the selection', () => {
  const editor = new Editor({
    element: document.createElement('div'),
    extensions: [DocumentExtension, ParagraphExtension, TextExtension],
    content: '<p>Hello</p>',
  })

  editor.chain().setTextSelection(3).focus('start', { scrollIntoView: false }).run()

  expect(editor.state.selection.from).toBe(1)

  editor.destroy()
})
