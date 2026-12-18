import type { Node as PMNode } from '@tiptap/core/pm/model'

/**
 * The table's width in percent of its container, or `null` for a table as wide as its columns.
 *
 * Only a positive number counts. It has its own attribute, since integrations may already
 * store a pixel width as `width`.
 */
export function getRelativeWidth(table: PMNode): number | null {
  const width = table.attrs.relativeWidth

  return typeof width === 'number' && Number.isFinite(width) && width > 0 ? width : null
}
