import type { JSONContent } from '@tiptap/core'
import { Bold } from '@tiptap/extension-bold'
import { Document } from '@tiptap/extension-document'
import { Highlight } from '@tiptap/extension-highlight'
import { Image } from '@tiptap/extension-image'
import { Italic } from '@tiptap/extension-italic'
import { Link } from '@tiptap/extension-link'
import { InlineMath } from '@tiptap/extension-mathematics'
import { Mention } from '@tiptap/extension-mention'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Strike } from '@tiptap/extension-strike'
import { Text } from '@tiptap/extension-text'
import { Underline } from '@tiptap/extension-underline'
import { MarkdownManager } from '@tiptap/markdown'
import { describe, expect, it } from 'vite-plus/test'

const manager = new MarkdownManager({
  extensions: [
    Document,
    Paragraph,
    Text,
    Bold,
    Italic,
    Strike,
    Underline,
    Highlight,
    Link,
    Mention,
    InlineMath,
    Image.configure({ inline: true }),
  ],
})

const withMarks = (node: JSONContent, marks: string[]): JSONContent =>
  marks.length ? { ...node, marks: marks.map(type => ({ type })) } : node
const text = (value: string, ...marks: string[]) => withMarks({ type: 'text', text: value }, marks)
const mention = (...marks: string[]) =>
  withMarks({ type: 'mention', attrs: { id: 'u1', label: 'Ann' } }, marks)
const math = (latex: string, ...marks: string[]) =>
  withMarks({ type: 'inlineMath', attrs: { latex } }, marks)
const image = (src: string, ...marks: string[]) =>
  withMarks({ type: 'image', attrs: { src, alt: 'x' } }, marks)

// Marked text and its surrounding whitespace come back as separate nodes, and mark order is not significant
const summarize = (content: JSONContent[] = []) => {
  const summary: { value: string; marks: string }[] = []

  content.forEach(node => {
    const marks = (node.marks ?? [])
      .map(mark => mark.type)
      .sort()
      .join()
    const { id, src, latex } = node.attrs ?? {}
    const values = node.text?.match(/\s+|\S+/g) ?? [`${node.type}:${id ?? src ?? latex}`]
    values.forEach(value => summary.push({ value, marks: value.trim() ? marks : '' }))
  })

  return summary
}

const roundTrip = (content: JSONContent[]) => {
  const markdown = manager.serialize({ type: 'doc', content: [{ type: 'paragraph', content }] })
  const parsed = manager.parse(markdown)

  expect(parsed.content).toHaveLength(1)
  return summarize(parsed.content?.[0].content)
}

describe('Mark boundaries around inline atoms', () => {
  it.each<[string, JSONContent[]]>([
    [
      'a highlight across a mention',
      [text('Hi ', 'highlight'), mention('highlight'), text(' there', 'highlight')],
    ],
    ['a highlighted mention', [mention('highlight')]],
    ['a highlight across an image', [text('Hi ', 'highlight'), image('/a.png?b=c', 'highlight')]],
    [
      'an underline across an atom',
      [text('Hi ', 'underline'), mention('underline'), text(' x', 'underline')],
    ],
    [
      'two atoms in a row',
      [text('Hi ', 'bold'), mention('bold'), mention('bold'), text(' x', 'bold')],
    ],
    [
      'a bold atom inside italic text',
      [text('a ', 'italic'), mention('bold', 'italic'), text(' b', 'italic')],
    ],
    [
      'a strike that starts on an atom',
      [mention('strike'), text(' b ', 'strike'), text('c', 'bold', 'strike')],
    ],
  ])('keeps %s', (_, content) => {
    expect(roundTrip(content)).toEqual(summarize(content))
  })

  // The atom gives up the marks that cannot be written, and the text keeps its own
  it.each<[string, JSONContent[], JSONContent[]]>([
    [
      'italic was reopened as HTML before the atom',
      [
        text('one ', 'bold'),
        text('two', 'bold', 'italic'),
        text(' three ', 'italic'),
        mention('italic'),
        text(' four', 'italic'),
      ],
      [
        text('one ', 'bold'),
        text('two', 'bold', 'italic'),
        text(' three ', 'italic'),
        mention(),
        text(' four', 'italic'),
      ],
    ],
    [
      'bold ends and italic starts on the atom',
      [text('Hi ', 'bold'), mention('bold', 'italic'), text(' there', 'italic')],
      [text('Hi ', 'bold'), mention('bold'), text(' there', 'italic')],
    ],
    [
      'bold ends and italic starts on two atoms in a row',
      [
        text('Hi ', 'bold'),
        mention('bold', 'italic'),
        math('x^2', 'bold', 'italic'),
        text(' there', 'italic'),
      ],
      [text('Hi ', 'bold'), mention('bold'), math('x^2', 'bold'), text(' there', 'italic')],
    ],
    [
      'the atom carries only part of the surrounding marks',
      [text('a ', 'bold', 'italic'), mention('bold'), text(' b', 'bold', 'italic')],
      [text('a ', 'bold', 'italic'), mention(), text(' b', 'bold', 'italic')],
    ],
    [
      'a word directly follows an atom after a space',
      [text('Hi ', 'bold'), mention('bold'), text('s there')],
      [text('Hi ', 'bold'), mention(), text('s there')],
    ],
    [
      'a word directly precedes an atom before a space',
      [text('pre'), image('/a.png', 'bold'), text(' there', 'bold')],
      [text('pre'), image('/a.png'), text(' there', 'bold')],
    ],
    [
      'another mark starts right after the atom',
      [mention('bold'), text('there', 'italic')],
      [mention(), text('there', 'italic')],
    ],
    [
      'the atom contains the highlight delimiter',
      [text('Hi ', 'highlight'), math('a==b', 'highlight'), text(' there', 'highlight')],
      [text('Hi ', 'highlight'), math('a==b'), text(' there', 'highlight')],
    ],
    [
      'the atom contains the italic delimiter',
      [text('Hi ', 'italic'), math('a*b', 'italic')],
      [text('Hi ', 'italic'), math('a*b')],
    ],
  ])('keeps the text marks when %s', (_, content, expected) => {
    expect(roundTrip(content)).toEqual(summarize(expected))
  })

  it('does not link an atom with an unbalanced bracket', () => {
    const link = { type: 'link', attrs: { href: 'https://example.com' } }
    const content = [
      { type: 'text', text: 'Hi ', marks: [link] },
      { ...math('[0,1)'), marks: [link] },
    ]

    expect(roundTrip(content)).toEqual([
      { value: 'Hi', marks: 'link' },
      { value: ' ', marks: '' },
      { value: 'inlineMath:[0,1)', marks: '' },
    ])
  })

  it('closes marks in the order they were opened', () => {
    const content = [mention('underline'), text(' mid', 'bold', 'underline')]

    expect(roundTrip(content)).toEqual(summarize(content))
  })
})
