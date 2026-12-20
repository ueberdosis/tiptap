import type { Transaction } from 'prosemirror-state'
import { ReplaceStep } from 'prosemirror-transform'
import * as Y from 'yjs'
import { getSplitText, splitAttribute } from './getSplitText.js'

const splitPosition = (changes: readonly Transaction[]) => {
  if (changes.length !== 1 || changes[0].steps.length !== 1) return
  const step = changes[0].steps[0]
  if (!(step instanceof ReplaceStep) || step.from !== step.to) return

  const { openStart, openEnd, size } = step.slice
  if (!openStart || openStart !== openEnd || size !== 2 * openStart) return
  const before = changes[0].before.resolve(step.from)
  return { before, splitDepth: before.depth - openStart }
}

const captureSide = (block: Y.XmlFragment, side: 'prefix' | 'suffix', length: number) => {
  const text = block.get(side === 'prefix' ? 0 : block.length - 1)
  if (!(text instanceof Y.XmlText) || text.length < length) return
  const offset = side === 'prefix' ? 0 : text.length - length
  const id = Y.createRelativePositionFromTypeIndex(text, offset).item
  if (id) return { source: `${id.client}:${id.clock}`, side, length }
}

export const captureTextblockSplit = (root: Y.XmlFragment, changes: readonly Transaction[]) => {
  const position = splitPosition(changes)
  if (!position) return
  const { before, splitDepth } = position
  const offset = before.parentOffset
  if (!before.parent.isTextblock || !offset || offset === before.parent.content.size) return

  const path = [root]
  for (let depth = 0; depth < before.depth; depth++) {
    const child = path[depth].get(before.index(depth))
    if (!(child instanceof Y.XmlElement)) return
    path.push(child)
  }
  const parent = path[splitDepth]
  if (!parent) return
  const original = path[splitDepth + 1]
  const index = before.index(splitDepth)
  const block = path[before.depth]
  // Reconciliation may keep either half in the original element.
  const prefix = captureSide(block, 'prefix', offset)
  const suffix = captureSide(block, 'suffix', before.parent.content.size - offset)
  const doc = root.doc!
  const start = Y.getState(doc.store, doc.clientID)

  return () => {
    const item = original._item!
    if (item.deleted) return
    const [moved, copy] = parent.get(index) === original ? [suffix, item.next] : [prefix, item.prev]
    if (!moved || !copy || copy.id.client !== doc.clientID || copy.id.clock < start) return
    const text = getSplitText(copy)
    if (text?.length !== moved.length) return

    // Mark boundaries also consume clocks.
    text.setAttribute(splitAttribute, { ...moved, end: Y.getState(doc.store, doc.clientID) })
  }
}
