import type { JSONContent, MarkdownRendererHelpers } from '@tiptap/core'
import { describe, expect, it } from 'vite-plus/test'

import {
  DEFAULT_CELL_LINE_SEPARATOR,
  escapeTableCellPipes,
  renderTableToMarkdown,
} from './markdown.js'

function renderInline(node: JSONContent): string {
  if (node.type === 'text') {
    return node.text ?? ''
  }

  return (node.content ?? []).map(child => renderInline(child)).join('')
}

const markdownHelpers: MarkdownRendererHelpers = {
  renderChildren: nodes => {
    if (Array.isArray(nodes)) {
      return nodes.map(node => renderInline(node)).join('')
    }

    return renderInline(nodes)
  },
  wrapInBlock: (prefix, content) => prefix + content,
  indent: content => content,
}

describe('escapeTableCellPipes', () => {
  it('escapes a bare pipe inside a code span', () => {
    expect(escapeTableCellPipes('| `a|b` |')).toBe('| `a\\|b` |')
  })

  it('escapes every pipe of a consecutive run', () => {
    expect(escapeTableCellPipes('| `||` |')).toBe('| `\\|\\|` |')
  })

  it('keeps an already-escaped pipe untouched', () => {
    expect(escapeTableCellPipes('| `a\\|b` |')).toBe('| `a\\|b` |')
  })

  it('keeps a pipe preceded by a backslash pair untouched', () => {
    expect(escapeTableCellPipes('| `a\\\\|b` |')).toBe('| `a\\\\|b` |')
  })

  it('handles mixed escaped and bare pipes in one span', () => {
    expect(escapeTableCellPipes('| `|\\||` |')).toBe('| `\\|\\|\\|` |')
  })
})

describe('renderTableToMarkdown', () => {
  const paragraph = (text: string): JSONContent => ({
    type: 'paragraph',
    content: [{ type: 'text', text }],
  })

  it('aligns table pipes based on display width for CJK and combining characters', () => {
    const cell = (type: string, text: string): JSONContent => ({
      type,
      content: [paragraph(text)],
    });
    const markdown = renderTableToMarkdown(
      {
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: [cell('tableHeader', '方式'), cell('tableHeader', 'Name')],
          },
          {
            type: 'tableRow',
            content: [cell('tableCell', '汉字'), cell('tableCell', 'Latin')],
          },
          {
            type: 'tableRow',
            content: [cell('tableCell', 'e\u0301'), cell('tableCell', 'Wide 汉字')],
          },
        ],
      },
      markdownHelpers,
    )

    const visualWidth = (text: string): number =>
      [...text].reduce(
        (width, char) =>
          width +
          (/\p{Mark}/u.test(char) ? 0 : /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]/u.test(char) ? 2 : 1),
        0,
      );
    const positions = markdown.trim().split('\n').map(line => {
      const coordinates: number[] = []
      let width = 0
      for (const char of line) {
        if (char === '|') coordinates.push(width)
        width += visualWidth(char)
      }
      return coordinates
    })

    expect(positions.length).toBe(4)
    expect(positions.every(row => JSON.stringify(row) === JSON.stringify(positions[0]))).toBe(true)
  })


  it('does not emit U+001F when a cell has multiple block children', () => {
    const markdown = renderTableToMarkdown(
      {
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: [
              { type: 'tableCell', content: [paragraph('line one'), paragraph('line two')] },
              { type: 'tableCell', content: [paragraph('B')] },
            ],
          },
        ],
      },
      markdownHelpers,
    )

    expect(markdown).not.toContain(DEFAULT_CELL_LINE_SEPARATOR)
    expect(markdown).not.toContain('\u001F')
    expect(markdown).toContain('line one<br>line two')
  })

  it('strips a leftover cell-line separator even when it is passed as an option', () => {
    const markdown = renderTableToMarkdown(
      {
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: [
              { type: 'tableCell', content: [paragraph('line one'), paragraph('line two')] },
            ],
          },
        ],
      },
      markdownHelpers,
      { cellLineSeparator: DEFAULT_CELL_LINE_SEPARATOR },
    )

    expect(markdown).not.toContain('\u001F')
    expect(markdown).toContain('line one<br>line two')
  })

  it('preserves an empty paragraph when cellLineSeparator is two newlines', () => {
    const markdown = renderTableToMarkdown(
      {
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: [
              {
                type: 'tableCell',
                content: [paragraph('one'), { type: 'paragraph', content: [] }, paragraph('two')],
              },
            ],
          },
        ],
      },
      markdownHelpers,
      { cellLineSeparator: '\n\n' },
    )

    expect(markdown).toContain('one<br><br>two')
  })
})
