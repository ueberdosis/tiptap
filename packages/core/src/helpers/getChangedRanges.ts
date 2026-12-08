import type { Step, StepMap, Transform } from '@tiptap/pm/transform'
import { Mapping } from '@tiptap/pm/transform'

import type { Range } from '../types.js'
import { removeDuplicates } from '../utilities/removeDuplicates.js'

export type ChangedRange = {
  oldRange: Range
  newRange: Range
}

/**
 * Removes duplicated ranges and ranges that are
 * fully captured by other ranges.
 */
function simplifyChangedRanges(changes: ChangedRange[]): ChangedRange[] {
  const uniqueChanges = removeDuplicates(changes)

  if (uniqueChanges.length === 1) {
    return uniqueChanges
  }

  return uniqueChanges.filter((change, index) => {
    for (let otherIndex = 0; otherIndex < uniqueChanges.length; otherIndex += 1) {
      const otherChange = uniqueChanges[otherIndex]

      if (
        otherIndex !== index &&
        change.oldRange.from >= otherChange.oldRange.from &&
        change.oldRange.to <= otherChange.oldRange.to &&
        change.newRange.from >= otherChange.newRange.from &&
        change.newRange.to <= otherChange.newRange.to
      ) {
        return false
      }
    }

    return true
  })
}

/**
 * Whether a step map can move a position.
 * Ranges that keep their size and span at most one position
 * map every position to itself, like attribute or `setNodeMarkup` steps.
 */
function stepMapMovesPositions(stepMap: StepMap): boolean {
  let moves = false

  stepMap.forEach((oldStart, oldEnd, newStart, newEnd) => {
    const oldSize = oldEnd - oldStart

    if (oldSize !== newEnd - newStart || oldSize > 1) {
      moves = true
    }
  })

  return moves
}

function hasMirrors(mapping: Mapping): boolean {
  return mapping.maps.some((_, index) => mapping.getMirror(index) !== undefined)
}

/**
 * Returns a list of changed ranges
 * based on the first and last state of all steps.
 */
export function getChangedRanges(transform: Transform): ChangedRange[] {
  const { mapping, steps } = transform
  const changes: ChangedRange[] = []

  // Mirrored maps can jump to any other map, so keep them all
  const keepAllMaps = hasMirrors(mapping)
  const movingIndexes: number[] = []
  const movingMaps: StepMap[] = []

  mapping.maps.forEach((stepMap, index) => {
    if (keepAllMaps || stepMapMovesPositions(stepMap)) {
      movingIndexes.push(index)
      movingMaps.push(stepMap)
    }
  })

  const movingMapping = keepAllMaps ? mapping : new Mapping(movingMaps)
  const inverted = movingMapping.invert()
  let firstMovingIndex = 0

  mapping.maps.forEach((stepMap, index) => {
    const ranges: Range[] = []

    // This accounts for step changes where no range was actually altered
    // e.g. when setting a mark, node attribute, etc.
    // @ts-ignore
    if (!stepMap.ranges.length) {
      const { from, to } = steps[index] as Step & {
        from?: number
        to?: number
      }

      if (from === undefined || to === undefined) {
        return
      }

      ranges.push({ from, to })
    } else {
      stepMap.forEach((from, to) => {
        ranges.push({ from, to })
      })
    }

    while (firstMovingIndex < movingIndexes.length && movingIndexes[firstMovingIndex] < index) {
      firstMovingIndex += 1
    }

    const rest = movingMapping.slice(firstMovingIndex)

    ranges.forEach(({ from, to }) => {
      const newStart = rest.map(from, -1)
      const newEnd = rest.map(to)
      const oldStart = inverted.map(newStart, -1)
      const oldEnd = inverted.map(newEnd)

      changes.push({
        oldRange: {
          from: oldStart,
          to: oldEnd,
        },
        newRange: {
          from: newStart,
          to: newEnd,
        },
      })
    })
  })

  return simplifyChangedRanges(changes)
}
