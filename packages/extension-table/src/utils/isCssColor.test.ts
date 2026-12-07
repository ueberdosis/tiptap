import { describe, expect, it } from 'vite-plus/test'

import { isCssColor } from './isCssColor.js'

describe('isCssColor', () => {
  it.each([
    'red',
    'RebeccaPurple',
    'transparent',
    'currentColor',
    '#fff',
    '#ffff',
    '#ffffff',
    '#ffffff80',
    'rgb(0, 0, 0)',
    'rgba(0 0 0 / 50%)',
    'hsl(120deg 50% 50%)',
    'hwb(120 10% 10%)',
    'lab(50% 40 59)',
    'lch(50% 70 40)',
    'oklab(0.5 0.1 0.1)',
    'oklch(70% 0.1 200)',
    'color(display-p3 1 0 0)',
    'color-mix(in srgb, red, blue)',
    'light-dark(red, blue)',
    'var(--accent)',
    'Canvas',
    'AccentColorText',
    'SelectedItem',
    'windowtext',
    'ButtonFace',
  ])('accepts %s', value => {
    expect(isCssColor(value)).toBe(true)
  })

  it.each(['banana', '#ff', '#fffff', 'rgb', 'url(a.png)', '1px', 'solid', ''])(
    'rejects %s',
    value => {
      expect(isCssColor(value)).toBe(false)
    },
  )
})
