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
    ['dress ', 4, 5],
    ['lo ', 2, 2],
    ['prasemirror', 5, 5],
    ["shouldn't ", 7, 9],
    ['hello. ', 4, 5],
  ])('moves the end of the word in %s from %i to %i', (newText, end, wordEnd) => {
    expect(findCorrectedWordEnd(newText, end)).toBe(wordEnd)
  })

  it('uses a following space to end the word', () => {
    expect(findCorrectedWordEnd('dress', 4, true)).toBe(5)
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
    ["'t ", 2],
    ['’t ', 2],
    ["s'x ", 3],
    ["s' ", 1],
    ["' ", 0],
    ["s't", 0],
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
