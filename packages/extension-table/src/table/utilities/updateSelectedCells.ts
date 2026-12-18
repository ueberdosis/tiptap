import type { CommandProps } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/core/pm/model'
import type { Transaction } from '@tiptap/core/pm/state'

import { getSelectedCells } from './getSelectedCells.js'
import { isSameAttribute } from './isSameAttribute.js'

/**
 * Sets an attribute of each selected cell, as `getSelectedCells()` finds them, to a value
 * computed from the cell.
 *
 * @param normalize - Brings a value into one form, so a value stored with its keys in
 *   another order is no change.
 * @param next - The new value for a cell, in the form `normalize` gives.
 * @param removes - Whether the change removes the whole value, see `isSameAttribute()`.
 * @returns True if a cell's attribute changed, otherwise false.
 */
export function updateSelectedCells(
  tr: Transaction,
  dispatch: CommandProps['dispatch'],
  name: string,
  normalize: (value: unknown) => unknown,
  next: (cell: PMNode) => unknown,
  removes: boolean,
): boolean {
  const changes = getSelectedCells(tr.selection).flatMap(({ node, pos }) => {
    const value = next(node)

    return isSameAttribute(value, node.attrs[name], normalize, removes) ? [] : [{ pos, value }]
  })

  if (dispatch) {
    // Attributes do not change the size of a node, so the positions stay valid.
    changes.forEach(({ pos, value }) => {
      tr.setNodeAttribute(pos, name, value)
    })
  }

  return changes.length > 0
}
