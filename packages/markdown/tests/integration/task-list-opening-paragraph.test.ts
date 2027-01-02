import { Bold } from '@tiptap/extension-bold'
import { Code } from '@tiptap/extension-code'
import { CodeBlock } from '@tiptap/extension-code-block'
import { Document } from '@tiptap/extension-document'
import { HardBreak } from '@tiptap/extension-hard-break'
import { BulletList, ListItem, TaskItem, TaskList } from '@tiptap/extension-list'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { describe, expect, it } from 'vite-plus/test'

import { MarkdownManager } from '../../src/MarkdownManager.js'

describe('Task opening paragraphs', () => {
  const extensions = [
    Document,
    Paragraph,
    Text,
    CodeBlock,
    HardBreak,
    BulletList,
    ListItem,
    TaskList,
    TaskItem.configure({ nested: true }),
  ]
  const manager = new MarkdownManager({ extensions })

  it.each(['', '- plain\n'])(
    'starts the label on the next line after a bare checkbox: %j',
    prefix => {
      const doc = manager.parse(prefix + '- [ ] \n  text')

      expect(doc.content?.at(-1)?.content?.[0].content).toEqual([
        { type: 'paragraph', content: [{ type: 'text', text: 'text' }] },
      ])
    },
  )

  it.each(['  \n  ', '\\\n'])('keeps a hard break in a task after a bullet: %j', separator => {
    const doc = manager.parse(`- plain\n- [x] First${separator}second\n  - child`)

    expect(doc.content?.[1].content?.[0]).toMatchObject({
      type: 'taskItem',
      attrs: { checked: true },
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'First' },
            { type: 'hardBreak' },
            { type: 'text', text: 'second' },
          ],
        },
        { type: 'bulletList' },
      ],
    })
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it('ends a wrapped task paragraph at a blank line in a mixed list', () => {
    const doc = manager.parse('- plain\n- [ ] First\nsecond\n      third\n\n  Another paragraph')

    expect(doc.content?.[1].content?.[0].content).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'First\nsecond\nthird' }] },
      { type: 'paragraph', content: [{ type: 'text', text: 'Another paragraph' }] },
    ])
  })

  it('keeps the indentation of code after a wrapped task in a mixed list', () => {
    const doc = manager.parse('- plain\n- [ ] First\n  second\n\n      code')

    expect(doc.content?.[1].content?.[0].content).toMatchObject([
      { type: 'paragraph', content: [{ text: 'First\nsecond' }] },
      { type: 'codeBlock', content: [{ text: 'code' }] },
    ])
  })

  it('keeps a checked child after a fenced code block', () => {
    const doc = manager.parse(
      [
        '- plain',
        '- [ ] first  ',
        '  second',
        '      ~~~ts',
        '      a',
        '      ~~~',
        '  - [x] child',
      ].join('\n'),
    )

    expect(doc.content?.[1].content?.[0].content).toMatchObject([
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'first' },
          { type: 'hardBreak' },
          { type: 'text', text: 'second' },
        ],
      },
      { type: 'codeBlock', attrs: { language: 'ts' }, content: [{ text: 'a' }] },
      {
        type: 'taskList',
        content: [
          {
            type: 'taskItem',
            attrs: { checked: true },
            content: [{ type: 'paragraph', content: [{ text: 'child' }] }],
          },
        ],
      },
    ])
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it('keeps a tab at the start of a line inside a code span', () => {
    const formatted = new MarkdownManager({ extensions: [...extensions, Code] })
    const doc = formatted.parse('- plain\n- [ ] first\n  `a\n  \tb`')

    expect(doc.content?.[1].content?.[0].content?.[0].content).toEqual([
      { type: 'text', text: 'first\n' },
      { type: 'text', marks: [{ type: 'code' }], text: 'a \tb' },
    ])
  })

  it('keeps a tab inside bold code but trims the next ordinary line', () => {
    const formatted = new MarkdownManager({ extensions: [...extensions, Bold, Code] })
    const doc = formatted.parse('- plain\n- [ ] **`a\n  \tb`**\n  \tcontinued')

    expect(doc.content?.[1].content?.[0].content?.[0].content).toEqual([
      { type: 'text', marks: [{ type: 'code' }, { type: 'bold' }], text: 'a \tb' },
      { type: 'text', text: '\ncontinued' },
    ])
  })

  it('keeps both marks on a code span in a wrapped task label', () => {
    const formatted = new MarkdownManager({ extensions: [...extensions, Bold, Code] })
    const doc = formatted.parse('- plain\n- [ ] first\n  **`a\tb`**')

    expect(doc.content?.[1].content?.[0].content?.[0].content).toEqual([
      { type: 'text', text: 'first\n' },
      { type: 'text', marks: [{ type: 'code' }, { type: 'bold' }], text: 'a\tb' },
    ])
  })

  it.each([
    [' \t', ' \tfoo', 'foo'],
    ['  \t', '  \tfoo', '\tfoo'],
    ['    ', '  \tfoo', '\tfoo'],
  ])('dedents a fence with prefix %j before a child task', (prefix, body, text) => {
    const doc = manager.parse(
      ['- plain', '- [ ] first', prefix + '~~~', body, prefix + '~~~', '  - child'].join('\n'),
    )
    const blocks = doc.content?.[1].content?.[0].content

    expect(blocks?.[1]).toMatchObject({ type: 'codeBlock', content: [{ text }] })
    expect(blocks).toHaveLength(3)
    expect(blocks?.[2].content?.[0].content?.[0].content?.[0].text).toBe('child')
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })
})
