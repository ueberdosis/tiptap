import type { Transaction } from '@tiptap/core/pm/state'

import { getSelectedCells } from './getSelectedCells.js'

// Spans are counts, so they never hold `null`.
const SPANS = ['colspan', 'rowspan']

/**
 * Sets attributes on the selected cells, as `setCellAttributes()` and `setCellAttribute()`
 * do. A name the cell type does not define is skipped, since the cell would drop it.
 *
 * @param tr - The transaction to change.
 * @param attributes - The values by name. `undefined` resets a value to its default. A
 *   required attribute, which has no default, keeps its value on a reset.
 * @param options.keepNull - Stores `null` as it is. Otherwise `null` resets to the default
 *   too. `colspan` and `rowspan` always go back to their default.
 * @param apply - Whether to change `tr`, or only check.
 * @returns Whether a selected cell changes.
 */
export function setAttributesOnCells(
  tr: Transaction,
  attributes: Record<string, unknown>,
  { keepNull }: { keepNull: boolean },
  apply: boolean,
): boolean {
  const cells = getSelectedCells(tr.selection).flatMap(({ node, pos }) => {
    const attrs = { ...node.attrs }

    Object.entries(attributes).forEach(([name, value]) => {
      // The node's own attributes have no prototype, unlike the copy, so `toString` is not one.
      if (!(name in node.attrs)) {
        return
      }

      const resets = value === undefined || (value === null && (!keepNull || SPANS.includes(name)))

      if (!resets) {
        attrs[name] = value
        return
      }

      const spec = node.type.spec.attrs?.[name]

      // A required attribute has no default to go back to, and its validator may reject `null`.
      if (spec && !('default' in spec)) {
        return
      }

      attrs[name] = spec ? spec.default : null
    })

    // Compares deeply, so the same `colwidth` array twice changes nothing.
    return node.hasMarkup(node.type, attrs, node.marks) ? [] : [{ pos, attrs }]
  })

  if (apply) {
    cells.forEach(({ pos, attrs }) => {
      tr.setNodeMarkup(pos, null, attrs)
    })
  }

  return cells.length > 0
}
