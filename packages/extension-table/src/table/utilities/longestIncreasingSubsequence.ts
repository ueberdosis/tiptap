/**
 * One of the longest subsequences of `values` whose values increase.
 *
 * @param values - Distinct numbers.
 * @returns The values of the subsequence, in their order in `values`.
 * @example longestIncreasingSubsequence([3, 0, 1, 2]) // [0, 1, 2]
 */
export function longestIncreasingSubsequence(values: number[]): number[] {
  // The length of the longest run that ends at each index, and the index before it.
  const lengths = values.map(() => 1)
  const previous = values.map(() => -1)
  let end = -1

  values.forEach((value, index) => {
    for (let before = 0; before < index; before += 1) {
      if (values[before] < value && lengths[before] + 1 > lengths[index]) {
        lengths[index] = lengths[before] + 1
        previous[index] = before
      }
    }

    if (end === -1 || lengths[index] > lengths[end]) {
      end = index
    }
  })

  const run: number[] = []

  for (let index = end; index !== -1; index = previous[index]) {
    run.unshift(values[index])
  }

  return run
}
