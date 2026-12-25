import type { Schema } from '@tiptap/pm/model'

import type { Editor } from '../Editor.js'
import type { Extensions, Storage } from '../types.js'
import { getSchemaByResolvedExtensions } from './getSchemaByResolvedExtensions.js'
import { resolveExtensions } from './resolveExtensions.js'

export function getSchema(extensions: Extensions, editor?: Editor): Schema {
  const storages = new Map<Extensions[number], Storage>()
  const resolvedExtensions = resolveExtensions(extensions, storages)

  return getSchemaByResolvedExtensions(resolvedExtensions, editor, undefined, storages)
}
