// Parsing, validating and rendering one attribute, so the three stay in one file.
import type { Attribute } from '@tiptap/core'

import { resolveStyleDeclaration } from '../utils/resolveStyleDeclaration.js'
import { roundPixels } from '../utils/roundPixels.js'
import { CELL_PADDING_PROPERTIES } from './cellPaddingProperties.js'

/**
 * The padding of table cells in pixels, per side. A side left out keeps the padding it
 * inherits: from the table for a cell, from the stylesheet for a table.
 */
export type CellPadding = { top?: number; right?: number; bottom?: number; left?: number }

const SIDES = ['top', 'right', 'bottom', 'left'] as const

// A size the HTML can store and read back. A huge one becomes `Infinity` when rounded.
function toPaddingSize(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return undefined
  }

  const size = roundPixels(value)

  return Number.isFinite(size) ? size : undefined
}

/**
 * Normalizes unknown input into a cell padding: the sides with a number of at least 0,
 * rounded to hundredths of a pixel. A side too large to stay finite once rounded is dropped.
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
    const size = toPaddingSize((value as Record<string, unknown>)[side])

    if (size !== undefined) {
      padding[side] = size
    }
  })

  return Object.keys(padding).length ? padding : null
}

/**
 * A change to a cell padding, per side: a number of at least 0 sets the side, `null`
 * removes it, and a side left out stays as it is. Any other value, or a number too large to
 * store, is ignored, so invalid input never removes a side.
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

      return
    }

    const size = toPaddingSize(change[side])

    if (size !== undefined) {
      merged[side] = size
    }
  })

  return normalizeCellPadding(merged)
}

/**
 * Whether a change leaves the stored padding as it is, whatever the order of its sides.
 *
 * Only a removal, `null` for the whole padding, removes a stored value with nothing valid in
 * it. Any other change that leaves nothing valid is ignored and keeps it.
 *
 * @param next - The padding after the change.
 * @param stored - The padding stored now.
 * @param removes - Whether the change removes the whole padding.
 */
export function isSameCellPadding(next: unknown, stored: unknown, removes: boolean): boolean {
  if (removes) {
    return stored === null
  }

  return JSON.stringify(normalizeCellPadding(next)) === JSON.stringify(normalizeCellPadding(stored))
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

// A CSS number in pixels, with an optional sign and exponent, as in `+4px` or `1e2px`.
const PIXELS = /^([+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?)px$/i

// Only pixel values are read: the attribute stores pixels. Like a browser, the declaration
// that wins counts, even when it is not in pixels.
function parseCellPadding(element: HTMLElement): CellPadding | null {
  const style = element.getAttribute('style') ?? ''
  const padding: Record<string, number> = {}

  SIDES.forEach(side => {
    const value = resolveStyleDeclaration(style, CELL_PADDING_PROPERTIES[side])
    const match = value ? PIXELS.exec(value) : null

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
