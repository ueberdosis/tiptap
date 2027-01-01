import { expect, it } from 'vite-plus/test'
import { Schema } from 'prosemirror-model'
import * as Y from 'yjs'
import { schema } from '../../../../tests/utils/testSchema.js'
import { prosemirrorJSONToYXmlFragment } from './prosemirrorJSONToYXmlFragment.js'
import { prosemirrorToYXmlFragment } from './prosemirrorToYXmlFragment.js'
import { yDocToProsemirrorJSON } from './yDocToProsemirrorJSON.js'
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

it('deduplicates identical overlapping marks regardless of attribute object key order', () => {
  const annotationSchema = new Schema({
    nodes: { doc: { content: 'paragraph' }, paragraph: { content: 'text*' }, text: {} },
    marks: { annotation: { excludes: '', attrs: { ref: {} } } },
  })
  const docA = new Y.Doc()
  const docB = new Y.Doc()
  try {
    const write = (doc: Y.Doc, ref?: Record<string, number>) => {
      const marks = ref ? [annotationSchema.mark('annotation', { ref })] : []
      const p = annotationSchema.node('paragraph', null, annotationSchema.text('fern', marks))
      prosemirrorToYXmlFragment(annotationSchema.node('doc', null, p), doc.getXmlFragment('body'))
    }
    const sync = (from: Y.Doc, to: Y.Doc) => Y.applyUpdate(to, Y.encodeStateAsUpdate(from))

    write(docA)
    sync(docA, docB)
    write(docA, { book: 7, line: 4 })
    write(docB, { line: 4, book: 7 })
    sync(docA, docB)
    sync(docB, docA)

    const synced = annotationSchema.nodeFromJSON(yDocToProsemirrorJSON(docA, 'body'))
    synced.check()
    expect(synced.firstChild?.firstChild?.marks).toHaveLength(1)

    // Distinct attributes from concurrent offline edits still coexist as separate overlapping marks.
    const docC = new Y.Doc()
    try {
      sync(docA, docC)
      write(docC, { line: 5, book: 7 })
      const docD = new Y.Doc()
      try {
        sync(docA, docD)
        write(docD, { line: 6, book: 7 })
        sync(docC, docD)
        const distinct = annotationSchema.nodeFromJSON(yDocToProsemirrorJSON(docD, 'body'))
        distinct.check()
        expect(distinct.firstChild?.firstChild?.marks).toHaveLength(2)
      } finally {
        docD.destroy()
      }
    } finally {
      docC.destroy()
    }
  } finally {
    docA.destroy()
    docB.destroy()
  }
})
