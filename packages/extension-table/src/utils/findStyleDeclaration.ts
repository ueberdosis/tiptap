const IMPORTANT = /\s*!\s*important\s*$/i

/**
 * One declaration of an inline `style` attribute.
 */
export interface StyleDeclaration {
  /** The property as given to `findStyleDeclaration`, such as `background-color`. */
  property: string
  /** The value without `!important`. Empty for a custom property set to nothing. */
  value: string
}

/**
 * Finds the declaration a browser applies among several properties of an inline `style`
 * attribute, such as `background-color` and the `background` shorthand that also sets it. A
 * declaration marked `!important` beats one that is not, a later declaration beats an earlier
 * one, and a declaration that `isValid` rejects is skipped. A custom property accepts an empty
 * value.
 *
 * It is not a full CSS parser. A `;` after an escaped quote or inside a comment still ends a
 * declaration.
 *
 * @param style - The value of a `style` attribute.
 * @param properties - The properties that compete, such as `['background-color', 'background']`.
 * @param isValid - Whether a declaration with a value that is not empty is applied.
 * @returns The winning declaration, or null when no declaration is valid.
 * @example
 * findStyleDeclaration('background-color: red; background: blue', ['background-color', 'background'])
 * // { property: 'background', value: 'blue' }
 */
export function findStyleDeclaration(
  style: string,
  properties: readonly string[],
  isValid: (declaration: StyleDeclaration) => boolean = () => true,
): StyleDeclaration | null {
  let winner: (StyleDeclaration & { important: boolean }) | null = null

  for (const declaration of splitDeclarations(style)) {
    const colon = declaration.indexOf(':')

    if (colon === -1) {
      continue
    }

    const property = matchProperty(declaration.slice(0, colon).trim(), properties)

    if (!property) {
      continue
    }

    const raw = declaration.slice(colon + 1)
    const important = IMPORTANT.test(raw)
    const value = raw.replace(IMPORTANT, '').trim()
    const accepted = value ? isValid({ property, value }) : property.startsWith('--')

    if (accepted && (important || !winner?.important)) {
      winner = { property, value, important }
    }
  }

  return winner && { property: winner.property, value: winner.value }
}

// Custom property names are case-sensitive, other property names are not.
function matchProperty(name: string, properties: readonly string[]): string | undefined {
  return properties.find(property =>
    property.startsWith('--') ? name === property : name.toLowerCase() === property.toLowerCase(),
  )
}

// Splits at semicolons that are not inside quotes or parentheses, such as in `url("a;b")`.
function splitDeclarations(style: string): string[] {
  const declarations: string[] = []
  let current = ''
  let depth = 0
  let quote: string | null = null

  for (const char of style) {
    if (quote) {
      quote = char === quote ? null : quote
    } else if (char === '"' || char === "'") {
      quote = char
    } else if (char === '(') {
      depth += 1
    } else if (char === ')') {
      depth = Math.max(depth - 1, 0)
    } else if (char === ';' && depth === 0) {
      declarations.push(current)
      current = ''
      continue
    }

    current += char
  }

  declarations.push(current)

  return declarations
}
