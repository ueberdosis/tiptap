import type { JSONContent } from '@tiptap/core'

export function getLineStart(
  pieces: { node: JSONContent }[],
  index: number,
  parentNode?: JSONContent,
): 'start' | 'afterBreak' | undefined {
  if (parentNode?.type !== 'paragraph' && parentNode?.type !== 'heading') {
    return undefined
  }

  let indentation = leadingIndentation(pieces[index].node.text ?? '')
  for (let i = index - 1; i >= 0 && indentation < 4; i--) {
    const previous = pieces[i].node
    if (previous.type === 'hardBreak') {
      return 'afterBreak'
    }

    const spaces = precedingIndentation(previous)
    if (!spaces) {
      return undefined
    }
    indentation += spaces[2].length
    if (spaces[1] === '\n') {
      return indentation < 4 ? 'afterBreak' : undefined
    }
  }

  return indentation < 4 ? 'start' : undefined
}

function leadingIndentation(text: string): number {
  let indentation = 0
  while (indentation < 4 && text[indentation] === ' ') {
    indentation += 1
  }
  return text[indentation] === '\t' ? 4 : indentation
}

function precedingIndentation(node: JSONContent) {
  if (node.type !== 'text' || !node.text) {
    return null
  }
  return /(^|\n)( {0,3})$/.exec(node.text.slice(-4))
}
