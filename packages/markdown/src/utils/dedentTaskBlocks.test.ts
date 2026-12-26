import { describe, expect, it } from 'vite-plus/test'

import { dedentTaskBlocks } from './dedentTaskBlocks.js'

describe('dedentTaskBlocks', () => {
  it('skips blank blocks', () => {
    expect(dedentTaskBlocks(['', '  '], [])).toBe('')
  })

  it('keeps relative indentation inside and after a fence', () => {
    const lines = [
      '      ~~~~ts',
      '      ~~~',
      '        return value',
      '',
      '      ~~~~~',
      '  - child',
      '    - grandchild',
    ]
    expect(dedentTaskBlocks(lines, [])).toBe(
      '~~~~ts\n~~~\n  return value\n\n~~~~~\n- child\n  - grandchild',
    )
  })

  it('keeps blank lines and tabs inside a paragraph', () => {
    expect(dedentTaskBlocks(['  first', '', '  a\tb'], [])).toBe('first\n\na\tb')
  })

  it('dedents consecutive fences before a task', () => {
    const fence = '      ~~~'
    const lines = [fence, '      a', fence, fence, '      b', fence, '  - [x] child']
    expect(dedentTaskBlocks(lines, [])).toBe('~~~\na\n~~~\n~~~\nb\n~~~\n- [x] child')
  })

  it('stops at a list item after a blank line', () => {
    const fence = '      ~~~'
    const lines = [fence, '      a', fence, '', '  - child', fence, '      b', fence]
    expect(dedentTaskBlocks(lines, [])).toBe('~~~\na\n~~~\n\n- child\n    ~~~\n    b\n    ~~~')
  })

  it('keeps literal tabs beyond the code indentation', () => {
    expect(dedentTaskBlocks(['', '      \tkey\tvalue'], ['', '        key    value'])).toBe(
      '\n    \tkey\tvalue',
    )
  })

  it('keeps the indentation of sibling and child fences', () => {
    const lines = [
      '      ~~~',
      '      a',
      '      ~~~',
      '  ~~~',
      '  \tfoo',
      '  ~~~',
      '  - child',
      '      ~~~',
      '      bar',
      '      ~~~',
    ]
    expect(dedentTaskBlocks(lines, [])).toBe(
      '~~~\na\n~~~\n~~~\n\tfoo\n~~~\n- child\n    ~~~\n    bar\n    ~~~',
    )
  })
})
