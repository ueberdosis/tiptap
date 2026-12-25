import type { Node } from 'prosemirror-model'

const textblocksOf = (doc: Node) => {
  const blocks: { node: Node; start: number }[] = []
  doc.descendants((node, pos) => {
    if (!node.isTextblock) return true
    blocks.push({ node, start: pos + 1 })
    return false
  })
  return blocks
}

/** Finds the caret's line again after it was nested, lifted or re-wrapped. Null when unsure. */
export const findSameTextblockPosition = (
  oldDoc: Node,
  newDoc: Node,
  pos: number,
): number | null => {
  const $pos = oldDoc.resolve(pos)
  if (!$pos.parent.isTextblock) return null

  const before = textblocksOf(oldDoc)
  const after = textblocksOf(newDoc)
  if (before.length !== after.length) return null

  const index = before.findIndex(block => block.start === $pos.start())
  // A textblock inside another textblock, as in an inline footnote, is not collected.
  if (index < 0) return null
  const isSame = (block: (typeof before)[number], i: number) => block.node.eq(after[i].node)
  // The line keeps its place only when all lines above it, or all lines below it, are unchanged.
  const unchangedAbove = before.slice(0, index + 1).every(isSame)
  const unchangedBelow = before.slice(index).every((block, i) => isSame(block, index + i))

  return unchangedAbove || unchangedBelow ? after[index].start + $pos.parentOffset : null
}
