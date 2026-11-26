// Parsing, validating and rendering one attribute, so the three stay in one file.
import type { Attribute } from '@tiptap/core'

import { ROW_EXACT_HEIGHT_PROPERTY } from './rowHeightProperties.js'

/**
 * The height of a table row, as Word's `w:hRule` has it.
 *
 * - `auto`: as tall as the content.
 * - `atLeast`: at least `value` pixels, taller when the content needs it.
 * - `exact`: exactly `value` pixels. Content that does not fit is clipped when the cells
 *   have `clipToRowHeight` turned on.
 */
export type RowHeight = { rule: 'auto' } | { rule: 'atLeast' | 'exact'; value: number }

// Word and Google Docs write row heights in points.
const PIXELS_PER_POINT = 4 / 3

/**
 * Normalizes unknown input into a valid row height.
 *
 * @param value - A potential row height.
 * @returns A valid `RowHeight`, or `null`.
 */
export function normalizeRowHeight(value: unknown): RowHeight | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const { rule, value: height } = value as { rule?: unknown; value?: unknown }

  if (rule === 'auto') {
    return { rule }
  }

  if ((rule === 'atLeast' || rule === 'exact') && typeof height === 'number' && height > 0) {
    return { rule, value: height }
  }

  return null
}

function parsePixels(length: string): number | null {
  const match = /^(\d+(?:\.\d+)?)(px|pt)?$/i.exec(length)

  if (!match) {
    return null
  }

  const value = parseFloat(match[1]) * (match[2]?.toLowerCase() === 'pt' ? PIXELS_PER_POINT : 1)

  return value > 0 ? Math.round(value * 100) / 100 : null
}

/**
 * Reads a row height from a `<tr>`: the rule from `data-tt-height-rule`, the height from the
 * `height` style or attribute. A height without a rule is a minimum, as it is in CSS.
 */
function parseRowHeight(element: HTMLElement): RowHeight | null {
  const rule = element.getAttribute('data-tt-height-rule')
  const height = (element.style.height || element.getAttribute('height') || '').trim()

  if (rule === 'auto' || height === 'auto') {
    return { rule: 'auto' }
  }

  const value = parsePixels(height)

  if (value === null) {
    return null
  }

  return { rule: rule === 'exact' ? 'exact' : 'atLeast', value }
}

// A row's own height always sets the exact height property. `none` is not a length, so a
// row that is at least or auto is never clipped, also not by a table style's exact height.
function renderRowHeight(attributes: { height?: unknown }): Record<string, string> {
  const height = normalizeRowHeight(attributes.height)

  if (!height) {
    return {}
  }

  if (height.rule === 'auto') {
    return {
      'data-tt-height-rule': 'auto',
      style: `height: auto; ${ROW_EXACT_HEIGHT_PROPERTY}: none`,
    }
  }

  const exactHeight = height.rule === 'exact' ? `${height.value}px` : 'none'

  return {
    'data-tt-height-rule': height.rule,
    style: `height: ${height.value}px; ${ROW_EXACT_HEIGHT_PROPERTY}: ${exactHeight}`,
  }
}

/**
 * Creates the `height` attribute of a table row.
 *
 * @returns A Tiptap attribute definition that parses and renders a `RowHeight`.
 */
export function createRowHeightAttribute(): Attribute {
  return {
    default: null,
    parseHTML: parseRowHeight,
    renderHTML: renderRowHeight,
  }
}
