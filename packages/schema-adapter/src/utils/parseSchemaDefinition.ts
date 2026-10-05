import { Schema } from '@tiptap/pm/model'

import type { SchemaDefinition } from '../types/SchemaDefinition.js'
import { markFields, nodeFields } from '../constants/schemaFields.js'
import type { FieldKind } from '../constants/schemaFields.js'
import { assertJSONValue } from './assertJSONValue.js'

function assertRecord(value: unknown, path: string): asserts value is Record<string, unknown> {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(value))
  ) {
    throw new TypeError(`Expected an object at ${path}`)
  }
}

function assertAttributes(value: unknown, path: string): void {
  assertRecord(value, path)
  Object.entries(value).forEach(([name, attribute]) => {
    assertRecord(attribute, `${path}.${name}`)
    Object.entries(attribute).forEach(([key, item]) => {
      if (key === 'default') {
        return
      }
      if (key !== 'validate' || typeof item !== 'string') {
        throw new TypeError(`Invalid attribute field at ${path}.${name}.${key}`)
      }
    })
  })
}

function assertFields(value: unknown, fields: Record<string, FieldKind>, path: string): void {
  assertRecord(value, path)
  Object.entries(value).forEach(([key, item]) => {
    if (!Object.hasOwn(fields, key)) {
      throw new TypeError(`Unsupported schema field at ${path}.${key}`)
    }

    const kind = fields[key]
    if (kind === 'attrs') {
      assertAttributes(item, `${path}.attrs`)
      return
    }
    if (kind === 'whitespace' && (item === 'pre' || item === 'normal')) {
      return
    }
    if ((kind === 'string' || kind === 'boolean') && typeof item === kind) {
      return
    }
    throw new TypeError(`Invalid schema field at ${path}.${key}`)
  })
}

function assertTypes(value: unknown, fields: Record<string, FieldKind>, path: string): void {
  assertRecord(value, path)
  Object.entries(value).forEach(([name, spec]) => {
    if (!/^\w+$/.test(name) || ['__proto__', 'constructor', 'prototype'].includes(name)) {
      throw new TypeError(`Invalid schema type name at ${path}.${name}`)
    }
    assertFields(spec, fields, `${path}.${name}`)
  })
}

/**
 * Checks the JSON fields and builds a ProseMirror schema to validate its rules.
 * @param value Schema data to check.
 * @returns The same object, checked and typed as SchemaDefinition.
 * @throws If fields are unsupported, data cannot be sent as JSON, or schema rules are invalid.
 * @example
 * import { parseSchemaDefinition } from '@tiptap/schema-adapter'
 *
 * const schema = parseSchemaDefinition({
 *   nodes: { doc: { content: 'text*' }, text: {} },
 * })
 */
export function parseSchemaDefinition(value: unknown): SchemaDefinition {
  assertJSONValue(value, 'schema')
  assertRecord(value, 'schema')
  Object.keys(value).forEach(key => {
    if (!['nodes', 'marks', 'topNode'].includes(key)) {
      throw new TypeError(`Unsupported schema field at schema.${key}`)
    }
  })
  assertTypes(value.nodes, nodeFields, 'schema.nodes')
  if (Object.hasOwn(value, 'marks')) {
    assertTypes(value.marks, markFields, 'schema.marks')
  }
  if (Object.hasOwn(value, 'topNode') && typeof value.topNode !== 'string') {
    throw new TypeError('Expected a string at schema.topNode')
  }

  const definition = value as unknown as SchemaDefinition
  new Schema(definition)
  return definition
}
