import { describe, expect, it } from 'vite-plus/test'

import { fromString } from './fromString.js'

describe('fromString', () => {
  it('should return a string', () => {
    const value = fromString('test')

    expect(value).toBe('test')
  })

  it('should return an empty string', () => {
    const value = fromString('')

    expect(value).toBe('')
  })

  it('should convert to a number', () => {
    const value = fromString('1')

    expect(value).toBe(1)
  })

  it('should convert to a floating number', () => {
    const value = fromString('1.2')

    expect(value).toBe(1.2)
  })

  it('should not convert to a number with exponent', () => {
    const value = fromString('1e1')

    expect(value).toBe('1e1')
  })

  it('should convert to true', () => {
    const value = fromString('true')

    expect(value).toBe(true)
  })

  it('should convert to false', () => {
    const value = fromString('false')

    expect(value).toBe(false)
  })

  it('should return non-strings', () => {
    const value = fromString(null)

    expect(value).toBe(null)
  })
})

describe('fromString integer precision', () => {
  it('should keep large integers as strings', () => {
    const value = fromString('292050160422336065')

    expect(value).toBe('292050160422336065')
  })

  it('should keep negative large integers as strings', () => {
    const value = fromString('-9007199254740992')

    expect(value).toBe('-9007199254740992')
  })

  it('should parse safe integers to numbers', () => {
    const value = fromString('9007199254740991')

    expect(value).toBe(9007199254740991)
  })
})
