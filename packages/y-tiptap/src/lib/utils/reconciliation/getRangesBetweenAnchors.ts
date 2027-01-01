import type { ChildRange } from '../../../types/ChildRange.js'
import type { MappedChildAnchor } from '../../../types/MappedChildAnchor.js'

/** Returns the range before each anchor, then the range after the last one. */
export const getRangesBetweenAnchors = (
  anchors: MappedChildAnchor[],
  yLength: number,
  pLength: number,
): ChildRange[] =>
  [...anchors, { yIndex: yLength, pIndex: pLength }].map(({ yIndex, pIndex }, index) => ({
    yStart: index === 0 ? 0 : anchors[index - 1].yIndex + 1,
    yEnd: yIndex,
    pStart: index === 0 ? 0 : anchors[index - 1].pIndex + 1,
    pEnd: pIndex,
  }))
