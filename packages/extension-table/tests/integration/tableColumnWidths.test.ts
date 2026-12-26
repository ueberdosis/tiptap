import { getSchema } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { createColGroup, TableKit, TableView } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { expect, test } from 'vite-plus/test'

test('ignores invalid column widths when schema validation is bypassed', () => {
  const schema = getSchema([Document, Paragraph, Text, TableKit])
  const widths = ['100px; color: red', '100', NaN, Infinity, -1, 0]
  const colwidth: unknown[] = widths.map(() => 100)
  const cell = schema.nodes.tableCell.create({ colspan: widths.length, colwidth })
  const row = schema.nodes.tableRow.create(null, cell)
  const table = schema.nodes.table.create(null, row)

  colwidth.splice(0, widths.length, ...widths)

  const group = createColGroup(table, 25)
  expect(group.tableWidth).toBe('')
  expect(group.tableMinWidth).toBe('150px')
  expect(group.colgroup).toEqual([
    'colgroup',
    {},
    ...widths.map(() => ['col', { style: 'min-width: 25px' }]),
  ])

  const view = new TableView(table, 25)
  expect(view.table.style.width).toBe('')
  expect(view.table.style.minWidth).toBe('150px')
  expect(Array.from(view.colgroup.children, col => col.getAttribute('style'))).toEqual(
    widths.map(() => 'min-width: 25px;'),
  )
})
