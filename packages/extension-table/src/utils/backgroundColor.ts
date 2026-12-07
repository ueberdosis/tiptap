// Parsing and rendering one attribute, so both stay in one file.
import type { Attribute } from '@tiptap/core'
import { isValidCSSStyleValue } from '@tiptap/core'

import { resolveStyleDeclaration } from './resolveStyleDeclaration.js'

/**
 * Reads a cell's background color from the `background-color` declaration that wins in its
 * `style`, like a browser renders it.
 *
 * @param element - The table cell or header element
 * @returns The CSS color, or null
 */
function parseBackgroundColor(element: HTMLElement): string | null {
  return resolveStyleDeclaration(element.getAttribute('style') ?? '', 'background-color', value =>
    isBackgroundColor(element, value),
  )
}

// Asks the CSS parser of the element's document, so `not-a-color` is skipped like in a browser.
function isBackgroundColor(element: HTMLElement, value: string): boolean {
  if (!isValidCSSStyleValue(value)) {
    return false
  }

  const probe = element.ownerDocument.createElement('div').style

  probe.setProperty('background-color', value)

  return probe.getPropertyValue('background-color') !== ''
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
