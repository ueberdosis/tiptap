import { isCssColor } from './isCssColor.js'

const LINE_STYLES = new Set([
  'none',
  'hidden',
  'dotted',
  'dashed',
  'solid',
  'double',
  'groove',
  'ridge',
  'inset',
  'outset',
])

const LINE_WIDTHS = new Set(['thin', 'medium', 'thick'])

const WIDE_KEYWORDS = new Set(['initial', 'inherit', 'unset', 'revert', 'revert-layer'])

// The length units of CSS Values 4.
const UNITS = [
  'px',
  'cm',
  'mm',
  'q',
  'in',
  'pt',
  'pc',
  'em',
  'rem',
  'ex',
  'rex',
  'cap',
  'rcap',
  'ch',
  'rch',
  'ic',
  'ric',
  'lh',
  'rlh',
  'vw',
  'svw',
  'lvw',
  'dvw',
  'vh',
  'svh',
  'lvh',
  'dvh',
  'vi',
  'svi',
  'lvi',
  'dvi',
  'vb',
  'svb',
  'lvb',
  'dvb',
  'vmin',
  'svmin',
  'lvmin',
  'dvmin',
  'vmax',
  'svmax',
  'lvmax',
  'dvmax',
  'cqw',
  'cqh',
  'cqi',
  'cqb',
  'cqmin',
  'cqmax',
]

// A length such as `1px`, `0.5em`, `1e0px` or `0`. Each part matches one way only, so it
// cannot backtrack.
const LENGTH = new RegExp(
  `^(?:(?:\\d+(?:\\.\\d+)?|\\.\\d+)(?:e[+-]?\\d+)?(?:${UNITS.join('|')})|0)$`,
  'i',
)

// A width computed by a math function.
const MATH = /^(?:calc|min|max|clamp)\(.*\)$/i
const VAR = /^var\(.*\)$/i

// Splits at spaces outside parentheses, so `rgb(0, 0, 0)` stays one part.
function splitParts(value: string): string[] {
  const parts: string[] = []
  let current = ''
  let depth = 0

  for (const char of value) {
    depth += char === '(' ? 1 : char === ')' ? -1 : 0

    if (char === ' ' && depth === 0) {
      if (current) {
        parts.push(current)
      }

      current = ''
    } else {
      current += char
    }
  }

  return current ? [...parts, current] : parts
}

/**
 * Whether a value is a CSS `border` shorthand: a width, a line style and a color, each at
 * most once and in any order, or one of the CSS-wide keywords. A `var()` can stand for any
 * of them. It reads the value as text, so a browser and a server agree on it.
 *
 * @param value - A trimmed value with single spaces.
 * @returns Whether it is a border shorthand.
 * @example isBorderShorthand('1px solid oklch(70% 0.1 200)') // true
 * @example isBorderShorthand('banana') // false
 */
export function isBorderShorthand(value: string): boolean {
  const parts = splitParts(value)

  if (parts.length === 1 && WIDE_KEYWORDS.has(parts[0].toLowerCase())) {
    return true
  }

  const seen = new Set<string>()

  return (
    parts.length > 0 &&
    parts.every(part => {
      if (VAR.test(part)) {
        return true
      }

      const lower = part.toLowerCase()
      let kind: string | null = null

      if (LINE_STYLES.has(lower)) {
        kind = 'style'
      } else if (LINE_WIDTHS.has(lower) || LENGTH.test(part) || MATH.test(part)) {
        kind = 'width'
      } else if (isCssColor(part)) {
        kind = 'color'
      }

      if (!kind || seen.has(kind)) {
        return false
      }

      seen.add(kind)

      return true
    })
  )
}
