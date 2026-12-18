import './styles.scss'

import { DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import Image from '@tiptap/extension-image'
import { Dropcursor } from '@tiptap/extensions'
import { EditorContent, useEditor } from '@tiptap/react'
import React from 'react'

export default () => {
  const editor = useEditor({
    extensions: [DocumentExtension, ParagraphExtension, TextExtension, Image, Dropcursor],
    content: `
        <p>Try to drag around the image. While you drag, the editor should show a decoration under your cursor. The so called dropcursor.</p>
        <img src="https://placehold.co/800x400" />
      `,
  })

  return <EditorContent editor={editor} />
}
