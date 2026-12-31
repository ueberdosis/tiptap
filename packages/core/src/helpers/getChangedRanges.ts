import type { Step, Transform } from '@tiptap/pm/transform'

import type { Range } from '../types.js'
import { removeDuplicates } from '../utilities/removeDuplicates.js'
import { isAttrStep } from './isAttrStep.js'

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

  return uniqueChanges.length === 1
    ? uniqueChanges
    : uniqueChanges.filter((change, index) => {
        const rest = uniqueChanges.filter((_, i) => i !== index)

        return !rest.some(otherChange => {
          return (
            change.oldRange.from >= otherChange.oldRange.from &&
            change.oldRange.to <= otherChange.oldRange.to &&
            change.newRange.from >= otherChange.newRange.from &&
            change.newRange.to <= otherChange.newRange.to
          )
        })
      })
}

/**
 * Returns a list of changed ranges
 * based on the first and last state of all steps.
 */
export function getChangedRanges(transform: Transform): ChangedRange[] {
  const { mapping, steps } = transform
  const changes: ChangedRange[] = []
  const inverted = mapping.invert()

  mapping.maps.forEach((stepMap, index) => {
    const ranges: Range[] = []

    stepMap.forEach((from, to) => {
      ranges.push({ from, to })
    })

    const step = steps[index]
    if (isAttrStep(step)) {
      // Attribute changes affect the node's opening token without moving it.
      ranges.push({ from: step.pos, to: step.pos + 1 })
    } else if (!ranges.length) {
      const { from, to } = step as Step & {
        from?: number
        to?: number
      }

      if (from === undefined || to === undefined) {
        return
      }

      ranges.push({ from, to })
    }

    const rest = mapping.slice(index)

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
