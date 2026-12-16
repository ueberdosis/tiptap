import type { SelectionBookmark } from 'prosemirror-state'
import type { RelativePosition } from 'yjs'

/** A selection bookmark and the Yjs position of every document position it uses. */
export interface RelativeBookmark {
  bookmark: SelectionBookmark
  positions: Map<number, RelativePosition>
}
