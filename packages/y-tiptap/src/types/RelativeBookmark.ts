import type { SelectionBookmark } from 'prosemirror-state'
import type { ID, RelativePosition } from 'yjs'

/** A selection bookmark and the Yjs position of every document position it uses. */
export interface RelativeBookmark {
  bookmark: SelectionBookmark
  positions: Map<number, RelativePosition>
  /** The selected blocks, to notice blocks that were added or replaced between the ends. */
  blocks: ID[]
}
