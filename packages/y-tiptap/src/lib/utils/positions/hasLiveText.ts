import type { Doc, RelativePosition } from 'yjs'
import { getLiveItem } from './getLiveItem.js'

/** Checks if a relative position names content that still exists. False when it names only a block. */
export const hasLiveText = (doc: Doc, { item }: RelativePosition): boolean =>
  item !== null && getLiveItem(doc, item) !== null
