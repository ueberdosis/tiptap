import { describe, expect, it } from 'vite-plus/test'

import { renderNestedMarkdownContent } from './renderNestedMarkdownContent.js'

const node = {
  type: 'listItem',
  content: [
    { type: 'paragraph', content: [{ type: 'text', text: 'parent' }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'child' }] },
  ],
}

/** Stand-in for the renderer helpers, with a configurable indent. */
const helpers = (indent: string) => ({
  renderChildren: (nodes: any[]) => nodes[0]?.content?.[0]?.text ?? '',
  renderChild: (child: any) => child?.content?.[0]?.text ?? '',
  indent: (text: string) => indent + text,
})

describe('renderNestedMarkdownContent', () => {
  it('uses the configured indent when alignment is off', () => {
    const out = renderNestedMarkdownContent(node, helpers('  '), '10. ')

    expect(out).toBe('10. parent\n\n  child')
  })

  it('widens a narrow indent to the prefix width', () => {
    const out = renderNestedMarkdownContent(node, helpers('  '), '10. ', undefined, {
      alignNestedToPrefix: true,
    })

    expect(out).toBe('10. parent\n\n    child')
  })

  it('keeps a tab, which already reaches the prefix width', () => {
    const out = renderNestedMarkdownContent(node, helpers('\t'), '10. ', undefined, {
      alignNestedToPrefix: true,
    })

    expect(out).toBe('10. parent\n\n\tchild')
  })

  it('measures a tabbed prefix in columns rather than characters', () => {
    // `\t- ` is one tab plus two characters, so it spans six columns, not three.
    const out = renderNestedMarkdownContent(node, helpers('  '), '\t- ', undefined, {
      alignNestedToPrefix: true,
    })

    expect(out).toBe('\t- parent\n\n      child')
  })

  it('inserts a blank line between adjacent table children while keeping a single newline before non-adjacent tables', () => {
    const tableNode = (header: string, cell: string) => ({
      type: 'table',
      content: [{ type: 'text', text: `| ${header} |\n| --- |\n| ${cell} |` }],
    })

    const listItemWithAdjacentTables = {
      type: 'listItem',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'item' }] },
        tableNode('a', '1'),
        tableNode('b', '2'),
      ],
    }

    expect(renderNestedMarkdownContent(listItemWithAdjacentTables, helpers('  '), '- ')).toBe(
      '- item\n  | a |\n  | --- |\n  | 1 |\n\n  | b |\n  | --- |\n  | 2 |',
    )

    const listItemWithSeparatedTables = {
      type: 'listItem',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'item' }] },
        tableNode('a', '1'),
        { type: 'paragraph', content: [{ type: 'text', text: 'between' }] },
        tableNode('b', '2'),
      ],
    }

    expect(renderNestedMarkdownContent(listItemWithSeparatedTables, helpers('  '), '- ')).toBe(
      '- item\n  | a |\n  | --- |\n  | 1 |\n\n  between\n  | b |\n  | --- |\n  | 2 |',
    )
  })

  it('still separates adjacent tables when a skipped child sits between them', () => {
    const tableNode = (header: string) => ({
      type: 'table',
      content: [{ type: 'text', text: `| ${header} |\n| --- |\n| x |` }],
    })

    const listItem = {
      type: 'listItem',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'item' }] },
        tableNode('a'),
        { type: 'ignored', content: [] },
        tableNode('b'),
      ],
    }

    const skippingHelpers = {
      renderChildren: (nodes: any[]) =>
        nodes[0]?.type === 'ignored'
          ? (undefined as unknown as string)
          : (nodes[0]?.content?.[0]?.text ?? ''),
      renderChild: (child: any) =>
        child.type === 'ignored'
          ? (undefined as unknown as string)
          : (child?.content?.[0]?.text ?? ''),
      indent: (text: string) => `  ${text}`,
    }

    expect(renderNestedMarkdownContent(listItem, skippingHelpers, '- ')).toBe(
      '- item\n  | a |\n  | --- |\n  | x |\n\n  | b |\n  | --- |\n  | x |',
    )
  })
})
