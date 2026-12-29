import { assertObject, type Check } from './checkFields.js'
import { checkAttributes } from './checkAttributes.js'
import { oneOf, typeOf } from './valueChecks.js'
import type { SerializedMarkSpec, SerializedNodeSpec } from './types.js'

type NodeField = Exclude<keyof SerializedNodeSpec, keyof typeof commonFields>
type MarkField = Exclude<keyof SerializedMarkSpec, keyof typeof commonFields>

/** The fields of serialized nodes and marks that are not copied from the ProseMirror spec. */
export const commonFields = {
  name: typeOf('string'),
  attrs: checkAttributes,
  extra: assertObject,
  metadata: assertObject,
} satisfies Record<string, Check>

/** The fields copied from a ProseMirror node spec, in the order they are written. */
export const nodeSpecFields: Record<NodeField, Check> = {
  content: typeOf('string'),
  marks: typeOf('string'),
  group: typeOf('string'),
  inline: typeOf('boolean'),
  atom: typeOf('boolean'),
  selectable: typeOf('boolean'),
  draggable: typeOf('boolean'),
  code: typeOf('boolean'),
  whitespace: oneOf('pre', 'normal'),
  definingAsContext: typeOf('boolean'),
  definingForContent: typeOf('boolean'),
  defining: typeOf('boolean'),
  isolating: typeOf('boolean'),
  linebreakReplacement: typeOf('boolean'),
}

/** The fields copied from a ProseMirror mark spec, in the order they are written. */
export const markSpecFields: Record<MarkField, Check> = {
  inclusive: typeOf('boolean'),
  excludes: typeOf('string'),
  group: typeOf('string'),
  spanning: typeOf('boolean'),
  code: typeOf('boolean'),
}
