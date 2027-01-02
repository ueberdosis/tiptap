import type {
  JSONContent,
  MarkdownParseHelpers,
  MarkdownParseResult,
  MarkdownToken,
  MarkdownTokenizer,
} from '../../types.js'
import { parseShortcodeAttributes } from './parseShortcodeAttributes.js'

/**
 * Serialize attributes back to shortcode format
 * Always quotes all values with double quotes
 */
function serializeShortcodeAttributes(attrs: Record<string, any>): string {
  return Object.entries(attrs)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${key}="${value}"`)
    .join(' ')
}

/**
 * Configuration for an allowed attribute in markdown serialization.
 * Can be a simple string (attribute name) or an object with additional options.
 */
export type AllowedAttribute =
  | string
  | {
      /** The attribute name */
      name: string
      /**
       * If provided, the attribute will be skipped during serialization when its value
       * equals this default value. This keeps markdown output clean by omitting
       * attributes that have their default values.
       */
      skipIfDefault?: any
    }

export interface InlineMarkdownSpecOptions {
  /** The Tiptap node name this spec is for */
  nodeName: string
  /** The shortcode name (defaults to nodeName if not provided) */
  name?: string
  /** Function to extract content from the node for serialization */
  getContent?: (node: any) => string
  /** Function to parse attributes from the attribute string */
  parseAttributes?: (attrString: string) => Record<string, any>
  /** Function to serialize attributes to string */
  serializeAttributes?: (attrs: Record<string, any>) => string
  /** Default attributes to apply when parsing */
  defaultAttributes?: Record<string, any>
  /** Whether this is a self-closing shortcode (no content, like [emoji name=party]) */
  selfClosing?: boolean
  /**
   * Allowlist of attributes to include in markdown serialization.
   * If not provided, all attributes are included.
   *
   * Each item can be either:
   * - A string: the attribute name (always included if present)
   * - An object: `{ name: string, skipIfDefault?: any }` for conditional inclusion
   *
   * @example
   * // Simple string attributes (backward compatible)
   * allowedAttributes: ['id', 'label']
   *
   * // Mixed with conditional attributes
   * allowedAttributes: [
   *   'id',
   *   'label',
   *   { name: 'mentionSuggestionChar', skipIfDefault: '@' }
   * ]
   */
  allowedAttributes?: AllowedAttribute[]
}

/**
 * Creates a complete markdown spec for inline nodes using attribute syntax.
 *
 * The generated spec handles:
 * - Parsing shortcode syntax with `[nodeName attributes]content[/nodeName]` format
 * - Self-closing shortcodes like `[emoji name=party_popper]`
 * - Extracting and parsing attributes from the opening tag
 * - Rendering inline elements back to shortcode markdown
 * - Supporting both content-based and self-closing inline elements
 *
 * @param options - Configuration for the inline markdown spec
 * @returns Complete markdown specification object
 *
 * @example
 * ```ts
 * // Self-closing mention: [mention id="madonna" label="Madonna"]
 * const mentionSpec = createInlineMarkdownSpec({
 *   nodeName: 'mention',
 *   selfClosing: true,
 *   defaultAttributes: { type: 'user' },
 *   allowedAttributes: ['id', 'label'] // Only these get rendered to markdown
 * })
 *
 * // Self-closing emoji: [emoji name="party_popper"]
 * const emojiSpec = createInlineMarkdownSpec({
 *   nodeName: 'emoji',
 *   selfClosing: true,
 *   allowedAttributes: ['name']
 * })
 *
 * // With content: [highlight color="yellow"]text[/highlight]
 * const highlightSpec = createInlineMarkdownSpec({
 *   nodeName: 'highlight',
 *   selfClosing: false,
 *   allowedAttributes: ['color', 'style']
 * })
 *
 * // Usage in extension:
 * export const Mention = Node.create({
 *   name: 'mention', // Must match nodeName
 *   // ... other config
 *   markdown: mentionSpec
 * })
 * ```
 */
export function createInlineMarkdownSpec(options: InlineMarkdownSpecOptions): {
  parseMarkdown: (token: MarkdownToken, h: MarkdownParseHelpers) => MarkdownParseResult
  markdownTokenizer: MarkdownTokenizer
  renderMarkdown: (node: JSONContent) => string
} {
  const {
    nodeName,
    name: shortcodeName,
    getContent,
    parseAttributes = parseShortcodeAttributes,
    serializeAttributes = serializeShortcodeAttributes,
    defaultAttributes = {},
    selfClosing = false,
    allowedAttributes,
  } = options

  // Use shortcodeName for markdown syntax, fallback to nodeName
  const shortcode = shortcodeName || nodeName

  // Helper function to filter attributes based on allowlist
  const filterAttributes = (attrs: Record<string, any>) => {
    if (!allowedAttributes) {
      return attrs
    }

    const filtered: Record<string, any> = {}
    allowedAttributes.forEach(attr => {
      // Handle both string and object formats for backward compatibility
      const attrName = typeof attr === 'string' ? attr : attr.name
      const skipIfDefault = typeof attr === 'string' ? undefined : attr.skipIfDefault

      if (attrName in attrs) {
        const value = attrs[attrName]

        // Skip if value equals the default (when skipIfDefault is specified)
        if (skipIfDefault !== undefined && value === skipIfDefault) {
          return
        }

        filtered[attrName] = value
      }
    })
    return filtered
  }

  // Escape special regex characters in shortcode name
  const escapedShortcode = shortcode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // A quote opens a value only after `=`. Its closing quote must be followed by whitespace or `]`.
  // The closing quote must not follow `=`, or an unmatched quote pairs with the next value's opening quote.
  // An unmatched quote is ordinary text, so the tag ends at the first `]`.
  // The alternatives are exclusive, so a closed quoted value cannot also match one character at a time.
  const quoted = '"[^"]*(?<!=)"(?=[\\s\\]])|\'[^\']*(?<!=)\'(?=[\\s\\]])'
  const attributePattern = `(?:=(?:${quoted})|=(?!${quoted})|[^=\\]])*`
  // First-`]` fallback for input where a later quote pairs with an unmatched one.
  const fallbackAttributePattern = '[^\\]]*'

  // Find the `]` that ends the attribute part, skipping closed quoted values.
  // A closing quote must be followed by whitespace or `]` and must not follow `=`.
  const findAttributeEnd = (src: string, from: number): number => {
    let index = from

    while (index < src.length) {
      if (src[index] === '=' && (src[index + 1] === '"' || src[index + 1] === "'")) {
        const closingQuote = src.indexOf(src[index + 1], index + 2)

        if (closingQuote !== -1) {
          const next = src[closingQuote + 1]

          if (src[closingQuote - 1] !== '=' && (next === ']' || /\s/.test(next ?? ''))) {
            index = closingQuote + 1
            continue
          }
        }
      }

      if (src[index] === ']') {
        return index
      }

      index += 1
    }

    return -1
  }

  // Scan once for the first shortcode start instead of rescanning the input for each prefix.
  const findShortcodeStart = (src: string): number => {
    const openTag = `[${shortcode}`
    const closingTag = `[/${shortcode}]`
    const lastClosingTag = selfClosing ? -1 : src.lastIndexOf(closingTag)

    if (!selfClosing && lastClosingTag === -1) {
      return -1
    }

    const start = src.indexOf(openTag)

    if (start === -1) {
      return -1
    }

    let attributeEnd = findAttributeEnd(src, start + openTag.length)

    // The first-`]` fallback must match tokenize when the quote-aware scan finds no end.
    if (attributeEnd === -1 || (!selfClosing && attributeEnd > lastClosingTag)) {
      attributeEnd = src.indexOf(']', start + openTag.length)
    }

    // If this first prefix cannot close, no later prefix can close either.
    if (attributeEnd === -1 || (!selfClosing && attributeEnd > lastClosingTag)) {
      return -1
    }

    return start
  }

  return {
    parseMarkdown: (token: MarkdownToken, h: MarkdownParseHelpers) => {
      const attrs = { ...defaultAttributes, ...token.attributes }

      if (selfClosing) {
        // Self-closing nodes like mentions are atomic - no content
        return h.createNode(nodeName, attrs)
      }

      // Nodes with content
      const content = getContent ? getContent(token) : token.content || ''
      if (content) {
        // For inline content, create text nodes using the proper helper
        return h.createNode(nodeName, attrs, [h.createTextNode(content)])
      }
      return h.createNode(nodeName, attrs, [])
    },

    markdownTokenizer: {
      name: nodeName,
      level: 'inline' as const,
      start(src: string) {
        return findShortcodeStart(src)
      },
      tokenize(src, _tokens, _lexer) {
        // Use non-global regex to match from the start of the string
        const buildPattern = (attrs: string) =>
          selfClosing
            ? new RegExp(`^\\[${escapedShortcode}\\s*(${attrs})\\]`)
            : new RegExp(
                `^\\[${escapedShortcode}\\s*(${attrs})\\]([\\s\\S]*?)\\[\\/${escapedShortcode}\\]`,
              )

        const match =
          src.match(buildPattern(attributePattern)) ??
          src.match(buildPattern(fallbackAttributePattern))

        if (!match) {
          return undefined
        }

        let content = ''
        let attrString = ''

        if (selfClosing) {
          // Self-closing: [shortcode attr="value"]
          const [, attrs] = match
          attrString = attrs
        } else {
          // With content: [shortcode attr="value"]content[/shortcode]
          const [, attrs, contentMatch] = match
          attrString = attrs
          content = contentMatch || ''
        }

        // Parse attributes from the attribute string
        const attributes = parseAttributes(attrString.trim())

        return {
          type: nodeName,
          raw: match[0],
          content: content.trim(),
          attributes,
        }
      },
    },

    renderMarkdown: (node: JSONContent) => {
      let content = ''
      if (getContent) {
        content = getContent(node)
      } else if (node.content && node.content.length > 0) {
        // Extract text from content array for inline nodes
        content = node.content
          .filter((child: any) => child.type === 'text')
          .map((child: any) => child.text)
          .join('')
      }

      const filteredAttrs = filterAttributes(node.attrs || {})
      const attrs = serializeAttributes(filteredAttrs)
      const attrString = attrs ? ` ${attrs}` : ''

      if (selfClosing) {
        return `[${shortcode}${attrString}]`
      }

      return `[${shortcode}${attrString}]${content}[/${shortcode}]`
    },
  }
}
