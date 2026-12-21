import { Schema } from 'prosemirror-model'
import { expect, it, onTestFinished } from 'vite-plus/test'
import * as Y from 'yjs'
import { redo, undo } from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'
import { createTestView } from '../utils/createTestView.js'

const schema = new Schema({
  nodes: {
    doc: { content: 'block+' },
    paragraph: {
      group: 'block',
      content: 'text*',
      attrs: { align: { default: 'left' }, id: { default: null }, mode: { default: undefined } },
      toDOM: () => ['p', 0],
    },
    text: {},
  },
})

const createView = (document: Y.Doc) => {
  const view = createTestView(document, schema)
  onTestFinished(() => {
    view.destroy()
    document.destroy()
  })
  return view
}

const readFromCopy = (document: Y.Doc, index = 0) => {
  const copy = new Y.Doc()
  Y.applyUpdate(copy, Y.encodeStateAsUpdate(document))
  return createView(copy).state.doc.child(index).attrs
}

const element = (document: Y.Doc, index = 0) =>
  document.getXmlFragment('prosemirror').get(index) as Y.XmlElement

it('syncs a null that replaces a stored value', () => {
  const document = new Y.Doc()
  const view = createView(document)

  view.dispatch(view.state.tr.setNodeMarkup(0, undefined, { align: 'center' }))
  view.dispatch(view.state.tr.setNodeMarkup(0, undefined, { align: null }))

  expect(element(document).getAttributes()).toEqual({ align: null })
  expect(readFromCopy(document).align).toBe(null)
})

it('preserves concurrent typing when undoing and redoing a change to null', () => {
  const docWithParagraph = (align: string | null, text: string) =>
    schema.node('doc', null, schema.node('paragraph', { align }, schema.text(text)))
  const initial = docWithParagraph('center', 'Hi')
  const { alice, bob, sync, expectDocument } = createCollaboration(initial, 1, true)

  alice.dispatch(alice.state.tr.setNodeMarkup(0, undefined, { align: null }))
  bob.dispatch(bob.state.tr.insertText('!', 3))
  sync()
  expectDocument(docWithParagraph(null, 'Hi!'))

  expect(undo(alice.state)).toBe(true)
  sync()
  expectDocument(docWithParagraph('center', 'Hi!'))

  expect(redo(alice.state)).toBe(true)
  sync()
  expectDocument(docWithParagraph(null, 'Hi!'))
})

it('syncs a new block whose attribute is null over a non-null default', () => {
  const document = new Y.Doc()
  const view = createView(document)
  const paragraph = schema.node('paragraph', { align: null }, schema.text('New'))

  view.dispatch(view.state.tr.replaceWith(0, view.state.doc.content.size, paragraph))

  expect(readFromCopy(document).align).toBe(null)
})

it.each([
  ['align', {}],
  ['mode', { align: 'left' }],
])('syncs a null %s set on a stored block without that key', (name, stored) => {
  const document = new Y.Doc()
  const paragraph = new Y.XmlElement('paragraph')
  Object.entries(stored).forEach(([key, value]) => paragraph.setAttribute(key, value))
  paragraph.insert(0, [new Y.XmlText('Old')])
  document.getXmlFragment('prosemirror').insert(0, [paragraph])
  const view = createView(document)

  view.dispatch(view.state.tr.setNodeMarkup(0, undefined, { [name]: null }))

  expect(paragraph.getAttributes()).toMatchObject({ [name]: null })
  expect(readFromCopy(document)[name]).toBe(null)
})

it('syncs a null set while a block is split at its start', () => {
  const document = new Y.Doc()
  const view = createView(document)
  const paragraph = schema.node('paragraph', { align: 'center' }, schema.text('Text'))
  view.dispatch(view.state.tr.replaceWith(0, view.state.doc.content.size, paragraph))

  view.dispatch(view.state.tr.split(1).setNodeMarkup(2, undefined, { align: null }))

  expect(element(document, 1).getAttributes()).toEqual({ align: null })
})

it('does not store null attributes with a null default', () => {
  const document = new Y.Doc()
  const view = createView(document)

  view.dispatch(view.state.tr.setNodeMarkup(0, undefined, { align: 'center', id: 'a' }))
  view.dispatch(view.state.tr.setNodeMarkup(0, undefined, { align: 'center', id: null }))

  expect(element(document).getAttributes()).not.toHaveProperty('id')
})

it('keeps a block when splitting at its start with an undefined attribute', () => {
  const document = new Y.Doc()
  const view = createView(document)
  const paragraphs = ['First', 'Second', 'Third'].map(text =>
    schema.node('paragraph', null, schema.text(text)),
  )
  view.dispatch(view.state.tr.replaceWith(0, view.state.doc.content.size, paragraphs))
  const original = element(document)

  view.dispatch(view.state.tr.split(1))

  expect(element(document, 1)).toBe(original)
})
