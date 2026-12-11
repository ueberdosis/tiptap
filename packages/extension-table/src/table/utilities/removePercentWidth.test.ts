import { describe, expect, it } from 'vite-plus/test'

import { removePercentWidth } from './removePercentWidth.js'

describe('removePercentWidth', () => {
  it('removes a percentage width and keeps the other declarations', () => {
    expect(removePercentWidth('color: red; width: 80%; margin: 0')).toBe('color: red; margin: 0')
  })

  it('returns the same string when there is no percentage width', () => {
    const style = 'width: 300px;color:red;'

    expect(removePercentWidth(style)).toBe(style)
  })

  it('returns null when nothing is left', () => {
    expect(removePercentWidth('width: 80%;')).toBeNull()
  })

  it('keeps a semicolon inside another value', () => {
    expect(removePercentWidth('width: 50%; background: url("data:image/png;base64,AA")')).toBe(
      'background: url("data:image/png;base64,AA")',
    )
  })

  it('keeps a width that is not a plain percentage', () => {
    const style = 'width: calc(100% - 20px); color: red'

    expect(removePercentWidth(style)).toBe(style)
  })

  it('removes an important percentage width', () => {
    expect(removePercentWidth('width: 80% !important; color: red')).toBe('color: red')
    expect(removePercentWidth('width: 80% ! important; color: red')).toBe('color: red')
    expect(removePercentWidth('width: 5e1%; color: red')).toBe('color: red')
  })

  it('removes a percentage width whose value starts on the next line', () => {
    expect(removePercentWidth('width:\n80%; color: red')).toBe('color: red')
  })

  it('keeps a width inside a quoted value', () => {
    const style = '--label: "a;width:50%;b"; color: red'

    expect(removePercentWidth(style)).toBe(style)
  })

  it('removes a width after a quoted value with an escaped quote', () => {
    expect(removePercentWidth('--label: "a\\";b"; width: 80%')).toBe('--label: "a\\";b"')
  })
})
