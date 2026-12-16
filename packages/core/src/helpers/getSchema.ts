import type { Schema } from '@tiptap/pm/model'

import type { Editor } from '../Editor.js'
import type { Extensions } from '../types.js'
import { getSchemaByResolvedExtensions } from './getSchemaByResolvedExtensions.js'
import { type ResolveExtensionsOptions, resolveExtensions } from './resolveExtensions.js'

export function getSchema(
  extensions: Extensions,
  editor?: Editor,
  options?: ResolveExtensionsOptions,
): Schema {
  const resolvedExtensions = resolveExtensions(extensions, options)

  return getSchemaByResolvedExtensions(resolvedExtensions, editor)
}
