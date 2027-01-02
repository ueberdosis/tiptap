import type { Mark } from 'prosemirror-model'
import { equalAttributeValue } from './equalAttributeValue.js'

export const equalElementMarks = (stored: unknown, marks: readonly Mark[]) =>
  equalAttributeValue(
    stored ?? [],
    marks.map(mark => mark.toJSON()),
  )
