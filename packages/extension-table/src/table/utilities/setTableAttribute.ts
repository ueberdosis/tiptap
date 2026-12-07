import type { CommandProps } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { findTable } from '@tiptap/pm/tables'

import { isSameAttribute } from './isSameAttribute.js'

/**
 * Sets an attribute of the table around the selection to a value computed from the table.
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
  const table = findTable(tr.selection.$from)
  const value = table ? next(table.node) : null

  if (!table || isSameAttribute(value, table.node.attrs[name], normalize, removes)) {
    return false
  }

  if (dispatch) {
    tr.setNodeAttribute(table.pos, name, value)
  }

  return true
}
