import { flattenExtensions, getAttributesFromExtensions, getSchema, Mark, Node } from '@tiptap/core'
import type { Extensions } from '@tiptap/core'
import { Schema } from '@tiptap/pm/model'

import { assertSchemaStructure } from '../utils/assertSchemaStructure.js'
import { extendSchemaMark } from './extendSchemaMark.js'
import { extendSchemaNode } from './extendSchemaNode.js'
import { parseSchemaDefinition } from '../utils/parseSchemaDefinition.js'
import type { SchemaDefinition } from '../types/SchemaDefinition.js'

/**
 * Applies schema rules to local extensions. Replaces inherited rules too.
 * Every node and mark needs a local extension with the same name and kind.
 * Sets node and mark priority to 100 so their order follows the schema.
 * Keeps other extension priorities.
 * @param options Schema data and local extensions.
 * @returns Extensions to pass to a new editor.
 * @throws If the schema is invalid or local extensions conflict with it.
 * @example
 * import { Node } from '@tiptap/core'
 * import { composeSchemaExtensions } from '@tiptap/schema-adapter'
 *
 * const extensions = composeSchemaExtensions({
 *   schema: { nodes: { doc: { content: 'text*' }, text: {} } },
 *   extensions: [Node.create({ name: 'doc' }), Node.create({ name: 'text' })],
 * })
 */
export function composeSchemaExtensions(options: {
  schema: SchemaDefinition
  extensions: Extensions
}): Extensions {
  const definition = parseSchemaDefinition(options.schema)
  const localExtensions = flattenExtensions(options.extensions)
  const names = new Set<string>()

  localExtensions.forEach(extension => {
    if (names.has(extension.name)) {
      throw new Error(`Duplicate local extension '${extension.name}'`)
    }
    names.add(extension.name)
    if (extension instanceof Node && !Object.hasOwn(definition.nodes, extension.name)) {
      throw new Error(`Local node '${extension.name}' is missing from the server schema`)
    }
    if (extension instanceof Mark && !Object.hasOwn(definition.marks ?? {}, extension.name)) {
      throw new Error(`Local mark '${extension.name}' is missing from the server schema`)
    }
  })

  const attributes = getAttributesFromExtensions(localExtensions)
  const extensions: Extensions = []
  Object.keys(definition.nodes).forEach(name => {
    const local = localExtensions.find(extension => extension.name === name)
    if (!(local instanceof Node)) {
      throw new Error(`Missing local node implementation for '${name}'`)
    }
    extensions.push(extendSchemaNode(local, definition, attributes))
  })
  Object.entries(definition.marks ?? {}).forEach(([name, spec]) => {
    const local = localExtensions.find(extension => extension.name === name)
    if (!(local instanceof Mark)) {
      throw new Error(`Missing local mark implementation for '${name}'`)
    }
    extensions.push(extendSchemaMark(local, spec, attributes))
  })
  localExtensions.forEach(extension => {
    if (!(extension instanceof Node) && !(extension instanceof Mark)) {
      extensions.push(extension.extend({ addExtensions: () => [] }))
    }
  })

  assertSchemaStructure(getSchema(extensions), new Schema(definition))
  return extensions
}
