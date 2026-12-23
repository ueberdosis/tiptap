import * as PModel from 'prosemirror-model'
import { checkAttributes } from './checkAttributes.js'
import { yattr2markname } from './yattr2markname.js'

export const attributesToMarks = (
  attrs: Record<string, Record<string, unknown>> | undefined,
  schema: PModel.Schema,
  checkContent: boolean,
) => {
  const marks: PModel.Mark[] = []
  for (const markName in attrs) {
    const mark = schema.mark(yattr2markname(markName), attrs[markName])
    if (checkContent) checkAttributes(attrs[markName], mark)
    marks.push(mark)
  }
  return marks
}
