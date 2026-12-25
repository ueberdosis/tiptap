import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { TransactionSource } from '../../../types/TransactionSource.js'
import * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { ySyncPluginKey } from '../../plugins/keys.js'
import { createTypeFromTextOrElementNode } from '../conversion/createTypeFromTextOrElementNode.js'
import { countUntouchedFiller } from './countUntouchedFiller.js'

// Write filled children before a real edit, or the diff pairs the wrong siblings
export const writeKeptFiller = (
  y: TransactionSource,
  yType: Y.XmlFragment,
  drawn: unknown,
  node: PModel.Node,
  meta: BindingMetadata,
) => {
  if (!(yType instanceof Y.XmlElement) || !(drawn instanceof PModel.Node) || drawn.inlineContent) {
    return
  }
  // Filler exists only in an element with no child
  const size = drawn.childCount
  if (yType._length > 0 || size === 0 || countUntouchedFiller(yType, node) > 0) return

  const filler = drawn.content.content.slice(0, size)
  if (!filler.every((child, index) => index < node.childCount && child.eq(node.child(index))))
    return

  y.transact(() => {
    yType.insert(
      0,
      filler.map(child => createTypeFromTextOrElementNode(child, meta) as Y.XmlElement),
    )
  }, ySyncPluginKey)
}
