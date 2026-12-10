import type { Node as PMNode } from '@tiptap/pm/model'
import { Schema } from '@tiptap/pm/model'
import { describe, expect, it } from 'vite-plus/test'

import { findChildrenNeedingId } from './findChildrenNeedingId.js'

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'text*', attrs: { id: { default: null } } },
    divider: { group: 'block', atom: true },
    pair: { group: 'block', content: 'paragraph paragraph', attrs: { id: { default: null } } },
    text: {},
  },
})

const { nodes } = schema
const paragraph = (text: string, id: string | null = null) =>
  nodes.paragraph.create({ id }, schema.text(text))
const doc = (...children: PMNode[]) => nodes.doc.create(null, children)

const texts = (root: PMNode, start: number) =>
  findChildrenNeedingId(root, start, ['paragraph', 'pair'], 'id', () => true).map(
    ({ node, pos }) => {
      expect(root.nodeAt(pos)).toBe(node)
      return node.textContent
    },
  )

describe('findChildrenNeedingId', () => {
  it('finds children without an id', () => {
    expect(texts(doc(paragraph('A', 'a'), paragraph('B'), paragraph('C', 'c')), 0)).toEqual(['B'])
  })

  it('keeps the first of two siblings sharing an id', () => {
    expect(texts(doc(paragraph('A', 'x'), paragraph('B', 'x'), paragraph('C', 'x')), 0)).toEqual([
      'B',
      'C',
    ])
  })

  it('reserves the id of a child that cannot change', () => {
    // A (writable) and B (cannot change) share an id: A must give it up
    const root = doc(paragraph('A', 'x'), paragraph('B', 'x'))
    const lockedPos = root.child(0).nodeSize
    const children = findChildrenNeedingId(root, 0, ['paragraph'], 'id', pos => pos !== lockedPos)

    expect(children.map(({ node }) => node.textContent)).toEqual(['A'])
  })

  it('ignores children of other types', () => {
    expect(texts(doc(paragraph('A', 'a'), nodes.divider.create()), 0)).toEqual([])
  })

  it('only looks at direct children of a nested parent', () => {
    const root = doc(nodes.pair.create(null, [paragraph('L'), paragraph('R', 'r')]))

    expect(texts(root, 1)).toEqual(['L'])
  })
})
