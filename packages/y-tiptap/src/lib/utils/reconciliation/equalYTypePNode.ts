import { hasProperty } from 'lib0/object'
import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { elementMarksAttribute } from '../conversion/elementMarksAttribute.js'
import { equalAttrs } from './equalAttrs.js'
import { equalElementMarks } from './equalElementMarks.js'
import { normalizePNodeContent } from '../conversion/normalizePNodeContent.js'
import { equalYTextPText } from './equalYTextPText.js'
import { mappedIdentity } from './mappedIdentity.js'
import { matchNodeName } from './matchNodeName.js'

const equalYElementAttrs = (
  element: Y.XmlElement,
  node: PModel.Node,
  allowMissingDefaults?: boolean,
) => {
  const { [elementMarksAttribute]: storedMarks, ...stored }: Record<string, unknown> =
    element.getAttributes()
  if (allowMissingDefaults) {
    for (const [key, spec] of Object.entries(node.type.spec.attrs ?? {})) {
      if (spec.default != null && hasProperty(spec, 'default') && !hasProperty(stored, key)) {
        stored[key] = spec.default
      }
    }
  }
  return equalAttrs(stored, node.attrs) && equalElementMarks(storedMarks, node.marks)
}

export const equalYTypePNode = (
  ytype: Y.XmlElement<{ [key: string]: string }> | Y.XmlHook | Y.XmlText,
  pnode: PModel.Node | PModel.Node[],
  mapping?: BindingMetadata['mapping'],
  options?: { allowMissingDefaults: boolean },
): boolean => {
  if (ytype instanceof Y.XmlElement && !(pnode instanceof Array) && matchNodeName(ytype, pnode)) {
    const normalizedContent = normalizePNodeContent(pnode)
    return (
      ytype._length === normalizedContent.length &&
      equalYElementAttrs(ytype, pnode, options?.allowMissingDefaults) &&
      ytype
        .toArray()
        .every(
          (ychild, index) =>
            mappedIdentity(mapping?.get(ychild), normalizedContent[index]) ||
            equalYTypePNode(ychild, normalizedContent[index], mapping, options),
        )
    )
  }
  return (
    ytype instanceof Y.XmlText &&
    pnode instanceof Array &&
    equalYTextPText(ytype, pnode, options?.allowMissingDefaults)
  )
}
