import { describe, expect, it } from 'vite-plus/test'

import {
  findCorrectedWordEnd,
  findFinishedWordLength,
  findRestoredLength,
  findRewrittenEnd,
  findRewrittenStart,
} from './rewrittenText.js'

describe('findRewrittenEnd', () => {
  it.each([
    ['o', 'lo ', 2],
    ['helo', 'hello!', 5],
    ['prose', 'rose', 4],
    ['prose', 'prosee', 5],
    ['teh', 'the!', 3],
    ['hellp', 'hello!', 5],
    ['prose', 'pros!', 4],
    ['a😀', 'a😁b', 3],
    ['ap', 'a𐐨!', 3],
    ['a𐐨p', 'a𐐩q!', 4],
  ])('finds the end of %s in %s', (oldText, newText, end) => {
    expect(findRewrittenEnd(oldText, newText)).toBe(end)
  })

  it('returns null when the texts share no characters', () => {
    expect(findRewrittenEnd('ab', 'xy')).toBeNull()
  })
})

describe('findRewrittenStart', () => {
  it.each([
    ['cd', 'abXcd', 3],
    ['aa', 'aaaaa', 3],
    ['😀a', 'b😁a', 1],
    ['pd', 'X𐐨d', 1],
  ])('finds the start of %s in %s', (oldText, newText, start) => {
    expect(findRewrittenStart(oldText, newText)).toBe(start)
  })
})

describe('findCorrectedWordEnd', () => {
  it.each([
    ['res', 'dress ', 4, 5],
    ['o', 'lo ', 2, 2],
    ['prose', 'prosex ', 5, 6],
    ['prose', 'prosex', 5, 5],
    ['prose', 'prasemirror', 5, 5],
  ])('moves the end of %s in %s from %i to %i', (oldText, newText, end, wordEnd) => {
    expect(findCorrectedWordEnd(oldText, newText, end)).toBe(wordEnd)
  })

  it.each([
    ['res', 'dress', 4, 5],
    ['prose', 'prosex', 5, 5],
  ])('uses a following space to end %s in %s at %i', (oldText, newText, end, wordEnd) => {
    expect(findCorrectedWordEnd(oldText, newText, end, true)).toBe(wordEnd)
  })
})

describe('findFinishedWordLength', () => {
  it.each([
    ['s ', 1],
    ['semirror.', 8],
    [' mirror', 0],
    ['mirror', 0],
    ['😀 ', 0],
    ['café!', 4],
  ])('finds the finished word in %s', (text, length) => {
    expect(findFinishedWordLength(text)).toBe(length)
  })
})

describe('findRestoredLength', () => {
  it.each([
    ['prose', 'prosemirror', 5],
    ['prose', 'x', 0],
    ['a😀', 'a😁', 1],
  ])('counts the characters of %s that %s inserts again', (deletedText, insertedText, length) => {
    expect(findRestoredLength(deletedText, insertedText)).toBe(length)
  })
})
