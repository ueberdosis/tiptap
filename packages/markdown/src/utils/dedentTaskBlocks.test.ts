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
})

describe('tab-indented task blocks', () => {
  it('aligns equivalent tabs and spaces across a paragraph and two fences', () => {
    const lines = [
      '  \t~~~',
      '      a',
      '  \t~~~',
      '    \u00a0text',
      '    ~~~',
      '  \tb',
      '    ~~~',
      '  - child',
    ]
    expect(dedentTaskBlocks(lines, ['    ~~~'])).toBe(
      '~~~\n  a\n~~~\n\u00a0text\n~~~\n\tb\n~~~\n- child',
    )
  })

  it('stops at a less indented child after text', () => {
    const fence = '  \t~~~'
    const lines = [fence, '    a', fence, '    text', '  - child', fence, '    b', fence]
    expect(dedentTaskBlocks(lines, ['    ~~~'])).toBe(
      '~~~\na\n~~~\ntext\n- child\n\t~~~\n  b\n\t~~~',
    )
  })

  it('never removes more than the list indent when the tab ends before it', () => {
    const lines = [' \t~~~', '      foo', ' \t~~~']
    expect(dedentTaskBlocks(lines, ['~~~'])).toBe('~~~\n foo\n~~~')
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
