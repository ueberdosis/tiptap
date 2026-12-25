import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { describe, expect, it } from 'vite-plus/test'

import { Editor } from '../Editor.js'
import { Extension } from '../Extension.js'
import { getSchema } from './getSchema.js'

describe('getSchema', () => {
  it('should expose storage changes made in addExtensions like the editor schema', () => {
    const StorageSchemaExtension = Extension.create<Record<string, never>, { label: string }>({
      name: 'storageSchemaExtension',
      addStorage() {
        return { label: 'initial' }
      },
      addExtensions() {
        this.storage.label = 'updated'
        return []
      },
      addGlobalAttributes() {
        return [
          {
            types: ['paragraph'],
            attributes: {
              label: { default: this.storage.label },
            },
          },
        ]
      },
    })

    const schema = getSchema([Document, Paragraph, Text, StorageSchemaExtension])
    const editor = new Editor({
      extensions: [Document, Paragraph, Text, StorageSchemaExtension],
    })

    expect(schema.nodes.paragraph.spec.attrs?.label.default).toBe('updated')
    expect(schema.nodes.paragraph.spec.attrs?.label.default).toBe(
      editor.schema.nodes.paragraph.spec.attrs?.label.default,
    )

    editor.destroy()
  })

  it('should not share storage mutations between separate getSchema calls', () => {
    const SuffixStorageExtension = Extension.create<Record<string, never>, { label: string }>({
      name: 'suffixStorageExtension',
      addStorage() {
        return { label: 'initial' }
      },
      addExtensions() {
        this.storage.label += '!'
        return []
      },
      addGlobalAttributes() {
        return [
          {
            types: ['paragraph'],
            attributes: {
              label: { default: this.storage.label },
            },
          },
        ]
      },
    })

    const first = getSchema([Document, Paragraph, Text, SuffixStorageExtension])
    const second = getSchema([Document, Paragraph, Text, SuffixStorageExtension])

    expect(first.nodes.paragraph.spec.attrs?.label.default).toBe('initial!')
    expect(second.nodes.paragraph.spec.attrs?.label.default).toBe('initial!')
  })
})
