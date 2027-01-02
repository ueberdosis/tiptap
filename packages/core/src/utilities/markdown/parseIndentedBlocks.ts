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

function continuesParagraph(line: string, blockTokens: (src: string) => any[]) {
  // "text" simulates an open paragraph and is never included in the result.
  const source = `text\n${line}\n`
  const token = blockTokens(source)[0]

  return (token?.type === 'paragraph' || token?.type === 'text') && token.raw === source
}

/** Joins paragraph continuation lines and leaves nested blocks for separate parsing. */
function parseContinuation(
  mainContent: string,
  lines: string[],
  lexer: {
    blockTokens: (src: string) => any[]
    isParagraphContinuation?: (line: string) => boolean
  },
) {
  const isContinuation =
    lexer.isParagraphContinuation ?? (line => continuesParagraph(line, lexer.blockTokens))
  let continuationLength = 0

  for (const line of lines) {
    if (!line.trim() || !isContinuation(line)) {
      break
    }

    continuationLength += 1
  }

  return {
    mainContent: [
      mainContent,
      ...lines.slice(0, continuationLength).map(line => line.trimStart()),
    ].join('\n'),
    nestedContent: lines.slice(continuationLength).join('\n'),
  }
}

function readLine(src: string, start: number) {
  const end = src.indexOf('\n', start)
  return src.slice(start, end === -1 ? undefined : end)
}

function readNestedLines(src: string, start: number, indentLevel: number) {
  const lines: string[] = []
  let offset = start
  let end = start
  let nestedLineCount = 0

  while (offset < src.length) {
    const line = readLine(src, offset)
    const hasContent = /\S/.test(line)

    if (hasContent && getIndentColumns(line) <= indentLevel) {
      break
    }

    lines.push(line)
    offset += line.length + 1

    // Keep blank lines only if more nested content follows.
    if (hasContent) {
      end = offset
      nestedLineCount = lines.length
    }
  }

  lines.length = nestedLineCount
  return { lines, end }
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
    isParagraphContinuation?: (line: string) => boolean
  },
):
  | {
      items: ParsedBlock[]
      raw: string
    }
  | undefined {
  const items: ParsedBlock[] = []
  const baseIndentSize = config.baseIndentSize || 2
  let offset = 0

  while (offset <= src.length) {
    const line = readLine(src, offset)
    const itemMatch = line.match(config.itemPattern)

    if (!itemMatch) {
      if (items.length > 0 || line.trim()) {
        break
      }

      offset += line.length + 1
      continue
    }

    const itemData = config.extractItemData(itemMatch)
    const { indentLevel, mainContent } = itemData
    const leading = line.match(/^\s*/)?.[0] ?? ''
    const itemIndent = indentLevel === leading.length ? getIndentColumns(leading) : indentLevel
    const { lines: nestedContent, end } = readNestedLines(src, offset + line.length + 1, itemIndent)
    offset = end
    let nestedTokens: any[] | undefined

    if (nestedContent.length > 0) {
      const continuation = parseContinuation(
        mainContent,
        nestedContent.map(nestedLine => dedentLine(nestedLine, itemIndent + baseIndentSize)),
        lexer,
      )
      itemData.mainContent = continuation.mainContent
      const dedentedNested = continuation.nestedContent

      if (dedentedNested.trim()) {
        // Use custom nested parser if provided, otherwise fall back to default
        if (config.customNestedParser) {
          nestedTokens = config.customNestedParser(dedentedNested)
        } else {
          nestedTokens = lexer.blockTokens(dedentedNested)
        }
      }
    }

    items.push(config.createToken(itemData, nestedTokens))
  }

  if (items.length === 0) {
    return undefined
  }

  return {
    items,
    raw: src.slice(0, offset),
  }
}
