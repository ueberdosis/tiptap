import './styles.scss'

import { TiptapTransformer } from '@hocuspocus/transformer'
import Collaboration from '@tiptap/extension-collaboration'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import UniqueID from '@tiptap/extension-unique-id'
import { EditorView, EditorContent, useEditor } from '@tiptap/react'
import React, { useEffect, useState } from 'react'

const doc = TiptapTransformer.toYdoc({
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 1 },
      content: [{ type: 'text', text: 'This is a predefined, collaborative ydoc' }],
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: "Let's see how this works out." }],
    },
    {
      type: 'paragraph',
      content: [{ type: 'text', text: 'This should now generate unique IDs correctly' }],
    },
  ],
})

export default () => {
  const [sharedIds, setSharedIds] = useState([])
  const editor = useEditor({
    extensions: [
      Document,
      Heading,
      Paragraph,
      Text,
      Collaboration.configure({
        document: doc,
      }),
      UniqueID.configure({
        types: ['heading', 'paragraph'],
        filterTransaction: () => true,
      }),
    ],
  })

  useEffect(() => {
    const updateSharedIds = () => {
      setSharedIds(
        doc
          .getXmlFragment('default')
          .toArray()
          .map(node => node.getAttribute('id')),
      )
    }

    doc.on('update', updateSharedIds)
    updateSharedIds()

    return () => doc.off('update', updateSharedIds)
  }, [])

  return (
    <>
      <p>
        Type <code>##</code> and a space at the start of a paragraph. Undo the conversion to restore
        the marker and place the cursor after the space.
      </p>
      <EditorView editor={editor}>
        <EditorContent />
      </EditorView>
      <div className="output-group">
        <strong>IDs in the shared Y.Doc</strong>
        <pre>{JSON.stringify(sharedIds, null, 2)}</pre>
      </div>
    </>
  )
}
