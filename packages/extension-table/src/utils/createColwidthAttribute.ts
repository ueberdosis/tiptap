import type { Attribute } from '@tiptap/core'

import { isValidWidth } from './isValidWidth.js'
import { parseColwidth } from './parseColwidth.js'

function validateColwidth(value: unknown): void {
  if (value === null) {
    return
  }

  if (!Array.isArray(value)) {
    throw new RangeError('Expected colwidth to be null or an array')
  }

  for (const width of value) {
    // ProseMirror uses zero for an unsized column in a merged cell.
    if (width !== 0 && !isValidWidth(width)) {
      throw new RangeError('Expected a finite non-negative number in colwidth')
    }
  }
}

export function createColwidthAttribute(): Attribute {
  return {
    default: null,
    parseHTML: parseColwidth,
    validate: validateColwidth,
    jsonSchema: { type: ['array', 'null'], items: { type: 'number', minimum: 0 } },
  }
}
