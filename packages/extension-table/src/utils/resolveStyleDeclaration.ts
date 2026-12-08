const IMPORTANT = /\s*!\s*important\s*$/i

/**
 * Reads the value of one property from an inline `style` attribute the way a browser applies
 * it: a declaration marked `!important` beats one that is not, a later declaration beats an
 * earlier one, and a declaration whose value `isValid` rejects is skipped. A custom property
 * accepts an empty value, which wins like any other and sets nothing.
 *
 * Parsers read the `style` attribute rather than `element.style`, because a browser turns a
 * color into `rgb(...)` there, and not every environment lists custom properties in it.
 *
 * It is not a full CSS parser. A `;` after an escaped quote or inside a comment still ends a
 * declaration.
 *
 * @param style - The value of a `style` attribute.
 * @param property - The property, such as `background-color` or `--tt-table-cell-padding-top`.
 * @param isValid - Whether the property accepts a value. Accepts any value that is not empty
 *   by default.
 * @returns The winning value, without `!important`, or null when no declaration is valid or
 *   the winning one is empty.
 * @example
 * resolveStyleDeclaration('color: red !important; color: blue', 'color') // 'red'
 */
export function resolveStyleDeclaration(
  style: string,
  property: string,
  isValid: (value: string) => boolean = () => true,
): string | null {
  // Custom property names are case-sensitive, other property names are not.
  const isCustom = property.startsWith('--')
  const wanted = isCustom ? property : property.toLowerCase()
  let winner: { value: string; important: boolean } | null = null

  for (const declaration of splitDeclarations(style)) {
    const colon = declaration.indexOf(':')
    const name = declaration.slice(0, Math.max(colon, 0)).trim()

    if (colon === -1 || (isCustom ? name : name.toLowerCase()) !== wanted) {
      continue
    }

    const raw = declaration.slice(colon + 1)
    const important = IMPORTANT.test(raw)
    const value = raw.replace(IMPORTANT, '').trim()

    const accepted = value ? isValid(value) : isCustom

    if (accepted && (important || !winner?.important)) {
      winner = { value, important }
    }
  }

  return winner?.value || null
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
