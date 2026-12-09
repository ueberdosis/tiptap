import type { Node as PMNode } from '@tiptap/pm/model'

/**
 * The table's width in percent of its container, or `null` for a table as wide as its columns.
 *
 * Only a positive number counts. Another integration may store its own `width` on the table,
 * such as `'500px'`, and that must not turn its tables relative.
 */
export function getRelativeWidth(table: PMNode): number | null {
  const { width } = table.attrs

  return typeof width === 'number' && Number.isFinite(width) && width > 0 ? width : null
}
