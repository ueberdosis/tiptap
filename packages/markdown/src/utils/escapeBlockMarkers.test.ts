import { describe, expect, it } from 'vite-plus/test'
import { escapeBlockMarkers } from './escapeBlockMarkers.js'

describe('escapeBlockMarkers', () => {
  it.each([
    ['- not a list item', '\\- not a list item'],
    ['+ not a list item', '\\+ not a list item'],
    ['* not a list item', '\\* not a list item'],
    ['# not a heading', '\\# not a heading'],
    ['### not a heading', '\\### not a heading'],
    ['> not a quote', '\\> not a quote'],
    ['1. January is the deadline', '1\\. January is the deadline'],
    ['1) January is the deadline', '1\\) January is the deadline'],
    ['  - indented marker', '  \\- indented marker'],
    ['---', '\\---'],
    ['  ---', '  \\---'],
    ['   ---  ', '   \\---  '],
    ['#', '\\#'],
    ['######', '\\######'],
    ['-', '\\-'],
    ['+', '\\+'],
    ['>', '\\>'],
    ['1.', '1\\.'],
    ['1)', '1\\)'],
    ['123.', '123\\.'],
  ])('escapes %s', (text, expected) => {
    expect(escapeBlockMarkers(text)).toBe(expected)
  })

  it.each([
    'plain text',
    '-not a marker',
    '1.no space after the dot',
    '#not a heading',
    '123',
    '#######',
    '1234567890.',
    'a - b',
    '--',
    '  --',
    '-- - ordinary text',
    '    ---',
    '    - not a list item',
    '    # not a heading',
    '\t---',
  ])('leaves %s alone', text => {
    expect(escapeBlockMarkers(text)).toBe(text)
  })
})
