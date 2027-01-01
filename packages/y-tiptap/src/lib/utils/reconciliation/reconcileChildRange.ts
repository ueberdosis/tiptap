import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { FragmentUpdater } from '../../../types/FragmentUpdater.js'
import type { NormalizedPNodeContent } from '../../../types/NormalizedPNodeContent.js'
import type { TransactionSource } from '../../../types/TransactionSource.js'
import * as Y from 'yjs'
import { chooseChildPair } from './chooseChildPair.js'
import { deleteYChildren } from './deleteYChildren.js'
import { equalYTextPText } from './equalYTextPText.js'
import { insertPChildren } from './insertPChildren.js'
import { matchEdgeChildren } from './matchEdgeChildren.js'
import { updateYText } from './updateYText.js'

/** Updates neighboring Yjs children, starting at `offset`, by matching them from both ends. */
export const reconcileChildRange = (
  y: TransactionSource,
  yDomFragment: Y.XmlFragment,
  yChildren: (Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText)[],
  pChildren: NormalizedPNodeContent,
  offset: number,
  meta: BindingMetadata,
  updateFragment: FragmentUpdater,
) => {
  const count = Math.min(yChildren.length, pChildren.length)
  let { left, right } = matchEdgeChildren(yChildren, pChildren, meta)

  while (left + right < count) {
    const leftPair = { yChild: yChildren[left], pChild: pChildren[left] }
    const { yChild, pChild } = leftPair

    if (yChild instanceof Y.XmlText && Array.isArray(pChild)) {
      if (!equalYTextPText(yChild, pChild)) {
        updateYText(yChild, pChild, meta)
      }

      left += 1
      continue
    }

    const rightPair = {
      yChild: yChildren[yChildren.length - right - 1],
      pChild: pChildren[pChildren.length - right - 1],
    }
    const pair = chooseChildPair(leftPair, rightPair, meta)

    if (pair) {
      updateFragment(y, pair.yChild, pair.pChild, meta)
    } else {
      deleteYChildren(yDomFragment, offset + left, 1, meta)
      insertPChildren(yDomFragment, offset + left, pChildren, left, left + 1, meta)
    }

    if (pair === rightPair) {
      right += 1
    } else {
      left += 1
    }
  }

  deleteYChildren(yDomFragment, offset + left, yChildren.length - left - right, meta)
  insertPChildren(yDomFragment, offset + left, pChildren, left, pChildren.length - right, meta)
}
