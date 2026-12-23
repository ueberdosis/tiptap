import type { MappedChildAnchor } from '../../../types/MappedChildAnchor.js'

/** Returns the most anchors that keep their order. Expects them sorted by `yIndex`. */
export const keepOrderedAnchors = (candidates: MappedChildAnchor[]) => {
  if (candidates.length === 0) {
    return []
  }
  // The longest increasing subsequence keeps the most mapped children in their shared order.
  const predecessors: number[] = []
  const tails: number[] = []
  for (let index = 0; index < candidates.length; index++) {
    let low = 0
    let high = tails.length
    while (low < high) {
      const middle = (low + high) >> 1
      if (candidates[tails[middle]].pIndex < candidates[index].pIndex) {
        low = middle + 1
      } else {
        high = middle
      }
    }
    predecessors[index] = low > 0 ? tails[low - 1] : -1
    tails[low] = index
  }
  const anchors: MappedChildAnchor[] = []
  for (let index = tails[tails.length - 1]; index !== -1; index = predecessors[index]) {
    anchors.push(candidates[index])
  }
  return anchors.reverse()
}
