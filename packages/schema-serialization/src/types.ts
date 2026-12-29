import type { Schema } from '@tiptap/pm/model'

/** Free-form information. It can hold any JSON value and does not affect validation. */
export type SchemaMetadata = Record<string, unknown>

/**
 * A JSON Schema (draft 2020-12) that validates an attribute value.
 *
 * It must be self-contained, at most 16 KB as compact JSON and at most 16 levels deep.
 * References and regular expressions are not supported.
 */
export type AttributeJsonSchema = Record<string, unknown>

/** A node or mark attribute in a serialized schema. */
export interface SerializedAttributeSpec {
  /**
   * The default value.
   * An attribute without `default` and `required` is `undefined` by default.
   */
  default?: unknown
  /** The attribute has no default, so its value must always be supplied. */
  required?: true
  /** The allowed types, separated by `|`. For example, `"string|null"`. */
  validate?: string
  /** The JSON Schema that the value must match. It takes precedence over `validate`. */
  jsonSchema?: AttributeJsonSchema
  metadata?: SchemaMetadata
}

/** A node type in a serialized schema. */
export interface SerializedNodeSpec {
  name: string
  content?: string
  marks?: string
  group?: string
  inline?: boolean
  atom?: boolean
  selectable?: boolean
  draggable?: boolean
  code?: boolean
  whitespace?: 'pre' | 'normal'
  definingAsContext?: boolean
  definingForContent?: boolean
  defining?: boolean
  isolating?: boolean
  linebreakReplacement?: boolean
  attrs?: Record<string, SerializedAttributeSpec>
  /** Fields that extensions add to the ProseMirror spec, like `tableRole`. */
  extra?: Record<string, unknown>
  metadata?: SchemaMetadata
}

/** A mark type in a serialized schema. */
export interface SerializedMarkSpec {
  name: string
  inclusive?: boolean
  excludes?: string
  group?: string
  spanning?: boolean
  code?: boolean
  attrs?: Record<string, SerializedAttributeSpec>
  /** Fields that extensions add to the ProseMirror spec. */
  extra?: Record<string, unknown>
  metadata?: SchemaMetadata
}

/** The nodes and marks of a serialized schema. */
export interface SerializedSchemaDefinition {
  /** The name of the root node. ProseMirror uses `"doc"` when it is missing. */
  topNode?: string
  /** The node types, in schema order. */
  nodes: SerializedNodeSpec[]
  /** The mark types, in schema order. */
  marks: SerializedMarkSpec[]
}

/** A ProseMirror schema as a JSON object. */
export interface SerializedSchema {
  type: 'prosemirror'
  /** The version of the serialization format. It is not a revision of the schema. */
  typeVersion: 1
  metadata?: SchemaMetadata
  definition: SerializedSchemaDefinition
}

/** The attribute information that a ProseMirror schema does not contain. */
export interface AdditionalAttributeData {
  jsonSchema?: AttributeJsonSchema
  metadata?: SchemaMetadata
}

/** The node or mark information that a ProseMirror schema does not contain. */
export interface AdditionalTypeData {
  metadata?: SchemaMetadata
  /** The additional data of the attributes, by attribute name. */
  attrs?: Record<string, AdditionalAttributeData>
}

/** The information of a serialized schema that a ProseMirror schema does not contain. */
export interface AdditionalSchemaData {
  metadata?: SchemaMetadata
  /** The additional data of the nodes, by node name. */
  nodes?: Record<string, AdditionalTypeData>
  /** The additional data of the marks, by mark name. */
  marks?: Record<string, AdditionalTypeData>
}

/** The result of deserializing a schema. */
export interface DeserializedSchema {
  schema: Schema
  additionalData: AdditionalSchemaData
}
