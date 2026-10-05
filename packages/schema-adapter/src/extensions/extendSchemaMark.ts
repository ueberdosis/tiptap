import type { ExtensionAttribute, Mark } from '@tiptap/core'

import { createSchemaAttributes } from './createSchemaAttributes.js'
import type { SchemaMark } from '../types/SchemaDefinition.js'

export function extendSchemaMark(
  extension: Mark,
  spec: SchemaMark,
  attributes: ExtensionAttribute[],
): Mark {
  return extension.extend({
    priority: 100,
    inclusive: () => spec.inclusive,
    excludes: () => spec.excludes,
    group: () => spec.group,
    spanning: () => spec.spanning,
    code: () => spec.code ?? false,
    addExtensions: () => [],
    addAttributes: () => createSchemaAttributes(extension.name, spec.attrs, attributes),
  })
}
