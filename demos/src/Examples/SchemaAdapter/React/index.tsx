import type { Extensions } from '@tiptap/core'
import { Mark, Node } from '@tiptap/core'
import { EditorContent, useEditor } from '@tiptap/react'
import { loadSchemaExtensions, SchemaAdapter } from '@tiptap/schema-adapter'
import React, { useEffect, useState } from 'react'

const adapter = new SchemaAdapter({
  source: async () => ({
    nodes: [
      { name: 'doc', content: 'block+' },
      { name: 'paragraph', content: 'inline*', group: 'block' },
      { name: 'text', group: 'inline' },
      { name: 'card', group: 'block', atom: true },
    ],
    marks: [{ name: 'bold', inclusive: false }],
  }),
  map: input => ({
    nodes: Object.fromEntries(input.nodes.map(({ name, ...spec }) => [name, spec])),
    marks: Object.fromEntries(input.marks.map(({ name, ...spec }) => [name, spec])),
  }),
})

const localExtensions = [
  Node.create({ name: 'doc' }),
  Node.create({ name: 'text' }),
  Node.create({
    name: 'paragraph',
    parseHTML: () => [{ tag: 'p' }],
    renderHTML: () => ['p', 0],
  }),
  Node.create({
    name: 'card',
    parseHTML: () => [{ tag: 'aside[data-card]' }],
    renderHTML: () => ['aside', { 'data-card': '' }, 'Newsletter card'],
  }),
  Mark.create({
    name: 'bold',
    parseHTML: () => [{ tag: 'strong' }],
    renderHTML: () => ['strong', 0],
  }),
]

function SchemaEditor({ extensions }: { extensions: Extensions }) {
  const editor = useEditor({
    extensions,
    content: '<p>Our next meetup is on <strong>Monday at 6 pm.</strong></p>',
  })

  return (
    <>
      <div className="control-group">
        <div className="button-group">
          <button onClick={() => editor?.chain().focus().insertContent({ type: 'card' }).run()}>
            Insert card
          </button>
        </div>
      </div>
      <EditorContent editor={editor} />
    </>
  )
}

export default function SchemaAdapterDemo() {
  const [extensions, setExtensions] = useState<Extensions | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    loadSchemaExtensions({ adapter, extensions: localExtensions })
      .then(result => {
        if (active) {
          setExtensions(result)
        }
      })
      .catch(failure => {
        if (active) {
          setError(failure instanceof Error ? failure.message : 'Could not load schema')
        }
      })
    return () => {
      active = false
    }
  }, [])

  if (error) {
    return <p role="alert">{error}</p>
  }
  if (!extensions) {
    return <p>Loading schema...</p>
  }
  return <SchemaEditor extensions={extensions} />
}
