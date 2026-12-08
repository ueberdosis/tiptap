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

  it('inserts a blank line before nested table children', () => {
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
      '- item\n\n  | a |\n  | --- |\n  | 1 |\n\n  | b |\n  | --- |\n  | 2 |',
    )

    const listItemWithNestedListAndTable = {
      type: 'listItem',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'item' }] },
        { type: 'bulletList', content: [{ type: 'text', text: '- nested' }] },
        tableNode('a', '1'),
      ],
    }

    expect(renderNestedMarkdownContent(listItemWithNestedListAndTable, helpers('  '), '- ')).toBe(
      '- item\n  - nested\n\n  | a |\n  | --- |\n  | 1 |',
    )

    const listItemWithBlockquoteAndTable = {
      type: 'listItem',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'item' }] },
        { type: 'blockquote', content: [{ type: 'text', text: '> quote' }] },
        tableNode('a', '1'),
      ],
    }

    expect(renderNestedMarkdownContent(listItemWithBlockquoteAndTable, helpers('  '), '- ')).toBe(
      '- item\n  > quote\n\n  | a |\n  | --- |\n  | 1 |',
    )
  })

  it('inserts a blank line after nested table children', () => {
    const tableNode = (header: string, cell: string) => ({
      type: 'table',
      content: [{ type: 'text', text: `| ${header} |\n| --- |\n| ${cell} |` }],
    })

    const listItemWithTableAndOrderedList = {
      type: 'listItem',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'item' }] },
        tableNode('a', '1'),
        {
          type: 'orderedList',
          attrs: { start: 2 },
          content: [{ type: 'text', text: '2. nested' }],
        },
      ],
    }

    expect(renderNestedMarkdownContent(listItemWithTableAndOrderedList, helpers('  '), '- ')).toBe(
      '- item\n\n  | a |\n  | --- |\n  | 1 |\n\n  2. nested',
    )

    const listItemStartingWithTable = {
      type: 'listItem',
      content: [
        tableNode('a', '1'),
        {
          type: 'orderedList',
          attrs: { start: 2 },
          content: [{ type: 'text', text: '2. nested' }],
        },
      ],
    }

    expect(renderNestedMarkdownContent(listItemStartingWithTable, helpers('  '), '- ')).toBe(
      '- | a |\n| --- |\n| 1 |\n\n  2. nested',
    )

    const helpersWithSkippedChild = {
      renderChildren: (nodes: any[]) =>
        nodes[0]?.type === 'skipped' ? null : (nodes[0]?.content?.[0]?.text ?? ''),
      renderChild: (child: any) => (child.type === 'skipped' ? null : child?.content?.[0]?.text),
      indent: (text: string) => `  ${text}`,
    }

    const listItemWithSkippedChildAfterTable = {
      type: 'listItem',
      content: [
        { type: 'paragraph', content: [{ type: 'text', text: 'item' }] },
        tableNode('a', '1'),
        { type: 'skipped' },
        {
          type: 'orderedList',
          attrs: { start: 2 },
          content: [{ type: 'text', text: '2. nested' }],
        },
      ],
    }

    expect(
      renderNestedMarkdownContent(
        listItemWithSkippedChildAfterTable,
        helpersWithSkippedChild as any,
        '- ',
      ),
    ).toBe('- item\n\n  | a |\n  | --- |\n  | 1 |\n\n  2. nested')
  })
})
