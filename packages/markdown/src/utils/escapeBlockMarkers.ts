import type { JSONContent } from '@tiptap/core'

const LEADING_MARKER = /^(\s*)(#{1,6}|[-+*]|\d{1,9}[.)]|>)(?=[ \t])/

/**
 * Escape a markdown block marker at the start of a line so the text stays text.
 * A line can start in the middle of a node, after a hard break for example.
 */
export function escapeBlockMarkers(text: string): string {
  const marker = LEADING_MARKER.exec(text)

  if (marker) {
    const [match, indent, token] = marker
    const isListNumber = token.endsWith('.') || token.endsWith(')')
    const escaped = isListNumber
      ? `${token.slice(0, -1)}\\${token.slice(-1)}`
      : `\\${token}`

    return `${indent}${escaped}${text.slice(match.length)}`
  }

  if (/^-{3,}\s*$/.test(text)) {
    return `\\${text}`
  }

  return text
}

/**
 * Whether the text node at `index` begins a line of the block it belongs to.
 * A hard break ends the previous line, so the next node starts a new one.
 */
export function startsLine(
  pieces: { node: JSONContent }[],
  index: number,
  parentNode?: JSONContent,
): boolean {
  if (parentNode?.type !== 'paragraph' && parentNode?.type !== 'heading') {
    return false
  }

  const previous = pieces[index - 1]?.node

  return !previous || previous.type === 'hardBreak'
}
