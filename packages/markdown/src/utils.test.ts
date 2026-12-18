import { describe, expect, it } from 'vite-plus/test'

import { extractAbsorbedBlankLines } from './utils.js'

describe('extractAbsorbedBlankLines', () => {
  it('splits trailing blank lines with horizontal whitespace into a space token', () => {
    const result = extractAbsorbedBlankLines([{ type: 'paragraph', raw: 'hello   \n  \n  ' }])

    expect(result).toEqual([
      { type: 'paragraph', raw: 'hello   ' },
      { type: 'space', raw: '\n  \n  ' },
    ])
  })

  it('leaves a single trailing newline untouched', () => {
    const tokens = [{ type: 'paragraph', raw: 'hello\n  ' }]

    expect(extractAbsorbedBlankLines(tokens)).toEqual(tokens)
  })

  it('skips tokens already followed by a space token', () => {
    const tokens = [
      { type: 'paragraph', raw: 'hello\n\n' },
      { type: 'space', raw: '\n' },
    ]

    expect(extractAbsorbedBlankLines(tokens)).toEqual(tokens)
  })

  it('handles repeated newlines without backtracking', () => {
    const raw = `${'\n\n'.repeat(10_000)}end`
    const tokens = [{ type: 'paragraph', raw }]

    expect(extractAbsorbedBlankLines(tokens)).toEqual(tokens)
  })
})
