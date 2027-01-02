import type { MarkdownToken } from '@tiptap/core'

// Only lines that start inside a code span keep their leading whitespace.
export function getCodeSpanLines(
  tokens: MarkdownToken[] = [],
  line = 0,
  lines = new Set<number>(),
) {
  for (const token of tokens) {
    const breaks = token.raw?.match(/\n/g)?.length ?? 0
    if (token.type === 'codespan') {
      for (let offset = 1; offset <= breaks; offset += 1) {
        lines.add(line + offset)
      }
    } else if (breaks && token.tokens) {
      getCodeSpanLines(token.tokens, line, lines)
    }
    line += breaks
  }
  return lines
}
