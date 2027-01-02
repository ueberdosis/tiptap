import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import * as PModel from 'prosemirror-model'
import * as map from 'lib0/map'
import * as utils from './hashOfJSON.js'

// Omitted keys read back as the null default, so older clients don't see unknown attributes
const getStoredMarkAttributes = (mark: PModel.Mark) => {
  const attrs: Record<string, unknown> = {}
  for (const name in mark.attrs) {
    const value = mark.attrs[name]
    if (value === null && mark.type.spec.attrs?.[name]?.default === null) continue
    attrs[name] = value
  }
  return attrs
}

export const marksToAttributes = (marks: readonly PModel.Mark[], meta: BindingMetadata) => {
  const pattrs: Record<string, Record<string, unknown>> = {}
  marks.forEach(mark => {
    if (mark.type.name !== 'ychange') {
      const isOverlapping = map.setIfUndefined(
        meta.isOMark,
        mark.type,
        () => !mark.type.excludes(mark.type),
      )
      // Distinct keys preserve overlapping marks of the same type with different attributes.
      pattrs[
        isOverlapping ? `${mark.type.name}--${utils.hashOfJSON(mark.toJSON())}` : mark.type.name
      ] = getStoredMarkAttributes(mark)
    }
  })
  return pattrs
}
