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

  it('gives the style back when joined', () => {
    const style = "content: 'x;y';width: 50%;"

    expect(splitStyleDeclarations(style).join(';')).toBe(style)
  })
})
