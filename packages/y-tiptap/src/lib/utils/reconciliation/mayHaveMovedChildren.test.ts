import { Schema } from 'prosemirror-model'
import { describe, expect, it } from 'vite-plus/test'
import * as Y from 'yjs'

import { createEmptyMeta } from '../conversion/createEmptyMeta.js'
import { mayHaveMovedChildren } from './mayHaveMovedChildren.js'

const schema = new Schema({
  nodes: {
    doc: { content: 'paragraph*' },
    paragraph: { content: 'text*' },
    text: {},
  },
})

const paragraph = (text: string) => schema.node('paragraph', null, schema.text(text))
const [a, b, c] = ['A', 'B', 'C'].map(paragraph)
const edited = paragraph('B edited')

describe('mayHaveMovedChildren', () => {
  it.each([
    { name: 'nothing changed', after: [a, b, c], expected: false },
    { name: 'one child changed', after: [a, edited, c], expected: false },
    { name: 'the last child was removed', after: [a, b], expected: false },
    { name: 'a child was appended', after: [a, b, c, edited], expected: false },
    { name: 'two children swapped', after: [a, c, b], expected: true },
    { name: 'a child was prepended', after: [edited, a, b, c], expected: true },
    { name: 'two children changed', after: [paragraph('A edited'), edited, c], expected: true },
  ])('returns $expected when $name', ({ after, expected }) => {
    const meta = createEmptyMeta()
    const yChildren = [a, b, c].map(node => {
      const element = new Y.XmlElement('paragraph')
      meta.mapping.set(element, node)
      return element
    })

    expect(mayHaveMovedChildren(yChildren, after, meta)).toBe(expected)
  })
})
