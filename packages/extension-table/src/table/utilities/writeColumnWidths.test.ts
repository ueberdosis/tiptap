import { getSchema } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { EditorState } from '@tiptap/core/pm/state'
import { describe, expect, it } from 'vite-plus/test'

import { TableCell } from '../../cell/index.js'
import { TableHeader } from '../../header/index.js'
import { TableRow } from '../../row/index.js'
import { Table } from '../index.js'
import { writeColumnWidths } from './writeColumnWidths.js'

const schema = getSchema([Document, Paragraph, Text, Table, TableRow, TableCell, TableHeader])
const cell = (colspan = 1, rowspan = 1) =>
  schema.nodes.tableCell.createAndFill({ colspan, rowspan })!

describe('writeColumnWidths', () => {
  it('gives each cell the widths of the columns it spans', () => {
    const table = schema.nodes.table.create(null, [
      schema.nodes.tableRow.create(null, [cell(2), cell(1, 2)]),
      schema.nodes.tableRow.create(null, [cell(), cell()]),
    ])
    const state = EditorState.create({ doc: schema.nodes.doc.create(null, table) })
    const { tr } = state

    writeColumnWidths(tr, table, 0, [100, 200, 300], null)

    const widths: unknown[] = []

    tr.doc.firstChild!.forEach(row => row.forEach(child => widths.push(child.attrs.colwidth)))

    expect(widths).toEqual([[100, 200], [300], [100], [200]])
  })
})
