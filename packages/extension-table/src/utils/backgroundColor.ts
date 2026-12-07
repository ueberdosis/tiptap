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
  const style = element.getAttribute('style') ?? ''

  // The probe only chooses between declarations. A parser such as happy-dom's rejects valid
  // colors like `oklch()`, so a value it rejects is still kept when no other value is left.
  return (
    resolveStyleDeclaration(style, 'background-color', value => isColor(element, value)) ??
    resolveStyleDeclaration(style, 'background-color', isValidCSSStyleValue)
  )
}

// Asks the CSS parser of the element's document, so `not-a-color` is skipped like in a browser.
function isColor(element: HTMLElement, value: string): boolean {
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
