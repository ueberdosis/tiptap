import { hasProperty } from 'lib0/object'
import type { BindingMetadata } from '../../../types/BindingMetadata.js'
import * as PModel from 'prosemirror-model'
import * as Y from 'yjs'
import { equalAttrs } from './equalAttrs.js'
import { normalizePNodeContent } from '../conversion/normalizePNodeContent.js'
import { equalYTextPText } from './equalYTextPText.js'
import { mappedIdentity } from './mappedIdentity.js'
import { matchNodeName } from './matchNodeName.js'

const equalYElementAttrs = (
  element: Y.XmlElement,
  node: PModel.Node,
  allowMissingDefaults?: boolean,
) => {
  const stored: Record<string, unknown> = element.getAttributes()
  for (const [key, spec] of Object.entries(node.type.spec.attrs ?? {})) {
    if (hasProperty(stored, key)) {
      continue
    }
    // A missing key reads back as the default, not as null
    if (node.attrs[key] === null && spec.default !== null) {
      return false
    }
    if (allowMissingDefaults && spec.default != null) {
      stored[key] = spec.default
    }
  }
  return equalAttrs(stored, node.attrs)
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
