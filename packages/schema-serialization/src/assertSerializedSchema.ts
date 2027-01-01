import { assertJson } from './assertJson.js'
import { assertNoProtoKey } from './assertNoProtoKey.js'
import { assertObject, checkFields, type Check } from './checkFields.js'
import { commonFields, markSpecFields, nodeSpecFields } from './schemaFields.js'
import type { SerializedSchema } from './types.js'
import { oneOf } from './valueChecks.js'

/** How many levels of objects and arrays a serialized schema can have. */
export const maxSchemaDepth = 64

function checkTopNode(value: unknown, path: string) {
  // ProseMirror would read an empty name as "doc"
  if (typeof value !== 'string' || value === '') {
    throw new Error(`${path} must be a non-empty string`)
  }
}

function checkExtra(extra: object, path: string, fields: Record<string, Check>) {
  assertNoProtoKey(extra, path)

  const conflict = Object.keys(extra).find(field => Object.hasOwn(fields, field))

  if (conflict) {
    throw new Error(`${path}.${conflict} has the name of a standard field`)
  }
}

function checkTypes(specFields: Record<string, Check>): Check {
  const fields = { ...commonFields, ...specFields }

  return (value, path) => {
    if (!Array.isArray(value)) {
      throw new Error(`${path} must be an array`)
    }

    const names = new Set<string>()

    value.forEach((type, index) => {
      const typePath = `${path}.${type?.name ?? index}`

      checkFields(type, typePath, fields, ['name'])
      checkExtra(type.extra ?? {}, `${typePath}.extra`, fields)

      if (names.has(type.name)) {
        throw new Error(`${path} has more than one "${type.name}"`)
      }

      names.add(type.name)
    })
  }
}

const definitionFields = {
  topNode: checkTopNode,
  nodes: checkTypes(nodeSpecFields),
  marks: checkTypes(markSpecFields),
}

const schemaFields = {
  type: oneOf('prosemirror'),
  typeVersion: oneOf(1),
  metadata: assertObject,
  definition: (value: unknown, path: string) =>
    checkFields(value, path, definitionFields, ['nodes', 'marks']),
}

/**
 * Throws when a value does not follow the serialization format.
 * It does not check the rules that ProseMirror enforces when it creates a schema.
 * @param value The value to check
 */
export function assertSerializedSchema(value: unknown): asserts value is SerializedSchema {
  assertJson(value, 'schema', maxSchemaDepth)
  assertObject(value, 'schema')
  // Other types and versions can have different fields
  schemaFields.type(value.type, 'schema.type')
  schemaFields.typeVersion(value.typeVersion, 'schema.typeVersion')
  checkFields(value, 'schema', schemaFields, ['type', 'typeVersion', 'definition'])
}
