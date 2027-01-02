import type { TextDelta } from '../../../types/TextDelta.js'
import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import type { ComputeYChange } from '../../../types/YChange.js'
import * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { getContentSnapshot } from './getContentSnapshot.js'
import { getRemovedTextDeltas } from './getRemovedTextDeltas.js'
import { attributesToMarks } from './attributesToMarks.js'
import { deleteYType } from './deleteYType.js'
import { toError } from './toError.js'

export const createTextNodesFromYText = (
  text: Y.XmlText,
  schema: PModel.Schema,
  meta: BindingMetadata,
  snapshot?: Y.Snapshot,
  prevSnapshot?: Y.Snapshot,
  computeYChange?: ComputeYChange,
) => {
  const contentSnapshot = getContentSnapshot(text, snapshot, prevSnapshot)
  const isRemoved = contentSnapshot !== snapshot
  const deltas: TextDelta[] =
    isRemoved && contentSnapshot !== undefined
      ? getRemovedTextDeltas(text, contentSnapshot, computeYChange)
      : text.toDelta(snapshot, prevSnapshot, computeYChange)
  const checkContent =
    !!meta.reportInvalidContent && snapshot === undefined && prevSnapshot === undefined
  try {
    return deltas.map(delta => {
      if (typeof delta.insert !== 'string') throw new Error('Cannot project a Yjs text embed')
      return schema.text(delta.insert, attributesToMarks(delta.attributes, schema, checkContent))
    })
  } catch (error) {
    if (meta.reportInvalidContent) {
      meta.reportInvalidContent(toError(error))
    } else if (snapshot === undefined && prevSnapshot === undefined) {
      deleteYType(text)
    }
    return null
  }
}
