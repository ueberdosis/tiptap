// Parsing, validating and rendering one attribute, so the three stay in one file.
import type { Attribute } from '@tiptap/core'

/**
 * Where a cell's content sits in the height of its row, as Word's `w:vAlign` has it.
 */
export type TableCellVerticalAlign = 'top' | 'middle' | 'bottom'

const VERTICAL_ALIGNS: readonly TableCellVerticalAlign[] = ['top', 'middle', 'bottom']

/**
 * Normalizes unknown input into a supported vertical alignment. `center`, Word's name for
 * the middle, counts as `middle`.
 *
 * @param value - A potential vertical alignment.
 * @returns A valid `TableCellVerticalAlign`, or `null`.
 */
export function normalizeTableCellVerticalAlign(value: unknown): TableCellVerticalAlign | null {
  const align = typeof value === 'string' ? value.trim().toLowerCase() : null
  const name = align === 'center' ? 'middle' : align

  return VERTICAL_ALIGNS.find(verticalAlign => verticalAlign === name) ?? null
}

// The inline style first, then the `valign` attribute that older HTML and Word's clipboard
// use. A style such as `baseline` has no cell equivalent, so `valign` still counts then.
function parseVerticalAlign(element: HTMLElement): TableCellVerticalAlign | null {
  return (
    normalizeTableCellVerticalAlign(element.style.verticalAlign) ??
    normalizeTableCellVerticalAlign(element.getAttribute('valign'))
  )
}

/**
 * Creates the `verticalAlign` attribute of a table cell or header.
 *
 * @returns A Tiptap Attribute that parses and renders `vertical-align`, or `null` for none.
 */
export function createVerticalAlignAttribute(): Attribute {
  return {
    default: null,
    parseHTML: parseVerticalAlign,
    renderHTML: (attributes: { verticalAlign?: unknown }) => {
      const verticalAlign = normalizeTableCellVerticalAlign(attributes.verticalAlign)

      return verticalAlign ? { style: `vertical-align: ${verticalAlign}` } : {}
    },
  }
}
