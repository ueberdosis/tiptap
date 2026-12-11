import { describe, expect, it } from 'vite-plus/test'

import { resizeRelativeColumns } from './resizeRelativeColumns.js'

const base = { widths: [200, 200, 200], minWidth: 25, width: 60, containerWidth: 1000 }

describe('resizeRelativeColumns', () => {
  it('moves width from the right neighbour when an inner border is dragged', () => {
    expect(resizeRelativeColumns({ ...base, column: 0, delta: 50 })).toEqual({
      widths: [250, 150, 200],
      width: 60,
    })
  })

  it('keeps both neighbours at the minimum width', () => {
    expect(resizeRelativeColumns({ ...base, column: 1, delta: 500 }).widths).toEqual([200, 375, 25])
    expect(resizeRelativeColumns({ ...base, column: 1, delta: -500 }).widths).toEqual([
      200, 25, 375,
    ])
  })

  it('changes the table width when the last border is dragged', () => {
    expect(resizeRelativeColumns({ ...base, column: 2, delta: 100 })).toEqual({
      widths: [200, 200, 300],
      width: 70,
    })
  })

  it('does not shrink the last column below the minimum width', () => {
    expect(resizeRelativeColumns({ ...base, column: 2, delta: -500 })).toEqual({
      widths: [200, 200, 25],
      width: 42.5,
    })
  })

  it('does not grow the table past its container', () => {
    expect(resizeRelativeColumns({ ...base, column: 2, delta: 600 })).toEqual({
      widths: [200, 200, 600],
      width: 100,
    })
  })

  it('does not grow a last column narrower than the minimum past the container', () => {
    expect(
      resizeRelativeColumns({ ...base, widths: [990, 10], width: 100, column: 1, delta: 1 }),
    ).toEqual({ widths: [990, 10], width: 100 })
  })

  it('keeps an inner pair narrower than two minimum widths from going negative', () => {
    expect(
      resizeRelativeColumns({ ...base, widths: [10, 10, 980], column: 0, delta: 5 }).widths,
    ).toEqual([10, 10, 980])
  })

  it('lets an inner column narrower than the minimum grow from where it is', () => {
    expect(
      resizeRelativeColumns({ ...base, widths: [10, 500], width: 51, column: 0, delta: 1 }).widths,
    ).toEqual([11, 499])
  })

  it('keeps the width positive for a table held at its minimum', () => {
    const atMinimum = { widths: [5, 45], minWidth: 25, width: 10, containerWidth: 100, column: 1 }

    expect(resizeRelativeColumns({ ...atMinimum, delta: -20 })).toEqual({
      widths: [5, 25],
      width: 6,
    })
  })

  it('grows a table held at its minimum with the pointer, up to its container', () => {
    const atMinimum = { widths: [5, 45], minWidth: 25, width: 10, containerWidth: 100, column: 1 }

    expect(resizeRelativeColumns({ ...atMinimum, delta: 30 })).toEqual({
      widths: [5, 75],
      width: 80,
    })
    expect(resizeRelativeColumns({ ...atMinimum, delta: 80 })).toEqual({
      widths: [5, 95],
      width: 100,
    })
  })

  it('keeps the width of a table whose minimum is wider than its container', () => {
    expect(
      resizeRelativeColumns({
        widths: [75, 75],
        minWidth: 75,
        width: 10,
        containerWidth: 100,
        column: 1,
        delta: 10,
      }),
    ).toEqual({ widths: [75, 75], width: 10 })
  })

  it('ignores the borders in the rendered width of a table above its minimum', () => {
    expect(
      resizeRelativeColumns({ ...base, widths: [251, 251], width: 50, column: 1, delta: 100 }),
    ).toEqual({ widths: [251, 351], width: 60 })
  })

  it('grows a table with borders to its full container', () => {
    expect(
      resizeRelativeColumns({
        ...base,
        widths: [248.5, 248.5],
        width: 99,
        containerWidth: 500,
        column: 1,
        delta: 50,
      }).width,
    ).toBe(100)
  })

  it('keeps the width positive when the last column shrinks to nothing', () => {
    expect(
      resizeRelativeColumns({
        ...base,
        widths: [500],
        minWidth: 0,
        width: 50,
        column: 0,
        delta: -600,
      }),
    ).toEqual({ widths: [0], width: 0.1 })
  })

  it('only lets a table wider than its container shrink', () => {
    expect(resizeRelativeColumns({ ...base, width: 120, column: 2, delta: 100 }).width).toBe(120)
  })
})
