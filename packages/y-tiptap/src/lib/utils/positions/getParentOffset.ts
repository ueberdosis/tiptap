import type * as Y from 'yjs'
import type { AbsolutePosition } from 'yjs'

import type { ProsemirrorMapping } from '../../../types/ProsemirrorMapping.js'
import type { YType } from '../../../types/YType.js'
import { getYType } from './getYType.js'
import { getYTypeSize } from './getYTypeSize.js'
import { getFillerSize } from './getFillerSize.js'

export function getParentOffset(
  parent: YType,
  type: AbsolutePosition['type'],
  mapping: ProsemirrorMapping,
): number | null {
  let offset = 0
  let item = parent._first

  while (item !== null) {
    const child = getYType(item)

    if (child === type) {
      break
    }

    const deleted = item.deleted
    item = item.right

    if (deleted) {
      continue
    }

    if (child === null) {
      return null
    }

    const size = getYTypeSize(child, mapping)

    if (size === null) {
      return null
    }

    offset += size
  }

  // A deleted first child resolves to the content start, so the caret lands in the filler
  if (offset === 0 && type._item?.deleted) return 0

  return offset + getFillerSize(parent, mapping.get(parent as Y.XmlElement))
}
