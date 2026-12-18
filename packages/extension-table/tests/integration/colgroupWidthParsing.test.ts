import { getSchema } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import type { Node } from '@tiptap/core/pm/model'
import { DOMParser } from '@tiptap/core/pm/model'
import { describe, expect, it } from 'vite-plus/test'

describe('column widths read from <colgroup>', () => {
  // Parsed without an Editor View, so a huge span is never rendered
  const parser = DOMParser.fromSchema(
    getSchema([Document, Text, Paragraph, TableCell, TableHeader, TableRow, Table]),
  )

  const colgroup = '<colgroup><col width="180"><col width="120"><col width="240"></colgroup>'

  const createElement = (html: string) => {
    const element = document.createElement('div')

    element.innerHTML = html
    return element
  }

  // The colwidth of every cell, row by row, in document order
  const readWidths = (doc: Node) => {
    const widths: (number[] | null)[][] = []

    doc.descendants(node => {
      if (node.type.name === 'tableRow') {
        const rowWidths: (number[] | null)[] = []

        node.forEach(cell => rowWidths.push(cell.attrs.colwidth))
        widths.push(rowWidths)
      }
    })

    return widths
  }

  const parseTable = (html: string) => readWidths(parser.parse(createElement(html)))

  const parseWidths = (rows: string) =>
    parseTable(`<table>${colgroup}<tbody>${rows}</tbody></table>`)

  it('gives each cell the width of its column in a table without merged cells', () => {
    expect(
      parseWidths('<tr><td>a</td><td>b</td><td>c</td></tr><tr><td>d</td><td>e</td><td>f</td></tr>'),
    ).toEqual([
      [[180], [120], [240]],
      [[180], [120], [240]],
    ])
  })

  it('reads the column after a colspan in the first row', () => {
    expect(
      parseWidths(
        '<tr><td colspan="2">a</td><td>b</td></tr><tr><td>c</td><td>d</td><td>e</td></tr>',
      ),
    ).toEqual([
      [[180, 120], [240]],
      [[180], [120], [240]],
    ])
  })

  it('gives a cell spanning two columns both of their widths', () => {
    expect(parseWidths('<tr><td>a</td><td colspan="2">b</td></tr>')).toEqual([[[180], [120, 240]]])
  })

  it('skips the column a rowspan from an earlier row covers', () => {
    expect(
      parseWidths(
        '<tr><td rowspan="2">a</td><td>b</td><td>c</td></tr><tr><td>d</td><td>e</td></tr>',
      ),
    ).toEqual([
      [[180], [120], [240]],
      [[120], [240]],
    ])
  })

  it('combines a colspan and a rowspan from earlier rows', () => {
    expect(
      parseWidths(
        '<tr><td colspan="2" rowspan="2">a</td><td>b</td></tr>' +
          '<tr><td>c</td></tr>' +
          '<tr><td>d</td><td rowspan="2" colspan="2">e</td></tr>' +
          '<tr><td>f</td></tr>',
      ),
    ).toEqual([[[180, 120], [240]], [[240]], [[180], [120, 240]], [[180]]])
  })

  it('counts a <col> with a span as that many columns', () => {
    expect(
      parseTable(
        '<table><colgroup><col span="2" width="100"><col width="50"></colgroup>' +
          '<tbody><tr><td>a</td><td>b</td><td>c</td></tr></tbody></table>',
      ),
    ).toEqual([[[100], [100], [50]]])
  })

  it('reads a <colgroup> with a span and no <col> as that many columns of its width', () => {
    expect(
      parseTable(
        '<table><colgroup span="2" width="100"></colgroup><colgroup><col width="50"></colgroup>' +
          '<tbody><tr><td>a</td><td>b</td><td>c</td></tr></tbody></table>',
      ),
    ).toEqual([[[100], [100], [50]]])
  })

  it('gives no width for a column of width 0, and 0 for it inside a wider span', () => {
    expect(
      parseTable(
        '<table><colgroup><col width="0"><col width="120"></colgroup>' +
          '<tbody><tr><td>a</td><td>b</td></tr><tr><td colspan="2">c</td></tr></tbody></table>',
      ),
    ).toEqual([[null, [120]], [[0, 120]]])
  })

  it('reads a nested table from its own <colgroup>', () => {
    expect(
      parseTable(
        `<table>${colgroup}<tbody><tr><td>a</td><td>` +
          '<table><colgroup><col width="10"><col width="20"></colgroup>' +
          '<tbody><tr><td>x</td><td>y</td></tr></tbody></table>' +
          '</td><td>c</td></tr></tbody></table>',
      ),
    ).toEqual([
      [[180], [120], [240]],
      [[10], [20]],
    ])
  })

  it('maps rows in document order when <tfoot> comes before <tbody>', () => {
    expect(
      parseTable(
        `<table>${colgroup}` +
          '<thead><tr><th rowspan="2">a</th><th>b</th><th>c</th></tr></thead>' +
          '<tfoot><tr><td>d</td><td>e</td></tr></tfoot>' +
          '<tbody><tr><td>f</td><td>g</td><td>h</td></tr></tbody></table>',
      ),
    ).toEqual([
      [[180], [120], [240]],
      [[120], [240]],
      [[180], [120], [240]],
    ])
  })

  it('clamps a huge span instead of hanging', () => {
    const widths = parseTable(
      '<table><colgroup><col span="100000000" width="50"></colgroup>' +
        '<tbody><tr><td colspan="100000000" rowspan="100000000">a</td></tr></tbody></table>',
    )

    expect(widths[0][0]).toHaveLength(1000)
    expect(widths[0][0]?.every(width => width === 50)).toBe(true)
  })

  it('reads changed widths when the same table is parsed again later', async () => {
    const element = createElement(
      `<table>${colgroup}<tbody><tr><td>a</td><td>b</td><td>c</td></tr></tbody></table>`,
    )

    expect(readWidths(parser.parse(element))).toEqual([[[180], [120], [240]]])

    element.querySelector('col')?.setAttribute('width', '90')
    await Promise.resolve()

    expect(readWidths(parser.parse(element))).toEqual([[[90], [120], [240]]])
  })
})
