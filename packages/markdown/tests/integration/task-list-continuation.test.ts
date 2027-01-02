import { Code } from '@tiptap/extension-code'
import { CodeBlock } from '@tiptap/extension-code-block'
import { Document } from '@tiptap/extension-document'
import { HardBreak } from '@tiptap/extension-hard-break'
import { Heading } from '@tiptap/extension-heading'
import { Link } from '@tiptap/extension-link'
import { BulletList, ListItem, OrderedList, TaskItem, TaskList } from '@tiptap/extension-list'
import { BlockMath } from '@tiptap/extension-mathematics'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { Text } from '@tiptap/extension-text'
import { marked } from 'marked'
import { describe, expect, it } from 'vite-plus/test'

import { MarkdownManager } from '../../src/MarkdownManager.js'

describe('Task list continuation lines', () => {
  const manager = new MarkdownManager({
    extensions: [
      Document,
      Paragraph,
      Text,
      Code,
      CodeBlock,
      BlockMath,
      HardBreak,
      Heading,
      Link,
      Table,
      TableCell,
      TableHeader,
      TableRow,
      BulletList,
      ListItem,
      OrderedList,
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
  })

  function singleTask(text: string) {
    return {
      type: 'taskList',
      content: [
        {
          type: 'taskItem',
          attrs: { checked: false },
          content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
        },
      ],
    }
  }

  it.each([0, 2, 4, 6, 8])('joins a continuation indented by %i spaces', indent => {
    const markdown = [
      '- [ ] Agent tab renders the composer in all states (no session',
      `${' '.repeat(indent)}empty transcript + composer).`,
    ].join('\n')

    expect(manager.parse(markdown)).toEqual({
      type: 'doc',
      content: [
        singleTask(
          'Agent tab renders the composer in all states (no session\nempty transcript + composer).',
        ),
      ],
    })
  })

  it.each(['  ', '\\'])('keeps a hard break marked by %j inside the task', marker => {
    const markdown = ['- [ ] First' + marker, 'second', '  - child', '- [x] Next'].join('\n')
    const document = manager.parse(markdown)

    expect(document.content).toMatchObject([
      {
        type: 'taskList',
        content: [
          {
            content: [
              {
                type: 'paragraph',
                content: [{ text: 'First' }, { type: 'hardBreak' }, { text: 'second' }],
              },
              { type: 'bulletList' },
            ],
          },
          { attrs: { checked: true }, content: [{ content: [{ text: 'Next' }] }] },
        ],
      },
    ])
    expect(manager.parse(manager.serialize(document))).toEqual(document)
  })

  it.each(['  ', '\\'])(
    'keeps a %j break aligned with a nested task marker in that task',
    marker => {
      const markdown = [
        '- [ ] Parent',
        '  - [x] Child' + marker,
        '  second',
        '  - [ ] Sibling',
      ].join('\n')
      const document = manager.parse(markdown)
      const nested = document.content?.[0].content?.[0].content?.[1]

      expect(nested?.content).toMatchObject([
        {
          attrs: { checked: true },
          content: [{ content: [{ text: 'Child' }, { type: 'hardBreak' }, { text: 'second' }] }],
        },
        { attrs: { checked: false }, content: [{ content: [{ text: 'Sibling' }] }] },
      ])
      expect(manager.parse(manager.serialize(document))).toEqual(document)
    },
  )

  it('keeps the parent paragraph after an escaped backslash in a child', () => {
    const document = manager.parse('- [ ] Parent\n  - [x] Child\\\\\n  Outside')

    expect(document.content?.[0].content?.[0].content?.[2]).toMatchObject({
      type: 'paragraph',
      content: [{ text: 'Outside' }],
    })
  })

  it.each([
    ['\nOutside', 'paragraph'],
    ['# Heading', 'heading'],
    ['$$\nx+1\n$$', 'blockMath'],
    ['Title\n===', 'heading'],
    ['| A | B |\n| --- | --- |\n| C | D |', 'table'],
    ['- Bullet', 'bulletList'],
    ['1. Ordered', 'orderedList'],
    ['1) Ordered', 'orderedList'],
    ['  ~~~\n  - [ ] Code  \n  ~~~\nOutside', 'paragraph'],
  ])('leaves the following block outside the task: %s', (after, type) => {
    const document = manager.parse('- [ ] First\nsecond\n' + after)

    expect(document.content?.map(node => node.type)).toEqual(['taskList', type])
  })

  it.each(['Title\n===', 'Title\n---', '| A | B |\n| --- | --- |'])(
    'checks for %j without a custom continuation predicate',
    block => {
      const task = '- [ ] First\nsecond\n'
      const token = TaskList.config.markdownTokenizer?.tokenize(task + block, [], {
        inlineTokens: source => new marked.Lexer().inlineTokens(source),
        blockTokens: source => new marked.Lexer().blockTokens(source),
      })

      expect(token).toMatchObject({ raw: task, items: [{ mainContent: 'First\nsecond' }] })
    },
  )

  it.each(['2.', '2)'])('keeps %s in the open task paragraph', marker => {
    const document = manager.parse(`- [ ] First\n${marker} wrapped\n# Heading`)

    expect(document.content).toMatchObject([
      singleTask(`First\n${marker} wrapped`),
      { type: 'heading' },
    ])
    expect(manager.parse(manager.serialize(document))).toEqual(document)
  })

  it('escapes wrapped ordered markers only outside inline code', () => {
    const code = { type: 'text', marks: [{ type: 'code' }], text: 'a\n2. b\n3) c' }
    const content = [code, { type: 'hardBreak' }, { type: 'text', text: '2. wrapped\n3) more' }]
    const paragraph = { type: 'paragraph', content }
    const task = { type: 'taskItem', attrs: { checked: false }, content: [paragraph] }
    const document = { type: 'doc', content: [{ type: 'taskList', content: [task] }] }

    const markdown = manager.serialize(document)

    expect(markdown).toContain('`a 2. b 3) c`')
    expect(manager.parse(markdown).content?.[0].content?.[0].content).toEqual([
      { type: 'paragraph', content: [{ ...code, text: 'a 2. b 3) c' }, ...content.slice(1)] },
    ])
  })

  it('preserves an indented ordered list inside the task', () => {
    const document = manager.parse('- [ ] First\n  2. Child')

    expect(document.content?.[0].content?.[0].content?.[1]).toMatchObject({
      type: 'orderedList',
      attrs: { start: 2 },
    })
    expect(manager.parse(manager.serialize(document))).toEqual(document)
  })

  it.each(['[foo bar]: /url', '[foo\nbar]:\n/url'])(
    'preserves a link definition directly after the task: %j',
    definition => {
      const document = manager.parse(`- [ ] First\n${definition}\n\n[link][foo bar]`)

      expect(document.content?.at(-1)).toMatchObject({
        type: 'paragraph',
        content: [{ text: 'link', marks: [{ type: 'link', attrs: { href: '/url' } }] }],
      })
    },
  )

  it('leaves less indented text outside the task', () => {
    const document = manager.parse('  - [ ] First\nOutside')

    expect(document.content?.map(node => node.type)).toEqual(['taskList', 'paragraph'])
  })

  it('keeps multiple continuation lines in the current item', () => {
    const markdown = ['- [x] First', '      second', '        third', '- [ ] Next'].join('\n')

    expect(manager.parse(markdown)).toMatchObject({
      content: [
        {
          type: 'taskList',
          content: [
            {
              attrs: { checked: true },
              content: [{ type: 'paragraph', content: [{ text: 'First\nsecond\nthird' }] }],
            },
            {
              attrs: { checked: false },
              content: [{ type: 'paragraph', content: [{ text: 'Next' }] }],
            },
          ],
        },
      ],
    })
  })

  it.each(['# Release checklist', '1. Install'])(
    'keeps opening task text in paragraph context: %s',
    text => {
      const markdown = [`- [ ] ${text}`, '      continued'].join('\n')

      expect(manager.parse(markdown)).toEqual({
        type: 'doc',
        content: [singleTask(`${text}\ncontinued`)],
      })
    },
  )

  it('joins a task continuation inside a bullet list', () => {
    const markdown = ['- Parent', '  - [ ] First', '        continued'].join('\n')

    expect(manager.parse(markdown)).toEqual({
      type: 'doc',
      content: [
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                { type: 'paragraph', content: [{ type: 'text', text: 'Parent' }] },
                singleTask('First\ncontinued'),
              ],
            },
          ],
        },
      ],
    })
  })

  it.each([
    ['- [ ] First line', '      continued'],
    ['- [ ] Parent', '  - [x] Child', '        continued'],
    ['- First line', '  continued'],
    ['1. First line', 'continued'],
  ])('keeps continuation lines inside list items after export and reimport: %j', (...lines) => {
    const document = manager.parse(lines.join('\n'))
    const exported = manager.serialize(document)

    expect(manager.parse(exported)).toEqual(document)
  })

  it.each([
    {
      name: 'a separate paragraph',
      lines: ['', '  Second paragraph'],
      node: { type: 'paragraph', content: [{ type: 'text', text: 'Second paragraph' }] },
    },
    {
      name: 'an indented code block after a blank line',
      lines: ['', '      const value = 1'],
      node: { type: 'codeBlock', content: [{ type: 'text', text: 'const value = 1' }] },
    },
    {
      name: 'a fenced code block',
      lines: ['  ```js', '  const value = 1', '  ```'],
      node: {
        type: 'codeBlock',
        attrs: { language: 'js' },
        content: [{ type: 'text', text: 'const value = 1' }],
      },
    },
    {
      name: 'a nested task list',
      lines: ['  - [x] Child', '        continued'],
      node: {
        type: 'taskList',
        content: [
          {
            type: 'taskItem',
            attrs: { checked: true },
            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Child\ncontinued' }] }],
          },
        ],
      },
    },
    {
      name: 'a nested bullet list',
      lines: ['  - Child'],
      node: {
        type: 'bulletList',
        content: [
          {
            type: 'listItem',
            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Child' }] }],
          },
        ],
      },
    },
  ])('preserves $name after a continuation', ({ lines, node }) => {
    const markdown = ['- [ ] First line', '      continued', ...lines].join('\n')

    expect(manager.parse(markdown)).toMatchObject({
      type: 'doc',
      content: [
        {
          type: 'taskList',
          content: [
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [
                { type: 'paragraph', content: [{ type: 'text', text: 'First line\ncontinued' }] },
                node,
              ],
            },
          ],
        },
      ],
    })
  })
})
