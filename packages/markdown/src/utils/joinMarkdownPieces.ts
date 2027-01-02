import type { JSONContent } from '@tiptap/core'
import { escapeBlockMarkers } from './escapeBlockMarkers.js'

export function joinMarkdownPieces(
  rendered: string[],
  pieces: { node: JSONContent; index: number }[],
  parentNode: JSONContent | undefined,
  separator: string,
  isCode: (node: JSONContent) => boolean,
): string {
  if (separator) {
    // Whitespace split from a mark still belongs to the same original node.
    const byNode = new Map<number, string>()
    rendered.forEach((value, i) => {
      const { index } = pieces[i]
      byNode.set(index, (byNode.get(index) ?? '') + value)
    })
    return Array.from(byNode.values()).join(separator)
  }

  if (parentNode?.type !== 'paragraph' && parentNode?.type !== 'heading') {
    return rendered.join('')
  }

  // Marks without delimiters can split a marker across several text nodes.
  let position: 'start' | 'afterBreak' | 'middle' = 'start'
  let run = ''
  let output = ''
  rendered.forEach((value, index) => {
    if (!value) {
      return
    }

    const { node } = pieces[index]
    if (node.type === 'text' && !isCode(node)) {
      run += value
      return
    }

    output += escapeBlockMarkers(run, position) + value
    run = ''
    position = node.type === 'hardBreak' ? 'afterBreak' : 'middle'
  })
  return output + escapeBlockMarkers(run, position)
}
