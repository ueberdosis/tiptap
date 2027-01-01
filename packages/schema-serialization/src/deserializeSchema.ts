import { type AttributeSpec, type MarkSpec, type NodeSpec, Schema } from '@tiptap/pm/model'

import { assertSerializedSchema } from './assertSerializedSchema.js'
import { omitUndefined } from './omitUndefined.js'
import type {
  AdditionalSchemaData,
  AdditionalTypeData,
  DeserializedSchema,
  SerializedAttributeSpec,
  SerializedMarkSpec,
  SerializedNodeSpec,
  SerializedSchema,
  SerializedSchemaDefinition,
} from './types.js'

type SerializedType = SerializedNodeSpec | SerializedMarkSpec

function mapValues<T, R>(record: Record<string, T>, transform: (value: T) => R) {
  return Object.fromEntries(Object.entries(record).map(([key, value]) => [key, transform(value)]))
}

function createAttributeSpec(attribute: SerializedAttributeSpec): AttributeSpec {
  return {
    ...(attribute.required ? {} : { default: attribute.default }),
    ...omitUndefined({ validate: attribute.validate }),
  }
}

function createTypeSpec(type: SerializedType): NodeSpec & MarkSpec {
  const { name: _name, metadata: _metadata, attrs, extra, ...fields } = type

  return {
    ...fields,
    ...omitUndefined({ attrs: attrs && mapValues(attrs, createAttributeSpec) }),
    ...extra,
  }
}

function createSchema({ topNode, nodes, marks }: SerializedSchemaDefinition) {
  // Plain objects would move names like "1" to the front.
  // ProseMirror only accepts ordered maps from its own copy of the library.
  const { marks: emptyMap } = new Schema({ nodes: { doc: {}, text: {} } }).spec
  const toOrderedMap = (types: SerializedType[]) =>
    types.reduce((map, type) => map.addToEnd(type.name, createTypeSpec(type)), emptyMap)

  return new Schema({ topNode, nodes: toOrderedMap(nodes), marks: toOrderedMap(marks) })
}

function omitEmpty<T extends object>(record: Record<string, T>) {
  const entries = Object.entries(record).filter(([, value]) => Object.keys(value).length)

  return entries.length ? Object.fromEntries(entries) : undefined
}

function getTypeData({ metadata, attrs = {} }: SerializedType): AdditionalTypeData {
  const attrsData = mapValues(attrs, attribute =>
    omitUndefined({ jsonSchema: attribute.jsonSchema, metadata: attribute.metadata }),
  )

  return omitUndefined({ metadata, attrs: omitEmpty(attrsData) })
}

function getAdditionalData({ metadata, definition }: SerializedSchema): AdditionalSchemaData {
  const getTypesData = (types: SerializedType[]) =>
    omitEmpty(Object.fromEntries(types.map(type => [type.name, getTypeData(type)])))

  return omitUndefined({
    metadata,
    nodes: getTypesData(definition.nodes),
    marks: getTypesData(definition.marks),
  })
}

/**
 * Creates a ProseMirror schema from a serialized schema.
 *
 * The schema has no `toDOM` and `parseDOM`. To use it in an editor, pass `schema.spec`
 * to the `schemaSpec` option together with the extensions.
 *
 * ProseMirror does not run JSON Schemas. To validate attributes with them, run the ones in
 * `additionalData` with a JSON Schema library.
 *
 * @param serializedSchema The serialized schema, as a JSON object
 * @returns The schema, and the additional data that `serializeSchema` needs to serialize it again
 * @throws If the serialized schema does not follow the format or ProseMirror rejects it
 * @example
 * const { schema, additionalData } = deserializeSchema(JSON.parse(json))
 * const document = schema.nodeFromJSON(documentJson)
 * const levelSchema = additionalData.nodes?.heading?.attrs?.level?.jsonSchema
 */
export function deserializeSchema(serializedSchema: unknown): DeserializedSchema {
  assertSerializedSchema(serializedSchema)

  // The result must not share objects with the input
  const copy = structuredClone(serializedSchema)

  return { schema: createSchema(copy.definition), additionalData: getAdditionalData(copy) }
}
