// Parsing, validating, merging and rendering a borders attribute, shared by the table's and
// the cell's, which differ only in their sides and custom properties.
import type { Attribute } from '@tiptap/core'

type Properties = Record<string, string>

type Borders<P extends Properties> = Partial<Record<keyof P, string>>

/**
 * A change to borders, per side: a string sets the side, `null` removes it, and a side left
 * out stays as it is.
 */
export type BordersChange<B> = { [K in keyof B]?: string | null }

// A border shorthand in an inline style: no `;`, quotes or braces that could end the
// declaration and start another.
const BORDER = /^[\w\s#%().,+/-]+$/

function normalizeBorder(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null
  }

  const border = value.trim().replace(/\s+/g, ' ')

  return border && BORDER.test(border) ? border : null
}

/**
 * Normalizes unknown input into borders: the sides with a valid border shorthand.
 *
 * @param value - Potential borders.
 * @param properties - The custom property of each side, which names the sides.
 * @returns Borders with at least one side, or `null`.
 */
export function normalizeBorders<P extends Properties>(
  value: unknown,
  properties: P,
): Borders<P> | null {
  if (!value || typeof value !== 'object') {
    return null
  }

  const borders: Borders<P> = {}

  ;(Object.keys(properties) as Array<keyof P>).forEach(side => {
    const border = normalizeBorder((value as Record<keyof P, unknown>)[side])

    if (border) {
      borders[side] = border
    }
  })

  return Object.keys(borders).length ? borders : null
}

/**
 * Applies a change to borders, side by side.
 *
 * @param current - The borders before the change.
 * @param change - The sides to change, or `null` to remove all borders.
 * @param properties - The custom property of each side, which names the sides.
 * @returns The borders after the change, or `null` when no side is left.
 */
export function mergeBorders<P extends Properties>(
  current: unknown,
  change: BordersChange<Borders<P>> | null,
  properties: P,
): Borders<P> | null {
  if (!change) {
    return null
  }

  const merged: Record<keyof P, unknown> = { ...normalizeBorders(current, properties) }

  ;(Object.keys(properties) as Array<keyof P>).forEach(side => {
    if (change[side] === null) {
      delete merged[side]
    } else if (change[side] !== undefined) {
      merged[side] = change[side]
    }
  })

  return normalizeBorders(merged, properties)
}

/**
 * The inline style that sets the custom properties of borders.
 *
 * @param value - Borders.
 * @param properties - The custom property of each side.
 * @returns The declarations, or an empty string for no borders.
 */
export function bordersStyle(value: unknown, properties: Properties): string {
  const borders = normalizeBorders(value, properties)

  if (!borders) {
    return ''
  }

  return Object.keys(properties)
    .filter(side => borders[side] !== undefined)
    .map(side => `${properties[side]}: ${borders[side]}`)
    .join('; ')
}

// Read from the attribute, since `element.style` does not list custom properties in every
// environment. A property name only matches at the start of a declaration, so
// `--tt-table-border-top` does not match inside `--x-tt-table-border-top`.
function parseBorders(element: HTMLElement, properties: Properties) {
  const style = element.getAttribute('style') ?? ''
  const borders: Record<string, string> = {}

  Object.keys(properties).forEach(side => {
    const match = new RegExp(`(?:^|;)\\s*${properties[side]}\\s*:\\s*([^;]+)`, 'i').exec(style)

    if (match) {
      borders[side] = match[1]
    }
  })

  return normalizeBorders(borders, properties)
}

/**
 * Creates a borders attribute.
 *
 * @param properties - The custom property of each side.
 * @param rendered - Whether the attribute renders itself as an inline style. The table's
 *   attribute does not, because the table builds its `style` itself.
 */
export function createBordersAttribute(properties: Properties, rendered: boolean): Attribute {
  return {
    default: null,
    parseHTML: element => parseBorders(element, properties),
    ...(rendered
      ? {
          renderHTML: (attributes: Record<string, unknown>) => {
            const style = bordersStyle(attributes.borders, properties)

            return style ? { style } : {}
          },
        }
      : { rendered: false }),
  }
}
