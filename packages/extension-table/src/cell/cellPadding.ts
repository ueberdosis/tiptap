// Parsing, validating and rendering one attribute, so the three stay in one file.
import type { Attribute } from '@tiptap/core'

/**
 * The padding of table cells in pixels, per side. A side left out keeps the padding it
 * inherits: from the table for a cell, from the stylesheet for a table.
 */
export type CellPadding = { top?: number; right?: number; bottom?: number; left?: number }

const SIDES = ['top', 'right', 'bottom', 'left'] as const

/**
 * The CSS custom properties that carry the padding of table cells, per side.
 *
 * A table's `cellPadding` sets them on the `<table>`, a cell's `padding` on the cell, and
 * they inherit, so a cell overrides only its own sides. The extension ships no padding rule.
 * The stylesheet sets its defaults on `table` and pads the cells with them:
 *
 * ```css
 * .tiptap table {
 *   --tt-table-cell-padding-top: 6px;
 *   --tt-table-cell-padding-right: 8px;
 *   --tt-table-cell-padding-bottom: 6px;
 *   --tt-table-cell-padding-left: 8px;
 * }
 *
 * .tiptap td,
 * .tiptap th {
 *   padding: var(--tt-table-cell-padding-top) var(--tt-table-cell-padding-right)
 *     var(--tt-table-cell-padding-bottom) var(--tt-table-cell-padding-left);
 * }
 * ```
 *
 * A cell in a row with an exact height clips its content at the row height minus the top
 * and bottom properties (see `clipToRowHeight`).
 */
export const CELL_PADDING_PROPERTIES = {
  top: '--tt-table-cell-padding-top',
  right: '--tt-table-cell-padding-right',
  bottom: '--tt-table-cell-padding-bottom',
  left: '--tt-table-cell-padding-left',
} as const

/**
 * Normalizes unknown input into a cell padding: the sides with a number of at least 0.
 *
 * @param value - A potential cell padding.
 * @returns A `CellPadding` with at least one side, or `null`.
 */
export function normalizeCellPadding(value: unknown): CellPadding | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const padding: CellPadding = {}

  SIDES.forEach(side => {
    const size = (value as Record<string, unknown>)[side]

    if (typeof size === 'number' && Number.isFinite(size) && size >= 0) {
      padding[side] = size
    }
  })

  return Object.keys(padding).length ? padding : null
}

/**
 * A change to a cell padding, per side: a number sets the side, `null` removes it, and a
 * side left out stays as it is.
 */
export type CellPaddingChange = {
  top?: number | null
  right?: number | null
  bottom?: number | null
  left?: number | null
}

/**
 * Applies a change to a cell padding, side by side.
 *
 * @param current - The padding before the change.
 * @param change - The sides to change, or `null` to remove the whole padding.
 * @returns The padding after the change, or `null` when no side is left.
 */
export function mergeCellPadding(
  current: unknown,
  change: CellPaddingChange | null,
): CellPadding | null {
  if (!change) {
    return null
  }

  const merged: Record<string, number | undefined> = { ...normalizeCellPadding(current) }

  SIDES.forEach(side => {
    if (change[side] === null) {
      delete merged[side]
    } else if (change[side] !== undefined) {
      merged[side] = change[side]
    }
  })

  return normalizeCellPadding(merged)
}

/**
 * The inline style that sets the custom properties of a cell padding.
 *
 * @param value - A cell padding.
 * @returns The declarations, or an empty string for no padding.
 */
export function cellPaddingStyle(value: unknown): string {
  const padding = normalizeCellPadding(value)

  if (!padding) {
    return ''
  }

  return SIDES.filter(side => padding[side] !== undefined)
    .map(side => `${CELL_PADDING_PROPERTIES[side]}: ${padding[side]}px`)
    .join('; ')
}

// Read from the attribute, since `element.style` does not list custom properties in every
// environment. Only pixel values are read: the attribute stores pixels.
function parseCellPadding(element: HTMLElement): CellPadding | null {
  const style = element.getAttribute('style') ?? ''
  const padding: Record<string, number> = {}

  SIDES.forEach(side => {
    const match = new RegExp(`${CELL_PADDING_PROPERTIES[side]}\\s*:\\s*([\\d.]+)px`, 'i').exec(
      style,
    )

    if (match) {
      padding[side] = Number(match[1])
    }
  })

  return normalizeCellPadding(padding)
}

/**
 * Creates the attribute for a cell padding.
 *
 * @param rendered - Whether the attribute renders itself as an inline style. The table's
 *   attribute does not, because the table builds its `style` itself.
 */
export function createCellPaddingAttribute(rendered: boolean): Attribute {
  return {
    default: null,
    parseHTML: parseCellPadding,
    ...(rendered
      ? {
          renderHTML: (attributes: Record<string, unknown>) => {
            const style = cellPaddingStyle(attributes.padding)

            return style ? { style } : {}
          },
        }
      : { rendered: false }),
  }
}
