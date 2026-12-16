import './styles.scss'

import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import React from 'react'

import { Paragraph } from './Paragraph.jsx'

export default () => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Paragraph,
    ],
    content: `
    <p>
      Each line shows the number of characters in the paragraph.
    </p>
    `,
  })

  return <EditorContent editor={editor} />
}
