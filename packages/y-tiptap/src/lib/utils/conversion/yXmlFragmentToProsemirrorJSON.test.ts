import { expect, it } from 'vite-plus/test'
import * as Y from 'yjs'
import { schema } from '../../../../tests/utils/testSchema.js'
import { prosemirrorJSONToYXmlFragment } from './prosemirrorJSONToYXmlFragment.js'
import { yXmlFragmentToProsemirrorJSON } from './yXmlFragmentToProsemirrorJSON.js'

it('omits empty mark attributes and preserves populated attributes', () => {
  const content = {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [
          { type: 'text', marks: [{ type: 'strong' }], text: 'bold' },
          { type: 'text', marks: [{ type: 'comment', attrs: { id: 4 } }], text: 'comment' },
        ],
      },
    ],
  }
  const document = new Y.Doc()
  try {
    const fragment = document.getXmlFragment('prosemirror')
    prosemirrorJSONToYXmlFragment(schema, content, fragment)
    expect(yXmlFragmentToProsemirrorJSON(fragment)).toEqual(content)
  } finally {
    document.destroy()
  }
})

it('reads marks stored on inline nodes', () => {
  const content = {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'a' },
          {
            type: 'image',
            attrs: { src: '/image.png', alt: null, title: null },
            marks: [{ type: 'comment', attrs: { id: 'one' } }],
          },
          { type: 'hard_break', marks: [{ type: 'strong' }] },
        ],
      },
    ],
  }
  const document = new Y.Doc()
  try {
    const fragment = document.getXmlFragment('prosemirror')
    prosemirrorJSONToYXmlFragment(schema, content, fragment)
    expect(schema.nodeFromJSON(yXmlFragmentToProsemirrorJSON(fragment)).toJSON()).toEqual(content)
  } finally {
    document.destroy()
  }
})
