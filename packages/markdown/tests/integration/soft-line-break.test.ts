import { TaskItem, TaskList } from '@tiptap/extension-list'
import { MarkdownManager } from '@tiptap/markdown'
import StarterKit from '@tiptap/starter-kit'
import { describe, expect, it } from 'vite-plus/test'

describe('Soft line breaks', () => {
  const markdownManager = new MarkdownManager({ extensions: [StarterKit, TaskList, TaskItem] })

  it('collapses a soft-wrapped paragraph into a single line', () => {
    const doc = markdownManager.parse('foo\nbar')

    expect(doc.content).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'foo bar' }] },
    ])
  })

  it.each([
    ['a bullet item', '- foo\n  bar', '- foo bar'],
    ['an ordered item', '1. foo\n   bar', '1. foo bar'],
    ['a task item', '- [ ] foo\n  bar', '- [ ] foo bar'],
    ['a blockquote', '> foo\n> bar', '> foo bar'],
    ['bold text', '**foo\nbar**', '**foo bar**'],
  ])('collapses soft breaks in %s', (_, wrapped, singleLine) => {
    const doc = markdownManager.parse(wrapped)

    expect(doc).toEqual(markdownManager.parse(singleLine))
    expect(markdownManager.serialize(doc)).toBe(singleLine)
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

  it('writes literal newlines as soft breaks when saving', () => {
    const doc = markdownManager.parse('foo&#10;bar')
    const markdown = markdownManager.serialize(doc)

    expect(doc.content?.[0].content?.[0].text).toBe('foo\nbar')
    expect(markdown).toBe('foo\nbar')
    expect(markdownManager.parse(markdown)).toEqual(markdownManager.parse('foo bar'))
  })

  it('keeps text after a newline out of the preceding URL when reloaded', () => {
    const markdown = markdownManager.serialize({
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'https://a.com\nfoo' }] }],
    })

    expect(markdown).toBe('https://a.com\nfoo')
    expect(markdownManager.parse(markdown).content?.[0].content).toEqual([
      {
        type: 'text',
        text: 'https://a.com',
        marks: [{ type: 'link', attrs: { href: 'https://a.com', title: null } }],
      },
      { type: 'text', text: ' foo' },
    ])
  })

  it.each([
    ['a heading', '- # h\n  first\n  second'],
    ['a code block', '- ~~~\n  x\n  ~~~\n  first\n  second'],
  ])('keeps wrapped text after %s in a bullet item readable across saves', (_, input) => {
    const saved = markdownManager.serialize(markdownManager.parse(input))
    const resaved = markdownManager.serialize(markdownManager.parse(saved))

    expect(saved).toMatch(/first\s+second$/)
    expect(resaved).toMatch(/first\s+second$/)
  })

  it.each(['foo  \nbar', 'foo\\\nbar'])('keeps the hard break in %j', markdown => {
    const doc = markdownManager.parse(markdown)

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
