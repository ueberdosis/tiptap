import { CodeBlock } from '@tiptap/extension-code-block'
import { Document } from '@tiptap/extension-document'
import { HardBreak } from '@tiptap/extension-hard-break'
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
    CodeBlock,
    HardBreak,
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
    expect(code?.content?.[0].text?.trim()).toBe('echo')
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
