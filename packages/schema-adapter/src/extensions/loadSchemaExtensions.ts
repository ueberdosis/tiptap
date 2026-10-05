import type { Extensions } from '@tiptap/core'
import type { SchemaAdapter } from '../SchemaAdapter.js'
import { composeSchemaExtensions } from './composeSchemaExtensions.js'

/**
 * Loads a schema and applies its rules to local extensions.
 * Await the result before you create the editor.
 * @param options Adapter and local extensions.
 * @returns Extensions to pass to a new editor.
 * @throws If the adapter fails or local extensions conflict with the schema.
 * @example
 * import { Node } from '@tiptap/core'
 * import { loadSchemaExtensions, SchemaAdapter } from '@tiptap/schema-adapter'
 *
 * const extensions = await loadSchemaExtensions({
 *   adapter: new SchemaAdapter({
 *     source: () => ({ nodes: { doc: { content: 'text*' }, text: {} } }),
 *   }),
 *   extensions: [Node.create({ name: 'doc' }), Node.create({ name: 'text' })],
 * })
 */
export async function loadSchemaExtensions<Input>(options: {
  adapter: SchemaAdapter<Input>
  extensions: Extensions
}): Promise<Extensions> {
  return composeSchemaExtensions({
    schema: await options.adapter.load(),
    extensions: options.extensions,
  })
}
