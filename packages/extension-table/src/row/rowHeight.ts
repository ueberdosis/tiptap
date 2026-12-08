// Parsing, validating and rendering one attribute, so the three stay in one file.
import type { Attribute } from '@tiptap/core'

import { roundPixels } from '../utils/roundPixels.js'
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

// Word and Google Docs write row heights in points or centimeters. A CSS inch is 96 pixels.
const PIXELS_PER_UNIT: Record<string, number> = {
  px: 1,
  pt: 96 / 72,
  in: 96,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
}

// Word writes an exact height as `mso-height-rule: exactly`. A browser drops `mso-*` from
// `element.style`, so it is read from the raw `style` attribute.
const WORD_EXACT_RULE = /(?:^|;)\s*mso-height-rule\s*:\s*exactly\s*(?:;|$)/i

// Heights are rounded when parsed and when rendered, so a rendered height reads back as the
// same height. One that rounds to 0 is no height on both sides.
function toHeight(value: number): number | null {
  const rounded = roundPixels(value)

  return Number.isFinite(rounded) && rounded > 0 ? rounded : null
}

/**
 * Normalizes unknown input into a valid row height, rounded to hundredths of a pixel.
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

  const pixels = typeof height === 'number' ? toHeight(height) : null

  if ((rule === 'atLeast' || rule === 'exact') && pixels !== null) {
    return { rule, value: pixels }
  }

  return null
}

// A number such as `12`, `1.5` or `.5`. Each part matches one way only, so a long run of
// digits cannot make the pattern backtrack.
const NUMBER = /^(?:\d+(?:\.\d+)?|\.\d+)$/

function parsePixels(length: string): number | null {
  const lower = length.toLowerCase()
  const unit = Object.keys(PIXELS_PER_UNIT).find(name => lower.endsWith(name))
  const number = unit ? lower.slice(0, -unit.length) : lower

  if (!NUMBER.test(number)) {
    return null
  }

  return toHeight(parseFloat(number) * PIXELS_PER_UNIT[unit ?? 'px'])
}

/**
 * Reads a row height from a `<tr>`: the rule from `data-tt-height-rule` or Word's
 * `mso-height-rule`, the height from the `height` style or attribute. A height without a
 * rule is a minimum, as it is in CSS.
 */
function parseRowHeight(element: HTMLElement): RowHeight | null {
  const wordRule = WORD_EXACT_RULE.test(element.getAttribute('style') ?? '') ? 'exact' : null
  const rule = element.getAttribute('data-tt-height-rule') ?? wordRule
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
function renderRowHeight(attributes: { rowHeight?: unknown }): Record<string, string> {
  const height = normalizeRowHeight(attributes.rowHeight)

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
 * Creates the `rowHeight` attribute of a table row.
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
