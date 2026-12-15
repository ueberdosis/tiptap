import { describe, expect, it } from 'vite-plus/test'

import { findStyleDeclaration } from './findStyleDeclaration.js'

const properties = ['background-color', 'background']

describe('findStyleDeclaration', () => {
  it('takes the later declaration among several properties', () => {
    expect(findStyleDeclaration('background-color: red; background: blue', properties)).toEqual({
      property: 'background',
      value: 'blue',
    })
    expect(findStyleDeclaration('background: blue; Background-Color: red', properties)).toEqual({
      property: 'background-color',
      value: 'red',
    })
  })

  it('lets an important declaration win over a later one', () => {
    expect(
      findStyleDeclaration('background-color: red !important; background: blue', properties),
    ).toEqual({ property: 'background-color', value: 'red' })
  })

  it('skips a declaration that isValid rejects', () => {
    const isValid = ({ value }: { value: string }) => value !== 'bad'

    expect(
      findStyleDeclaration('background-color: red; background: bad', properties, isValid),
    ).toEqual({
      property: 'background-color',
      value: 'red',
    })
    expect(findStyleDeclaration('color: red', properties)).toBeNull()
  })
})
