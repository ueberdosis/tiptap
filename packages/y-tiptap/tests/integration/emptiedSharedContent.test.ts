import { Schema } from 'prosemirror-model'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { marks, nodes } from 'prosemirror-schema-basic'
import { redo, undo, ySyncPlugin, ySyncPluginKey, yUndoPlugin } from '@tiptap/y-tiptap'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import * as Y from 'yjs'

const paragraphSchema = new Schema({ nodes, marks })
const titledSchema = new Schema({ nodes: { ...nodes, doc: { content: 'heading block*' } }, marks })

interface ClientOptions {
  schema?: Schema
  editable?: boolean
  keepInvalidContent?: boolean
}

const clients: { document: Y.Doc; view: EditorView }[] = []

afterEach(() => {
  clients.forEach(({ document, view }) => {
    view.destroy()
    document.destroy()
  })
  clients.length = 0
})

const createClient = ({
  schema = paragraphSchema,
  editable = true,
  keepInvalidContent = true,
}: ClientOptions = {}) => {
  const document = new Y.Doc()
  const fragment = document.getXmlFragment('prosemirror')
  const onInvalidContent = vi.fn()
  const view = new EditorView(null, {
    editable: () => editable,
    state: EditorState.create({
      schema,
      plugins: [
        ySyncPlugin(fragment, keepInvalidContent ? { onInvalidContent } : {}),
        yUndoPlugin(),
      ],
    }),
  })
  const client = { document, fragment, onInvalidContent, view }

  clients.push(client)

  return client
}

const connect = (first: Y.Doc, second: Y.Doc) => {
  const forward = (source: Y.Doc, target: Y.Doc) =>
    source.on('update', (update: Uint8Array, origin: unknown) => {
      if (origin !== 'remote') Y.applyUpdate(target, update, 'remote')
    })

  forward(first, second)
  forward(second, first)
}

const expectEmptyAndEditable = (
  { fragment, onInvalidContent, view }: ReturnType<typeof createClient>,
  placeholder = 'doc(paragraph)',
) => {
  expect(fragment.length).toBe(0)
  expect(view.state.doc.toString()).toBe(placeholder)
  expect(view.editable).toBe(true)
  expect(ySyncPluginKey.getState(view.state)?.binding.invalidContentError).toBeNull()
  expect(onInvalidContent).not.toHaveBeenCalled()
}

describe('emptied shared content with onInvalidContent', () => {
  it('stays editable after undoing the first edit', () => {
    const client = createClient()
    const { fragment, view } = client

    view.dispatch(view.state.tr.insertText('Hello', 1))
    undo(view.state)

    expectEmptyAndEditable(client)

    view.dispatch(view.state.tr.insertText('Again', 1))

    expect(fragment.toString()).toBe('<paragraph>Again</paragraph>')
  })

  it('keeps both clients editable after one undoes the first edit', () => {
    const first = createClient()
    const second = createClient()

    connect(first.document, second.document)
    first.view.dispatch(first.view.state.tr.insertText('Hello', 1))
    expect(second.view.state.doc.toString()).toBe('doc(paragraph("Hello"))')

    undo(first.view.state)

    expectEmptyAndEditable(first)
    expectEmptyAndEditable(second)

    second.view.dispatch(second.view.state.tr.insertText('Reply', 1))

    expect(first.fragment.toString()).toBe('<paragraph>Reply</paragraph>')
    expect(first.view.state.doc.toString()).toBe('doc(paragraph("Reply"))')
    expect(first.view.editable).toBe(true)
  })

  it('stays editable and writes nothing when a collaborator deletes everything', () => {
    const client = createClient()
    const { document, fragment, view } = client
    const paragraph = new Y.XmlElement('paragraph')

    paragraph.insert(0, [new Y.XmlText('Body')])
    document.transact(() => fragment.insert(0, [paragraph]), 'remote')
    expect(view.state.doc.toString()).toBe('doc(paragraph("Body"))')
    document.transact(() => fragment.delete(0), 'remote')
    const onUpdate = vi.fn()
    document.on('update', onUpdate)
    view.dispatch(view.state.tr.setMeta('test', true))

    expectEmptyAndEditable(client)
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it.each([
    ['a paragraph', paragraphSchema, 'doc(paragraph)', '<paragraph>Hello</paragraph>'],
    ['a required heading', titledSchema, 'doc(heading)', '<heading level="1">Hello</heading>'],
  ])(
    'writes nothing and keeps redo until the next edit with %s',
    (_name, schema, placeholder, restored) => {
      const client = createClient({ schema })
      const { document, fragment, view } = client
      const onUpdate = vi.fn()

      view.dispatch(view.state.tr.insertText('Hello', 1))
      undo(view.state)
      document.on('update', onUpdate)
      view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 1)))

      expectEmptyAndEditable(client, placeholder)
      expect(onUpdate).not.toHaveBeenCalled()

      redo(view.state)

      expect(fragment.toString()).toBe(restored)
      expect(view.state.doc.childCount).toBe(1)
    },
  )

  it('does not write from a read-only client', () => {
    const writer = createClient()
    const reader = createClient({ editable: false })
    const onReaderUpdate = vi.fn()

    connect(writer.document, reader.document)
    writer.view.dispatch(writer.view.state.tr.insertText('Hello', 1))
    undo(writer.view.state)
    reader.document.on('update', onReaderUpdate)
    reader.view.dispatch(reader.view.state.tr.setMeta('test', true))

    expect(onReaderUpdate).not.toHaveBeenCalled()
    expect(writer.fragment.length).toBe(0)
    expect(reader.view.state.doc.toString()).toBe('doc(paragraph)')
    expect(reader.onInvalidContent).not.toHaveBeenCalled()
  })

  it('resumes editing when invalid content is emptied', () => {
    const { document, fragment, onInvalidContent, view } = createClient()

    document.transact(() => fragment.insert(0, [new Y.XmlElement('unknown')]))

    expect(view.editable).toBe(false)
    expect(onInvalidContent).toHaveBeenCalledOnce()
    expect(fragment.toString()).toBe('<unknown></unknown>')

    document.transact(() => fragment.delete(0))

    expect(view.editable).toBe(true)
    expect(onInvalidContent).toHaveBeenCalledOnce()
    expect(fragment.length).toBe(0)
  })

  it('reports invalid content that arrives after the content was emptied', () => {
    const client = createClient()
    const { document, fragment, onInvalidContent, view } = client

    view.dispatch(view.state.tr.insertText('Hello', 1))
    undo(view.state)
    expectEmptyAndEditable(client)

    document.transact(() => fragment.insert(0, [new Y.XmlElement('unknown')]), 'remote')

    expect(view.editable).toBe(false)
    expect(onInvalidContent).toHaveBeenCalledOnce()
    expect(fragment.toString()).toBe('<unknown></unknown>')
  })
})

describe('emptied shared content without onInvalidContent', () => {
  it('keeps the existing write-back behavior', () => {
    // Known issue: redo after this write duplicates the first block, see #9101
    const { fragment, view } = createClient({ keepInvalidContent: false })

    view.dispatch(view.state.tr.insertText('Hello', 1))
    undo(view.state)
    expect(fragment.length).toBe(0)

    view.dispatch(view.state.tr.setMeta('test', true))
    expect(fragment.toString()).toBe('<paragraph></paragraph>')
  })
})
