import { describe, expect, it } from 'vite-plus/test'

import { resolveStyleDeclaration } from './resolveStyleDeclaration.js'

describe('resolveStyleDeclaration', () => {
  it('takes the last declaration of the property', () => {
    expect(resolveStyleDeclaration('padding: 4px; padding: 12px', 'padding')).toBe('12px')
  })

  it('takes an important declaration over a later one, and drops the flag', () => {
    expect(resolveStyleDeclaration('color: red !important; color: blue', 'color')).toBe('red')
    expect(resolveStyleDeclaration('color: red ! IMPORTANT; color: blue !important', 'color')).toBe(
      'blue',
    )
  })

  it('skips empty and invalid values', () => {
    const isValid = (value: string) => value !== 'not-a-color'

    expect(resolveStyleDeclaration('color: red; color: not-a-color', 'color', isValid)).toBe('red')
    expect(resolveStyleDeclaration('color: red; color: ', 'color')).toBe('red')
    expect(resolveStyleDeclaration('color: not-a-color', 'color', isValid)).toBeNull()
  })

  it('lets an empty custom property win, which sets nothing', () => {
    expect(resolveStyleDeclaration('--a: 1px solid red; --a: ', '--a')).toBeNull()
    expect(resolveStyleDeclaration('--a: 1px solid red; --a:;', '--a')).toBeNull()
    expect(resolveStyleDeclaration('--a: red !important; --a: ', '--a')).toBe('red')
    expect(resolveStyleDeclaration('--a: ; --a: red', '--a')).toBe('red')
  })

  it('matches property names case-insensitively, custom properties case-sensitively', () => {
    expect(resolveStyleDeclaration('Background-Color: red', 'background-color')).toBe('red')
    expect(resolveStyleDeclaration('--A: 1px; --a: 2px', '--a')).toBe('2px')
    expect(resolveStyleDeclaration('--x-a: 1px', '--a')).toBeNull()
  })

  it('keeps semicolons inside quotes and parentheses', () => {
    expect(
      resolveStyleDeclaration('background-image: url("a;b"); color: red', 'background-image'),
    ).toBe('url("a;b")')
  })

  it('returns null without a declaration of the property', () => {
    expect(resolveStyleDeclaration('', 'color')).toBeNull()
    expect(resolveStyleDeclaration('color', 'color')).toBeNull()
  })
})
