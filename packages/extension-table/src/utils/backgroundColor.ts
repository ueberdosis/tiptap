// Parsing and rendering one attribute, so both stay in one file.
import { type Attribute, isValidCSSStyleValue } from '@tiptap/core'

/**
 * Reads a cell's background color from its `background-color` style.
 *
 * @param element - The table cell or header element
 * @returns The CSS color, or null
 */
function parseBackgroundColor(element: HTMLElement): string | null {
  // Read from the attribute, not `element.style`, which a browser turns into `rgb(...)`.
  const declarations = (element.getAttribute('style') ?? '').matchAll(
    /(?:^|;)\s*background-color\s*:\s*([^;]+)/gi,
  )
  // The last declaration the browser accepts wins.
  const color = Array.from(declarations, match => match[1])
    .filter(isValidCSSStyleValue)
    .at(-1)

  return color?.trim() ?? null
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
