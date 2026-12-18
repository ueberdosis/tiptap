import type { ContentMatch, Node as PMNode, NodeType } from '@tiptap/core/pm/model'

/**
 * Whether the schema of `parent` accepts children of these types, in this order. Checks a
 * state between the steps of a change, where the children's content does not matter.
 */
export function acceptsChildTypes(parent: PMNode, types: NodeType[]): boolean {
  let match: ContentMatch | null = parent.type.contentMatch

  for (const type of types) {
    match = match.matchType(type)

    if (!match) {
      return false
    }
  }

  return match.validEnd
}
