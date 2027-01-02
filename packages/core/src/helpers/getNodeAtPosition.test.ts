import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { EditorState } from '@tiptap/pm/state'
import { describe, expect, it } from 'vite-plus/test'

import { getNodeAtPosition } from './getNodeAtPosition.js'
import { getSchemaByResolvedExtensions } from './getSchemaByResolvedExtensions.js'

const schema = getSchemaByResolvedExtensions([Document, Paragraph, Text, Heading])

function createState() {
  const doc = schema.nodeFromJSON({
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [{ type: 'text', text: 'Title' }],
      },
    ],
  })

  return EditorState.create({ schema, doc })
}

describe('getNodeAtPosition', () => {
  it('finds a node by its name', () => {
    const [node, depth] = getNodeAtPosition(createState(), 'heading', 1)

    expect(node?.type.name).toBe('heading')
    expect(depth).toBe(1)
  })

  it('finds a node by its node type', () => {
    const [node, depth] = getNodeAtPosition(createState(), schema.nodes.heading, 1)

    expect(node?.type.name).toBe('heading')
    expect(depth).toBe(1)
  })

  it('finds a node by a type with the same name from another schema', () => {
    const otherSchema = getSchemaByResolvedExtensions([Document, Paragraph, Text, Heading])
    const [node, depth] = getNodeAtPosition(createState(), otherSchema.nodes.heading, 1)

    expect(node?.type).toBe(schema.nodes.heading)
    expect(depth).toBe(1)
  })

  it('returns no match for an unknown node name', () => {
    expect(getNodeAtPosition(createState(), 'unknown', 1)).toEqual([null, 0])
  })
})
