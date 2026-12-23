import { Bold } from '@tiptap/extension-bold'
import { CodeBlock } from '@tiptap/extension-code-block'
import { Document } from '@tiptap/extension-document'
import { HardBreak } from '@tiptap/extension-hard-break'
import { Link } from '@tiptap/extension-link'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { MarkdownManager } from '@tiptap/markdown'
import { beforeEach, describe, expect, it } from 'vite-plus/test'

describe('Soft line breaks', () => {
  let markdownManager: MarkdownManager

  beforeEach(() => {
    markdownManager = new MarkdownManager({
      extensions: [Document, Paragraph, Text, HardBreak, Link, CodeBlock, Bold],
    })
  })

  it('collapses a soft-wrapped paragraph into a single line', () => {
    const doc = markdownManager.parse('foo\nbar')

    expect(doc.content).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'foo bar' }] },
    ])
  })

  it('collapses soft breaks around a link without dropping the flanking spaces', () => {
    const doc = markdownManager.parse(
      'You can try CommonMark here. This dingus is powered by\n[commonmark.js](https://github.com/commonmark/commonmark.js), the\nJavaScript reference implementation.',
    )

    expect(doc.content).toEqual([
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'You can try CommonMark here. This dingus is powered by ' },
          {
            type: 'text',
            text: 'commonmark.js',
            marks: [
              {
                type: 'link',
                attrs: { href: 'https://github.com/commonmark/commonmark.js', title: null },
              },
            ],
          },
          { type: 'text', text: ', the JavaScript reference implementation.' },
        ],
      },
    ])
  })

  it('keeps a space between soft-wrapped marks', () => {
    const doc = markdownManager.parse('**Speaker:**\n**John Doe**')

    expect(doc.content?.[0].content).toEqual([
      { type: 'text', marks: [{ type: 'bold' }], text: 'Speaker:' },
      { type: 'text', text: ' ' },
      { type: 'text', marks: [{ type: 'bold' }], text: 'John Doe' },
    ])
  })

  it('preserves internal spaces when collapsing a later soft break', () => {
    const spaces = ' '.repeat(20000)
    const doc = markdownManager.parse(`foo${spaces}bar\n  baz`)

    expect(doc.content?.[0].content?.[0].text).toBe(`foo${spaces}bar baz`)
  })

  it('round-trips literal newlines encoded as HTML entities', () => {
    const doc = markdownManager.parse('foo&#13;&#10;bar&#10;baz')

    expect(doc.content?.[0].content?.[0].text).toBe('foo\r\nbar\nbaz')
    expect(markdownManager.parse(markdownManager.serialize(doc))).toEqual(doc)
  })

  it('keeps hard breaks', () => {
    const doc = markdownManager.parse('foo  \nbar')

    expect(doc.content).toEqual([
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'foo' },
          { type: 'hardBreak' },
          { type: 'text', text: 'bar' },
        ],
      },
    ])
  })

  it('keeps newlines inside a code block', () => {
    const doc = markdownManager.parse('```js\nconst a = 1;\nconst b = 2;\n```')

    expect(markdownManager.serialize(doc)).toBe('```js\nconst a = 1;\nconst b = 2;\n```')
    expect(doc.content).toEqual([
      {
        type: 'codeBlock',
        attrs: { language: 'js' },
        content: [{ type: 'text', text: 'const a = 1;\nconst b = 2;' }],
      },
    ])
  })
})
