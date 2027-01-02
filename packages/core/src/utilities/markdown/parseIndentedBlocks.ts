/**
 * @fileoverview Utility for parsing indented markdown blocks with hierarchical nesting.
 *
 * This utility handles the complex logic of parsing markdown blocks that can contain
 * nested content based on indentation levels, maintaining proper hierarchical structure
 * for lists, task lists, and other indented block types.
 */

export interface ParsedBlock {
  type: string
  raw: string
  mainContent: string
  indentLevel: number
  nestedContent?: string
  nestedTokens?: any[]
  [key: string]: any
}

export interface BlockParserConfig {
  /** Regex pattern to match block items */
  itemPattern: RegExp
  /** Function to extract data from regex match */
  extractItemData: (match: RegExpMatchArray) => {
    mainContent: string
    indentLevel: number
    [key: string]: any
  }
  /** Function to create the final token */
  createToken: (data: any, nestedTokens?: any[]) => ParsedBlock
  /** Base indentation to remove from nested content (default: 2 spaces) */
  baseIndentSize?: number
  /** Whether the opening paragraph can continue without further indentation. */
  canContinueUnindented?: (previousLine: string) => boolean
  /**
   * Custom parser for nested content. If provided, this will be called instead
   * of the default lexer.blockTokens() for parsing nested content.
   * This allows recursive parsing of the same block type.
   */
  customNestedParser?: (dedentedContent: string) => any[] | undefined
}

function getIndentColumns(line: string) {
  const tabSize = 4
  let columns = 0

  for (const character of line.match(/^\s*/)?.[0] ?? '') {
    columns += character === '\t' ? tabSize - (columns % tabSize) : 1
  }

  return columns
}

function dedentLine(line: string, indentSize: number) {
  const whitespace = line.match(/^\s*/)?.[0] ?? ''
  let columns = 0
  let result = ''

  for (const character of whitespace) {
    const width = character === '\t' ? 4 - (columns % 4) : 1
    const removed = Math.max(0, Math.min(width, indentSize - columns))

    // Only tabs become spaces, other whitespace past the boundary stays as written.
    result += character === '\t' ? ' '.repeat(width - removed) : removed ? '' : character
    columns += width
  }

  return result + line.slice(whitespace.length)
}

function isParagraphToken(token: { type?: string } | undefined) {
  return token?.type === 'paragraph' || token?.type === 'text'
}

function continuesParagraph(line: string, blockTokens: (src: string) => any[], nextLine?: string) {
  if (nextLine !== undefined) {
    // Tables and setext headings need a second line. Ordered markers need an open paragraph.
    const first = blockTokens(`${line}\n${nextLine}\n`)[0]
    if (first && !(first.type === 'list' && first.ordered)) {
      return isParagraphToken(first)
    }
  }

  // "text" simulates an open paragraph and is never included in the result.
  const source = `text\n${line}\n`
  const token = blockTokens(source)[0]

  return isParagraphToken(token) && token.raw === source
}

function blockLookahead(lines: string[], start: number) {
  const next = lines[start + 1] ?? ''
  const line = lines[start].trimStart()
  if (!line.startsWith('[')) {
    return next
  }

  // A reference label can span lines, with its destination on the following line.
  for (let index = start; index < lines.length; index += 1) {
    const part = index === start ? line.slice(1) : lines[index]
    const bracket = part.replace(/\\./g, '').match(/\[|\]:?/)
    if (bracket) {
      return bracket[0] === ']:' ? lines.slice(start + 1, index + 2).join('\n') : next
    }
  }

  return next
}

function parseContinuation(
  lines: string[],
  start: number,
  contentIndent: number,
  item: ReturnType<BlockParserConfig['extractItemData']>,
  config: BlockParserConfig,
  isContinuation: (line: string, nextLine?: string) => boolean,
) {
  const paragraph = [item.mainContent]
  let end = start + 1

  while (end < lines.length) {
    const source = lines[end]
    const indent = getIndentColumns(source)
    if (!/\S/.test(source) || indent < item.indentLevel) {
      break
    }

    let nextLine: string | undefined
    if (indent === item.indentLevel) {
      if (!config.canContinueUnindented?.(lines[end - 1]) || source.match(config.itemPattern)) {
        break
      }

      nextLine = blockLookahead(lines, end)
    }

    const line = dedentLine(source, contentIndent)
    if (!isContinuation(line, nextLine)) {
      break
    }

    paragraph.push(line.trimStart())
    end += 1
  }

  return { mainContent: paragraph.join('\n'), end }
}

function nestedContentEnd(lines: string[], start: number, indentLevel: number) {
  let end = start

  for (let index = start; index < lines.length; index += 1) {
    const line = lines[index]
    if (!/\S/.test(line)) {
      continue
    }

    if (getIndentColumns(line) <= indentLevel) {
      break
    }

    // Only include blank lines between nested blocks.
    end = index + 1
  }

  return end
}

/**
 * Parses markdown text into hierarchical indented blocks with proper nesting.
 *
 * This utility handles:
 * - Line-by-line parsing with pattern matching
 * - Hierarchical nesting based on indentation levels
 * - Nested content collection and parsing
 * - Empty line handling
 * - Content dedenting for nested blocks
 *
 * The key difference from flat parsing is that this maintains the hierarchical
 * structure where nested items become `nestedTokens` of their parent items,
 * rather than being flattened into a single array.
 *
 * @param src - The markdown source text to parse
 * @param config - Configuration object defining how to parse and create tokens
 * @param lexer - Markdown lexer for parsing nested content
 * @returns Parsed result with hierarchical items, or undefined if no matches
 *
 * @example
 * ```ts
 * const result = parseIndentedBlocks(src, {
 *   itemPattern: /^(\s*)([-+*])\s+\[([ xX])\]\s+(.*)$/,
 *   extractItemData: (match) => ({
 *     indentLevel: match[1].length,
 *     mainContent: match[4],
 *     checked: match[3].toLowerCase() === 'x'
 *   }),
 *   createToken: (data, nestedTokens) => ({
 *     type: 'taskItem',
 *     checked: data.checked,
 *     text: data.mainContent,
 *     nestedTokens
 *   })
 * }, lexer)
 * ```
 */
export function parseIndentedBlocks(
  src: string,
  config: BlockParserConfig,
  lexer: {
    inlineTokens: (src: string) => any[]
    blockTokens: (src: string) => any[]
    isParagraphContinuation?: (line: string, nextLine?: string) => boolean
  },
):
  | {
      items: ParsedBlock[]
      raw: string
    }
  | undefined {
  const lines = src.split('\n')
  const items: ParsedBlock[] = []
  let index = 0
  const isContinuation =
    lexer.isParagraphContinuation ??
    ((line, nextLine) => continuesParagraph(line, lexer.blockTokens, nextLine))

  while (index < lines.length) {
    const currentLine = lines[index]
    const itemMatch = currentLine.match(config.itemPattern)

    if (!itemMatch) {
      if (items.length > 0 || currentLine.trim()) {
        break
      }

      index += 1
      continue
    }

    const itemData = config.extractItemData(itemMatch)
    const { indentLevel } = itemData
    const leading = currentLine.match(/^\s*/)?.[0] ?? ''
    const itemIndent = indentLevel === leading.length ? getIndentColumns(leading) : indentLevel
    const contentIndent = itemIndent + (config.baseIndentSize || 2)
    const { mainContent, end } = parseContinuation(
      lines,
      index,
      contentIndent,
      { indentLevel: itemIndent, mainContent: itemData.mainContent },
      config,
      isContinuation,
    )
    if (itemData.mainContent !== mainContent) {
      itemData.mainContent = mainContent
    }
    index = nestedContentEnd(lines, end, itemIndent)

    let nestedTokens: any[] | undefined
    if (index > end) {
      const nestedContent = lines
        .slice(end, index)
        .map(line => dedentLine(line, contentIndent))
        .join('\n')
      nestedTokens = config.customNestedParser
        ? config.customNestedParser(nestedContent)
        : lexer.blockTokens(nestedContent)
    }

    items.push(config.createToken(itemData, nestedTokens))
  }

  if (items.length === 0) {
    return undefined
  }

  return {
    items,
    raw: lines.slice(0, index).join('\n') + (index < lines.length ? '\n' : ''),
  }
}
