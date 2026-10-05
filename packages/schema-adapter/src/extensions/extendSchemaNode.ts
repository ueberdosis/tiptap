import type { ExtensionAttribute, Node } from '@tiptap/core'

import { createSchemaAttributes } from './createSchemaAttributes.js'
import type { SchemaDefinition } from '../types/SchemaDefinition.js'

export function extendSchemaNode(
  extension: Node,
  definition: SchemaDefinition,
  attributes: ExtensionAttribute[],
): Node {
  const spec = definition.nodes[extension.name]
  return extension.extend({
    priority: 100,
    topNode: extension.name === (definition.topNode ?? 'doc'),
    content: () => spec.content,
    marks: () => spec.marks,
    group: () => spec.group,
    inline: () => spec.inline,
    atom: () => spec.atom,
    selectable: () => spec.selectable,
    draggable: () => spec.draggable,
    code: () => spec.code,
    whitespace: () => spec.whitespace,
    defining: () => spec.defining,
    isolating: () => spec.isolating,
    linebreakReplacement: () => spec.linebreakReplacement,
    addExtensions: () => [],
    addAttributes: () => createSchemaAttributes(extension.name, spec.attrs, attributes),
    extendNodeSchema(node) {
      const inherited = this.parent?.(node) ?? {}
      const structure = definition.nodes[node.name]
      return {
        ...inherited,
        definingAsContext: structure.definingAsContext,
        definingForContent: structure.definingForContent,
      }
    },
  })
}
