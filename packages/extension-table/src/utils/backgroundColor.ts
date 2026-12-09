// Parsing and rendering one attribute, so both stay in one file.
import type { Attribute } from '@tiptap/core'
import { isValidCSSStyleValue } from '@tiptap/core'

import type { StyleDeclaration } from './findStyleDeclaration.js'
import { findStyleDeclaration } from './findStyleDeclaration.js'

// The shorthand also sets the color, so a later `background` overrides `background-color`.
const BACKGROUND_PROPERTIES = ['background-color', 'background']

const COLOR_FUNCTION = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(.*\)$/i

/**
 * Reads a cell's background color from the `background-color` or `background` declaration
 * that wins in its `style`, like a browser renders it.
 *
 * @param element - The table cell or header element
 * @returns The CSS color, or null
 */
function parseBackgroundColor(element: HTMLElement): string | null {
  const style = element.getAttribute('style') ?? ''

  // The probe only chooses between declarations. A parser such as happy-dom's rejects valid
  // colors like `oklch()`, so a value it rejects is still kept when no other value is left.
  const declaration =
    findStyleDeclaration(style, BACKGROUND_PROPERTIES, candidate =>
      isAccepted(element, candidate),
    ) ??
    findStyleDeclaration(style, BACKGROUND_PROPERTIES, ({ value }) => isValidCSSStyleValue(value))

  if (!declaration) {
    return null
  }

  if (declaration.property === 'background-color') {
    return declaration.value
  }

  return findShorthandColor(element, declaration.value)
}

// Asks the CSS parser of the element's document, so `not-a-color` is skipped like in a browser.
function isAccepted(element: HTMLElement, { property, value }: StyleDeclaration): boolean {
  if (!isValidCSSStyleValue(value)) {
    return false
  }

  const probe = element.ownerDocument.createElement('div').style

  probe.setProperty(property, value)

  return probe.getPropertyValue(property) !== ''
}

// Keeps the color as written. A shorthand without a color resets it, so it returns null.
function findShorthandColor(element: HTMLElement, shorthand: string): string | null {
  const parts = splitShorthand(shorthand)

  // A parser outside a browser may not know a color function, so its shape is enough then.
  return (
    parts.findLast(part => isAccepted(element, { property: 'background-color', value: part })) ??
    parts.findLast(part => COLOR_FUNCTION.test(part)) ??
    null
  )
}

// Splits at spaces and commas outside parentheses, so `rgb(1, 2, 3)` stays one part.
function splitShorthand(shorthand: string): string[] {
  const parts: string[] = []
  let current = ''
  let depth = 0

  for (const char of shorthand) {
    if (char === '(') {
      depth += 1
    } else if (char === ')') {
      depth = Math.max(depth - 1, 0)
    } else if (depth === 0 && (char === ',' || /\s/.test(char))) {
      parts.push(current)
      current = ''
      continue
    }

    current += char
  }

  parts.push(current)

  return parts.filter(Boolean)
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
