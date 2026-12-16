import type { CommandProps } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/core/pm/model'
import type { Transaction } from '@tiptap/core/pm/state'
import { findTable } from '@tiptap/core/pm/tables'

import { isSameAttribute } from './isSameAttribute.js'
import { positionInTable } from './positionInTable.js'

/**
 * Sets an attribute of the table of the selection to a value computed from the table: the
 * selected table for a node selection of one, otherwise the table around the selection.
 *
 * @param normalize - Brings a value into one form, so a value stored with its keys in
 *   another order is no change.
 * @param next - The new value for the table, in the form `normalize` gives.
 * @param removes - Whether the change removes the whole value, see `isSameAttribute()`.
 * @returns False outside a table and when the attribute already has that value.
 */
export function setTableAttribute(
  tr: Transaction,
  dispatch: CommandProps['dispatch'],
  name: string,
  normalize: (value: unknown) => unknown,
  next: (table: PMNode) => unknown,
  removes: boolean,
): boolean {
  const tablePos = positionInTable(tr)
  const table = tablePos === null ? undefined : findTable(tr.doc.resolve(tablePos))
  const value = table ? next(table.node) : null

  if (!table || isSameAttribute(value, table.node.attrs[name], normalize, removes)) {
    return false
  }

  if (dispatch) {
    tr.setNodeAttribute(table.pos, name, value)
  }

  return true
}
