import type { SchemaDefinition } from './SchemaDefinition.js'

/** Schema source and optional format mapper. */
export interface SchemaAdapterOptions<Input> {
  /** Called on each load. Can return a promise. */
  source: () => Input | Promise<Input>
  /** Converts source data to SchemaDefinition. Omit when the source already uses that format. */
  map?: (input: Input) => SchemaDefinition | Promise<SchemaDefinition>
}
