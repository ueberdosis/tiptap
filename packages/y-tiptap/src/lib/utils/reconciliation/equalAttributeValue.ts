import { hasProperty } from 'lib0/object'
import { isObject } from './isObject.js'

export const equalAttributeValue = (left: unknown, right: unknown): boolean => {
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
