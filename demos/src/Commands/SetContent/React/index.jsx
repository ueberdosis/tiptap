import './styles.scss'

import Mentions from '@tiptap/extension-mention'
import { Color, TextStyle } from '@tiptap/extension-text-style'
import { EditorContent, EditorView, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import React from 'react'

const extensions = [Color, TextStyle, StarterKit, Mentions]

const content = ''

export default () => {
  const editor = useEditor({
    extensions,
    content,
  })

  return (
    <EditorView editor={editor}>
      <EditorContent />
    </EditorView>
  )
}
