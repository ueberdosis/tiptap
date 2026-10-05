import type { SchemaMark, SchemaNode } from '../types/SchemaDefinition.js'

type FieldKind = 'string' | 'boolean' | 'whitespace' | 'attrs'

export const nodeFields = {
  content: 'string',
  marks: 'string',
  group: 'string',
  inline: 'boolean',
  atom: 'boolean',
  selectable: 'boolean',
  draggable: 'boolean',
  code: 'boolean',
  whitespace: 'whitespace',
  defining: 'boolean',
  definingAsContext: 'boolean',
  definingForContent: 'boolean',
  isolating: 'boolean',
  linebreakReplacement: 'boolean',
  attrs: 'attrs',
} satisfies Record<keyof SchemaNode, FieldKind>

export const markFields = {
  inclusive: 'boolean',
  excludes: 'string',
  group: 'string',
  spanning: 'boolean',
  code: 'boolean',
  attrs: 'attrs',
} satisfies Record<keyof SchemaMark, FieldKind>

export type { FieldKind }
