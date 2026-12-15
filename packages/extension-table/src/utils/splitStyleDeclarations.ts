/**
 * Splits an inline style at the semicolons that are not inside quotes or parentheses, such as
 * in `url("a;b")`, and not escaped with a backslash, such as in `"a\";b"`. Each declaration
 * keeps its text as it was, so joining them with `;` gives the style back.
 *
 * @param style - The value of a `style` attribute.
 * @returns The declarations, empty ones included.
 */
export function splitStyleDeclarations(style: string): string[] {
  const declarations: string[] = []
  let current = ''
  let depth = 0
  let quote: string | null = null
  let escaped = false

  for (const char of style) {
    if (escaped) {
      escaped = false
    } else if (char === '\\') {
      escaped = true
    } else if (quote) {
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
