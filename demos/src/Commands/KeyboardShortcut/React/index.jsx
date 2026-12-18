import { Extension } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { EditorContent, useEditor } from '@tiptap/react'
import React from 'react'

const WrapParagraph = Extension.create({
  name: 'wrapParagraph',
  addKeyboardShortcuts() {
    return {
      F8: ({ editor }) => {
        const { view } = editor
        view.dispatch(view.state.tr.insertText('[', 1))

        const paragraph = view.state.doc.child(0)
        if (paragraph.textContent.startsWith('[')) {
          view.dispatch(view.state.tr.insertText(']', paragraph.nodeSize - 1))
        }

        return true
      },
    }
  },
})

export default () => {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, WrapParagraph],
    content: '<p>Wrap this paragraph.</p>',
  })

  if (!editor) {
    return null
  }

  return (
    <>
      <div className="button-group">
        <button onClick={() => editor.commands.keyboardShortcut('F8')}>Wrap first paragraph</button>
      </div>
      <p>Press F8 in the editor or click the button.</p>
      <EditorContent editor={editor} />
    </>
  )
}
