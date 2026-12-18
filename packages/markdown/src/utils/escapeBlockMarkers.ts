const LEADING_MARKER = /^( {0,3})(#{1,6}|[-+*]|\d{1,9}[.)]|>)(?=[ \t]|$)/
const THEMATIC_BREAK = /^( {0,3})(?:-[ \t]*){3,}$/
const SETEXT_UNDERLINE = /^( {0,3})(?:-+|=+)[ \t]*$/

/**
 * Escape a markdown block marker at the start of a line so the text stays text.
 * A line can start in the middle of a node, after a hard break for example.
 */
export function escapeBlockMarkers(text: string, afterBreak = false): string {
  const marker = LEADING_MARKER.exec(text)

  if (marker) {
    const [match, indent, token] = marker
    const isListNumber = token.endsWith('.') || token.endsWith(')')
    const escaped = isListNumber ? `${token.slice(0, -1)}\\${token.slice(-1)}` : `\\${token}`

    return `${indent}${escaped}${text.slice(match.length)}`
  }

  const rule = THEMATIC_BREAK.exec(text) ?? (afterBreak ? SETEXT_UNDERLINE.exec(text) : null)

  if (rule) {
    return `${rule[1]}\\${text.slice(rule[1].length)}`
  }

  return text
}
