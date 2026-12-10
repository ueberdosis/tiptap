import type { DOMOutputSpec, Node as ProseMirrorNode } from '@tiptap/pm/model'

import type { ColumnMinWidths } from './columnMinWidths.js'
import { toColumnMinWidths } from './columnMinWidths.js'
import { getColumnStyles } from './getColumnStyles.js'
import { getColumnWidths } from './getColumnWidths.js'
import { getRelativeWidth } from './getRelativeWidth.js'

export type ColGroup =
  | {
      colgroup: DOMOutputSpec
      tableWidth: string
      tableMinWidth: string
    }
  | Record<string, never>

/**
 * Creates a colgroup element for a table node in ProseMirror.
 *
 * @param node - The ProseMirror node representing the table.
 * @param cellMinWidth - The minimum width of a cell in the table, or both minimum widths.
 * @param overrideCol - (Optional) The index of the column to override the width of.
 * @param overrideValue - (Optional) The width value to use for the overridden column.
 * @returns An object containing the colgroup element, the total width of the table, and the minimum width of the table.
 */
export function createColGroup(
  node: ProseMirrorNode,
  cellMinWidth: number | ColumnMinWidths,
): ColGroup
export function createColGroup(
  node: ProseMirrorNode,
  cellMinWidth: number | ColumnMinWidths,
  overrideCol: number,
  overrideValue: number,
): ColGroup
export function createColGroup(
  node: ProseMirrorNode,
  cellMinWidth: number | ColumnMinWidths,
  overrideCol?: number,
  overrideValue?: number,
): ColGroup {
  if (!node.firstChild) {
    return {}
  }

  const widths = getColumnWidths(node, overrideCol, overrideValue)
  const { cols, tableWidth, tableMinWidth } = getColumnStyles(
    widths,
    toColumnMinWidths(cellMinWidth),
    getRelativeWidth(node),
  )

  const colgroup: DOMOutputSpec = [
    'colgroup',
    {},
    ...cols.map(([property, value]): DOMOutputSpec => ['col', { style: `${property}: ${value}` }]),
  ]

  return { colgroup, tableWidth, tableMinWidth }
}
