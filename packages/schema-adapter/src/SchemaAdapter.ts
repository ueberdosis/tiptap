import type { SchemaAdapterOptions } from './types/SchemaAdapterOptions.js'
import type { SchemaDefinition } from './types/SchemaDefinition.js'
import { parseSchemaDefinition } from './utils/parseSchemaDefinition.js'

/**
 * Loads and checks a schema from your source.
 * @example
 * import { SchemaAdapter } from '@tiptap/schema-adapter'
 *
 * const adapter = new SchemaAdapter({
 *   source: () => ({ nodes: { doc: { content: 'text*' }, text: {} } }),
 * })
 * const schema = await adapter.load()
 */
export class SchemaAdapter<Input = unknown> {
  /**
   * Sets up the adapter. Loading starts when you call load().
   * @param options Source and optional mapper.
   */
  constructor(private readonly options: SchemaAdapterOptions<Input>) {}

  /**
   * Loads and checks schema data.
   * @returns A valid SchemaDefinition.
   * @throws If loading, mapping, or validation fails.
   */
  async load(): Promise<SchemaDefinition> {
    const input = await this.options.source()
    const mapped = this.options.map ? await this.options.map(input) : input
    return parseSchemaDefinition(mapped)
  }
}
