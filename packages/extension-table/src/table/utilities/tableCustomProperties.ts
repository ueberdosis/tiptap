import type { Node as PMNode } from '@tiptap/core/pm/model'

import { cellPaddingStyle } from '../../cell/cellPadding.js'
import { TABLE_BORDER_PROPERTIES } from '../../cell/cellBorderProperties.js'
import { bordersStyle } from '../../utils/borders.js'

/**
 * The inline custom properties of a table's attributes, its cell padding and its borders,
 * for `renderHTML` and `TableView` alike.
 *
 * @param table - The table node.
 * @returns The declarations, or an empty string when the table sets none.
 */
export function tableCustomProperties(table: PMNode): string {
  return [
    cellPaddingStyle(table.attrs.cellPadding),
    bordersStyle(table.attrs.borders, TABLE_BORDER_PROPERTIES),
  ]
    .filter(Boolean)
    .join('; ')
}
