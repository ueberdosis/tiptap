import { Editor, type Extensions, Mark, Node } from '@tiptap/core'
import { Image } from '@tiptap/extension-image'
import { Mention } from '@tiptap/extension-mention'
import { TableKit } from '@tiptap/extension-table'
import { TextStyleKit } from '@tiptap/extension-text-style'
import { UniqueID } from '@tiptap/extension-unique-id'
import {
  deserializeSchema,
  serializeEditorSchema,
  serializeSchema,
} from '@tiptap/schema-serialization'
import { StarterKit } from '@tiptap/starter-kit'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const levelSchema = { type: 'integer', minimum: 1, maximum: 3 }

const Callout = Node.create({
  name: 'callout',
  group: 'block',
  content: 'inline*',
  addAttributes() {
    return {
      level: { default: 1, validate: () => {}, jsonSchema: levelSchema },
      kind: { isRequired: true },
      note: { default: undefined },
    }
  },
})

const Comment = Mark.create({
  name: 'comment',
  addGlobalAttributes() {
    return [
      {
        types: ['comment', 'missing'],
        attributes: { id: { jsonSchema: { type: ['string', 'null'] } } },
      },
      { types: ['callout'], attributes: { level: { jsonSchema: { type: 'string' } } } },
    ]
  },
})

const extensions = [
  StarterKit,
  TableKit,
  TextStyleKit,
  Image,
  Mention,
  UniqueID.configure({ types: ['paragraph'] }),
  Callout,
  Comment,
]

describe('serializeEditorSchema', () => {
  let editor: Editor

  const createEditor = (options: { extensions: Extensions; schemaSpec?: any }) => {
    editor = new Editor({ element: null, ...options })
    return editor
  }

  afterEach(() => editor.destroy())

  it('includes the jsonSchema of extension and global attributes', () => {
    const { nodes, marks } = serializeEditorSchema(createEditor({ extensions })).definition

    expect(nodes.find(node => node.name === 'callout')).toEqual({
      name: 'callout',
      content: 'inline*',
      group: 'block',
      attrs: {
        level: { default: 1, jsonSchema: levelSchema },
        kind: { required: true },
        note: {},
      },
    })
    expect(marks.find(mark => mark.name === 'comment')?.attrs).toEqual({
      id: { default: null, jsonSchema: { type: ['string', 'null'] } },
    })
  })

  it('includes fields that extensions add to the schema', () => {
    const { nodes } = serializeEditorSchema(createEditor({ extensions })).definition

    expect(nodes.find(node => node.name === 'table')?.extra).toMatchObject({ tableRole: 'table' })
  })

  it('gives the same JSON after deserializing it', () => {
    const serialized = serializeEditorSchema(createEditor({ extensions }))
    const { schema, additionalData } = deserializeSchema(JSON.parse(JSON.stringify(serialized)))

    expect(JSON.stringify(serializeSchema(schema, additionalData))).toBe(JSON.stringify(serialized))
  })

  it('creates a schema that reads the documents of the editor', () => {
    const { state } = createEditor({ extensions })
    const { schema } = deserializeSchema(serializeEditorSchema(editor))
    const content = {
      type: 'doc',
      content: [
        { type: 'paragraph', content: [{ type: 'mention', attrs: { id: 'a' } }] },
        { type: 'callout', attrs: { kind: 'info' } },
      ],
    }

    expect(schema.nodeFromJSON(content).toJSON()).toEqual(
      state.schema.nodeFromJSON(content).toJSON(),
    )
  })

  it('serializes an editor that uses a deserialized schema', () => {
    const serialized = serializeEditorSchema(createEditor({ extensions }))
    editor.destroy()
    const { schema } = deserializeSchema(serialized)

    expect(serializeEditorSchema(createEditor({ extensions, schemaSpec: schema.spec }))).toEqual(
      serialized,
    )
  })
})
