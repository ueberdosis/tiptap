import { hasProperty } from 'lib0/object'
import type { Attrs, Mark, Node } from 'prosemirror-model'

export const checkAttributes = (attrs: Attrs, content: Node | Mark) => {
  for (const name in attrs) {
    if (!hasProperty(content.attrs, name)) {
      throw new RangeError(`Unknown attribute "${name}" on "${content.type.name}"`)
    }
  }
}
