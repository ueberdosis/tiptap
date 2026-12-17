import type { JSONContent } from '@tiptap/core'

const LEADING_MARKER = /^( {0,3})(#{1,6}|[-+*]|\d{1,9}[.)]|>)(?=[ \t]|$)/
const THEMATIC_BREAK = /^( {0,3})(-{3,})[ \t]*$/

/**
 * Escape a markdown block marker at the start of a line so the text stays text.
 * A line can start in the middle of a node, after a hard break for example.
 */
export function escapeBlockMarkers(text: string): string {
  const marker = LEADING_MARKER.exec(text)

  if (marker) {
    const [match, indent, token] = marker
    const isListNumber = token.endsWith('.') || token.endsWith(')')
    const escaped = isListNumber ? `${token.slice(0, -1)}\\${token.slice(-1)}` : `\\${token}`

    return `${indent}${escaped}${text.slice(match.length)}`
  }

  // The leading indentation of up to three spaces is allowed for a thematic
  // break too, so the backslash goes before the first hyphen.
  const rule = THEMATIC_BREAK.exec(text)

  if (rule) {
    return `${rule[1]}\\${rule[2]}${text.slice(rule[1].length + rule[2].length)}`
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

  let indentation = indentationWidth(pieces[index]?.node.text)

  for (let i = index - 1; i >= 0; i--) {
    const previous = pieces[i]?.node

    if (!previous) {
      break
    }

    if (previous.type === 'hardBreak') {
      break
    }

    // expelMarkWhitespace() splits the space before a marker into its own piece,
    // so a whitespace-only node does not mean the line has already started.
    if (previous.type === 'text' && !previous.text?.trim()) {
      indentation += indentationWidth(previous.text)
      continue
    }

    return false
  }

  return indentation <= 3
}

function indentationWidth(text: string | undefined): number {
  let width = 0

  for (const char of text ?? '') {
    if (char === ' ') {
      width += 1
    } else if (char === '\t') {
      // A tab counts as four columns; the result only decides whether the line is code.
      width += 4
    } else {
      break
    }
  }

  return width
}
