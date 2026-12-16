import type { RelativePosition } from 'yjs'
import type { RelativeBookmark } from './RelativeBookmark.js'

/** Selection endpoints and their positions before a Yjs document update. */
export interface RelativeSelection {
  type: string
  depth: number | undefined
  anchor: RelativePosition
  head: RelativePosition
  absAnchor: number
  absHead: number
  /** Restores selection types other than text, node, node range and all. Never share it with other users. */
  bookmark?: RelativeBookmark
}
