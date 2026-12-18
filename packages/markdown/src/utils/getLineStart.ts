import type { JSONContent } from '@tiptap/core'

export function getLineStart(
  pieces: { node: JSONContent }[],
  index: number,
  parentNode?: JSONContent,
): 'start' | 'afterBreak' | undefined {
  if (parentNode?.type !== 'paragraph' && parentNode?.type !== 'heading') {
    return undefined
  }

  // Four spaces or a tab before the marker starts indented code.
  const text = pieces[index].node.text ?? ''
  let indentation = 0
  while (indentation < 4 && text[indentation] === ' ') {
    indentation += 1
  }

  if (text[indentation] === '\t') {
    return undefined
  }

  for (let i = index - 1; i >= 0 && indentation < 4; i--) {
    const previous = pieces[i].node
    if (previous.type === 'hardBreak') {
      return 'afterBreak'
    }

    // Mark boundaries can leave the leading spaces in separate pieces.
    if (previous.type !== 'text' || !previous.text || !/^ {1,3}$/.test(previous.text)) {
      return undefined
    }
    indentation += previous.text.length
  }

  return indentation < 4 ? 'start' : undefined
}
