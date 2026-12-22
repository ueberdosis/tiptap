import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { TransactionSource } from '../../../types/TransactionSource.js'
import * as PModel from 'prosemirror-model'
import { ySyncPluginKey } from '../../plugins/keys.js'
import * as Y from 'yjs'
import { normalizePNodeContent } from '../conversion/normalizePNodeContent.js'
import { reconcileChildRange } from './reconcileChildRange.js'
import { reconcileMappedChildren } from './reconcileMappedChildren.js'
import { updateYElementAttributes } from './updateYElementAttributes.js'
import { deleteMapping } from '../binding/deleteMapping.js'

/** Updates a Yjs XML fragment to match a ProseMirror node while preserving mapped children. */
export const updateYFragment = (
  y: TransactionSource,
  yDomFragment: Y.XmlFragment,
  pNode: PModel.Node,
  meta: BindingMetadata,
) => {
  if (yDomFragment instanceof Y.XmlElement && yDomFragment.nodeName !== pNode.type.name) {
    throw new Error('node name mismatch!')
  }

  const mapped = meta.mapping.get(yDomFragment)
  meta.mapping.set(yDomFragment, pNode)

  if (yDomFragment instanceof Y.XmlElement) {
    updateYElementAttributes(yDomFragment, pNode, Array.isArray(mapped) ? undefined : mapped)
  }

  const pChildren = normalizePNodeContent(pNode)
  const yChildren = yDomFragment.toArray()

  let reconciled = false

  y.transact(() => {
    reconciled = reconcileMappedChildren(
      y,
      yDomFragment,
      pChildren,
      yChildren,
      meta,
      updateYFragment,
    )
  }, ySyncPluginKey)

  if (reconciled) {
    return
  }

  y.transact(() => {
    const [yChild] = yChildren

    if (yChildren.length === 1 && pChildren.length === 0 && yChild instanceof Y.XmlText) {
      // Keep the text type alive so empty-block positions can still resolve.
      deleteMapping(meta.mapping, yChild)
      yChild.delete(0, yChild.length)
      return
    }

    reconcileChildRange(y, yDomFragment, yChildren, pChildren, 0, meta, updateYFragment)
  }, ySyncPluginKey)
}
