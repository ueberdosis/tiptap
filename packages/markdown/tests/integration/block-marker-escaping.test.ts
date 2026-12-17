import type { JSONContent } from '@tiptap/core'
import { Document } from '@tiptap/extension-document'
import { HardBreak } from '@tiptap/extension-hard-break'
import { Heading } from '@tiptap/extension-heading'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { MarkdownManager } from '@tiptap/markdown'
import { describe, expect, it } from 'vite-plus/test'

const manager = new MarkdownManager({
  extensions: [Document, Paragraph, Text, Heading, HardBreak],
})

const paragraph = (...content: JSONContent[]): JSONContent => ({
  type: 'doc',
  content: [{ type: 'paragraph', content }],
})

const text = (value: string): JSONContent => ({ type: 'text', text: value })

describe('block markers at the start of a line', () => {
  it.each(['- milk', '+ milk', '* milk', '# not a heading', '> not a quote', '1. not a list'])(
    'keeps %s as text after a hard break',
    value => {
      const doc = paragraph(text('Shopping:'), { type: 'hardBreak' }, text(value))

      expect(manager.parse(manager.serialize(doc))).toEqual(doc)
    },
  )

  it('keeps a horizontal rule as text', () => {
    const doc = paragraph(text('---'))

    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it('keeps a numeric marker as text', () => {
    const doc = paragraph(text('1. January is the deadline'))

    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it('does not escape a marker that is not followed by a space', () => {
    const doc = paragraph(text('-not a marker'), { type: 'hardBreak' }, text('1.no space'))

    expect(manager.serialize(doc)).toBe('-not a marker  \n1.no space')
  })

  it('keeps a marker in the middle of a line untouched', () => {
    const doc = paragraph(text('a - b'))

    expect(manager.serialize(doc)).toBe('a - b')
  })

  it('escapes a marker after a hard break inside a heading', () => {
    const doc: JSONContent = {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [text('Title'), { type: 'hardBreak' }, text('# not a heading')],
        },
      ],
    }

    expect(manager.serialize(doc)).toBe('## Title  \n\\# not a heading')
  })
})
