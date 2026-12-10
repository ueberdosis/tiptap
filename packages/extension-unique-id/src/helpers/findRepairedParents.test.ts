import type { Node as PMNode } from '@tiptap/pm/model'
import { Schema } from '@tiptap/pm/model'
import { EditorState, type Transaction } from '@tiptap/pm/state'
import { describe, expect, it, vi } from 'vite-plus/test'

import { createContentValidator } from './createContentValidator.js'
import { findRepairedParents } from './findRepairedParents.js'

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: { group: 'block', content: 'inline*' },
    pair: { group: 'block', content: 'paragraph paragraph' },
    image: { group: 'inline', inline: true },
    text: { group: 'inline' },
  },
})

const { nodes } = schema
// `create` skips the content check, which lets the tests build invalid nodes.
const doc = (...children: PMNode[]) => nodes.doc.create(null, children)
const paragraph = (text: string) => nodes.paragraph.create(null, schema.text(text))
const pair = (...children: PMNode[]) => nodes.pair.create(null, children)

/** Runs `change` and returns the type and first-child text of each repaired parent. */
function repairedBy(
  root: PMNode,
  oldRange: { from: number; to: number },
  change: (tr: Transaction) => void,
) {
  const tr = EditorState.create({ doc: root }).tr
  change(tr)

  return findRepairedParents(root, tr.doc, tr.mapping, oldRange).map(start => [
    tr.doc.resolve(start).parent.type.name,
    tr.doc.nodeAt(start)?.textContent,
  ])
}

describe('findRepairedParents', () => {
  it('finds a container that gets the child it was missing', () => {
    // pair(Lonely): Lonely is 1..9
    const root = doc(pair(paragraph('Lonely')))
    const repaired = repairedBy(root, { from: 9, to: 9 }, tr => tr.insert(9, paragraph('Second')))

    expect(repaired).toEqual([['pair', 'Lonely']])
  })

  it('finds a container repaired by a change that ends inside a text block', () => {
    // pair(One, Two, Three), After: One 1..6, Two 6..11, Three 11..18, After 19..26
    const root = doc(
      pair(paragraph('One'), paragraph('Two'), paragraph('Three')),
      paragraph('After'),
    )
    const repaired = repairedBy(root, { from: 10, to: 22 }, tr => tr.delete(10, 22))

    expect(repaired).toEqual([['pair', 'One']])
  })

  it('finds the document once it matches its schema', () => {
    // Paragraph 0..3, then an inline image directly in the document
    const root = doc(paragraph('A'), nodes.image.create())
    const repaired = repairedBy(root, { from: 3, to: 4 }, tr => tr.delete(3, 4))

    expect(repaired).toEqual([['doc', 'A']])
  })

  it('ignores a container that stays invalid', () => {
    // pair(One, Two, Three): typing keeps three children
    const root = doc(pair(paragraph('One'), paragraph('Two'), paragraph('Three')))

    expect(repairedBy(root, { from: 2, to: 2 }, tr => tr.insertText('x', 2))).toEqual([])
  })

  it('finds a text block once its inline content matches its schema', () => {
    // A pair inside a paragraph, which only takes inline content
    const root = doc(
      nodes.paragraph.create(null, [schema.text('A'), pair(paragraph('B'), paragraph('C'))]),
    )
    const repaired = repairedBy(root, { from: 2, to: 2 }, tr => tr.delete(2, root.content.size - 1))

    expect(repaired).toEqual([['paragraph', 'A']])
  })

  it('checks the old document once across ranges with a shared validator', () => {
    const root = doc(paragraph('A'), paragraph('B'), paragraph('C'))
    const { tr } = EditorState.create({ doc: root })
    tr.insertText('x', 2).insertText('y', 6)
    const hasValidContent = createContentValidator()
    const validContent = vi.spyOn(nodes.doc, 'validContent')

    findRepairedParents(root, tr.doc, tr.mapping, { from: 2, to: 2 }, hasValidContent)
    findRepairedParents(root, tr.doc, tr.mapping, { from: 5, to: 5 }, hasValidContent)

    expect(validContent.mock.contexts.filter(context => context === nodes.doc)).toHaveLength(1)
    validContent.mockRestore()
  })

  it('ignores containers that were already valid', () => {
    const root = doc(pair(paragraph('Left'), paragraph('Right')))

    expect(repairedBy(root, { from: 2, to: 2 }, tr => tr.insertText('x', 2))).toEqual([])
  })
})
