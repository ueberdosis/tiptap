import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { describe, expect, it } from 'vite-plus/test'

import { Editor } from '../Editor.js'
import { Mark } from '../Mark.js'
import { Node } from '../Node.js'

describe('Required Attributes', () => {
  it('should configure required, optional, and validated node attributes', () => {
    const CustomNode = Node.create({
      name: 'customNode',
      addAttributes() {
        return {
          requiredAttr: {
            isRequired: true,
          },
          optionalAttr: {
            default: null,
          },
          validatedAttr: {
            default: null,
            validate: (value: any) => typeof value === 'string',
          },
          strictAttr: {
            isRequired: true,
            validate: (value: any) => value !== null,
          },
        }
      },
    })

    const editor = new Editor({
      extensions: [Document, Paragraph, Text, CustomNode],
    })

    const attrs = editor.schema.nodes.customNode.spec.attrs!

    expect(attrs.requiredAttr).toBeDefined()
    expect(attrs.requiredAttr).not.toHaveProperty('default')

    expect(attrs.optionalAttr).toBeDefined()
    expect(attrs.optionalAttr).toHaveProperty('default')
    expect(attrs.optionalAttr).not.toHaveProperty('validate')

    expect(attrs.validatedAttr).toHaveProperty('validate')
    expect(attrs.validatedAttr.validate).toBeTypeOf('function')

    expect(attrs.strictAttr).toBeDefined()
    expect(attrs.strictAttr).not.toHaveProperty('default')
    expect(attrs.strictAttr).toHaveProperty('validate')
  })

  it('should mark mark attributes as required when isRequired is true and no default is set', () => {
    const CustomMark = Mark.create({
      name: 'customMark',
      addAttributes() {
        return {
          requiredAttr: {
            isRequired: true,
            // No default value specified
          },
          optionalAttr: {
            default: 'test',
          },
        }
      },
    })

    const editor = new Editor({
      extensions: [Document, Paragraph, Text, CustomMark],
    })

    const schema = editor.schema
    const markType = schema.marks.customMark

    // Check that the required attribute does not have a default
    expect(markType?.spec.attrs?.requiredAttr).not.toEqual(undefined)
    expect(markType?.spec.attrs?.requiredAttr).not.toHaveProperty('default')

    // Check that the optional attribute has a default
    expect(markType?.spec.attrs?.optionalAttr).not.toEqual(undefined)
    expect(markType?.spec.attrs?.optionalAttr).toHaveProperty('default')
    expect(markType?.spec.attrs?.optionalAttr.default).toBe('test')
  })

  it('should not mark attributes as required when they have an explicit default value', () => {
    const CustomNode = Node.create({
      name: 'customNode',
      addAttributes() {
        return {
          attrWithNull: {
            default: null,
          },
          attrWithValue: {
            default: 'defaultValue',
          },
          attrWithZero: {
            default: 0,
          },
          attrWithFalse: {
            default: false,
          },
          attrWithUndefined: {
            default: undefined,
          },
        }
      },
    })

    const editor = new Editor({
      extensions: [Document, Paragraph, Text, CustomNode],
    })

    const schema = editor.schema
    const nodeType = schema.nodes.customNode

    // All attributes should have a default property
    expect(nodeType.spec.attrs?.attrWithNull).toHaveProperty('default', null)
    expect(nodeType.spec.attrs?.attrWithValue).toHaveProperty('default', 'defaultValue')
    expect(nodeType.spec.attrs?.attrWithZero).toHaveProperty('default', 0)
    expect(nodeType.spec.attrs?.attrWithFalse).toHaveProperty('default', false)
    expect(nodeType.spec.attrs?.attrWithUndefined).toHaveProperty('default', undefined)
  })
})
