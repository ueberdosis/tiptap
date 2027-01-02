import { hasProperty } from 'lib0/object'
import type { Mark, Node } from 'prosemirror-model'
import type { XmlElement } from 'yjs'
import { elementMarksAttribute } from '../conversion/elementMarksAttribute.js'
import { equalAttributeValue } from './equalAttributeValue.js'
import { equalElementMarks } from './equalElementMarks.js'

const updateYElementMarks = (element: XmlElement, marks: readonly Mark[], stored: unknown) => {
  if (equalElementMarks(stored, marks)) return
  if (marks.length) {
    element.setAttribute(
      elementMarksAttribute,
      marks.map(mark => mark.toJSON()),
    )
  } else {
    element.removeAttribute(elementMarksAttribute)
  }
}

export const updateYElementAttributes = (element: XmlElement, node: Node, mapped?: Node) => {
  const previous = element.getAttributes()
  const { attrs } = node

  for (const key in attrs) {
    const value = attrs[key]
    if (value === null) {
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
    if (attrs[key] === undefined && key !== elementMarksAttribute) {
      element.removeAttribute(key)
    }
  }

  updateYElementMarks(element, node.marks, previous[elementMarksAttribute])
}
