import { hasProperty } from 'lib0/object'
import type { Mark } from 'prosemirror-model'
import { isObject } from './isObject.js'

const equalAttributeValue = (left: unknown, right: unknown): boolean => {
  if (left === right) {
    return true
  }
  if (!isObject(left) || !isObject(right) || Array.isArray(left) !== Array.isArray(right)) {
    return false
  }
  if (Array.isArray(left) && left.length !== right.length) {
    return false
  }

  const keys = Object.keys(left)
  return (
    keys.length === Object.keys(right).length &&
    keys.every(key => hasProperty(right, key) && equalAttributeValue(left[key], right[key]))
  )
}

export const equalMarkAttrs = (mark: Mark, storedAttrs: Record<string, unknown>): boolean =>
  Object.entries(mark.attrs).every(([name, value]) => {
    // Older documents may omit attributes added with a schema default.
    const storedValue =
      storedAttrs[name] === undefined ? mark.type.spec.attrs?.[name]?.default : storedAttrs[name]
    return equalAttributeValue(value, storedValue)
  })
