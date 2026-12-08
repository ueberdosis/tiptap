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
    'var(--accent, red)',
    'rgb(from red r g b / 50%)',
    'rgb(var(--accent-rgb))',
    'rgb(var(--accent-rgb) / 50%)',
    'oklch(from var(--accent) calc(l - 0.1) c h)',
    'hsl(from #fff h s calc(l * 0.5))',
    'color-mix(in oklch longer hue, red 40%, var(--accent))',
    'color(srgb 1 none 0.5 / 0.5)',
    'rgb(calc(255 / 2) 0 0)',
    'RGB(0 0 0)',
    'rgb(calc(255*0.5) 0 0)',
    'rgb(calc(255/2) 0 0)',
    'rgb(calc((255 + 0) / 2) 0 0)',
    'rgb(round(up, 127.5, 1) 0 0)',
    'rgb(round(to-zero, 127.5) 0 0)',
    'color(--swop5c 0 0.5 1 0)',
    'Canvas',
    'AccentColorText',
    'SelectedItem',
    'windowtext',
    'ButtonFace',
  ])('accepts %s', value => {
    expect(isCssColor(value)).toBe(true)
  })

  it('rejects calls nested too deep, without running out of stack', () => {
    const deep = `rgb(${'calc('.repeat(5000)}1${')'.repeat(5000)} 0 0)`

    expect(isCssColor(deep)).toBe(false)
    expect(isCssColor(`rgb(${'calc('.repeat(8)}1${')'.repeat(8)} 0 0)`)).toBe(true)
  })

  it('caps the nesting of parenthesised groups in math functions', () => {
    const deep = `rgb(calc(${'('.repeat(5000)}1${')'.repeat(5000)}) 0 0)`

    expect(isCssColor(deep)).toBe(false)
    expect(isCssColor(`rgb(calc(${'('.repeat(8)}1${')'.repeat(8)}) 0 0)`)).toBe(true)
  })

  it.each([
    'banana',
    '#ff',
    '#fffff',
    'rgb',
    'url(a.png)',
    '1px',
    'solid',
    '',
    'rgb(banana)',
    'rgb(0 0)',
    'rgb(255)',
    'hsl(120deg 50%)',
    'oklch(from red l c)',
    'rgb(0 0 0 0 0)',
    'rgb()',
    'hsl(1 2 banana)',
    'rgb(0 0 0',
    'rgb(0) (1)',
    'rgb(calc(banana))',
    'var(accent)',
    'banana(0 0 0)',
    'rgb(--swop5c 0 0)',
    'rgb(calc(255*banana) 0 0)',
    'rgb((255) 0 0)',
    'rgb(calc((255 + banana) / 2) 0 0)',
  ])('rejects %s', value => {
    expect(isCssColor(value)).toBe(false)
  })
})
