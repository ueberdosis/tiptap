import { describe, expect, it, vi } from 'vite-plus/test'

import { parseIndentedBlocks } from './parseIndentedBlocks.js'

const config = {
  itemPattern: /^(\s*)([-+*])\s+\[([ xX])\]\s+(.*)$/,
  extractItemData: (match: RegExpMatchArray) => ({
    indentLevel: match[1].length,
    mainContent: match[4],
  }),
  createToken: (data: any) => ({ type: 'taskItem', raw: '', ...data }),
}

const lexer = {
  inlineTokens: () => [],
  blockTokens: () => [],
}

describe('parseIndentedBlocks', () => {
  it('reads a matching task block without splitting the remaining document', () => {
    const source = '- [ ] first\n\n- [x] next\n\nAfter'
    const split = vi.spyOn(String.prototype, 'split')

    try {
      const result = parseIndentedBlocks(source, config, lexer)

      expect(result?.raw).toBe('- [ ] first\n')
      expect(split.mock.contexts).not.toContain(source)
    } finally {
      split.mockRestore()
    }
  })

  it('keeps blank lines before nested content but leaves trailing blanks for the next block', () => {
    const blockTokens = vi.fn(() => [])
    const block = '\n- [ ] first\n\n  \n  nested\n- [x] second\n'
    const result = parseIndentedBlocks(block + '\n\nAfter', config, { ...lexer, blockTokens })

    expect(result?.raw).toBe(block)
    expect(result?.items).toHaveLength(2)
    expect(blockTokens).toHaveBeenCalledExactlyOnceWith('\n\nnested')
  })

  it('keeps the trailing newline in raw when the source has one', () => {
    const result = parseIndentedBlocks('- [ ] first\n- [ ] second\n', config, lexer)

    expect(result?.raw).toBe('- [ ] first\n- [ ] second\n')
  })

  it('does not add a newline to raw at the end of the source', () => {
    const result = parseIndentedBlocks('- [ ] first\n- [ ] second', config, lexer)

    expect(result?.items).toHaveLength(2)
    expect(result?.raw).toBe('- [ ] first\n- [ ] second')
  })
})
