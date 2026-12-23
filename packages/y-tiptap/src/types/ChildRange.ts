/** Yjs children and the ProseMirror children they are matched with. Ends are exclusive. */
export interface ChildRange {
  yStart: number
  yEnd: number
  pStart: number
  pEnd: number
}
