import type { AttributeSpec, MarkSpec, NodeSpec, Schema } from '@tiptap/pm/model'

import { assertJson } from './assertJson.js'
import { assertSerializedSchema, maxSchemaDepth } from './assertSerializedSchema.js'
import { omitUndefined } from './omitUndefined.js'
import { markSpecFields, nodeSpecFields } from './schemaFields.js'
import type {
  AdditionalAttributeData,
  AdditionalSchemaData,
  AdditionalTypeData,
  SerializedAttributeSpec,
  SerializedMarkSpec,
  SerializedNodeSpec,
  SerializedSchema,
} from './types.js'

// `toText` is the Tiptap counterpart of `leafText`
const removedNodeFields = ['toDOM', 'parseDOM', 'toDebugString', 'leafText', 'toText']
const removedMarkFields = ['toDOM', 'parseDOM']

function assertKnownNames(data: object = {}, known: object = {}, path: string) {
  const unknown = Object.keys(data).find(name => !Object.hasOwn(known, name))

  if (unknown !== undefined) {
    throw new Error(`additionalData.${path}.${unknown} is not in the schema`)
  }
}

function serializeValidate({ validate }: AttributeSpec, hasJsonSchema: boolean, path: string) {
  if (typeof validate !== 'function') {
    return validate
  }

  if (!hasJsonSchema) {
    throw new Error(
      `${path}.validate is a function, which cannot be serialized. Add a jsonSchema or use a string.`,
    )
  }

  return undefined
}

function serializeAttribute(
  spec: AttributeSpec,
  { jsonSchema, metadata }: AdditionalAttributeData = {},
  path: string,
): SerializedAttributeSpec {
  return omitUndefined({
    default: spec.default,
    required: Object.hasOwn(spec, 'default') ? undefined : true,
    validate: serializeValidate(spec, jsonSchema !== undefined, path),
    jsonSchema,
    metadata,
  })
}

function serializeAttributes(
  attrs: Record<string, AttributeSpec> = {},
  data: AdditionalTypeData['attrs'],
  path: string,
) {
  assertKnownNames(data, attrs, path)

  const entries = Object.entries(attrs).map(([name, spec]) => [
    name,
    serializeAttribute(spec, data?.[name], `${path}.${name}`),
  ])

  return entries.length ? Object.fromEntries(entries) : undefined
}

function serializeType(
  name: string,
  spec: NodeSpec | MarkSpec,
  { attrs, metadata }: AdditionalTypeData = {},
  path: string,
  specFields: string[],
  removedFields: string[],
) {
  const handledFields = [...specFields, ...removedFields, 'attrs']
  const extra = Object.entries(spec).filter(
    ([field, value]) => value !== undefined && !handledFields.includes(field),
  )
  const serialized = omitUndefined({
    name,
    ...Object.fromEntries(specFields.map(field => [field, spec[field]])),
    attrs: serializeAttributes(spec.attrs, attrs, `${path}.attrs`),
    extra: extra.length ? Object.fromEntries(extra) : undefined,
    metadata,
  })

  // Report the name of the node or mark instead of its index
  assertJson(serialized, path, maxSchemaDepth)

  return serialized
}

/**
 * Converts a ProseMirror schema to a JSON object.
 *
 * Parsing and rendering functions, like `toDOM` and `parseDOM`, are left out.
 *
 * @param schema The schema to serialize
 * @param additionalData The information that the ProseMirror schema does not contain,
 * like the JSON Schemas of the attributes and the metadata
 * @returns The serialized schema
 * @throws If the schema has values that are not JSON, like a `Map` as a default value
 * @throws If an attribute has a `validate` function and no `jsonSchema`
 * @throws If a `jsonSchema` is invalid or a default value does not match it
 * @example
 * const serializedSchema = serializeSchema(schema, {
 *   nodes: {
 *     heading: {
 *       metadata: { description: 'Introduces a section' },
 *       attrs: { level: { jsonSchema: { type: 'integer', minimum: 1, maximum: 6 } } },
 *     },
 *   },
 * })
 */
export function serializeSchema(
  schema: Schema,
  additionalData: AdditionalSchemaData = {},
): SerializedSchema {
  const nodes: SerializedNodeSpec[] = []
  const marks: SerializedMarkSpec[] = []

  assertKnownNames(additionalData.nodes, schema.nodes, 'nodes')
  assertKnownNames(additionalData.marks, schema.marks, 'marks')

  schema.spec.nodes.forEach((name, spec) =>
    nodes.push(
      serializeType(
        name,
        spec,
        additionalData.nodes?.[name],
        `nodes.${name}`,
        Object.keys(nodeSpecFields),
        removedNodeFields,
      ),
    ),
  )
  schema.spec.marks.forEach((name, spec) =>
    marks.push(
      serializeType(
        name,
        spec,
        additionalData.marks?.[name],
        `marks.${name}`,
        Object.keys(markSpecFields),
        removedMarkFields,
      ),
    ),
  )

  const serialized = omitUndefined({
    type: 'prosemirror',
    typeVersion: 1,
    metadata: additionalData.metadata,
    definition: omitUndefined({ topNode: schema.spec.topNode, nodes, marks }),
  })

  assertSerializedSchema(serialized)

  // The result must not share objects with the schema
  return structuredClone(serialized)
}
