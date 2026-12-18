import './styles.scss'

import { DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { EditorContent, useEditor } from '@tiptap/react'
import React from 'react'

export default () => {
  const editor = useEditor({
    extensions: [DocumentExtension, ParagraphExtension, TextExtension],
    content: `
        <p>The Document extension is required. Though, you can write your own implementation, e. g. to give it custom name.</p>
      `,
  })

  if (!editor) {
    return null
  }

  return <EditorContent editor={editor} />
}
