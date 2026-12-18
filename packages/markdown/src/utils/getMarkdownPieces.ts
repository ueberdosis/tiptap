import type { JSONContent } from '@tiptap/core'
import { expelMarkWhitespace } from './expelMarkWhitespace.js'

function isPlainText(node: JSONContent) {
  return node.type === 'text' && !node.marks?.length
}

export function getMarkdownPieces(
  nodes: JSONContent[],
  parentNode: JSONContent | undefined,
  separator: string,
) {
  const pieces = expelMarkWhitespace(nodes)
  const parentType = parentNode?.type
  if (separator || (parentType !== 'paragraph' && parentType !== 'heading')) {
    return pieces
  }

  // A block marker can span several adjacent text nodes.
  const merged: typeof pieces = []
  for (const piece of pieces) {
    const previous = merged.at(-1)
    if (previous && isPlainText(previous.node) && isPlainText(piece.node)) {
      previous.node = {
        ...previous.node,
        text: (previous.node.text ?? '') + (piece.node.text ?? ''),
      }
    } else {
      merged.push(piece)
    }
  }
  return merged
}
