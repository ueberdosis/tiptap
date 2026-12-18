import type { JSONContent } from '@tiptap/core'
import { describe, expect, it } from 'vite-plus/test'
import { getLineStart } from './getLineStart.js'

describe('getLineStart', () => {
  const text: JSONContent = { type: 'text', text: 'text' }
  const hardBreak: JSONContent = { type: 'hardBreak' }
  const paragraph: JSONContent = { type: 'paragraph' }

  it('recognizes the start of a paragraph', () => {
    expect(getLineStart([{ node: text }], 0, paragraph)).toBe('start')
  })

  it('distinguishes a hard break from the start of a block', () => {
    expect(getLineStart([{ node: text }, { node: hardBreak }, { node: text }], 2, paragraph)).toBe(
      'afterBreak',
    )
  })

  it('ignores text in the middle of a line', () => {
    expect(getLineStart([{ node: text }, { node: text }], 1, paragraph)).toBeUndefined()
  })

  it('looks past the whitespace expelMarkWhitespace() splits off', () => {
    const space: JSONContent = { type: 'text', text: ' ' }

    expect(
      getLineStart(
        [{ node: text }, { node: hardBreak }, { node: space }, { node: text }],
        3,
        paragraph,
      ),
    ).toBe('afterBreak')
    expect(
      getLineStart([{ node: text }, { node: space }, { node: text }], 2, paragraph),
    ).toBeUndefined()
  })

  it('treats four leading spaces as code indentation', () => {
    const fourSpaces: JSONContent = { type: 'text', text: '    ' }
    const threeSpaces: JSONContent = { type: 'text', text: '   ' }

    expect(getLineStart([{ node: fourSpaces }, { node: text }], 1, paragraph)).toBeUndefined()
    expect(getLineStart([{ node: threeSpaces }, { node: text }], 1, paragraph)).toBe('start')
  })

  it.each(['\u00a0', '\t'])('does not skip a preceding %j', value => {
    const space = { type: 'text', text: value }

    expect(getLineStart([{ node: space }, { node: text }], 1, paragraph)).toBeUndefined()
  })

  it('counts indentation across pieces', () => {
    const twoSpaces: JSONContent = { type: 'text', text: '  ' }
    const indented: JSONContent = { type: 'text', text: '  ---' }

    expect(getLineStart([{ node: twoSpaces }, { node: indented }], 1, paragraph)).toBeUndefined()
  })

  it('recognizes the start of a heading', () => {
    expect(getLineStart([{ node: text }], 0, { type: 'heading' })).toBe('start')
  })

  it('ignores non-text blocks', () => {
    expect(getLineStart([{ node: text }], 0, { type: 'codeBlock' })).toBeUndefined()
  })
})
