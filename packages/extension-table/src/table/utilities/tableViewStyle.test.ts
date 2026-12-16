import { getSchema } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { describe, expect, it } from 'vite-plus/test'

import { TableCell } from '../../cell/index.js'
import { TableHeader } from '../../header/index.js'
import { TableRow } from '../../row/index.js'
import { Table } from '../index.js'
import { tableViewStyle } from './tableViewStyle.js'

const schema = getSchema([Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader])

const tableNode = (attrs: Record<string, unknown>) =>
  schema.nodes.table.create(
    attrs,
    schema.nodes.tableRow.create(null, schema.nodes.tableCell.createAndFill()!),
  )

describe('tableViewStyle', () => {
  it('drops earlier declarations of the padding and borders the table sets', () => {
    const style = tableViewStyle(
      tableNode({ cellPadding: { top: 12 }, borders: { top: '1px solid red' } }),
      '--tt-table-cell-padding-top:8px ! important; --tt-table-cell-padding-left: 4px',
      'background: url("a;b"); --tt-table-border-top: 2px dashed blue !important',
    )

    expect(style).toContain('--tt-table-cell-padding-left: 4px')
    expect(style).toContain('background: url("a;b")')
    expect(style).not.toContain('8px')
    expect(style).not.toContain('dashed')
    expect(style).toMatch(/--tt-table-cell-padding-top: 12px/)
    expect(style).toMatch(/--tt-table-border-top: 1px solid red/)
  })

  it('keeps the styles as they are when the table sets no padding or borders', () => {
    expect(tableViewStyle(tableNode({}), 'color: red !important; color: blue', '')).toBe(
      'color: red !important; color: blue',
    )
  })

  it('returns undefined without any style', () => {
    expect(tableViewStyle(tableNode({}), undefined, '')).toBeUndefined()
  })
})
