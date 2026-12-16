import { describe, expect, it } from 'vite-plus/test'

import { getColumnStyles } from './getColumnStyles.js'

const minWidths = { cellMinWidth: 25, defaultCellMinWidth: 25 }

describe('getColumnStyles', () => {
  describe('without a relative width', () => {
    it('makes the table as wide as its columns when every column has a width', () => {
      expect(getColumnStyles([100, 200], minWidths, null)).toEqual({
        cols: [
          ['width', '100px'],
          ['width', '200px'],
        ],
        tableWidth: '300px',
        tableMinWidth: '',
      })
    })

    it('only sets a minimum width when a column has none', () => {
      expect(getColumnStyles([100, undefined], minWidths, null)).toEqual({
        cols: [
          ['width', '100px'],
          ['min-width', '25px'],
        ],
        tableWidth: '',
        tableMinWidth: '125px',
      })
    })
  })

  describe('with a relative width', () => {
    it('renders each column as its share of the stored widths', () => {
      expect(getColumnStyles([100, 300], minWidths, 100)).toEqual({
        cols: [
          ['width', '25%'],
          ['width', '75%'],
        ],
        tableWidth: '100%',
        tableMinWidth: '50px',
      })
    })

    it('splits a table without stored widths evenly', () => {
      expect(getColumnStyles([undefined, undefined, undefined], minWidths, 50).cols).toEqual([
        ['width', '33.3333%'],
        ['width', '33.3333%'],
        ['width', '33.3333%'],
      ])
    })

    it('counts a column without a stored width as the average of the others', () => {
      expect(getColumnStyles([100, undefined, 300], minWidths, 100).cols).toEqual([
        ['width', '16.6667%'],
        ['width', '33.3333%'],
        ['width', '50%'],
      ])
    })

    it('counts a stored width that is not positive as missing', () => {
      expect(getColumnStyles([-100, 100, 300], minWidths, 100).cols).toEqual([
        ['width', '33.3333%'],
        ['width', '16.6667%'],
        ['width', '50%'],
      ])
    })
  })

  describe('with a default minimum width', () => {
    const wider = { cellMinWidth: 25, defaultCellMinWidth: 120 }

    it('gives a column without a stored width the default minimum', () => {
      expect(getColumnStyles([50, undefined], wider, null)).toEqual({
        cols: [
          ['width', '50px'],
          ['min-width', '120px'],
        ],
        tableWidth: '',
        tableMinWidth: '170px',
      })
    })

    it('keeps a stored width between the two minimums', () => {
      expect(getColumnStyles([50, 60], wider, null).cols).toEqual([
        ['width', '50px'],
        ['width', '60px'],
      ])
    })

    it('ignores the default minimum in a relative table, where a missing width is the average', () => {
      expect(getColumnStyles([120, undefined], wider, 100).cols).toEqual([
        ['width', '50%'],
        ['width', '50%'],
      ])
    })
  })
})
