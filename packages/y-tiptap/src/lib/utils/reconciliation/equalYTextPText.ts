import type { TextDelta } from '../../../types/TextDelta.js'
import * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { equalAttrs } from './equalAttrs.js'
import { equalMarkAttrs } from './equalMarkAttrs.js'
import { yattr2markname } from '../conversion/yattr2markname.js'

const equalSegmentMarks = (
  segment: TextDelta,
  marks: readonly PModel.Mark[],
  allowMissingDefaults: boolean,
) => {
  const attributes = Object.entries(segment.attributes ?? {})
  return (
    attributes.length === marks.length &&
    marks.every(mark => {
      const compareSchemaAttrs = allowMissingDefaults || !mark.type.excludes(mark.type)
      const match = attributes.findIndex(
        ([name, attrs]) =>
          yattr2markname(name) === mark.type.name &&
          (compareSchemaAttrs ? equalMarkAttrs(mark, attrs) : equalAttrs(attrs, mark.attrs)),
      )
      if (match === -1) {
        return false
      }
      attributes.splice(match, 1)
      return true
    })
  )
}

const equalTextWithSchemaDefaults = (delta: TextDelta[], ptexts: PModel.Node[]) => {
  let nodeIndex = 0
  let offset = 0

  for (const segment of delta) {
    const node = ptexts[nodeIndex]
    const text = node?.text
    if (
      typeof segment.insert !== 'string' ||
      !text?.startsWith(segment.insert, offset) ||
      !equalSegmentMarks(segment, node.marks, true)
    ) {
      return false
    }

    offset += segment.insert.length
    if (offset === text.length) {
      nodeIndex += 1
      offset = 0
    }
  }

  return nodeIndex === ptexts.length
}

export const equalYTextPText = (
  ytext: Y.XmlText,
  ptexts: PModel.Node[],
  allowMissingDefaults = false,
) => {
  const delta: TextDelta[] = ytext.toDelta()
  if (allowMissingDefaults) {
    return equalTextWithSchemaDefaults(delta, ptexts)
  }

  return (
    delta.length === ptexts.length &&
    delta.every((segment, index) => {
      const { text, marks } = ptexts[index]
      return segment.insert === text && equalSegmentMarks(segment, marks, false)
    })
  )
}
