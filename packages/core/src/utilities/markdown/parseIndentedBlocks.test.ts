import { describe, expect, it } from 'vite-plus/test'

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
  it('keeps the trailing newline in raw when the source has one', () => {
    const result = parseIndentedBlocks('- [ ] first\n- [ ] second\n', config, lexer)

    expect(result?.raw).toBe('- [ ] first\n- [ ] second\n')
  })

  it('does not add a newline to raw at the end of the source', () => {
    const result = parseIndentedBlocks('- [ ] first\n- [ ] second', config, lexer)

    expect(result?.items).toHaveLength(2)
    expect(result?.raw).toBe('- [ ] first\n- [ ] second')
  })

  it('requires indentation by default even for paragraph text', () => {
    const result = parseIndentedBlocks('- [ ] first\n  continued\noutside', config, {
      ...lexer,
      isParagraphContinuation: () => true,
    })

    expect(result?.raw).toBe('- [ ] first\n  continued\n')
    expect(result?.items[0].mainContent).toBe('first\ncontinued')
  })

  it('does not modify extracted data for a single line', () => {
    const result = parseIndentedBlocks(
      '- [ ] first',
      {
        ...config,
        extractItemData: match => Object.freeze(config.extractItemData(match)),
      },
      lexer,
    )

    expect(result?.items[0].mainContent).toBe('first')
  })

  it.each(['\t', '    '])('measures %j indentation in columns', indent => {
    const result = parseIndentedBlocks(`${indent}- [ ] task\n  outside`, config, lexer)

    expect(result?.items).toHaveLength(1)
    expect(result?.items[0].mainContent).toBe('task')
    expect(result?.raw).toBe(`${indent}- [ ] task\n`)
  })

  it('only continues a tab-indented paragraph at the same column or deeper', () => {
    const result = parseIndentedBlocks(
      '\t- [ ] first\n    continued\n  outside',
      { ...config, canContinueUnindented: () => true },
      { ...lexer, isParagraphContinuation: () => true },
    )

    expect(result?.items[0].mainContent).toBe('first\ncontinued')
    expect(result?.raw).toBe('\t- [ ] first\n    continued\n')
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
