import type { Schema } from '@tiptap/pm/model'

import { markFields, nodeFields } from '../constants/schemaFields.js'

function structuralSpec(spec: Record<string, unknown>, fields: Record<string, unknown>) {
  return Object.fromEntries(
    Object.keys(fields).flatMap(key => {
      const value = key === 'code' ? (spec[key] ?? false) : spec[key]
      if (
        value === undefined ||
        (key === 'attrs' && value && typeof value === 'object' && Object.keys(value).length === 0)
      ) {
        return []
      }
      return [[key, value]]
    }),
  )
}

function orderedJSON(value: unknown): string | undefined {
  return JSON.stringify(value, (_key, item: unknown) => {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      return Object.fromEntries(
        Object.entries(item).sort(([left], [right]) => left.localeCompare(right)),
      )
    }
    return item
  })
}

export function assertSchemaStructure(actual: Schema, expected: Schema): void {
  const types = [
    { actual: actual.nodes, expected: expected.nodes, fields: nodeFields },
    { actual: actual.marks, expected: expected.marks, fields: markFields },
  ]

  types.forEach(types => {
    Object.entries(types.expected).forEach(([name, type]) => {
      const actualSpec = structuralSpec(types.actual[name].spec, types.fields)
      const expectedSpec = structuralSpec(type.spec, types.fields)
      if (orderedJSON(actualSpec) !== orderedJSON(expectedSpec)) {
        throw new Error(`Local extensions change the server schema for '${name}'`)
      }
    })
  })
}
