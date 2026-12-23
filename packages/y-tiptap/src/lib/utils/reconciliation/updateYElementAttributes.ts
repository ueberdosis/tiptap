import { hasProperty } from 'lib0/object'
import type { Node } from 'prosemirror-model'
import type { XmlElement } from 'yjs'
import { isOmittedNodeAttribute } from '../conversion/isOmittedNodeAttribute.js'
import { equalAttributeValue } from './equalAttributeValue.js'

export const updateYElementAttributes = (element: XmlElement, node: Node, mapped?: Node) => {
  const previous = element.getAttributes()
  const { attrs } = node

  for (const key in attrs) {
    const value = attrs[key]
    if (isOmittedNodeAttribute(node.type, key, value)) {
      element.removeAttribute(key)
      continue
    }

    if (previous[key] === value || key === 'ychange') {
      continue
    }

    const spec = node.type.spec.attrs?.[key]
    if (
      mapped?.type === node.type &&
      !hasProperty(previous, key) &&
      spec &&
      hasProperty(spec, 'default') &&
      equalAttributeValue(spec.default, value) &&
      equalAttributeValue(mapped.attrs[key], value)
    ) {
      continue
    }

    element.setAttribute(key, value)
  }

  for (const key in previous) {
    if (attrs[key] === undefined) {
      element.removeAttribute(key)
    }
  }
}
