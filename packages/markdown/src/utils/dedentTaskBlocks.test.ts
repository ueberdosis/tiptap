import { describe, expect, it } from 'vite-plus/test'

import { dedentTaskBlocks } from './dedentTaskBlocks.js'

describe('dedentTaskBlocks', () => {
  it('skips blank blocks', () => {
    expect(dedentTaskBlocks(['', '  '], [])).toBe('')
  })

  it('keeps relative indentation inside a fence and a following child task', () => {
    const lines = [
      '      ~~~~ts',
      '      ~~~',
      '        return value',
      '',
      '      ~~~~~',
      '  - [x] child',
    ]
    expect(dedentTaskBlocks(lines, [])).toBe('~~~~ts\n~~~\n  return value\n\n~~~~~\n- [x] child')
  })

  it('keeps a literal tab inside a fenced code block', () => {
    const lines = ['    ~~~', '  \tfoo', '    ~~~', '  - child']
    expect(dedentTaskBlocks(lines, ['  ~~~', '    foo', '  ~~~', '- child'])).toBe(
      '~~~\n\tfoo\n~~~\n- child',
    )
  })

  it('keeps indented code when Marked expanded a tab after two spaces', () => {
    expect(dedentTaskBlocks(['', '  \tfoo'], ['', '    foo'])).toBe('\n    foo')
  })

  it('keeps literal tabs beyond the code indentation', () => {
    expect(dedentTaskBlocks(['', '      \tkey\tvalue'], ['', '        key    value'])).toBe(
      '\n    \tkey\tvalue',
    )
  })
})
