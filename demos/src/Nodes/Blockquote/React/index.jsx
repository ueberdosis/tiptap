import './styles.scss'

import Blockquote from '@tiptap/extension-blockquote'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { EditorView, EditorContent, useEditor, useEditorState } from '@tiptap/react'
import React from 'react'

export default () => {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, Blockquote],
    content: `
      <blockquote>
        Nothing is impossible, the word itself says “I’m possible!”
      </blockquote>
      <p>Audrey Hepburn</p>
    `,
  })
  const editorState = useEditorState({
    editor,
    selector: ctx => ({
      isBlockquote: ctx.editor.isActive('blockquote') ?? false,
      canSetBlockquote: ctx.editor.can().setBlockquote() ?? false,
      canUnsetBlockquote: ctx.editor.can().unsetBlockquote() ?? false,
    }),
  })

  if (!editor) {
    return null
  }

  return (
    <>
      <div className="control-group">
        <div className="button-group">
          <button
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={editorState.isBlockquote ? 'is-active' : ''}
          >
            Toggle blockquote
          </button>
          <button
            onClick={() => editor.chain().focus().setBlockquote().run()}
            disabled={!editorState.canSetBlockquote}
          >
            Set blockquote
          </button>
          <button
            onClick={() => editor.chain().focus().unsetBlockquote().run()}
            disabled={!editorState.canUnsetBlockquote}
          >
            Unset blockquote
          </button>
        </div>
      </div>

      <EditorView editor={editor}>
        <EditorContent />
      </EditorView>
    </>
  )
}
