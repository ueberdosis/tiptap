import type * as PModel from 'prosemirror-model'

export const elementMarksFromAttribute = (value: unknown, schema: PModel.Schema) => {
  if (value === undefined) return []
  if (!Array.isArray(value)) throw new RangeError('Invalid element marks')
  return value.map(json => schema.markFromJSON(json))
}
