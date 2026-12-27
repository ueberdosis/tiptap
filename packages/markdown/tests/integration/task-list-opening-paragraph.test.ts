import { Bold } from '@tiptap/extension-bold'
import { Code } from '@tiptap/extension-code'
import { CodeBlock } from '@tiptap/extension-code-block'
import { Document } from '@tiptap/extension-document'
import { HardBreak } from '@tiptap/extension-hard-break'
import { HorizontalRule } from '@tiptap/extension-horizontal-rule'
import { BulletList, ListItem, OrderedList, TaskItem, TaskList } from '@tiptap/extension-list'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { describe, expect, it } from 'vite-plus/test'

import { MarkdownManager } from '../../src/MarkdownManager.js'

describe('Task opening paragraphs', () => {
  const extensions = [
    Document,
    Paragraph,
    Text,
    Code,
    CodeBlock,
    HardBreak,
    HorizontalRule,
    BulletList,
    ListItem,
    OrderedList,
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

  it.each([
    ['\t  ', 'code'],
    ['  \t  ', '  code'],
    ['      \t', '\tcode'],
  ])('distinguishes code indentation from literal tabs: %j', (indent, expected) => {
    const doc = manager.parse(`- plain\n- [ ] First\n\n${indent}code\n  - child`)

    expect(doc.content?.[1].content?.[0].content).toMatchObject([
      { type: 'paragraph', content: [{ text: 'First' }] },
      { type: 'codeBlock', content: [{ text: expected }] },
      { type: 'bulletList' },
    ])
  })

  it('keeps a horizontal rule after the task label for a setext underline', () => {
    const doc = manager.parse('- plain\n- [ ] First\n  ---')

    expect(doc.content?.[1].content?.[0].content).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'First' }] },
      { type: 'horizontalRule' },
    ])
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it('keeps code whitespace before a following list item', () => {
    const doc = manager.parse('- plain\n- [ ] text\n\n      code\n        \n      more\n- another')
    expect(doc.content?.[1].content?.[0].content?.[1]).toMatchObject({
      type: 'codeBlock',
      content: [{ text: 'code\n  \nmore' }],
    })
    expect(doc.content?.[2].type).toBe('bulletList')
  })

  it.each([
    ['      text', 'paragraph', 'text'],
    ['        code', 'codeBlock', 'code'],
  ])('respects a tab after the list marker before %j', (line, type, text) => {
    const doc = manager.parse(`- plain\n-\t[ ] first\n\n${line}`)
    expect(doc.content?.[1].content?.[0].content?.[1]).toMatchObject({ type, content: [{ text }] })
  })

  it.each([
    ['  paragraph\nlazy', 'paragraph', 'paragraph\nlazy'],
    ['  ~~~\n  \tx\n  ~~~', 'codeBlock', '\tx'],
  ])('keeps content after an indented code block: %j', (block, type, text) => {
    const doc = manager.parse(`- plain\n- [ ] first\n\n      code\n\n${block}`)
    expect(doc.content?.[1].content?.[0].content).toMatchObject([
      { type: 'paragraph', content: [{ text: 'first' }] },
      { type: 'codeBlock', content: [{ text: 'code' }] },
      { type, content: [{ text }] },
    ])
  })

  it.each(['\u00a0', '\u3000'])('keeps the label after a %j separator in a mixed list', space => {
    const doc = manager.parse(`- plain\n- [x]${space}hello`)

    expect(doc.content?.[1].content?.[0].content).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'hello' }] },
    ])
  })

  it('keeps a lazy continuation that looks like a link definition', () => {
    const doc = manager.parse('- plain\n\n-  [ ] First\n  [a]: /path')

    expect(doc.content?.[1].content?.[0].content).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'First\n[a]: /path' }] },
    ])
  })

  it('respects pedantic mode when a wrapped task contains a fence marker', () => {
    const pedantic = new MarkdownManager({ extensions, markedOptions: { pedantic: true } })
    const doc = pedantic.parse('- plain\n- [x] First\n  ~~~\n  echo\n  ~~~')

    expect(doc.content?.[1].content?.[0].content).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'First\n~~~\necho\n~~~' }] },
    ])
  })

  it.each([
    '    ~~~\n    echo\n    ~~~',
    '    ~~~\n  echo\n    ~~~',
    '    ~~~\n    echo\n    ~~~\n  - child',
    '\n    ~~~\n  echo\n    ~~~\n  - child',
  ])('keeps fenced code under a task after a bullet: %j', nested => {
    const doc = manager.parse(`- plain\n- [x] hello\n${nested}`)
    const code = doc.content?.[1].content?.[0].content?.[1]

    expect(code?.type).toBe('codeBlock')
    expect(code?.content?.[0].text).toBe('echo')
    if (nested.endsWith('- child')) {
      expect(doc.content?.[1].content?.[0].content?.[2]).toMatchObject({
        type: 'bulletList',
        content: [{ content: [{ content: [{ text: 'child' }] }] }],
      })
    }
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it.each([
    ['    ~~~', '  \tfoo', '\tfoo', '\n  - child'],
    ['  \t~~~', '  \tfoo', '\tfoo', '\n  - child'],
    ['  \t~~~', '      foo', '  foo', '\n  - [x] child'],
    ['   \t```', '     foo', ' foo', ''],
    ['  \t\t~~~', '          foo', '  foo', '\n  - child'],
    ['  \t~~~', '    \tfoo', '\tfoo', '\n  - child'],
    ['    ~~~', '  \t~~~\n    more', '\t~~~\nmore', '\n  - child'],
    ['    ~~~', '   \tfoo', '\tfoo', ''],
    ['      ```', '  \t\tfoo', '\t\tfoo', '\n  - [x] child'],
    ['    ~~~', '  \t foo', '\t foo', ''],
    ['    ~~~', '     \tfoo', ' \tfoo', '\n  - child'],
    ['    ~~~', '  \u00a0foo', '\u00a0foo', '\n  - child'],
  ])('preserves literal whitespace under %j in %j', (fence, line, expected, child) => {
    const doc = manager.parse(`- plain\n- [ ] first\n${fence}\n${line}\n${fence}${child}`)
    const blocks = doc.content?.[1].content?.[0].content

    expect(blocks?.[1]).toMatchObject({ type: 'codeBlock', content: [{ text: expected }] })
    expect(blocks).toHaveLength(child ? 3 : 2)
    if (child) {
      expect(blocks?.[2].content?.[0].content?.[0].content?.[0].text).toBe('child')
      if (child.includes('[x]')) {
        expect(blocks?.[2].content?.[0].attrs?.checked).toBe(true)
      }
    }
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it.each([
    [2, '~~~'],
    [4, '```'],
    [6, '~~~'],
    [8, '```'],
  ] as const)('keeps a checked child after a %i-space %s fence', (size, fence) => {
    const indent = ' '.repeat(size)
    const doc = manager.parse(
      [
        '- plain',
        '- [ ] first  ',
        '  second',
        indent + fence + 'ts',
        indent + '  a\tb  ',
        indent + fence,
        '  - [x] child',
      ].join('\n'),
    )

    expect(doc.content?.[1].content?.[0].content).toMatchObject([
      {
        type: 'paragraph',
        content: [{ text: 'first' }, { type: 'hardBreak' }, { text: 'second' }],
      },
      { type: 'codeBlock', attrs: { language: 'ts' }, content: [{ text: '  a\tb  ' }] },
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

  it.each(['', '- plain\n'])('keeps literal tabs in inline and fenced code: %j', prefix => {
    const doc = manager.parse(prefix + '- [ ] first\n  `a\tb`\n  ~~~\n  c\td\n  ~~~')

    expect(doc.content?.at(-1)?.content?.[0].content).toMatchObject([
      {
        type: 'paragraph',
        content: [{ text: 'first\n' }, { marks: [{ type: 'code' }], text: 'a\tb' }],
      },
      { type: 'codeBlock', content: [{ text: 'c\td' }] },
    ])
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it.each([
    ['- [ ] first\n  `a\n  \tb`', 'a \tb'],
    ['-  [ ] first\n   ``a`\n      b``', 'a`    b'],
    ['-\t[ ] first\n    `a\n    \tb\n      c`', 'a \tb   c'],
  ])('preserves whitespace inside a wrapped code span: %j', (task, text) => {
    const doc = manager.parse(`- plain\n${task}\n      continued`)
    expect(doc.content?.[1].content?.[0].content).toEqual([
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'first\n' },
          { type: 'text', marks: [{ type: 'code' }], text },
          { type: 'text', text: '\ncontinued' },
        ],
      },
    ])
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it.each(['`unmatched', '\\`escaped'])('trims ordinary wrapping after %j', prefix => {
    const doc = manager.parse(`- plain\n- [ ] ${prefix}\n      continued`)
    expect(doc.content?.[1].content?.[0].content?.[0].content).toEqual([
      { type: 'text', text: prefix.replace('\\', '') + '\ncontinued' },
    ])
  })

  it('keeps a tab inside a wrapped code span nested in bold text', () => {
    const bold = new MarkdownManager({ extensions: [...extensions, Bold] })
    const doc = bold.parse('- plain\n- [ ] **`a\n  \tb`**')
    expect(doc.content?.[1].content?.[0].content?.[0].content).toMatchObject([{ text: 'a \tb' }])
  })

  it('keeps block markers inside a wrapped code span', () => {
    const doc = manager.parse('- plain\n- [ ] `first\n  \t- second`\n  - child')
    expect(doc.content?.[1].content?.[0].content).toMatchObject([
      { type: 'paragraph', content: [{ marks: [{ type: 'code' }], text: 'first \t- second' }] },
      { type: 'bulletList' },
    ])
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  const gaps = ['', '  \t', '\n', '      text', '\n      text\n']
  it.each(gaps)('keeps separate fences around %j', gap => {
    const doc = manager.parse(
      [
        '- plain',
        '- [ ] first',
        '      ~~~',
        '      a',
        '      ~~~',
        gap,
        '      ~~~',
        '      b',
        '      ~~~',
        '  - [x] child',
      ].join('\n'),
    )
    expect(doc.content?.[1].content?.[0].content).toMatchObject([
      { type: 'paragraph', content: [{ text: 'first' }] },
      { type: 'codeBlock', content: [{ text: 'a' }] },
      ...(gap.trim() ? [{ type: 'paragraph', content: [{ text: 'text' }] }] : []),
      { type: 'codeBlock', content: [{ text: 'b' }] },
      {
        type: 'taskList',
        content: [
          {
            type: 'taskItem',
            attrs: { checked: true },
            content: [{ content: [{ text: 'child' }] }],
          },
        ],
      },
    ])
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })

  it.each([
    ['  2. second', 'orderedList'],
    ['      - simple', 'bulletList'],
  ])('preserves a nested block after a mixed task: %j', (nested, type) => {
    const doc = manager.parse(`- plain\n- [x] hello\n${nested}`)

    expect(doc.content?.[1].content?.[0].content).toMatchObject([
      { type: 'paragraph', content: [{ text: 'hello' }] },
      { type },
    ])
    expect(manager.parse(manager.serialize(doc))).toEqual(doc)
  })
})
