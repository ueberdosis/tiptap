import { type JSONContent, Mark, Node } from '@tiptap/core'
import { Bold } from '@tiptap/extension-bold'
import { Code } from '@tiptap/extension-code'
import { Document } from '@tiptap/extension-document'
import { HardBreak } from '@tiptap/extension-hard-break'
import { Heading } from '@tiptap/extension-heading'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { MarkdownManager } from '@tiptap/markdown'
import { describe, expect, it } from 'vite-plus/test'

const manager = new MarkdownManager({
  extensions: [Document, Paragraph, Text, Heading, HardBreak, Bold, Code],
})

const paragraph = (...content: JSONContent[]): JSONContent => ({
  type: 'doc',
  content: [{ type: 'paragraph', content }],
})

const text = (value: string): JSONContent => ({ type: 'text', text: value })

describe('block markers at the start of a line', () => {
  it.each([
    '- milk',
    '+ milk',
    '* milk',
    '# not a heading',
    '> not a quote',
    '1. not a list',
    '=',
    '===',
    '--',
    '---',
    '-- -',
    '-- --',
    '--\t-',
  ])('keeps %s as text after a hard break', value => {
    const doc = paragraph(text('Shopping:'), { type: 'hardBreak' }, text(value))

    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it.each(['---', '-- -', '-- --', '--\t-'])(
    'keeps %j as text at the start of a paragraph',
    value => {
      const doc = paragraph(text(value))

      expect(manager.parse(manager.serialize(doc))).toEqual(doc)
    },
  )

  it('keeps an indented horizontal rule as text', () => {
    const doc = paragraph(text('  ---'))

    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it('does not escape a thematic break inside indented code', () => {
    const doc = paragraph(text('    ---'))

    expect(manager.serialize(doc)).toBe('    ---')
  })

  it('does not escape a marker when indentation reaches code width across pieces', () => {
    const doc = paragraph(text('  '), text('  ---'))

    expect(manager.serialize(doc)).toBe('    ---')
  })

  it('keeps a three space indented rule escaped', () => {
    const doc = paragraph(text('   ---'))

    expect(manager.serialize(doc)).toBe('   \\---')
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it('does not escape a tab indented marker', () => {
    const doc = paragraph(text('\t---'))

    expect(manager.serialize(doc)).toBe('\t---')
  })

  it.each(['#', '######', '-', '+', '>', '1.', '1)', '123.'])(
    'keeps the trailing marker %s as text',
    value => {
      const doc = paragraph(text(value))

      expect(manager.parse(manager.serialize(doc))).toEqual(doc)
    },
  )

  it('leaves a marker inside a code span alone', () => {
    const doc: JSONContent = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Shopping:' },
            { type: 'hardBreak' },
            { type: 'text', text: '- milk', marks: [{ type: 'code' }] },
          ],
        },
      ],
    }

    // A backslash is literal inside a code span, so the marker stays as it is.
    expect(manager.serialize(doc)).toBe('Shopping:  \n`- milk`')
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it('keeps a marker as text when a space precedes it after a hard break', () => {
    const doc: JSONContent = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Shopping:', marks: [{ type: 'bold' }] },
            { type: 'hardBreak' },
            { type: 'text', text: ' - milk' },
          ],
        },
      ],
    }

    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it.each(['- milk', '1. milk', '===', '---', '# heading'])(
    'preserves %s after a newline within a text node',
    marker => {
      const doc = paragraph(text(`Shopping:\n${marker}\n- more`))

      expect(manager.parse(manager.serialize(doc))).toEqual(doc)
    },
  )

  it('escapes only the new lines of a piece that starts mid-line', () => {
    const doc = paragraph({ ...text('Bold'), marks: [{ type: 'bold' }] }, text('- x\n- milk'))

    expect(manager.serialize(doc)).toBe('**Bold**- x\n\\- milk')
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it.each([
    ['bold', '**Bold**'],
    ['code', '`Bold`'],
  ])('recognizes a newline expelled from %s', (type, expected) => {
    const doc = paragraph({ ...text('Bold\n'), marks: [{ type }] }, text('- milk'))

    expect(manager.serialize(doc)).toBe(`${expected}\n\\- milk`)
  })

  it('leaves multiline inline code and indented code unescaped', () => {
    const doc = paragraph({ ...text('x\n- milk'), marks: [{ type: 'code' }] }, text('\n    ---'))

    expect(manager.serialize(doc)).toBe('`x\n- milk`\n    ---')
  })

  it.each([
    ['1', '. x'],
    ['12', ') item'],
    ['--', '-'],
    ['-', 'word'],
  ])('serializes adjacent text pieces %j and %j like one node', (first, second) => {
    const doc = paragraph(text(first), text(second))
    const combined = paragraph(text(first + second))

    expect(manager.serialize(doc)).toBe(manager.serialize(combined))
    expect(manager.parse(manager.serialize(doc))).toEqual(combined)
  })

  it.each([
    Mark.create({
      name: 'plain',
      renderMarkdown: (node, h) => h.renderChildren(node.content ?? []),
    }),
    Mark.create({ name: 'unhandled' }),
  ])('escapes markers split across a $name mark', mark => {
    const parser = new MarkdownManager({ extensions: [Document, Paragraph, Text, HardBreak, mark] })
    const marked = (value: string) => ({ ...text(value), marks: [{ type: mark.name }] })
    const doc = paragraph(text('1'), marked('. x'), { type: 'hardBreak' }, text('--'), marked('-'))

    expect(parser.serialize(doc)).toBe('1\\. x  \n\\---')
    expect(parser.parse(parser.serialize(doc))).toEqual(
      paragraph(text('1. x'), { type: 'hardBreak' }, text('---')),
    )
  })

  it('ignores nodes that render nothing before or inside a marker', () => {
    const hidden = Node.create({ name: 'hidden', inline: true, renderMarkdown: () => '' })
    const parser = new MarkdownManager({
      extensions: [Document, Paragraph, Text, HardBreak, hidden],
    })
    const node = { type: hidden.name }
    const doc = paragraph(node, text('- milk'), { type: 'hardBreak' }, text('1'), node, text('. x'))

    expect(parser.serialize(doc)).toBe('\\- milk  \n1\\. x')
  })

  it('keeps a visible mark between marker fragments', () => {
    const doc = paragraph(text('1'), { ...text('. x'), marks: [{ type: 'bold' }] })

    expect(manager.serialize(doc)).toBe('1**. x**')
  })

  it('does not count a nonbreaking space as indentation', () => {
    const doc = paragraph(text('\u00a0'), text('- milk'))
    expect(manager.serialize(doc)).toBe('\u00a0- milk')
  })

  it('keeps split markers after a break separate from code', () => {
    const code = { ...text('1. x'), marks: [{ type: 'code' }] }
    const doc = paragraph(code, { type: 'hardBreak' }, text('1'), text('. x'))

    expect(manager.serialize(doc)).toBe('`1. x`  \n1\\. x')
    expect(manager.parse(manager.serialize(doc))).toEqual(
      paragraph(code, { type: 'hardBreak' }, text('1. x')),
    )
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

  it.each(['Title #', 'Title ##', 'Title C#', 'Title # middle', '#######'])(
    'preserves literal hashes in the heading %s',
    value => {
      const doc = {
        type: 'doc',
        content: [{ type: 'heading', attrs: { level: 1 }, content: [text(value)] }],
      }

      expect(manager.parse(manager.serialize(doc))).toEqual(doc)
    },
  )

  it.each(['C#', 'Title #', 'Title ##', '#', '##', '#######', 'Title \\#', '\\#'])(
    'preserves trailing hashes in pedantic mode for %s',
    value => {
      const pedantic = new MarkdownManager({
        extensions: [Document, Paragraph, Text, Heading],
        markedOptions: { pedantic: true },
      })
      const doc = {
        type: 'doc',
        content: [{ type: 'heading', attrs: { level: 1 }, content: [text(value)] }],
      }

      expect(pedantic.parse(pedantic.serialize(doc))).toEqual(doc)
    },
  )

  it.each([false, true])(
    'escapes closing hashes only on the heading line (pedantic %s)',
    pedantic => {
      const parser = new MarkdownManager({
        extensions: [Document, Paragraph, Text, Heading, HardBreak],
        markedOptions: { pedantic },
      })
      const content = [text('Title #'), { type: 'hardBreak' }, text('#')]
      const doc = { type: 'doc', content: [{ type: 'heading', attrs: { level: 1 }, content }] }

      const parsed = parser.parse(parser.serialize(doc))
      expect(parsed.content).toMatchObject([
        { type: 'heading', content: [text('Title #')] },
        { type: 'paragraph', content: [text('#')] },
      ])
    },
  )

  it('escapes new lines in heading text that starts after a mark', () => {
    const content = [{ ...text('Title'), marks: [{ type: 'bold' }] }, text(' text\n- milk')]
    const doc = { type: 'doc', content: [{ type: 'heading', attrs: { level: 2 }, content }] }

    expect(manager.serialize(doc)).toBe('## **Title** text\n\\- milk')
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
