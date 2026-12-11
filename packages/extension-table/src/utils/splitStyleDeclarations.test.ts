import { describe, expect, it } from 'vite-plus/test'

import { splitStyleDeclarations } from './splitStyleDeclarations.js'

describe('splitStyleDeclarations', () => {
  it('keeps a semicolon inside quotes or parentheses', () => {
    expect(splitStyleDeclarations('--label: "a;b"; background: url(a;b); color: red')).toEqual([
      '--label: "a;b"',
      ' background: url(a;b)',
      ' color: red',
    ])
  })

  it('keeps an escaped quote inside its string', () => {
    expect(splitStyleDeclarations('--label: "a\\";b"; width: 80%')).toEqual([
      '--label: "a\\";b"',
      ' width: 80%',
    ])
  })

  it('keeps an escaped semicolon outside quotes', () => {
    expect(splitStyleDeclarations('--a\\;b: 1; width: 80%')).toEqual(['--a\\;b: 1', ' width: 80%'])
  })

  it('gives the style back when joined', () => {
    const style = "content: 'x;y';width: 50%;"

    expect(splitStyleDeclarations(style).join(';')).toBe(style)
  })
})
