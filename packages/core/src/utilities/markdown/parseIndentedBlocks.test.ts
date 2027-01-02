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

  it.each(['\t', '    '])('measures %j indentation in columns', indent => {
    const result = parseIndentedBlocks(`${indent}- [ ] task\n  outside`, config, lexer)

    expect(result?.items).toHaveLength(1)
    expect(result?.items[0].mainContent).toBe('task')
    expect(result?.raw).toBe(`${indent}- [ ] task\n`)
  })

  it('keeps tab-indented items with a string length indent level as siblings', () => {
    const result = parseIndentedBlocks('\t- [ ] a\n\t- [ ] b', config, lexer)

    expect(result?.items.map(item => item.mainContent)).toEqual(['a', 'b'])
  })

  it('counts a non-breaking space as indentation', () => {
    const result = parseIndentedBlocks('\u00a0- [ ] task\n outside', config, lexer)

    expect(result?.items).toHaveLength(1)
    expect(result?.raw).toBe('\u00a0- [ ] task\n')
  })

  it('removes non-breaking space indentation from nested content', () => {
    const nestedSources: string[] = []

    parseIndentedBlocks(
      '- [ ] task\n\u00a0\u00a0- [ ] child',
      {
        ...config,
        customNestedParser: source => {
          nestedSources.push(source)
          return []
        },
      },
      { ...lexer, isParagraphContinuation: () => false },
    )

    expect(nestedSources).toEqual(['- [ ] child'])
  })

  it('keeps whitespace past the dedent boundary in fenced code', () => {
    const nestedSources: string[] = []

    parseIndentedBlocks(
      '- [ ] task\n  ```\n  \u00a0code\n  ```',
      {
        ...config,
        customNestedParser: source => {
          nestedSources.push(source)
          return []
        },
      },
      { ...lexer, isParagraphContinuation: () => false },
    )

    expect(nestedSources).toEqual(['```\n\u00a0code\n```'])
  })

  it('uses the indent level returned by extractItemData', () => {
    const result = parseIndentedBlocks(
      '- [ ] task\n  outside',
      { ...config, extractItemData: match => ({ indentLevel: 2, mainContent: match[4] }) },
      lexer,
    )

    expect(result?.raw).toBe('- [ ] task\n')
  })
})
