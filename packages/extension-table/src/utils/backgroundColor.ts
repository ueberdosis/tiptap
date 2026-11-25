// Parsing and rendering one attribute, so both stay in one file.
import { type Attribute, isValidCSSStyleValue } from '@tiptap/core'

/**
 * Reads a cell's background color from its `background-color` style, then from
 * `data-tt-background-color`.
 *
 * @param element - The table cell or header element
 * @returns The CSS color, or null
 */
function parseBackgroundColor(element: HTMLElement): string | null {
  // Read from the attribute, not `element.style`, which a browser turns into `rgb(...)`.
  const style = /(?:^|;)\s*background-color\s*:\s*([^;]+)/i.exec(
    element.getAttribute('style') ?? '',
  )
  const color = style?.[1] ?? element.getAttribute('data-tt-background-color')

  return isValidCSSStyleValue(color) ? color.trim() : null
}

/**
 * Create the `backgroundColor` attribute of a table cell or header
 *
 * @returns A Tiptap Attribute definition that parses and renders a CSS color, or null for none
 */
export function createBackgroundColorAttribute(): Attribute {
  return {
    default: null,
    parseHTML: parseBackgroundColor,
    renderHTML: (attributes: { backgroundColor?: unknown }) => {
      if (!isValidCSSStyleValue(attributes.backgroundColor)) {
        return {}
      }

      return { style: `background-color: ${attributes.backgroundColor}` }
    },
  }
}
