import { describe, expect, it } from 'vite-plus/test'

import { isBorderShorthand } from './isBorderShorthand.js'

describe('isBorderShorthand', () => {
  it.each([
    '1px solid red',
    'solid',
    'none',
    '2px dashed #e11d48',
    'thick double rgb(0, 0, 0)',
    '1px solid oklch(70% 0.1 200)',
    '1px solid color-mix(in srgb, red, blue)',
    'red 1px solid',
    '1px solid var(--gray-3)',
    'var(--border)',
    '0 none',
    'calc(1px + 1px) solid',
    'initial',
    'min(1px, 2px) solid',
    'max(1px, 0.1em) solid',
    'clamp(1px, 0.2vw, 3px) dashed',
    'calc(2px*0.5) solid',
    'calc(var(--width) * 2) solid',
    'calc((1px + 2px) * 2) solid',
    'calc(((1px + 2px) * 2) / 3) solid',
    'calc(1px + env(safe-area-inset-top)) solid',
    'max(1px, env(safe-area-inset-top, 2px)) solid',
    'round(up, 1.4px, 1px) solid',
    '1dvh solid',
    '0.1lh solid',
    '1cqw dotted',
    '1vi solid',
    '1cap solid',
    '1ic solid',
    '1e0px solid',
    '1.5E+1px solid',
    '1px solid Canvas',
    '1px solid windowtext',
  ])('accepts %s', value => {
    expect(isBorderShorthand(value)).toBe(true)
  })

  it.each([
    'banana',
    '1px solid banana',
    '1px solid var(accent)',
    'var()',
    '1px 2px solid',
    'solid dashed',
    'red blue',
    '1 solid',
    '',
    'initial solid',
    '1e px solid',
    '1xyz solid',
    'calc(banana) solid red',
    'calc(1px + banana) solid',
    'calc((banana) * 2) solid',
    'calc(() * 2) solid',
    'calc((1px + 2px) * 2 solid',
    'calc(1px + env(1px)) solid',
    '(1px) solid',
    'url(a.png) solid',
  ])('rejects %s', value => {
    expect(isBorderShorthand(value)).toBe(false)
  })
})
