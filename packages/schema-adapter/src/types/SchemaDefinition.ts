import type { MarkSpec, NodeSpec } from '@tiptap/pm/model'

/** JSON values with finite numbers. */
export type JSONValue =
  | null
  | boolean
  | number
  | string
  | JSONValue[]
  | { [key: string]: JSONValue }

/** Attribute defaults and validation rules for ProseMirror. */
export interface SchemaAttribute {
  /** Fallback value. Without a default, the attribute is required. */
  default?: JSONValue
  /** Allowed types, such as 'string' or 'string|null'. */
  validate?: string
}

/** ProseMirror node fields that can be sent as JSON. */
export type SchemaNode = Pick<
  NodeSpec,
  | 'content'
  | 'marks'
  | 'group'
  | 'inline'
  | 'atom'
  | 'selectable'
  | 'draggable'
  | 'code'
  | 'whitespace'
  | 'defining'
  | 'definingAsContext'
  | 'definingForContent'
  | 'isolating'
  | 'linebreakReplacement'
> & {
  /** Attributes by name. Define HTML parsing and rendering in the local extension. */
  attrs?: Record<string, SchemaAttribute>
}

/** ProseMirror mark fields that can be sent as JSON. */
export type SchemaMark = Pick<
  MarkSpec,
  'inclusive' | 'excludes' | 'group' | 'spanning' | 'code'
> & {
  /** Attributes by name. Define HTML parsing and rendering in the local extension. */
  attrs?: Record<string, SchemaAttribute>
}

/** ProseMirror schema data. Key order determines node and mark order. */
export interface SchemaDefinition {
  /** Nodes by extension name. Must include 'text' and the top node. */
  nodes: Record<string, SchemaNode>
  /** Marks by extension name. Omit when there are no marks. */
  marks?: Record<string, SchemaMark>
  /** Name of the document node. Defaults to 'doc'. */
  topNode?: string
}
