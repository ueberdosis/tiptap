import type { JSONContent } from '@tiptap/core'
import { getSchema } from '@tiptap/core'
import Blockquote from '@tiptap/extension-blockquote'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { Node as PMNode } from '@tiptap/pm/model'
import { describe, expect, it } from 'vite-plus/test'

import { getTableOfContentsRanges } from './getTableOfContentsRanges.js'
import { resolveTableOfContents } from './resolveTableOfContents.js'

const schema = getSchema([Document, Paragraph, Text, Heading, Blockquote])

const heading = (level: number, text: string): JSONContent => ({
  type: 'heading',
  attrs: { level },
  content: [{ type: 'text', text }],
})

const doc = PMNode.fromJSON(schema, {
  type: 'doc',
  content: [
    heading(1, 'Before'),
    { type: 'blockquote', content: [heading(2, 'Quote start'), heading(2, 'Quote end')] },
    heading(1, 'After'),
  ],
})

const positionOf = (text: string) => {
  let found = -1

  doc.descendants((node, pos) => {
    if (node.type.name === 'heading' && node.textContent === text) {
      found = pos
    }
  })

  return found
}

const readTexts = (ranges: ReturnType<typeof getTableOfContentsRanges>) =>
  ranges ? resolveTableOfContents(doc, { ranges }).map(entry => entry.textContent) : null

describe('getTableOfContentsRanges', () => {
  it('reads the whole document for the document scope', () => {
    expect(readTexts(getTableOfContentsRanges({ kind: 'document' }, { doc }))).toEqual([
      'Before',
      'Quote start',
      'Quote end',
      'After',
    ])
  })

  it('reads what follows a position up to the end of its container', () => {
    const at = positionOf('Quote end')

    expect(readTexts(getTableOfContentsRanges({ kind: 'following' }, { doc, at }))).toEqual([
      'Quote end',
    ])
  })

  it('reads the whole container of a position for the enclosing scope', () => {
    const at = positionOf('Quote end')

    expect(readTexts(getTableOfContentsRanges({ kind: 'enclosing' }, { doc, at }))).toEqual([
      'Quote start',
      'Quote end',
    ])
  })

  it('returns undefined for a relative scope without a position', () => {
    expect(getTableOfContentsRanges({ kind: 'following' }, { doc })).toBeUndefined()
    expect(getTableOfContentsRanges({ kind: 'enclosing' }, { doc, at: -1 })).toBeUndefined()
  })

  it('reads the ranges rangesOf returns for a name', () => {
    const before = positionOf('Before')
    const after = positionOf('After')
    const rangesOf = ({ name }: { name: string }) =>
      name === 'ends'
        ? [
            { from: after, to: doc.content.size },
            { from: before, to: before + doc.child(0).nodeSize },
          ]
        : undefined

    expect(
      readTexts(getTableOfContentsRanges({ kind: 'named', name: 'ends' }, { doc, rangesOf })),
    ).toEqual(['Before', 'After'])
  })

  it('accepts a single range from rangesOf', () => {
    const ranges = getTableOfContentsRanges(
      { kind: 'named', name: 'all' },
      { doc, rangesOf: () => ({ from: 0, to: doc.content.size }) },
    )

    expect(readTexts(ranges)).toHaveLength(4)
  })

  it('returns undefined for an unknown name or no ranges, never the whole document', () => {
    expect(
      getTableOfContentsRanges({ kind: 'named', name: 'gone' }, { doc, rangesOf: () => undefined }),
    ).toBeUndefined()
    expect(
      getTableOfContentsRanges({ kind: 'named', name: 'empty' }, { doc, rangesOf: () => [] }),
    ).toBeUndefined()
    expect(getTableOfContentsRanges({ kind: 'named', name: 'none' }, { doc })).toBeUndefined()
  })

  it('clamps ranges to the document', () => {
    expect(
      getTableOfContentsRanges(
        { kind: 'named', name: 'wide' },
        { doc, rangesOf: () => ({ from: -5, to: 9999 }) },
      ),
    ).toEqual([{ from: 0, to: doc.content.size }])
  })
})
