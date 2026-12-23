import { assert, it } from 'vite-plus/test'
import { getSyncPluginState } from '../../src/lib/plugins/getSyncPluginState.js'
import * as Y from 'yjs'
import * as promise from 'lib0/promise'
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate } from 'y-protocols/awareness'
import { EditorState, TextSelection } from 'prosemirror-state'
import type { Transaction } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { splitBlock } from 'prosemirror-commands'
import {
  absolutePositionToRelativePosition,
  relativePositionToAbsolutePosition,
  yCursorPlugin,
  ySyncPlugin,
} from '@tiptap/y-tiptap'
import type { CursorPluginOptions } from '../../src/types/CursorPluginOptions.js'
import { yCursorPluginKey } from '../../src/lib/plugins/keys.js'
import { createTestView } from '../utils/createTestView.js'
import { schema } from '../utils/testSchema.js'
import { syncDocuments as syncYDocs } from '../utils/syncDocuments.js'

it('unchanged cursor not published after remote edits', async () => {
  const writerDoc = new Y.Doc()
  const readerDoc = new Y.Doc()
  const awareness = new Awareness(readerDoc)
  const writer = createTestView(writerDoc)
  const reader = createTestView(readerDoc, schema, false, awareness)

  try {
    writer.dispatch(
      writer.state.tr.insert(0, [
        schema.node('paragraph', undefined, schema.text('hello')),
        schema.node('paragraph', undefined, schema.text('other block')),
      ]),
    )
    syncYDocs(writerDoc, readerDoc)
    // Publishing requires focus, which happy-dom does not provide.
    reader.hasFocus = () => true
    reader.dispatch(reader.state.tr.setSelection(TextSelection.create(reader.state.doc, 3)))
    await promise.wait(10)

    const localState = awareness.getLocalState()
    assert(localState)
    const cursor = localState.cursor
    let updates = 0
    awareness.on('update', ({ updated }: { updated: number[] }) => {
      if (updated.includes(readerDoc.clientID)) updates++
    })

    writer.dispatch(writer.state.tr.insertText('!', writer.state.doc.content.size - 1))
    Y.applyUpdate(readerDoc, Y.encodeStateAsUpdate(writerDoc))
    assert(Y.compareRelativePositions(cursor.head, awareness.getLocalState()?.cursor.head))
    assert.equal(updates, 0, 'remote typing must not publish an unchanged cursor')

    writer.dispatch(
      writer.state.tr.insert(0, schema.node('paragraph', undefined, schema.text('new block'))),
    )
    Y.applyUpdate(readerDoc, Y.encodeStateAsUpdate(writerDoc))
    assert(reader.state.doc.eq(writer.state.doc), 'documents converge')
    assert(Y.compareRelativePositions(cursor.head, awareness.getLocalState()?.cursor.head))
    assert.equal(updates, 0, 'remote block insertion must not publish an unchanged cursor')

    reader.dispatch(reader.state.tr.setSelection(TextSelection.create(reader.state.doc, 1)))
    assert.equal(updates, 1, 'moving the cursor must still publish its new position')
  } finally {
    await promise.wait(10)
    writer.destroy()
    reader.destroy()
    awareness.destroy()
    writerDoc.destroy()
    readerDoc.destroy()
  }
})

it('cursor rendering preserves awareness user', async () => {
  const readerDoc = new Y.Doc()
  const publisherDoc = new Y.Doc()
  const awareness = new Awareness(readerDoc)
  const publisher = new Awareness(publisherDoc)
  const view = createTestView(readerDoc, schema, false, awareness)

  try {
    view.dispatch(view.state.tr.insertText('hello', 1))
    const binding = getSyncPluginState(view.state).binding
    const relativePosition = absolutePositionToRelativePosition(3, binding.type, binding.mapping)
    publisher.setLocalState({
      cursor: { anchor: relativePosition, head: relativePosition },
      user: { name: null, color: null },
    })
    applyAwarenessUpdate(
      awareness,
      encodeAwarenessUpdate(publisher, [publisherDoc.clientID]),
      'test',
    )
    await promise.wait(10)

    assert.deepEqual(awareness.getStates().get(publisherDoc.clientID)?.user, {
      name: null,
      color: null,
    })
    const cursor = view.dom.querySelector('.ProseMirror-yjs-cursor')
    assert(cursor !== null, 'remote cursor renders with default user data')
    assert(
      cursor.textContent?.includes(`User: ${publisherDoc.clientID}`),
      'default name is displayed',
    )
    assert(cursor.getAttribute('style')?.includes('#ffa500'), 'default color is displayed')

    let changes = 0
    awareness.on('change', ({ updated }: { updated: number[] }) => {
      if (updated.includes(publisherDoc.clientID)) changes++
    })
    publisher.setLocalState(publisher.getLocalState())
    applyAwarenessUpdate(
      awareness,
      encodeAwarenessUpdate(publisher, [publisherDoc.clientID]),
      'test',
    )
    assert(changes === 0, 'an identical awareness state must not cause another change')
  } finally {
    await promise.wait(10)
    view.destroy()
    awareness.destroy()
    publisher.destroy()
    readerDoc.destroy()
    publisherDoc.destroy()
  }
})

const createFieldView = (
  doc: Y.Doc,
  field: string,
  awareness: Awareness,
  cursorStateField?: string,
) => {
  const view = new EditorView(null, {
    state: EditorState.create({
      schema,
      plugins: [
        ySyncPlugin(doc.getXmlFragment(field)),
        yCursorPlugin(awareness, {}, cursorStateField),
      ],
    }),
  })
  view.dispatch(view.state.tr.insertText(`${field} text`, 1))
  return view
}

const focus = (view: EditorView, from: number, to: number) => {
  // Publishing requires focus, which happy-dom does not provide.
  view.hasFocus = () => true
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, from, to)))
}

const blur = (view: EditorView) => {
  view.hasFocus = () => false
  view.dom.dispatchEvent(new FocusEvent('focusout'))
}

it("keeps each field's latest selection and focus in the cursor's awareness update", () => {
  const doc = new Y.Doc()
  const awareness = new Awareness(doc)
  const title = createFieldView(doc, 'title', awareness)
  const body = createFieldView(doc, 'body', awareness)

  try {
    let updates = 0
    awareness.on('update', ({ updated }: { updated: number[] }) => {
      if (updated.includes(doc.clientID)) updates++
    })

    focus(title, 1, 4)
    const titleCursor = awareness.getLocalState()?.cursor
    assert.equal(updates, 1, 'a selection change publishes the cursor and entry together')
    assert.deepInclude(awareness.getLocalState()?.lastSelection.title, {
      ...titleCursor,
      focused: true,
    })

    blur(title)
    assert.equal(updates, 2, 'blur publishes the cleared cursor and entry together')
    assert.isNull(awareness.getLocalState()?.cursor)
    const titleSelection = awareness.getLocalState()?.lastSelection.title
    assert.deepInclude(titleSelection, { ...titleCursor, focused: false })
    assert.isNumber(titleSelection.time)

    focus(body, 2, 5)
    assert.equal(awareness.getLocalState()?.lastSelection.body.focused, true)
    blur(body)
    const { lastSelection } = awareness.getLocalState() ?? {}
    assert.deepEqual(lastSelection.title, titleSelection, 'other fields keep their selection')
    assert.equal(lastSelection.body.focused, false)
    const resolveBody = (position: unknown) =>
      relativePositionToAbsolutePosition(
        doc,
        doc.getXmlFragment('body'),
        Y.createRelativePositionFromJSON(position),
        getSyncPluginState(body.state).binding.mapping,
      )
    assert.equal(resolveBody(lastSelection.body.anchor), 2)
    assert.equal(resolveBody(lastSelection.body.head), 5)

    // Plugin views are recreated on plugin changes, so destroying one keeps the selection.
    body.destroy()
    assert.deepEqual(awareness.getLocalState()?.lastSelection, lastSelection)
  } finally {
    title.destroy()
    body.destroy()
    awareness.destroy()
    doc.destroy()
  }
})

it('keeps the last selection once for a custom cursor state field', async () => {
  const doc = new Y.Doc()
  const awareness = new Awareness(doc)
  awareness.setLocalStateField('cursor', null)
  const view = createFieldView(doc, 'title', awareness, 'titleCursor')

  try {
    focus(view, 1, 4)
    const cursor = awareness.getLocalState()?.titleCursor
    assert(cursor, 'focused editors publish the configured cursor field')
    assert.isNull(awareness.getLocalState()?.cursor, 'the default cursor field stays untouched')

    let updates = 0
    awareness.on('update', ({ updated }: { updated: number[] }) => {
      if (updated.includes(doc.clientID)) updates++
    })
    blur(view)
    await promise.wait(20)

    assert.equal(updates, 1, 'blur must not trigger further awareness updates')
    assert.isNull(awareness.getLocalState()?.titleCursor)
    assert.deepEqual(awareness.getLocalState()?.lastSelection.title.head, cursor.head)
  } finally {
    view.destroy()
    awareness.destroy()
    doc.destroy()
  }
})

it('clears the cursor on blur for awareness adapters without setLocalState', () => {
  const doc = new Y.Doc()
  const awareness = new Awareness(doc)
  const adapter = {
    clientID: awareness.clientID,
    getLocalState: () => awareness.getLocalState(),
    getStates: () => awareness.getStates(),
    setLocalStateField: (field: string, value: unknown) =>
      awareness.setLocalStateField(field, value),
    on: awareness.on.bind(awareness),
    off: awareness.off.bind(awareness),
  } as unknown as Awareness
  const view = createFieldView(doc, 'title', adapter)

  try {
    focus(view, 1, 4)
    blur(view)
    assert.isNull(awareness.getLocalState()?.cursor)
    assert.isUndefined(awareness.getLocalState()?.lastSelection)
  } finally {
    view.destroy()
    awareness.destroy()
    doc.destroy()
  }
})

it('rejects lastSelection as the cursor field', () => {
  const awareness = new Awareness(new Y.Doc())
  assert.throws(() => yCursorPlugin(awareness, {}, 'lastSelection'), /reserved/)
  awareness.destroy()
})

it('does not republish presence after the local state is disabled', () => {
  const doc = new Y.Doc()
  const awareness = new Awareness(doc)
  const view = createFieldView(doc, 'title', awareness)

  try {
    awareness.setLocalState(null)
    focus(view, 1, 4)
    blur(view)
    assert.isNull(awareness.getLocalState())
  } finally {
    view.destroy()
    awareness.destroy()
    doc.destroy()
  }
})

it("destroying an unfocused editor keeps the focused editor's cursor", () => {
  const doc = new Y.Doc()
  const awareness = new Awareness(doc)
  const title = createFieldView(doc, 'title', awareness)
  const body = createFieldView(doc, 'body', awareness)

  try {
    focus(title, 1, 4)
    const cursor = awareness.getLocalState()?.cursor
    body.destroy()
    assert.deepEqual(awareness.getLocalState()?.cursor, cursor)
  } finally {
    title.destroy()
    body.destroy()
    awareness.destroy()
    doc.destroy()
  }
})

it('destroying a focused editor clears its cursor and marks its field blurred', () => {
  const doc = new Y.Doc()
  const awareness = new Awareness(doc)
  const title = createFieldView(doc, 'title', awareness)

  try {
    focus(title, 1, 4)
    title.destroy()
    assert.isNull(awareness.getLocalState()?.cursor)
    assert.equal(awareness.getLocalState()?.lastSelection.title.focused, false)
  } finally {
    title.destroy()
    awareness.destroy()
    doc.destroy()
  }
})

it('an unfocused editor on the same field does not fight over the cursor', async () => {
  const doc = new Y.Doc()
  const awareness = new Awareness(doc)
  const editor = createFieldView(doc, 'body', awareness)
  const preview = new EditorView(null, {
    state: EditorState.create({
      schema,
      plugins: [ySyncPlugin(doc.getXmlFragment('body')), yCursorPlugin(awareness)],
    }),
  })

  try {
    let updates = 0
    awareness.on('update', ({ updated }: { updated: number[] }) => {
      if (updated.includes(doc.clientID)) updates++
    })
    focus(editor, 1, 4)
    await promise.wait(20)

    assert.equal(updates, 1)
    assert.isNotNull(awareness.getLocalState()?.cursor)
    assert.equal(awareness.getLocalState()?.lastSelection.body.focused, true)
  } finally {
    editor.destroy()
    preview.destroy()
    awareness.destroy()
    doc.destroy()
  }
})

it('releasing an editor keeps a newer selection from another editor on the same field', () => {
  const doc = new Y.Doc()
  const awareness = new Awareness(doc)
  const first = createFieldView(doc, 'body', awareness)
  const second = new EditorView(null, {
    state: EditorState.create({
      schema,
      plugins: [ySyncPlugin(doc.getXmlFragment('body')), yCursorPlugin(awareness)],
    }),
  })

  try {
    focus(first, 1, 4)
    // Focus moves without a focusout, as when an editor's DOM is removed
    first.hasFocus = () => false
    focus(second, 2, 5)
    const { cursor, lastSelection } = awareness.getLocalState() ?? {}

    first.destroy()
    assert.deepEqual(awareness.getLocalState()?.cursor, cursor)
    assert.deepEqual(awareness.getLocalState()?.lastSelection.body, lastSelection.body)
    assert.equal(lastSelection.body.focused, true)
  } finally {
    first.destroy()
    second.destroy()
    awareness.destroy()
    doc.destroy()
  }
})

it.each([false, true])(
  'transfers ownership at the same selection when the previous editor is destroyed: %s',
  async destroyPrevious => {
    const doc = new Y.Doc()
    const awareness = new Awareness(doc)
    const first = createFieldView(doc, 'body', awareness)
    const second = new EditorView(null, {
      state: EditorState.create({
        schema,
        plugins: [ySyncPlugin(doc.getXmlFragment('body')), yCursorPlugin(awareness)],
      }),
    })

    try {
      focus(first, 1, 4)
      await promise.wait(20)
      first.hasFocus = () => false
      focus(second, 1, 4)
      const current = awareness.getLocalState()

      if (destroyPrevious) first.destroy()
      assert.deepEqual(awareness.getLocalState(), current)
      assert.isNotNull(awareness.getLocalState()?.cursor)
      assert.equal(awareness.getLocalState()?.lastSelection.body.focused, true)

      blur(second)
      await promise.wait(20)
      assert.isNull(awareness.getLocalState()?.cursor)
      assert.equal(awareness.getLocalState()?.lastSelection.body.focused, false)
    } finally {
      first.destroy()
      second.destroy()
      awareness.destroy()
      doc.destroy()
    }
  },
)

const countCursorRedraws = (
  document: Y.Doc,
  awareness: Awareness,
  options?: CursorPluginOptions,
) => {
  const counter = { redraws: 0 }
  const view = new EditorView(null, {
    state: EditorState.create({
      schema,
      plugins: [
        ySyncPlugin(document.getXmlFragment('prosemirror')),
        yCursorPlugin(awareness, options),
      ],
    }),
    dispatchTransaction(this: EditorView, transaction: Transaction) {
      if (transaction.getMeta(yCursorPluginKey)?.awarenessUpdated) counter.redraws++
      this.updateState(this.state.apply(transaction))
    },
  })
  // Publishing requires focus, which happy-dom does not provide.
  view.hasFocus = () => true

  return { view, counter }
}

it('moving the local cursor does not redraw the cursors', async () => {
  const document = new Y.Doc()
  const remoteDocument = new Y.Doc()
  const awareness = new Awareness(document)
  const remote = new Awareness(remoteDocument)
  const { view, counter } = countCursorRedraws(document, awareness)

  try {
    view.dispatch(view.state.tr.insertText('hello world', 1))
    await promise.wait(10)
    counter.redraws = 0

    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 3)))
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 6)))
    await promise.wait(10)
    assert.equal(counter.redraws, 0, 'the local cursor is not drawn')

    remote.setLocalState({ user: { name: 'remote' }, cursor: null })
    applyAwarenessUpdate(
      awareness,
      encodeAwarenessUpdate(remote, [remoteDocument.clientID]),
      'test',
    )
    await promise.wait(10)
    assert.equal(counter.redraws, 1, 'a remote awareness change still redraws the cursors')
  } finally {
    view.destroy()
    awareness.destroy()
    remote.destroy()
    document.destroy()
    remoteDocument.destroy()
  }
})

it('moving the local cursor redraws when the filter shows it', async () => {
  const document = new Y.Doc()
  const awareness = new Awareness(document)
  const { view, counter } = countCursorRedraws(document, awareness, {
    awarenessStateFilter: () => true,
  })

  try {
    view.dispatch(view.state.tr.insertText('hello world', 1))
    await promise.wait(10)
    counter.redraws = 0

    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 3)))
    await promise.wait(10)
    assert.equal(counter.redraws, 1)
  } finally {
    view.destroy()
    awareness.destroy()
    document.destroy()
  }
})

it('removing the local awareness state does not pass it to the filter', async () => {
  const document = new Y.Doc()
  const awareness = new Awareness(document)
  awareness.setLocalStateField('user', { name: 'local' })
  const { view } = countCursorRedraws(document, awareness, {
    awarenessStateFilter: (currentClientId, userClientId, state) => {
      if (!state.user) throw new Error('the filter got a state without user')
      return currentClientId !== userClientId
    },
  })

  try {
    await promise.wait(10)
    assert.doesNotThrow(() => awareness.setLocalState(null))
  } finally {
    view.destroy()
    awareness.destroy()
    document.destroy()
  }
})

it('hiding the local cursor redraws the cursors', async () => {
  const document = new Y.Doc()
  const awareness = new Awareness(document)
  awareness.setLocalStateField('showSelf', true)
  const { view, counter } = countCursorRedraws(document, awareness, {
    awarenessStateFilter: (currentClientId, userClientId, state) =>
      currentClientId !== userClientId || state.showSelf === true,
  })

  try {
    await promise.wait(10)
    counter.redraws = 0

    awareness.setLocalStateField('showSelf', false)
    await promise.wait(10)
    assert(counter.redraws > 0, 'the hidden local cursor must be removed')
  } finally {
    view.destroy()
    awareness.destroy()
    document.destroy()
  }
})

it('a custom filter redraws the cursors on every local change', async () => {
  const document = new Y.Doc()
  const awareness = new Awareness(document)
  awareness.setLocalStateField('team', 'a')
  const { view, counter } = countCursorRedraws(document, awareness, {
    // Shows the remote users of our team, so a change of our team changes the drawn cursors
    awarenessStateFilter: (currentClientId, userClientId, state) =>
      currentClientId !== userClientId && state.team === awareness.getLocalState()?.team,
  })

  try {
    await promise.wait(10)
    counter.redraws = 0

    awareness.setLocalStateField('team', 'b')
    await promise.wait(10)
    assert(counter.redraws > 0, 'remote cursors of the new team must be drawn')
  } finally {
    view.destroy()
    awareness.destroy()
    document.destroy()
  }
})

it('pressing Enter keeps an idle remote caret visible', async () => {
  const document = new Y.Doc()
  const remoteDocument = new Y.Doc()
  const awareness = new Awareness(document)
  const remote = new Awareness(remoteDocument)
  const { view, counter } = countCursorRedraws(document, awareness)

  try {
    view.dispatch(view.state.tr.insertText('hello world', 1))
    const binding = getSyncPluginState(view.state).binding
    const remotePosition = absolutePositionToRelativePosition(3, binding.type, binding.mapping)
    remote.setLocalState({
      user: { name: 'remote', color: '#00ff00' },
      cursor: { anchor: remotePosition, head: remotePosition },
    })
    applyAwarenessUpdate(
      awareness,
      encodeAwarenessUpdate(remote, [remoteDocument.clientID]),
      'test',
    )
    await promise.wait(10)
    assert(view.dom.querySelector('.ProseMirror-yjs-cursor'), 'the remote caret is drawn')

    const endOfParagraph = view.state.doc.firstChild!.nodeSize - 1
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, endOfParagraph)))
    await promise.wait(10)
    counter.redraws = 0

    splitBlock(view.state, view.dispatch)
    await promise.wait(10)

    assert.equal(view.state.doc.childCount, 2, 'Enter split the paragraph')
    assert(view.dom.querySelector('.ProseMirror-yjs-cursor'), 'the remote caret is drawn again')
    assert.equal(counter.redraws, 1, 'one redraw restores the cleared cursors')
  } finally {
    view.destroy()
    awareness.destroy()
    remote.destroy()
    document.destroy()
    remoteDocument.destroy()
  }
})

it('typing in an empty document shows an idle remote caret', async () => {
  const document = new Y.Doc()
  const remoteDocument = new Y.Doc()
  const awareness = new Awareness(document)
  const remote = new Awareness(remoteDocument)
  const { view, counter } = countCursorRedraws(document, awareness)
  const remoteView = createTestView(remoteDocument, schema, false, remote)

  try {
    remoteView.hasFocus = () => true
    remote.setLocalStateField('user', { name: 'remote', color: '#00ff00' })
    remoteView.dispatch(remoteView.state.tr.setSelection(remoteView.state.selection))
    applyAwarenessUpdate(
      awareness,
      encodeAwarenessUpdate(remote, [remoteDocument.clientID]),
      'test',
    )
    await promise.wait(10)
    assert.isNull(
      view.dom.querySelector('.ProseMirror-yjs-cursor'),
      'an empty document has no carets',
    )
    counter.redraws = 0

    view.dispatch(view.state.tr.insertText('hello', 1))
    await promise.wait(10)

    assert(view.dom.querySelector('.ProseMirror-yjs-cursor'), 'the remote caret is drawn')
    assert.equal(counter.redraws, 1, 'one redraw places the waiting cursors')
  } finally {
    remoteView.destroy()
    view.destroy()
    awareness.destroy()
    remote.destroy()
    document.destroy()
    remoteDocument.destroy()
  }
})
