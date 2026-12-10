import type { NodeWithPos } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import { Schema } from '@tiptap/pm/model'
import { EditorState } from '@tiptap/pm/state'
import { describe, expect, it } from 'vite-plus/test'

import { giveUniqueIds } from './giveUniqueIds.js'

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
const paragraph = (id: string | null) => nodes.paragraph.create({ id }, schema.text('x'))
const pair = (id: string | null, ...children: PMNode[]) => nodes.pair.create({ id }, children)

function idsAfter(root: PMNode) {
  const { tr } = EditorState.create({ doc: root })
  const nodesWithPos: NodeWithPos[] = []
  let count = 0

  tr.doc.descendants((node, pos) => {
    if (node.type !== nodes.text) {
      nodesWithPos.push({ node, pos })
    }
  })
  giveUniqueIds(tr, nodesWithPos, { attributeName: 'id', generateID: () => `new-${(count += 1)}` })

  const ids: unknown[] = []
  tr.doc.descendants(node => {
    if (node.type !== nodes.text) {
      ids.push(node.attrs.id)
    }
  })
  return ids
}

describe('giveUniqueIds', () => {
  it('gives IDs to nodes without one and to later duplicates', () => {
    expect(idsAfter(doc(paragraph(null), paragraph('a'), paragraph('a')))).toEqual([
      'new-1',
      'a',
      'new-2',
    ])
  })

  it('moves a duplicate ID away from a writable node when the later holder is locked', () => {
    // The pair and its child can't change, so the first paragraph gives up `a`
    const root = doc(paragraph('a'), pair(null, paragraph('a')))

    expect(idsAfter(root)).toEqual([expect.stringMatching(/^new-/), null, 'a'])
  })

  it('keeps the IDs of nodes that can not change', () => {
    const root = doc(pair('a', paragraph(null)))

    expect(idsAfter(root)).toEqual(['a', null])
  })
})
