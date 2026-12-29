import { assertNoProtoKey } from './assertNoProtoKey.js'
import { assertObject, checkFields, type Check } from './checkFields.js'
import { checkJsonSchema } from './jsonSchema/checkJsonSchema.js'
import { matchesJsonSchema } from './jsonSchema/matchesJsonSchema.js'
import type { SerializedAttributeSpec } from './types.js'
import { oneOf, typeOf } from './valueChecks.js'

const attributeFields: Record<keyof SerializedAttributeSpec, Check> = {
  default: () => {},
  required: oneOf(true),
  validate: typeOf('string'),
  jsonSchema: checkJsonSchema,
  metadata: assertObject,
}

function isValidDefault({ default: value, jsonSchema, validate }: SerializedAttributeSpec) {
  if (jsonSchema) {
    return matchesJsonSchema(value, jsonSchema)
  }

  // ProseMirror does not trim spaces or check the type names
  return (
    validate === undefined || validate.split('|').includes(value === null ? 'null' : typeof value)
  )
}

function checkAttribute(attribute: SerializedAttributeSpec, path: string) {
  checkFields(attribute, path, attributeFields)

  if (!Object.hasOwn(attribute, 'default')) {
    return
  }

  if (attribute.required) {
    throw new Error(`${path} cannot be required and have a default`)
  }

  if (!isValidDefault(attribute)) {
    throw new Error(`${path}.default does not pass the validation of the attribute`)
  }
}

/**
 * Throws when the serialized attributes of a node or mark are invalid.
 * @param value The attributes, by name
 * @param path The location of the attributes, for error messages
 */
export function checkAttributes(value: unknown, path: string) {
  assertObject(value, path)
  assertNoProtoKey(value, path)
  Object.entries(value).forEach(([name, attribute]) =>
    checkAttribute(attribute as SerializedAttributeSpec, `${path}.${name}`),
  )
}
