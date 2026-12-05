import Blockquote from '@tiptap/extension-blockquote'
import { Focus } from '@tiptap/extensions'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import React, { useRef, useState } from 'react'

export default function DestroyingEditor() {
  const toggle = useRef(null)
  const [open, setOpen] = useState(true)
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ blockquote: false }),
      Focus,
      Blockquote.extend({
        addNodeView() {
          return () => {
            const dom = document.createElement('blockquote')

            return { dom, contentDOM: dom, destroy: () => toggle.current?.focus() }
          }
        },
      }),
    ],
    content:
      '<p>Start here</p><p>Some <strong>bold text</strong></p><blockquote><p>Quote</p></blockquote><p>End</p>',
  })

  return (
    <>
      <button
        ref={toggle}
        onMouseDown={event => event.preventDefault()}
        onClick={() => setOpen(!open)}
      >
        {open ? 'Hide editor' : 'Show editor'}
      </button>
      {open && <EditorContent editor={editor} />}
    </>
  )
}
