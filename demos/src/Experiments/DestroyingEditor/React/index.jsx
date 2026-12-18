import Blockquote from '@tiptap/extension-blockquote'
import { Focus } from '@tiptap/extensions'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import React, { useRef, useState } from 'react'

function Example({ highlight }) {
  const toggle = useRef(null)
  const [open, setOpen] = useState(true)
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ blockquote: false }),
      ...(highlight ? [Focus] : []),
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

export default function DestroyingEditor() {
  const [highlight, setHighlight] = useState(true)

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={highlight}
          onChange={event => setHighlight(event.target.checked)}
        />
        Highlight focused nodes
      </label>
      <Example key={String(highlight)} highlight={highlight} />
    </>
  )
}
