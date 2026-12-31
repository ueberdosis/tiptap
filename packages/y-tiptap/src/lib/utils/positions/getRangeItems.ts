import type { ResolvedPos } from 'prosemirror-model'
import type { Selection } from 'prosemirror-state'
import * as Y from 'yjs'
import type { ProsemirrorBinding } from '../binding/ProsemirrorBinding.js'

/** Counts the siblings before a position's ancestor without text, like its Yjs element siblings. */
const getElementIndex = ($pos: ResolvedPos, depth: number): number => {
  const index = $pos.index(depth)
  const parent = $pos.node(depth)

  if (!parent.inlineContent) return index

  let elementIndex = 0

  parent.forEach((child, _, childIndex) => {
    if (childIndex < index && !child.isText) elementIndex++
  })

  return elementIndex
}

/** Finds the Yjs items of the blocks that contain the ranges of a selection, such as table cells. */
export const getRangeItems = ({ ranges }: Selection, binding: ProsemirrorBinding): Set<Y.Item> => {
  // The bookmark already tracks a single range
  if (ranges.length < 2) return new Set()

  const childrenByStart = new Map<number, Y.XmlFragment[]>()

  const getBlock = ($pos: ResolvedPos, depth: number): Y.XmlFragment => {
    if (depth === 0) return binding.type

    const start = $pos.start(depth - 1)
    let children = childrenByStart.get(start)

    if (!children) {
      children = getBlock($pos, depth - 1)
        .toArray()
        .filter(child => child instanceof Y.XmlFragment)
      childrenByStart.set(start, children)
    }

    return children[getElementIndex($pos, depth - 1)]
  }

  const blocks = ranges
    .map(({ $from }) => $from)
    .filter($from => $from.depth > 0 && $from.parent.isBlock)

  return new Set(
    blocks.map($from => {
      const item = getBlock($from, $from.depth)._item

      if (item === null) throw new Error('The selected block has no Yjs item')

      return item
    }),
  )
}
