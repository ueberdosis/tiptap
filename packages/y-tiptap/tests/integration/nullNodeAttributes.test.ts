import { Schema } from 'prosemirror-model'
import { EditorState } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { ySyncPlugin } from '@tiptap/y-tiptap'
import { expect, it, onTestFinished } from 'vite-plus/test'
import * as Y from 'yjs'

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: {
      group: 'block',
      content: 'text*',
      attrs: { align: { default: 'left' }, id: { default: null } },
      toDOM: () => ['p', 0],
    },
    text: {},
  },
})

const createView = (document: Y.Doc) => {
  const view = new EditorView(null, {
    state: EditorState.create({
      schema,
      plugins: [ySyncPlugin(document.getXmlFragment('prosemirror'))],
    }),
  })
  onTestFinished(() => {
    view.destroy()
    document.destroy()
  })
  return view
}

const readFromCopy = (document: Y.Doc) => {
  const copy = new Y.Doc()
  Y.applyUpdate(copy, Y.encodeStateAsUpdate(document))
  return createView(copy).state.doc.firstChild?.attrs
}

const firstElement = (document: Y.Doc) =>
  document.getXmlFragment('prosemirror').get(0) as Y.XmlElement

it('syncs a null that replaces a non-null default', () => {
  const document = new Y.Doc()
  const view = createView(document)

  view.dispatch(view.state.tr.setNodeMarkup(0, undefined, { align: null }))

  expect(firstElement(document).getAttributes()).toEqual({ align: null })
  expect(readFromCopy(document)).toEqual({ align: null, id: null })
})

it('syncs a new block whose attribute is null over a non-null default', () => {
  const document = new Y.Doc()
  const view = createView(document)
  const paragraph = schema.node('paragraph', { align: null }, schema.text('New'))

  view.dispatch(view.state.tr.replaceWith(0, view.state.doc.content.size, paragraph))

  expect(readFromCopy(document)).toEqual({ align: null, id: null })
})

it('syncs a null set on a stored block that has no key for the attribute', () => {
  const document = new Y.Doc()
  const paragraph = new Y.XmlElement('paragraph')
  paragraph.insert(0, [new Y.XmlText('Old')])
  document.getXmlFragment('prosemirror').insert(0, [paragraph])
  const view = createView(document)

  view.dispatch(view.state.tr.setNodeMarkup(0, undefined, { align: null }))

  expect(paragraph.getAttributes()).toEqual({ align: null })
  expect(readFromCopy(document)).toEqual({ align: null, id: null })
})

it('does not store null attributes with a null default', () => {
  const document = new Y.Doc()
  const view = createView(document)

  view.dispatch(view.state.tr.setNodeMarkup(0, undefined, { align: 'center', id: 'a' }))
  view.dispatch(view.state.tr.setNodeMarkup(0, undefined, { align: 'center', id: null }))

  expect(firstElement(document).getAttributes()).toEqual({ align: 'center' })
})
