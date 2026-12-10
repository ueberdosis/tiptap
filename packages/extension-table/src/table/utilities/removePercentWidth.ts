// The values `parseTableWidth` reads as relative, not one such as `calc(100% - 2rem)`.
const isPercentWidth = (declaration: string) => {
  const match = /^\s*width\s*:(.*)$/i.exec(declaration)
  const value = match?.[1].replace(/!\s*important\s*$/i, '').trim() ?? ''

  return value.endsWith('%') && Number.isFinite(Number.parseFloat(value))
}

/**
 * Removes a percentage `width` from an inline style and keeps the other declarations. A table
 * that turns fixed drops it, or `parseHTML` would read the table as relative again.
 *
 * @param style - The inline style.
 * @returns The style without it, the same string when it has none, or `null` when nothing
 *   is left.
 */
export function removePercentWidth(style: string): string | null {
  const declarations = style.split(';')

  if (!declarations.some(isPercentWidth)) {
    return style
  }

  // Joined as they were, so a `;` inside a value, such as in a data URL, stays.
  const rest = declarations
    .filter(declaration => !isPercentWidth(declaration))
    .join(';')
    .replace(/^[\s;]+|[\s;]+$/g, '')

  return rest || null
}
