import type { JSONContent } from '@tiptap/core'
import { getSchema } from '@tiptap/core'
import Blockquote from '@tiptap/extension-blockquote'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { Node as PMNode } from '@tiptap/pm/model'
import { describe, expect, it } from 'vite-plus/test'

import { TableOfContentsHeadings } from '../headings/TableOfContentsHeadings.js'
import { TableOfContents } from '../tableOfContents.js'
import { resolveTableOfContents } from './resolveTableOfContents.js'
import type { TableOfContentsIgnore } from './types.js'

const schema = getSchema([Document, Paragraph, Text, Heading, Blockquote, TableOfContents])

const heading = (level: number, text: string, id?: string): JSONContent => ({
  type: 'heading',
  attrs: { level, ...(id ? { 'data-toc-id': id } : {}) },
  content: text ? [{ type: 'text', text }] : undefined,
})

const paragraph = (text: string): JSONContent => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
})

const createDoc = (...content: JSONContent[]) => PMNode.fromJSON(schema, { type: 'doc', content })

describe('resolveTableOfContents', () => {
  it('reads every heading in document order', () => {
    const doc = createDoc(heading(1, 'One', 'a'), paragraph('Text'), heading(2, 'Two', 'b'))

    expect(resolveTableOfContents(doc)).toEqual([
      { id: 'a', level: 1, depth: 1, textContent: 'One', pos: 0, listed: true },
      { id: 'b', level: 2, depth: 2, textContent: 'Two', pos: 11, listed: true },
    ])
  })

  it('reads whether a heading is listed and its name in the outline', () => {
    const headingsSchema = getSchema([
      Document,
      Paragraph,
      Text,
      Heading,
      TableOfContents,
      TableOfContentsHeadings,
    ])
    const doc = PMNode.fromJSON(headingsSchema, {
      type: 'doc',
      content: [
        {
          ...heading(1, 'Methods and materials'),
          attrs: { level: 1, tableOfContentsName: 'Methods' },
        },
        { ...heading(2, 'Acknowledgements'), attrs: { level: 2, listed: false } },
      ],
    })

    expect(resolveTableOfContents(doc)).toMatchObject([
      { textContent: 'Methods and materials', name: 'Methods', listed: true },
      { textContent: 'Acknowledgements', listed: false },
    ])
    expect(resolveTableOfContents(doc)[1]).not.toHaveProperty('name')
  })

  it('starts the depth at 1 when the document starts at level 2', () => {
    const doc = createDoc(heading(2, 'Intro'), heading(3, 'Detail'), heading(2, 'Next'))

    expect(resolveTableOfContents(doc).map(entry => entry.depth)).toEqual([1, 2, 1])
  })

  it('returns null for a heading without an id', () => {
    const doc = createDoc(heading(1, 'No id'))

    expect(resolveTableOfContents(doc)[0].id).toBeNull()
  })

  it('skips empty headings', () => {
    const doc = createDoc(heading(1, ''), heading(1, 'Filled'))

    expect(resolveTableOfContents(doc).map(entry => entry.textContent)).toEqual(['Filled'])
  })

  it('finds headings inside other nodes', () => {
    const doc = createDoc({ type: 'blockquote', content: [heading(2, 'Quoted')] })

    expect(resolveTableOfContents(doc).map(entry => entry.textContent)).toEqual(['Quoted'])
  })

  it('reads only the given anchor types', () => {
    const doc = createDoc(heading(1, 'Heading'), paragraph('Paragraph'))

    expect(
      resolveTableOfContents(doc, { anchorTypes: ['paragraph'] }).map(entry => entry.textContent),
    ).toEqual(['Paragraph'])
  })

  it('uses level 1 for anchor types without a level', () => {
    const doc = createDoc(paragraph('First'), paragraph('Second'))

    expect(resolveTableOfContents(doc, { anchorTypes: ['paragraph'] })).toMatchObject([
      { level: 1, depth: 1 },
      { level: 1, depth: 1 },
    ])
  })

  describe('ignore', () => {
    const doc = createDoc(
      heading(1, 'One'),
      { type: 'blockquote', content: [heading(2, 'Quoted')] },
      heading(2, 'Two'),
    )
    const readTexts = (ignore: TableOfContentsIgnore) =>
      resolveTableOfContents(doc, { ignore }).map(entry => entry.textContent)

    it('skips a heading when ignore returns true', () => {
      expect(readTexts(node => node.textContent === 'Two')).toEqual(['One', 'Quoted'])
    })

    it('skips the content of a node when ignore returns true', () => {
      expect(readTexts(node => node.type.name === 'blockquote')).toEqual(['One', 'Two'])
    })

    it('reads the content of a node when ignore returns descend', () => {
      expect(readTexts(node => (node.type.name === 'blockquote' ? 'descend' : false))).toEqual([
        'One',
        'Quoted',
        'Two',
      ])
    })

    it('skips a heading itself when ignore returns descend', () => {
      expect(readTexts(node => (node.textContent === 'One' ? 'descend' : false))).toEqual([
        'Quoted',
        'Two',
      ])
    })

    it('passes the position of the node', () => {
      const [, quoted] = resolveTableOfContents(doc)

      expect(readTexts((_node, pos) => pos === quoted.pos)).toEqual(['One', 'Two'])
    })

    it('counts depths without the skipped headings', () => {
      const result = resolveTableOfContents(doc, { ignore: node => node.textContent === 'One' })

      expect(result.map(entry => entry.depth)).toEqual([1, 1])
    })
  })

  describe('ranges', () => {
    const doc = createDoc(heading(1, 'One'), heading(2, 'Two'), heading(2, 'Three'))
    const [one, two, three] = resolveTableOfContents(doc)

    it('reads only headings fully inside a range', () => {
      const result = resolveTableOfContents(doc, { ranges: [{ from: two.pos, to: three.pos }] })

      expect(result.map(entry => entry.textContent)).toEqual(['Two'])
    })

    it('skips a heading that crosses the edge of a range', () => {
      const result = resolveTableOfContents(doc, { ranges: [{ from: one.pos + 1, to: three.pos }] })

      expect(result.map(entry => entry.textContent)).toEqual(['Two'])
    })

    it('counts depth across several ranges as one outline', () => {
      const result = resolveTableOfContents(doc, {
        ranges: [
          { from: three.pos, to: doc.content.size },
          { from: one.pos, to: two.pos },
        ],
      })

      expect(result).toMatchObject([
        { textContent: 'One', depth: 1 },
        { textContent: 'Three', depth: 2 },
      ])
    })

    it('keeps the order of the ranges with rangeOrder given', () => {
      const result = resolveTableOfContents(doc, {
        ranges: [
          { from: three.pos, to: doc.content.size },
          { from: one.pos, to: two.pos },
        ],
        rangeOrder: 'given',
      })

      expect(result).toMatchObject([
        { textContent: 'Three', depth: 1 },
        { textContent: 'One', depth: 1 },
      ])
    })

    it('lists a heading once when ranges overlap', () => {
      const result = resolveTableOfContents(doc, {
        ranges: [
          { from: 0, to: doc.content.size },
          { from: 0, to: doc.content.size },
        ],
      })

      expect(result).toHaveLength(3)
    })

    it('ignores empty ranges and clamps ranges outside the document', () => {
      expect(resolveTableOfContents(doc, { ranges: [{ from: 5, to: 5 }] })).toEqual([])
      expect(resolveTableOfContents(doc, { ranges: [{ from: -10, to: 1000 }] })).toHaveLength(3)
    })
  })
})
