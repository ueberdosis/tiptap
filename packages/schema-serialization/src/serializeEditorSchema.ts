import { type Editor, getAttributesFromExtensions } from '@tiptap/core'
import type { MarkType, NodeType } from '@tiptap/pm/model'

import { serializeSchema } from './serializeSchema.js'
import type { AdditionalTypeData, SerializedSchema } from './types.js'

/**
 * Converts the schema of an editor to a JSON object.
 *
 * It includes the `jsonSchema` of the attributes that the extensions define.
 * To add metadata, use `serializeSchema`.
 *
 * @param editor The editor instance
 * @returns The serialized schema
 * @throws In the same cases as `serializeSchema`
 * @example
 * const editor = new Editor({ extensions: [StarterKit] })
 * const serializedSchema = serializeEditorSchema(editor)
 */
export function serializeEditorSchema(editor: Editor): SerializedSchema {
  const attributes = getAttributesFromExtensions(editor.extensionManager.extensions)

  const getTypeData = ({ name: type, spec }: NodeType | MarkType): AdditionalTypeData => {
    const attrs = Object.keys(spec.attrs ?? {}).map(name => {
      // The last definition of an attribute replaces the previous ones
      const definition = attributes.findLast(item => item.type === type && item.name === name)

      return [name, { jsonSchema: definition?.attribute.jsonSchema }]
    })

    return { attrs: Object.fromEntries(attrs) }
  }

  const getTypesData = (types: Record<string, NodeType | MarkType>) =>
    Object.fromEntries(Object.values(types).map(type => [type.name, getTypeData(type)]))

  return serializeSchema(editor.schema, {
    nodes: getTypesData(editor.schema.nodes),
    marks: getTypesData(editor.schema.marks),
  })
}
