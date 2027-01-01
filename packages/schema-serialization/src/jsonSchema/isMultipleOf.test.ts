import { expect, it } from 'vite-plus/test'

import { isMultipleOf } from './isMultipleOf.js'

it.each([
  [6, 3, true],
  [7, 3, false],
  [0, 5, true],
  [-4, 2, true],
  [0.3, 0.1, true],
  [0.0075, 0.0001, true],
  [0.00751, 0.0001, false],
  [1e308, 0.5, true],
  [1, 1e-7, true],
])('isMultipleOf(%s, %s) is %s', (value, divisor, expected) => {
  expect(isMultipleOf(value, divisor)).toBe(expected)
})
