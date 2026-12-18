import { DocumentExtension } from '../extensions/document.js'
import { ParagraphExtension } from '../extensions/paragraph.js'
import { TextExtension } from '../extensions/text.js'
import type { Extensions } from '../types.js'
import { findDuplicates } from '../utilities/findDuplicates.js'
import { flattenExtensions } from './flattenExtensions.js'
import { getExtensionField } from './getExtensionField.js'
import { sortExtensions } from './sortExtensions.js'

export interface ResolveExtensionsOptions {
  /**
   * Whether to include the built-in `Paragraph` node when no `paragraph` node is provided.
   * @default true
   */
  includeParagraph?: boolean
  /**
   * External top node name from `schemaSpec.topNode`. When set to a node other than `'doc'`,
   * the default `DocumentExtension` fallback is omitted.
   */
  topNode?: string
}

/**
 * Returns a flattened and sorted extension list with built-in base nodes
 * (`DocumentExtension`, `TextExtension`, and optionally `ParagraphExtension`) added as fallbacks when missing.
 * Also checks for duplicated extensions and warns the user.
 * @param extensions An array of Tiptap extensions
 * @param options Resolution options
 * @returns A flattened and sorted array of Tiptap extensions
 * @example
 * const resolved = resolveExtensions([DocumentExtension.extend({ content: 'inline*' })], {
 *   includeParagraph: false,
 * })
 */
export function resolveExtensions(
  extensions: Extensions,
  options?: ResolveExtensionsOptions,
): Extensions {
  const flattened = flattenExtensions(extensions)
  const fallbacks: Extensions = []

  const hasTopNode = flattened.some(
    extension =>
      extension.type === 'node' &&
      (Boolean(getExtensionField(extension, 'topNode')) || extension.name === 'doc'),
  )
  const hasText = flattened.some(
    extension => extension.type === 'node' && extension.name === 'text',
  )
  const hasParagraph = flattened.some(
    extension => extension.type === 'node' && extension.name === 'paragraph',
  )

  if (!hasTopNode && (!options?.topNode || options.topNode === 'doc')) {
    fallbacks.push(DocumentExtension)
  }

  if (!hasText) {
    fallbacks.push(TextExtension)
  }

  if (options?.includeParagraph !== false && !hasParagraph) {
    fallbacks.push(ParagraphExtension)
  }

  const resolvedExtensions = sortExtensions([...fallbacks, ...flattened])
  const duplicatedNames = findDuplicates(resolvedExtensions.map(extension => extension.name))

  if (duplicatedNames.length) {
    console.warn(
      `[tiptap warn]: Duplicate extension names found: [${duplicatedNames
        .map(item => `'${item}'`)
        .join(', ')}]. This can lead to issues.`,
    )
  }

  return resolvedExtensions
}
