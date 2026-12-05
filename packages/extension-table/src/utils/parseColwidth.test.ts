import { getSchema } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { DOMParser } from '@tiptap/pm/model'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { TableCell } from '../cell/table-cell.js'
import { TableHeader } from '../header/table-header.js'
import { TableRow } from '../row/table-row.js'
import { Table } from '../table/table.js'
import { parseColwidth } from './parseColwidth.js'

const createTable = (widths: number[]) => {
  const element = document.createElement('div')

  element.innerHTML = `<table><colgroup>${widths.map(width => `<col width="${width}">`).join('')}</colgroup><tbody><tr>${widths.map(() => '<td><p>x</p></td>').join('')}</tr></tbody></table>`

  return element
}

describe('parseColwidth', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('reads a wide row once instead of once per cell', () => {
    const widths = Array.from({ length: 200 }, (_, index) => 50 + index)
    const element = createTable(widths)
    const parser = DOMParser.fromSchema(
      getSchema([Document, Paragraph, Text, Table, TableRow, TableHeader, TableCell]),
    )
    const arrayFrom = vi.spyOn(Array, 'from')

    const doc = parser.parse(element)
    const rowReads = arrayFrom.mock.calls.filter(([items]) => items instanceof HTMLCollection)

    expect(rowReads).toHaveLength(1)
    expect(doc.firstChild?.firstChild?.content.content.map(cell => cell.attrs.colwidth)).toEqual(
      widths.map(width => [width]),
    )
  })

  it('uses the current column after the row changes', () => {
    const element = createTable([10, 20, 30])
    const row = element.querySelector('tr')!
    const cell = row.children[1] as HTMLElement

    expect(parseColwidth(cell)).toEqual([20])

    row.prepend(document.createElement('td'))

    expect(parseColwidth(cell)).toEqual([30])
  })
})
