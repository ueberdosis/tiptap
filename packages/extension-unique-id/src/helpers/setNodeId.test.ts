import type { Node as PMNode } from '@tiptap/pm/model'
import { Schema } from '@tiptap/pm/model'
import { EditorState } from '@tiptap/pm/state'
import { describe, expect, it } from 'vite-plus/test'

import { setNodeId } from './setNodeId.js'

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'text*', attrs: { id: { default: null } } },
    pair: { group: 'block', content: 'paragraph paragraph', attrs: { id: { default: null } } },
    text: {},
  },
})

const { nodes } = schema
// `create` skips the content check, which lets the tests build invalid nodes.
const doc = (...children: PMNode[]) => nodes.doc.create(null, children)
const paragraph = (text: string) => nodes.paragraph.create(null, schema.text(text))
const pair = (...children: PMNode[]) => nodes.pair.create(null, children)

describe('setNodeId', () => {
  it('sets the ID on a valid node', () => {
    const { tr } = EditorState.create({ doc: doc(paragraph('A')) })

    expect(setNodeId(tr, 0, 'id', 'a')).toBe(true)
    expect(tr.doc.nodeAt(0)?.attrs.id).toBe('a')
  })

  it('skips a node whose content breaks the schema', () => {
    const { tr } = EditorState.create({ doc: doc(pair(paragraph('Lonely'))) })

    expect(setNodeId(tr, 0, 'id', 'a')).toBe(false)
    expect(tr.steps).toHaveLength(0)
  })

  it('skips a child of a parent whose content breaks the schema', () => {
    const { tr } = EditorState.create({ doc: doc(pair(paragraph('Lonely'))) })

    expect(setNodeId(tr, 1, 'id', 'a')).toBe(false)
    expect(tr.steps).toHaveLength(0)
  })
})
