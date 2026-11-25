import type { Node as PMNode } from '@tiptap/pm/model'
import type { Transaction } from '@tiptap/pm/state'
import { findTable } from '@tiptap/pm/tables'

/**
 * Sets an attribute of the table around the selection to a value computed from the table.
 *
 * @param next - The new value for the table.
 * @returns False outside a table and when the attribute already has that value.
 */
export function setTableAttribute(
  tr: Transaction,
  dispatch: unknown,
  name: string,
  next: (table: PMNode) => unknown,
): boolean {
  const table = findTable(tr.selection.$from)
  const value = table ? next(table.node) : null

  if (!table || JSON.stringify(value) === JSON.stringify(table.node.attrs[name])) {
    return false
  }

  if (dispatch) {
    tr.setNodeAttribute(table.pos, name, value)
  }

  return true
}
