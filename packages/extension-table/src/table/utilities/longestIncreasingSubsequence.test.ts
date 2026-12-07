import { describe, expect, it } from 'vite-plus/test'

import { longestIncreasingSubsequence } from './longestIncreasingSubsequence.js'

describe('longestIncreasingSubsequence', () => {
  it('finds a longest increasing run of values', () => {
    expect(longestIncreasingSubsequence([3, 0, 1, 2])).toEqual([0, 1, 2])
    expect(longestIncreasingSubsequence([0, 1, 2])).toEqual([0, 1, 2])
    expect(longestIncreasingSubsequence([2, 1, 0])).toHaveLength(1)
  })

  it('returns nothing for no values', () => {
    expect(longestIncreasingSubsequence([])).toEqual([])
  })
})
