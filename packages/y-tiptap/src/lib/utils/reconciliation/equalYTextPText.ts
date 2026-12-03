import type { TextDelta } from '../../../types/TextDelta.js'
import * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { equalAttrs } from './equalAttrs.js'
import { equalMarkAttrs } from './equalMarkAttrs.js'
import { yattr2markname } from '../conversion/yattr2markname.js'

export const equalYTextPText = (ytext: Y.XmlText, ptexts: PModel.Node[]) => {
  const delta: TextDelta[] = ytext.toDelta()
  // Compare Yjs text segments with ProseMirror text nodes in document order.
  return (
    delta.length === ptexts.length &&
    delta.every((segment, index) => {
      const { text, marks } = ptexts[index]
      if (segment.insert !== text) {
        // Different text needs reconciliation even when the marks match.
        return false
      }

      const attributes = Object.entries(segment.attributes ?? {})
      return (
        attributes.length === marks.length &&
        marks.every(mark => {
          const allowsOverlap = !mark.type.excludes(mark.type)
          const match = attributes.findIndex(
            ([name, attrs]) =>
              yattr2markname(name) === mark.type.name &&
              // Null values are part of an overlapping mark's identity.
              (allowsOverlap ? equalMarkAttrs(mark, attrs) : equalAttrs(attrs, mark.attrs)),
          )
          if (match === -1) {
            // Each ProseMirror mark needs its own stored Yjs attribute.
            return false
          }
          attributes.splice(match, 1)
          return true
        })
      )
    })
  )
}
