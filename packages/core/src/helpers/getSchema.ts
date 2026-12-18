import type { Schema } from '@tiptap/pm/model'

import type { Editor } from '../Editor.js'
import type { Extensions } from '../types.js'
import { getSchemaByResolvedExtensions } from './getSchemaByResolvedExtensions.js'
import { type ResolveExtensionsOptions, resolveExtensions } from './resolveExtensions.js'

/**
 * Creates a ProseMirror schema from a list of Tiptap extensions.
 * @param extensions An array of Tiptap extensions
 * @param editor Optional editor instance passed to schema callbacks
 * @param options Extension resolution options
 * @returns A ProseMirror schema
 * @example
 * const schema = getSchema([DocumentExtension.extend({ content: 'inline*' })], undefined, {
 *   includeParagraph: false,
 * })
 */
export function getSchema(
  extensions: Extensions,
  editor?: Editor,
  options?: ResolveExtensionsOptions,
): Schema {
  const resolvedExtensions = resolveExtensions(extensions, options)

  return getSchemaByResolvedExtensions(resolvedExtensions, editor)
}
