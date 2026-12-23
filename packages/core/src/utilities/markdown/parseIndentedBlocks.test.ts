import { describe, expect, it } from 'vite-plus/test'

import { parseIndentedBlocks } from './parseIndentedBlocks.js'

const config = {
  itemPattern: /^(\s*)([-+*])\s+\[([ xX])\]\s+(.*)$/,
  extractItemData: (match: RegExpMatchArray) => ({
    indentLevel: match[1].length,
    mainContent: match[4],
  }),
  createToken: (data: any, nestedTokens?: any[]) => ({
    type: 'taskItem',
    raw: '',
    nestedTokens,
    ...data,
  }),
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

  it('measures a leading tab as four columns when collecting nested lines', () => {
    const paragraphLexer = {
      inlineTokens: () => [],
      blockTokens: (source: string) => [{ type: 'paragraph', raw: source }],
    }

    const tabbed = parseIndentedBlocks('\t- [ ] task\n  outside', config, paragraphLexer)
    const spaced = parseIndentedBlocks('    - [ ] task\n  outside', config, paragraphLexer)

    expect(tabbed?.items[0].mainContent).toBe('task')
    expect(spaced?.items[0].mainContent).toBe('task')
  })

  it('dedents tab-indented nested content to the marker column', () => {
    const listLexer = {
      inlineTokens: () => [],
      blockTokens: (source: string) =>
        source.includes('- [ ]')
          ? [{ type: 'list', raw: source }]
          : [{ type: 'paragraph', raw: source }],
    }

    const result = parseIndentedBlocks('\t- [ ] task\n\t  - [ ] sub', config, listLexer)

    expect(result?.items[0].nestedTokens).toEqual([{ type: 'list', raw: '- [ ] sub' }])
  })
})
