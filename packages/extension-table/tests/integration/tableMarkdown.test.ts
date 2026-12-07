import { Blockquote } from '@tiptap/extension-blockquote'
import { Bold } from '@tiptap/extension-bold'
import { Code } from '@tiptap/extension-code'
import CodeBlock from '@tiptap/extension-code-block'
import Document from '@tiptap/extension-document'
import HardBreak from '@tiptap/extension-hard-break'
import Heading from '@tiptap/extension-heading'
import { BulletList, ListItem, OrderedList, TaskItem, TaskList } from '@tiptap/extension-list'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { MarkdownManager } from '@tiptap/markdown'
import { describe, expect, it } from 'vite-plus/test'

describe('table markdown — inline code with pipe characters', () => {
  const manager = new MarkdownManager({
    extensions: [Document, Paragraph, Text, Code, TableKit],
  })

  it('should parse `||` inside a code span as a single cell', () => {
    const markdown = '| Header |\n| ------ |\n| `||` |'
    const parsed = manager.parse(markdown)
    const bodyRow = parsed.content?.[0]?.content?.[1]?.content || []
    expect(bodyRow).toHaveLength(1)
    const textNode = bodyRow[0]?.content?.[0]?.content?.[0]
    expect(textNode?.text).toBe('||')
    expect(textNode?.marks?.[0]?.type).toBe('code')
  })

  it('should parse `a || b` inside a code span as a single cell', () => {
    const markdown = '| H | H | H |\n| - | - | - |\n| `||` | or | `a || b` |'
    const parsed = manager.parse(markdown)
    const table = parsed.content?.[0]
    expect(table?.type).toBe('table')
    const bodyRow = table?.content?.[1]?.content || []
    expect(bodyRow).toHaveLength(3)

    const cell1 = bodyRow[0]?.content?.[0]?.content?.[0]
    expect(cell1?.text).toBe('||')
    expect(cell1?.marks?.[0]?.type).toBe('code')

    const cell2 = bodyRow[1]?.content?.[0]?.content?.[0]
    expect(cell2?.text).toBe('or')
    expect(cell2?.marks).toBeUndefined()

    const cell3 = bodyRow[2]?.content?.[0]?.content?.[0]
    expect(cell3?.text).toBe('a || b')
    expect(cell3?.marks?.[0]?.type).toBe('code')
  })

  it('should parse `&&` inside a code span correctly (regression guard)', () => {
    const markdown = '| H | H | H |\n| - | - | - |\n| `&&` | and | `a && b` |'
    const parsed = manager.parse(markdown)
    const bodyRow = parsed.content?.[0]?.content?.[1]?.content || []
    expect(bodyRow).toHaveLength(3)
    const cell1 = bodyRow[0]?.content?.[0]?.content?.[0]
    expect(cell1?.text).toBe('&&')
    expect(cell1?.marks?.[0]?.type).toBe('code')
    const cell3 = bodyRow[2]?.content?.[0]?.content?.[0]
    expect(cell3?.text).toBe('a && b')
    expect(cell3?.marks?.[0]?.type).toBe('code')
  })

  it('should roundtrip table with inline code containing pipes', () => {
    const markdown = '| H |\n| - |\n| `a || b` |'
    const parsed = manager.parse(markdown)
    const serialized = manager.serialize(parsed)
    const reparsed = manager.parse(serialized)
    const cell = reparsed.content?.[0]?.content?.[1]?.content?.[0]?.content?.[0]?.content?.[0]
    expect(cell?.text).toBe('a || b')
    expect(cell?.marks?.[0]?.type).toBe('code')
  })

  it('should not affect table cells without backtick spans', () => {
    const markdown = '| a | b |\n| - | - |\n| 1 | 2 |'
    const parsed = manager.parse(markdown)
    const bodyRow = parsed.content?.[0]?.content?.[1]?.content || []
    expect(bodyRow).toHaveLength(2)
    expect(bodyRow[0]?.content?.[0]?.content?.[0]?.text).toBe('1')
    expect(bodyRow[1]?.content?.[0]?.content?.[0]?.text).toBe('2')
  })

  it('should not corrupt content that follows a table with inline code containing pipes', () => {
    const markdown = '| H |\n| - |\n| `a || b` |\n\nParagraph after.'
    const parsed = manager.parse(markdown)
    expect(parsed.content).toHaveLength(2)
    expect(parsed.content?.[0]?.type).toBe('table')
    expect(parsed.content?.[1]?.type).toBe('paragraph')
    expect(parsed.content?.[1]?.content?.[0]?.text).toBe('Paragraph after.')
  })

  it('should not affect inline code with pipes outside of tables', () => {
    const markdown = 'Use `a || b` for logical or.'
    const parsed = manager.parse(markdown)
    // Must parse as a paragraph, not accidentally as a table
    const block = parsed.content?.[0]
    expect(block?.type).toBe('paragraph')
    // The code mark must be present on one of the inline nodes
    const codeNode = block?.content?.find(n => n.marks?.some(m => m.type === 'code'))
    expect(codeNode).toBeDefined()
    expect(codeNode?.marks?.[0]?.type).toBe('code')
  })

  it('should treat a setext heading with pipe in title as a heading, not a table', () => {
    // '`a | b`\n---' is a setext h2, not a table. Our tokenizer must not
    // activate on it and must not contaminate the inline queue via
    // helper.blockTokens (which would turn '|' into '\|' in the output).
    const markdown = '`a | b`\n---'
    const parsed = manager.parse(markdown)
    const block = parsed.content?.[0]
    expect(block?.type).toBe('heading')
    // The pipe must be preserved verbatim inside the code span.
    const codeNode = block?.content?.find((n: any) => n.marks?.some((m: any) => m.type === 'code'))
    expect(codeNode?.text).toBe('a | b')
  })

  it('should parse `||` inside a code span in a pipeless table as a single cell', () => {
    const markdown = 'Expression | Meaning\n---------- | -------\n`||` | or'
    const parsed = manager.parse(markdown)
    const table = parsed.content?.[0]
    expect(table?.type).toBe('table')
    const bodyRow = table?.content?.[1]?.content || []
    expect(bodyRow).toHaveLength(2)
    const cell1 = bodyRow[0]?.content?.[0]?.content?.[0]
    expect(cell1?.text).toBe('||')
    expect(cell1?.marks?.[0]?.type).toBe('code')
    const cell2 = bodyRow[1]?.content?.[0]?.content?.[0]
    expect(cell2?.text).toBe('or')
  })

  it('should not corrupt content that follows a pipeless table with inline code containing pipes', () => {
    const markdown = 'H1 | H2\n-- | --\n`a || b` | x\n\nParagraph after.'
    const parsed = manager.parse(markdown)
    expect(parsed.content).toHaveLength(2)
    expect(parsed.content?.[0]?.type).toBe('table')
    expect(parsed.content?.[1]?.type).toBe('paragraph')
    expect(parsed.content?.[1]?.content?.[0]?.text).toBe('Paragraph after.')
  })

  it('should include a no-pipe body row as a table row, matching marked native behavior', () => {
    // marked treats any non-blank line before the blank line as a table body row,
    // even if it contains no pipe. Our tokenizer must not cut it off into a paragraph.
    const markdown = 'A | B\n--- | ---\n`a || b` | c\njust some text\n\nAfter'
    const parsed = manager.parse(markdown)
    const table = parsed.content?.[0]
    expect(table?.type).toBe('table')
    // 2 body rows: "`a || b` | c" and "just some text"
    expect(table?.content).toHaveLength(3) // header row + 2 body rows
    expect(parsed.content?.[1]?.type).toBe('paragraph')
    expect(parsed.content?.[1]?.content?.[0]?.text).toBe('After')
  })
})

describe('table markdown alignment', () => {
  const markdownManager = new MarkdownManager({
    extensions: [Document, Paragraph, Text, TableKit],
  })

  it('should parse and serialize left/right/center table alignment', () => {
    const markdown = `| left | right | center |
| :---- | ----: | :-----: |
| a | b | c |`

    const parsed = markdownManager.parse(markdown)
    const table = parsed.content?.[0]

    expect(table?.type).toBe('table')

    const headerCells = table?.content?.[0]?.content || []

    expect(headerCells[0]?.attrs?.align).toBe('left')
    expect(headerCells[1]?.attrs?.align).toBe('right')
    expect(headerCells[2]?.attrs?.align).toBe('center')

    const serialized = markdownManager.serialize(parsed)

    expect(serialized).toContain('| left | right | center |')
    expect(serialized).toMatch(/\|\s*:[-]+\s*\|\s*[-]+:\s*\|\s*:[-]+:\s*\|/)
  })
})

describe('table markdown line breaks', () => {
  const markdownManager = new MarkdownManager({
    extensions: [Document, Paragraph, Text, HardBreak, TableKit],
  })

  const cell = (content: Record<string, unknown>[]) => ({
    type: 'tableCell',
    content,
  })

  const tableDoc = (cells: ReturnType<typeof cell>[]) => ({
    type: 'doc',
    content: [
      {
        type: 'table',
        content: [{ type: 'tableRow', content: cells }],
      },
    ],
  })

  it('keeps hard breaks in cells as <br>', () => {
    const doc = tableDoc([
      cell([
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'foo' },
            { type: 'hardBreak' },
            { type: 'text', text: 'bar' },
          ],
        },
      ]),
    ])

    const serialized = markdownManager.serialize(doc)

    expect(serialized).toContain('foo<br>bar')
  })

  it('keeps consecutive hard breaks as separate <br> tags', () => {
    const doc = tableDoc([
      cell([
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'foo' },
            { type: 'hardBreak' },
            { type: 'hardBreak' },
            { type: 'text', text: 'bar' },
          ],
        },
      ]),
    ])

    const serialized = markdownManager.serialize(doc)

    expect(serialized).toContain('foo<br><br>bar')
  })

  it('round trips <br> inside cells', () => {
    const markdown = `| desc |
| --- |
| foo<br>bar |`

    const parsed = markdownManager.parse(markdown)
    const parsedText = JSON.stringify(parsed)

    expect(parsedText).toContain('"hardBreak"')

    const serialized = markdownManager.serialize(parsed)

    expect(serialized).toContain('foo<br>bar')
  })

  it('joins multiple paragraphs in a cell with <br> and does not emit U+001F', () => {
    const doc = tableDoc([
      cell([
        { type: 'paragraph', content: [{ type: 'text', text: 'line one' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'line two' }] },
      ]),
      cell([{ type: 'paragraph', content: [{ type: 'text', text: 'B' }] }]),
    ])

    const serialized = markdownManager.serialize(doc)

    expect(serialized).toContain('line one<br>line two')
    expect(serialized).toContain('| B')
    expect(serialized.includes(String.fromCharCode(31))).toBe(false)
    expect(serialized).not.toContain('\u001F')
  })

  it('leaves cells without breaks alone', () => {
    const doc = tableDoc([
      cell([{ type: 'paragraph', content: [{ type: 'text', text: 'plain' }] }]),
    ])

    const serialized = markdownManager.serialize(doc)

    expect(serialized).toContain('| plain |')
    expect(serialized).not.toContain('<br>')
  })
})
describe('table markdown — pipe escaping when serializing cells', () => {
  const manager = new MarkdownManager({
    extensions: [Document, Paragraph, Text, Code, TableKit],
  })

  const markdown = '| Col | Value |\n| --- | --- |\n| a | uses \\| pipe |'

  it('escapes a bare pipe in cell text', () => {
    const serialized = manager.serialize(manager.parse(markdown))

    expect(serialized).toContain('uses \\| pipe')
  })

  it('round trips a cell with an escaped pipe', () => {
    const serialized = manager.serialize(manager.parse(markdown))
    const reparsed = manager.parse(serialized)

    expect(manager.serialize(reparsed)).toBe(serialized)

    const cell = reparsed.content?.[0]?.content?.[1]?.content?.[1]
    expect(cell?.content?.[0]?.content?.[0]?.text).toBe('uses | pipe')
  })

  it('escapes pipes inside a code span in a cell', () => {
    const codeSpanMarkdown = '| H |\n| - |\n| `a || b` |'
    const serialized = manager.serialize(manager.parse(codeSpanMarkdown))

    expect(serialized).toContain('`a \\|\\| b`')
  })
})

describe('table markdown — consecutive tables and surrounding blocks', () => {
  const manager = new MarkdownManager({
    extensions: [
      Document,
      Paragraph,
      Text,
      Heading,
      Blockquote,
      BulletList,
      OrderedList,
      ListItem,
      TaskList,
      TaskItem,
      CodeBlock,
      Bold,
      Code,
      HardBreak,
      TableKit,
    ],
  })

  it('serializes a single table without leading or trailing blank lines', () => {
    const doc = manager.parse('| a |\n| --- |\n| b |')

    expect(manager.serialize(doc)).toBe('| a   |\n| --- |\n| b   |')
  })

  it('keeps two consecutive tables stable across repeated round trips', () => {
    const initial = '| a |\n| --- |\n| b |\n\n| c |\n| --- |\n| d |'
    const expected = '| a   |\n| --- |\n| b   |\n\n| c   |\n| --- |\n| d   |'

    let markdown = initial
    for (let pass = 0; pass < 4; pass += 1) {
      const doc = manager.parse(markdown)
      expect((doc.content ?? []).map(node => node.type)).toEqual(['table', 'table'])
      markdown = manager.serialize(doc)
      expect(markdown).toBe(expected)
    }

    expect(markdown).not.toContain('&nbsp;')
  })

  it('keeps three consecutive tables stable across repeated round trips', () => {
    let markdown = '| a |\n| --- |\n| 1 |\n\n| b |\n| --- |\n| 2 |\n\n| c |\n| --- |\n| 3 |'
    const expected =
      '| a   |\n| --- |\n| 1   |\n\n| b   |\n| --- |\n| 2   |\n\n| c   |\n| --- |\n| 3   |'

    for (let pass = 0; pass < 4; pass += 1) {
      const doc = manager.parse(markdown)
      expect((doc.content ?? []).map(node => node.type)).toEqual(['table', 'table', 'table'])
      markdown = manager.serialize(doc)
      expect(markdown).toBe(expected)
    }
  })

  it('preserves an intentional empty paragraph between two tables across round trips', () => {
    const initial = '| a |\n| --- |\n| b |\n\n\n\n| c |\n| --- |\n| d |'
    const expected = '| a   |\n| --- |\n| b   |\n\n\n\n| c   |\n| --- |\n| d   |'

    let markdown = initial
    for (let pass = 0; pass < 3; pass += 1) {
      const doc = manager.parse(markdown)
      expect((doc.content ?? []).map(node => node.type)).toEqual(['table', 'paragraph', 'table'])
      expect(doc.content?.[1]).toEqual({ type: 'paragraph', content: [] })
      markdown = manager.serialize(doc)
      expect(markdown).toBe(expected)
    }
  })

  it('round-trips a table surrounded by paragraphs without extra blank lines', () => {
    let markdown = 'Before\n\n| a |\n| --- |\n| b |\n\nAfter'
    const expected = 'Before\n\n| a   |\n| --- |\n| b   |\n\nAfter'

    for (let pass = 0; pass < 3; pass += 1) {
      const doc = manager.parse(markdown)
      expect((doc.content ?? []).map(node => node.type)).toEqual([
        'paragraph',
        'table',
        'paragraph',
      ])
      markdown = manager.serialize(doc)
      expect(markdown).toBe(expected)
    }
  })

  it('round-trips a table followed by a heading without extra blank lines', () => {
    let markdown = '| a |\n| --- |\n| b |\n\n# Heading'
    const expected = '| a   |\n| --- |\n| b   |\n\n# Heading'

    for (let pass = 0; pass < 3; pass += 1) {
      const doc = manager.parse(markdown)
      expect((doc.content ?? []).map(node => node.type)).toEqual(['table', 'heading'])
      markdown = manager.serialize(doc)
      expect(markdown).toBe(expected)
    }
  })

  it('round-trips a table inside a blockquote without stray quote lines', () => {
    let markdown = '> | a |\n> | --- |\n> | b |'
    const expected = '> | a   |\n> | --- |\n> | b   |'

    for (let pass = 0; pass < 3; pass += 1) {
      const doc = manager.parse(markdown)
      expect((doc.content ?? []).map(node => node.type)).toEqual(['blockquote'])
      expect((doc.content?.[0]?.content ?? []).map(node => node.type)).toEqual(['table'])
      markdown = manager.serialize(doc)
      expect(markdown).toBe(expected)
    }
  })

  it('round-trips consecutive tables containing inline formatting, pipes, and line breaks', () => {
    let markdown =
      '| Col |\n| --- |\n| **bold** and `a \\|\\| b` |\n\n| Notes |\n| --- |\n| line 1<br>line 2 |'
    let previous = ''

    for (let pass = 0; pass < 3; pass += 1) {
      const doc = manager.parse(markdown)
      expect((doc.content ?? []).map(node => node.type)).toEqual(['table', 'table'])
      markdown = manager.serialize(doc)
      if (pass > 0) {
        expect(markdown).toBe(previous)
      }
      previous = markdown
    }

    expect(markdown).toContain('**bold**')
    expect(markdown).toContain('`a \\|\\| b`')
    expect(markdown).toContain('line 1<br>line 2')
  })

  it('round-trips consecutive tables inside a list item without merging them', () => {
    let markdown = '- Item\n\n  | a |\n  | --- |\n  | b |\n\n  | c |\n  | --- |\n  | d |'
    let previous = ''

    for (let pass = 0; pass < 3; pass += 1) {
      const doc = manager.parse(markdown)
      const listItem = doc.content?.[0]?.content?.[0]

      expect(doc.content?.map(node => node.type)).toEqual(['bulletList'])
      expect(listItem?.type).toBe('listItem')
      expect((listItem?.content ?? []).map(node => node.type)).toEqual([
        'paragraph',
        'table',
        'table',
      ])

      markdown = manager.serialize(doc)
      if (pass > 0) {
        expect(markdown).toBe(previous)
      }
      previous = markdown
    }
  })

  it('keeps a table as a sibling of a nested bulletList inside a list item', () => {
    const initialDoc = {
      type: 'doc',
      content: [
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                { type: 'paragraph', content: [{ type: 'text', text: 'Item' }] },
                {
                  type: 'bulletList',
                  content: [
                    {
                      type: 'listItem',
                      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'nested' }] }],
                    },
                  ],
                },
                {
                  type: 'table',
                  content: [
                    {
                      type: 'tableRow',
                      content: [
                        {
                          type: 'tableHeader',
                          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A' }] }],
                        },
                      ],
                    },
                    {
                      type: 'tableRow',
                      content: [
                        {
                          type: 'tableCell',
                          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x' }] }],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }

    let markdown = manager.serialize(initialDoc)
    for (let pass = 0; pass < 3; pass += 1) {
      const doc = manager.parse(markdown)
      const listItem = doc.content?.[0]?.content?.[0]

      expect(doc.content?.map(node => node.type)).toEqual(['bulletList'])
      expect(listItem?.type).toBe('listItem')
      expect((listItem?.content ?? []).map(node => node.type)).toEqual([
        'paragraph',
        'bulletList',
        'table',
      ])
      expect((listItem?.content?.[1]?.content?.[0]?.content ?? []).map(node => node.type)).toEqual([
        'paragraph',
      ])

      const next = manager.serialize(doc)
      expect(next).toBe(markdown)
      markdown = next
    }
  })

  it('keeps a table as a sibling of a nested orderedList inside a list item', () => {
    const initialDoc = {
      type: 'doc',
      content: [
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                { type: 'paragraph', content: [{ type: 'text', text: 'Item' }] },
                {
                  type: 'orderedList',
                  content: [
                    {
                      type: 'listItem',
                      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'nested' }] }],
                    },
                  ],
                },
                {
                  type: 'table',
                  content: [
                    {
                      type: 'tableRow',
                      content: [
                        {
                          type: 'tableHeader',
                          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A' }] }],
                        },
                      ],
                    },
                    {
                      type: 'tableRow',
                      content: [
                        {
                          type: 'tableCell',
                          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x' }] }],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }

    let markdown = manager.serialize(initialDoc)
    for (let pass = 0; pass < 3; pass += 1) {
      const doc = manager.parse(markdown)
      const listItem = doc.content?.[0]?.content?.[0]

      expect((listItem?.content ?? []).map(node => node.type)).toEqual([
        'paragraph',
        'orderedList',
        'table',
      ])
      expect((listItem?.content?.[1]?.content?.[0]?.content ?? []).map(node => node.type)).toEqual([
        'paragraph',
      ])

      const next = manager.serialize(doc)
      expect(next).toBe(markdown)
      markdown = next
    }
  })

  it('keeps a table as a sibling of a nested taskList inside a list item', () => {
    const initialDoc = {
      type: 'doc',
      content: [
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                { type: 'paragraph', content: [{ type: 'text', text: 'Item' }] },
                {
                  type: 'taskList',
                  content: [
                    {
                      type: 'taskItem',
                      attrs: { checked: false },
                      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'todo' }] }],
                    },
                  ],
                },
                {
                  type: 'table',
                  content: [
                    {
                      type: 'tableRow',
                      content: [
                        {
                          type: 'tableHeader',
                          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A' }] }],
                        },
                      ],
                    },
                    {
                      type: 'tableRow',
                      content: [
                        {
                          type: 'tableCell',
                          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x' }] }],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }

    let markdown = manager.serialize(initialDoc)
    for (let pass = 0; pass < 3; pass += 1) {
      const doc = manager.parse(markdown)
      const listItem = doc.content?.[0]?.content?.[0]

      expect((listItem?.content ?? []).map(node => node.type)).toEqual([
        'paragraph',
        'taskList',
        'table',
      ])
      expect((listItem?.content?.[1]?.content?.[0]?.content ?? []).map(node => node.type)).toEqual([
        'paragraph',
      ])

      const next = manager.serialize(doc)
      expect(next).toBe(markdown)
      markdown = next
    }
  })

  it('keeps a table as a sibling of blockquote, codeBlock, and heading inside a list item', () => {
    const tableNode = {
      type: 'table',
      content: [
        {
          type: 'tableRow',
          content: [
            {
              type: 'tableHeader',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A' }] }],
            },
          ],
        },
        {
          type: 'tableRow',
          content: [
            {
              type: 'tableCell',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x' }] }],
            },
          ],
        },
      ],
    }

    const cases: Array<{ name: string; predecessor: any }> = [
      {
        name: 'blockquote',
        predecessor: {
          type: 'blockquote',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'quote' }] }],
        },
      },
      {
        name: 'codeBlock',
        predecessor: {
          type: 'codeBlock',
          attrs: { language: null },
          content: [{ type: 'text', text: 'const a = 1' }],
        },
      },
      {
        name: 'heading',
        predecessor: {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Subheading' }],
        },
      },
    ]

    for (const { name, predecessor } of cases) {
      const initialDoc = {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  { type: 'paragraph', content: [{ type: 'text', text: 'Item' }] },
                  predecessor,
                  tableNode,
                ],
              },
            ],
          },
        ],
      }

      let markdown = manager.serialize(initialDoc)
      for (let pass = 0; pass < 3; pass += 1) {
        const doc = manager.parse(markdown)
        const listItem = doc.content?.[0]?.content?.[0]

        expect((listItem?.content ?? []).map(node => node.type)).toEqual([
          'paragraph',
          name,
          'table',
        ])

        const next = manager.serialize(doc)
        expect(next).toBe(markdown)
        markdown = next
      }
    }
  })

  it('keeps blocks following a table inside a list item separate from the table', () => {
    const tableNode = {
      type: 'table',
      content: [
        {
          type: 'tableRow',
          content: [
            {
              type: 'tableHeader',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A' }] }],
            },
          ],
        },
        {
          type: 'tableRow',
          content: [
            {
              type: 'tableCell',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x' }] }],
            },
          ],
        },
      ],
    }

    const cases: Array<{ name: string; follower: any }> = [
      {
        name: 'bulletList',
        follower: {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'nested' }] }],
            },
          ],
        },
      },
      {
        name: 'orderedList',
        follower: {
          type: 'orderedList',
          content: [
            {
              type: 'listItem',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'nested' }] }],
            },
          ],
        },
      },
      {
        name: 'blockquote',
        follower: {
          type: 'blockquote',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'quote' }] }],
        },
      },
      {
        name: 'codeBlock',
        follower: {
          type: 'codeBlock',
          attrs: { language: null },
          content: [{ type: 'text', text: 'const a = 1' }],
        },
      },
      {
        name: 'heading',
        follower: {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Subheading' }],
        },
      },
    ]

    for (const { name, follower } of cases) {
      const initialDoc = {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  { type: 'paragraph', content: [{ type: 'text', text: 'Item' }] },
                  tableNode,
                  follower,
                ],
              },
            ],
          },
        ],
      }

      let markdown = manager.serialize(initialDoc)
      for (let pass = 0; pass < 3; pass += 1) {
        const doc = manager.parse(markdown)
        const listItem = doc.content?.[0]?.content?.[0]

        expect((listItem?.content ?? []).map(node => node.type)).toEqual([
          'paragraph',
          'table',
          name,
        ])

        const next = manager.serialize(doc)
        expect(next).toBe(markdown)
        markdown = next
      }
    }
  })
})
