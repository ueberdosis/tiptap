import type { JSONContent } from '@tiptap/core'

/**
 * @fileoverview Utility functions for rendering nested content in markdown.
 *
 * This module provides reusable utilities for extensions that need to render
 * content with a prefix on the main line and properly indented nested content.
 */

/**
 * Utility function for rendering content with a main line prefix and nested indented content.
 *
 * This function handles the common pattern of rendering content with:
 * 1. A main line with a prefix (like "- " for lists, "> " for blockquotes, etc.)
 * 2. Nested content that gets indented properly
 *
 * @param node - The ProseMirror node representing the content
 * @param h - The markdown renderer helper
 * @param prefixOrGenerator - Either a string prefix or a function that generates the prefix from context
 * @param ctx - Optional context object (used when prefixOrGenerator is a function)
 * @param options - Optional rendering options
 * @param options.alignNestedToPrefix - Indent nested content to the width of the prefix
 * instead of the configured indent size, when the configured one is narrower
 * @param options.indentMainContent - Indent continuation lines in the opening paragraph
 * @returns The rendered markdown string
 *
 * @example
 * ```ts
 * // For a bullet list item with static prefix
 * return renderNestedMarkdownContent(node, h, '- ')
 *
 * // For a task item with static prefix
 * const prefix = `- [${node.attrs?.checked ? 'x' : ' '}] `
 * return renderNestedMarkdownContent(node, h, prefix)
 *
 * // For an ordered list item, where the nested block has to line up with the marker
 * return renderNestedMarkdownContent(node, h, '10. ', ctx, { alignNestedToPrefix: true })
 *
 * // For a blockquote with static prefix
 * return renderNestedMarkdownContent(node, h, '> ')
 *
 * // For content with dynamic prefix based on context
 * return renderNestedMarkdownContent(node, h, ctx => {
 *   if (ctx.parentType === 'orderedList') {
 *     return `${ctx.index + 1}. `
 *   }
 *   return '- '
 * }, ctx)
 *
 * // Custom extension example
 * const CustomContainer = Node.create({
 *   name: 'customContainer',
 *   // ... other config
 *   markdown: {
 *     render: (node, h) => {
 *       const type = node.attrs?.type || 'info'
 *       return renderNestedMarkdownContent(node, h, `[${type}] `)
 *     }
 *   }
 * })
 * ```
 */
const TAB_STOP = 4

/** Width of indentation in Markdown columns, where a tab runs to the next tab stop. */
function columnWidth(text: string): number {
  let width = 0

  for (const character of text) {
    width = character === '\t' ? width + TAB_STOP - (width % TAB_STOP) : width + 1
  }

  return width
}

export function renderNestedMarkdownContent(
  node: JSONContent,
  h: {
    renderChildren: (nodes: JSONContent[]) => string
    renderChild?: (node: JSONContent, index: number) => string
    indent: (text: string) => string
  },
  prefixOrGenerator: string | ((ctx: any) => string),
  ctx?: any,
  options?: {
    /** See the `@param` note above. */
    alignNestedToPrefix?: boolean
    /** Indent continuation lines in the opening paragraph. */
    indentMainContent?: boolean
  },
): string {
  if (!node || !Array.isArray(node.content)) {
    return ''
  }

  // Determine the prefix based on the input
  const prefix =
    typeof prefixOrGenerator === 'function' ? prefixOrGenerator(ctx) : prefixOrGenerator

  const [content, ...children] = node.content

  // Render the main content (typically a paragraph)
  const mainContent = h.renderChildren([content])
  const indentedMain = options?.indentMainContent
    ? mainContent
        .split('\n')
        .map((line, index) => (index === 0 ? line : h.indent(line)))
        .join('\n')
    : mainContent
  let output = `${prefix}${indentedMain}`

  // Handle nested children with proper indentation
  if (children && children.length > 0) {
    let previousRenderedType = content?.type

    children.forEach((child, index) => {
      const childContent = h.renderChild?.(child, index + 1) ?? h.renderChildren([child])
      if (childContent !== undefined && childContent !== null) {
        // Split the child content by lines and indent each line
        const indentLine = (line: string) => {
          if (!options?.alignNestedToPrefix) {
            return h.indent(line)
          }

          // Keep the configured indentation when it already reaches the
          // content column, so `Markdown.indentation` still applies. A tab
          // runs to the next tab stop, so it is wider than its one character.
          const configured = h.indent('')
          const prefixWidth = columnWidth(prefix)

          return (
            (columnWidth(configured) >= prefixWidth ? configured : ' '.repeat(prefixWidth)) + line
          )
        }

        const indentedChild = childContent
          .split('\n')
          .map(line => (line ? indentLine(line) : indentLine('')))
          .join('\n')

        const isAdjacentTable = child.type === 'table' && previousRenderedType === 'table'
        const separator = child.type === 'paragraph' || isAdjacentTable ? '\n\n' : '\n'
        output += `${separator}${indentedChild}`
        previousRenderedType = child.type
      }
    })
  }

  return output
}
