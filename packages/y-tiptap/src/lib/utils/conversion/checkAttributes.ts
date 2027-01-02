import { hasProperty } from 'lib0/object'
import type { Attrs, Mark, Node } from 'prosemirror-model'

export const checkAttributes = (attrs: Attrs, content: Node | Mark) => {
  for (const name in attrs) {
    // ProseMirror reads undefined as a missing key, so it carries no data
    if (attrs[name] !== undefined && !hasProperty(content.attrs, name)) {
      throw new RangeError(`Unknown attribute "${name}" on "${content.type.name}"`)
    }
  }
}
