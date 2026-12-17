import type { JSONContent } from '@tiptap/core'
import { describe, expect, it } from 'vite-plus/test'
import { escapeBlockMarkers, startsLine } from './escapeBlockMarkers.js'

describe('escapeBlockMarkers', () => {
  it.each([
    ['- not a list item', '\\- not a list item'],
    ['+ not a list item', '\\+ not a list item'],
    ['* not a list item', '\\* not a list item'],
    ['# not a heading', '\\# not a heading'],
    ['### not a heading', '\\### not a heading'],
    ['> not a quote', '\\> not a quote'],
    ['1. January is the deadline', '1\\. January is the deadline'],
    ['1) January is the deadline', '1\\) January is the deadline'],
    ['  - indented marker', '  \\- indented marker'],
    ['---', '\\---'],
    ['  ---', '  \\---'],
    ['   ---  ', '   \\---  '],
    ['#', '\\#'],
    ['######', '\\######'],
    ['-', '\\-'],
    ['+', '\\+'],
    ['>', '\\>'],
    ['1.', '1\\.'],
    ['1)', '1\\)'],
    ['123.', '123\\.'],
  ])('escapes %s', (text, expected) => {
    expect(escapeBlockMarkers(text)).toBe(expected)
  })

  it.each([
    'plain text',
    '-not a marker',
    '1.no space after the dot',
    '#not a heading',
    '123',
    '#######',
    '1234567890.',
    'a - b',
    '--',
    '  --',
    '    ---',
    '    - not a list item',
    '    # not a heading',
    '\t---',
  ])('leaves %s alone', text => {
    expect(escapeBlockMarkers(text)).toBe(text)
  })
})

describe('startsLine', () => {
  const text: JSONContent = { type: 'text', text: 'text' }
  const hardBreak: JSONContent = { type: 'hardBreak' }
  const paragraph: JSONContent = { type: 'paragraph' }

  it('is true for the first node of a paragraph', () => {
    expect(startsLine([{ node: text }], 0, paragraph)).toBe(true)
  })

  it('is true after a hard break', () => {
    expect(startsLine([{ node: text }, { node: hardBreak }, { node: text }], 2, paragraph)).toBe(
      true,
    )
  })

  it('is false in the middle of a line', () => {
    expect(startsLine([{ node: text }, { node: text }], 1, paragraph)).toBe(false)
  })

  it('looks past the whitespace expelMarkWhitespace() splits off', () => {
    const space: JSONContent = { type: 'text', text: ' ' }

    expect(
      startsLine(
        [{ node: text }, { node: hardBreak }, { node: space }, { node: text }],
        3,
        paragraph,
      ),
    ).toBe(true)
    expect(startsLine([{ node: text }, { node: space }, { node: text }], 2, paragraph)).toBe(false)
  })

  it('is false when preceding whitespace indents the line to code', () => {
    const fourSpaces: JSONContent = { type: 'text', text: '    ' }
    const threeSpaces: JSONContent = { type: 'text', text: '   ' }

    expect(startsLine([{ node: fourSpaces }, { node: text }], 1, paragraph)).toBe(false)
    expect(startsLine([{ node: threeSpaces }, { node: text }], 1, paragraph)).toBe(true)
  })

  it('is false when the node adds up to code indentation', () => {
    const twoSpaces: JSONContent = { type: 'text', text: '  ' }
    const indented: JSONContent = { type: 'text', text: '  ---' }

    expect(startsLine([{ node: twoSpaces }, { node: indented }], 1, paragraph)).toBe(false)
  })

  it('is true for the first node of a heading', () => {
    expect(startsLine([{ node: text }], 0, { type: 'heading' })).toBe(true)
  })

  it('is false outside a text block', () => {
    expect(startsLine([{ node: text }], 0, { type: 'codeBlock' })).toBe(false)
  })
})
