import Blockquote from '@tiptap/extension-blockquote'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { describe, expect, it } from 'vite-plus/test'

import { createDocument } from './createDocument.js'
import { createNodeFromContent } from './createNodeFromContent.js'
import { getSchemaByResolvedExtensions } from './getSchemaByResolvedExtensions.js'

describe('createNodeFromContent', () => {
  it('creates a fragment from a schema and HTML content', () => {
    const content = '<p>Example Text</p>'
    const schema = getSchemaByResolvedExtensions([Document, Paragraph, Text])
    const expected = [
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Example Text',
          },
        ],
      },
    ]

    expect(createNodeFromContent(content, schema).toJSON()).toEqual(expected)
    expect(
      createNodeFromContent(content, schema, { errorOnInvalidContent: true }).toJSON(),
    ).toEqual(expected)
  })

  it('creates a fragment from a schema and JSON content', () => {
    const content = {
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'Example Text',
        },
      ],
    }
    const schema = getSchemaByResolvedExtensions([Document, Paragraph, Text])

    expect(createNodeFromContent(content, schema).toJSON()).toEqual(content)
    expect(
      createNodeFromContent(content, schema, { errorOnInvalidContent: true }).toJSON(),
    ).toEqual(content)
  })

  it('creates a fragment from a schema and JSON array of content', () => {
    const content = [
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Example Text',
          },
        ],
      },
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'More Text',
          },
        ],
      },
    ]
    const schema = getSchemaByResolvedExtensions([Document, Paragraph, Text])

    expect(createNodeFromContent(content, schema).toJSON()).toEqual(content)
    expect(
      createNodeFromContent(content, schema, { errorOnInvalidContent: true }).toJSON(),
    ).toEqual(content)
  })

  it('returns empty content when a schema does not have matching node types for JSON content', () => {
    const content = {
      type: 'non-existing-node-type',
      content: [
        {
          type: 'text',
          text: 'Example Text',
        },
      ],
    }

    const fragment = createNodeFromContent(
      content,
      getSchemaByResolvedExtensions([Document, Paragraph, Text]),
    )

    expect(fragment.toJSON()).toEqual(null)
  })

  it('returns empty content when a schema does not have matching node types for HTML content', () => {
    const content = '<non-existing-node-type>Example Text</non-existing-node-type>'

    const fragment = createNodeFromContent(
      content,
      getSchemaByResolvedExtensions([Document, Paragraph, Text]),
    )

    expect(fragment.toJSON()).toEqual([{ type: 'text', text: 'Example Text' }])
  })

  it('if `errorOnInvalidContent` is true, will throw an error when a schema does not have matching node types for HTML content', () => {
    const content = '<non-existing-node-type>Example Text</non-existing-node-type>'

    expect(() => {
      createNodeFromContent(content, getSchemaByResolvedExtensions([Document, Paragraph, Text]), {
        errorOnInvalidContent: true,
      })
    }).toThrow('[tiptap error]: Invalid HTML content')
  })

  describe('table wrapper elements with `errorOnInvalidContent`', () => {
    const schema = getSchemaByResolvedExtensions([
      Document,
      Paragraph,
      Text,
      Table,
      TableRow,
      TableCell,
      TableHeader,
    ])

    it.each([
      '<table><tbody><tr><td><p>cell</p></td></tr></tbody></table>',
      '<table><thead><tr><th>h</th></tr></thead><tbody><tr><td><p>b</p></td></tr></tbody><tfoot><tr><td><p>f</p></td></tr></tfoot></table>',
      '<table><colgroup><col style="min-width: 25px;"></colgroup><tbody><tr><td><p>cell</p></td></tr></tbody></table>',
    ])('accepts valid table HTML %s', content => {
      expect(createDocument(content, schema, {}, { errorOnInvalidContent: true }).toJSON()).toEqual(
        createDocument(content, schema, {}, { errorOnInvalidContent: false }).toJSON(),
      )
      expect(
        createNodeFromContent(content, schema, { errorOnInvalidContent: true }).toJSON(),
      ).toEqual(createNodeFromContent(content, schema, { errorOnInvalidContent: false }).toJSON())
    })

    it('still rejects unknown elements nested inside a table', () => {
      const content =
        '<table><tbody><tr><td><p><non-existing-node-type>x</non-existing-node-type></p></td></tr></tbody></table>'

      expect(() => {
        createNodeFromContent(content, schema, { errorOnInvalidContent: true })
      }).toThrow('[tiptap error]: Invalid HTML content')
    })
  })

  it('if `errorOnInvalidContent` is true, will throw an error when a schema does not have matching node types for JSON content', () => {
    const content = {
      type: 'non-existing-node-type',
      content: [
        {
          type: 'text',
          text: 'Example Text',
        },
      ],
    }

    expect(() => {
      createNodeFromContent(content, getSchemaByResolvedExtensions([Document, Paragraph, Text]), {
        errorOnInvalidContent: true,
      })
    }).toThrow('[tiptap error]: Invalid JSON content')
  })

  it('if `errorOnInvalidContent` is true, will throw an error when a schema does not have matching mark types for JSON content', () => {
    const content = {
      type: 'paragraph',
      content: [
        {
          type: 'text',
          text: 'Example Text',
          marks: [
            {
              type: 'non-existing-mark-type',
            },
          ],
        },
      ],
    }

    expect(() => {
      createNodeFromContent(content, getSchemaByResolvedExtensions([Document, Paragraph, Text]), {
        errorOnInvalidContent: true,
      })
    }).toThrow('[tiptap error]: Invalid JSON content')
  })

  it('if `errorOnInvalidContent` is true, will throw an error, when the JSON content does not follow the nesting rules of the schema', () => {
    const content = {
      type: 'paragraph',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Example Text',
            },
          ],
        },
      ],
    }

    expect(() => {
      createNodeFromContent(content, getSchemaByResolvedExtensions([Document, Paragraph, Text]), {
        errorOnInvalidContent: true,
      })
    }).toThrow('[tiptap error]: Invalid JSON content')
  })

  it('if `errorOnInvalidContent` is true, will throw an error, when the JSON array content does not follow the nesting rules of the schema', () => {
    const content = [
      {
        type: 'paragraph',
        content: [
          {
            type: 'blockquote',
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: 'Example Text',
                  },
                ],
              },
            ],
          },
        ],
      },
    ]

    expect(() => {
      createNodeFromContent(
        content,
        getSchemaByResolvedExtensions([Document, Blockquote, Paragraph, Text]),
        {
          errorOnInvalidContent: true,
        },
      )
    }).toThrow('[tiptap error]: Invalid JSON content')
  })

  // These look like a node or a fragment at a glance, but are still invalid JSON.
  it.each([
    ['an object type', { type: {} }],
    ['a null type', { type: null }],
    ['an array type', { type: [] }],
    ['a numeric size', { size: 5 }],
    ['no keys at all', {}],
  ])('returns empty content for JSON content with %s', (_label, content) => {
    const fragment = createNodeFromContent(
      content,
      getSchemaByResolvedExtensions([Document, Paragraph, Text]),
    )

    expect(fragment.toJSON()).toBeNull()
  })
})
