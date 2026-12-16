import './styles.scss'

import Code from '@tiptap/extension-code'
import CodeBlock from '@tiptap/extension-code-block'
import { DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { BulletList, ListItem } from '@tiptap/extension-list'
import { TrailingNode } from '@tiptap/extensions'
import { EditorContent, useEditor } from '@tiptap/react'
import React from 'react'

export default () => {
  const editor = useEditor({
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      TrailingNode,
      Code,
      BulletList,
      ListItem,
      CodeBlock,
    ],
    content: `
        <p>A paragraph</p>
        <pre><code>There should be a paragraph right after this one, because it is a code-block</code></pre>
      `,
  })

  return <EditorContent editor={editor} />
}
