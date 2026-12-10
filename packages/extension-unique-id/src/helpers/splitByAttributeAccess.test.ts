import type { Node as PMNode } from '@tiptap/pm/model'
import { Schema } from '@tiptap/pm/model'
import { describe, expect, it } from 'vite-plus/test'

import { canSetNodeAttributes } from './canSetNodeAttributes.js'
import { splitByAttributeAccess } from './splitByAttributeAccess.js'

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'inline*' },
    pair: { group: 'block', content: 'paragraph paragraph' },
    item: { group: 'block', content: 'paragraph block*' },
    image: { group: 'inline', inline: true },
    text: { group: 'inline' },
  },
})

const { nodes } = schema
// `create` skips the content check, which lets the tests build invalid nodes.
const doc = (...children: PMNode[]) => nodes.doc.create(null, children)
const paragraph = (text: string) => nodes.paragraph.create(null, schema.text(text))
const pair = (...children: PMNode[]) => nodes.pair.create(null, children)
const item = (...children: PMNode[]) => nodes.item.create(null, children)

const isBlock = (node: PMNode) => node.isBlock

function expectSameAsCanSet(root: PMNode) {
  const { writable, locked } = splitByAttributeAccess(root, isBlock)

  writable.forEach(({ pos }) => expect(canSetNodeAttributes(root, pos)).toBe(true))
  locked.forEach(({ pos }) => expect(canSetNodeAttributes(root, pos)).toBe(false))

  return { writable: writable.map(({ pos }) => pos), locked: locked.map(({ pos }) => pos) }
}

describe('splitByAttributeAccess', () => {
  it('puts every node of valid content in writable', () => {
    const root = doc(paragraph('A'), pair(paragraph('B'), paragraph('C')))

    expect(expectSameAsCanSet(root).locked).toEqual([])
  })

  it('locks an invalid node and its children, not its grandchildren', () => {
    // item(pair(...)) breaks `paragraph block*`, so item and pair are locked
    const root = doc(paragraph('A'), item(pair(paragraph('B'), paragraph('C'))))
    const { writable, locked } = expectSameAsCanSet(root)

    expect(locked).toHaveLength(2)
    expect(writable).toHaveLength(3)
  })

  it('locks the children of a document that breaks its schema', () => {
    const root = doc(paragraph('A'), nodes.image.create())

    expect(expectSameAsCanSet(root).writable).toEqual([])
  })

  it('only returns nodes matching the predicate', () => {
    const root = doc(paragraph('A'), pair(paragraph('B')))
    const { writable, locked } = splitByAttributeAccess(root, node => node.type.name === 'pair')

    expect([...writable, ...locked].map(({ node }) => node.type.name)).toEqual(['pair'])
  })
})
