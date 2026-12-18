import type { Node as PMNode } from '@tiptap/core/pm/model'

// A `width` declaration, but not `min-width` or `max-width`.
const WIDTH_DECLARATION = /(^|;)\s*width\s*:/i

/**
 * Whether a CSS declaration list sets a width.
 */
export function setsWidth(style: unknown): boolean {
  return typeof style === 'string' && WIDTH_DECLARATION.test(style)
}

/**
 * Whether a `style` attribute on the table node sets a width.
 * The table extension defines no such attribute, but another extension may add one.
 */
export function hasUserWidth(node: PMNode): boolean {
  return setsWidth(node.attrs.style)
}
