import { assert, it } from 'vite-plus/test'
import * as Y from 'yjs'
import * as promise from 'lib0/promise'
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate } from 'y-protocols/awareness'
import { joinBackward, splitBlock } from 'prosemirror-commands'
import { TextSelection } from 'prosemirror-state'
import { absolutePositionToRelativePosition } from '@tiptap/y-tiptap'
import { getSyncPluginState } from '../../src/lib/plugins/getSyncPluginState.js'
import { createTestView } from '../utils/createTestView.js'
import { schema } from '../utils/testSchema.js'

const paragraph = (text = '') => schema.node('paragraph', undefined, text ? schema.text(text) : [])

const remoteCaretsAfter = async (command: typeof joinBackward, localCaret: number) => {
  const localDoc = new Y.Doc()
  const remoteDoc = new Y.Doc()
  const awareness = new Awareness(localDoc)
  const remote = new Awareness(remoteDoc)
  const view = createTestView(localDoc, schema, false, awareness)

  try {
    view.dispatch(
      view.state.tr.replaceWith(0, view.state.doc.content.size, [
        paragraph('start'),
        paragraph(),
        paragraph(),
        paragraph('end'),
      ]),
    )
    // Publishing requires focus, which happy-dom does not provide
    view.hasFocus = () => true

    // Idle remote caret at the end of "start"
    const { binding } = getSyncPluginState(view.state)
    const position = absolutePositionToRelativePosition(6, binding.type, binding.mapping)
    remote.setLocalState({ cursor: { anchor: position, head: position }, user: { name: 'A' } })
    applyAwarenessUpdate(awareness, encodeAwarenessUpdate(remote, [remoteDoc.clientID]), 'remote')
    await promise.wait(10)
    assert(
      view.dom.querySelector('.ProseMirror-yjs-cursor'),
      'remote caret renders before the edit',
    )

    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, localCaret)))
    await promise.wait(10)

    command(view.state, view.dispatch)
    await promise.wait(10)
    return view.dom.querySelectorAll('.ProseMirror-yjs-cursor').length
  } finally {
    view.destroy()
    awareness.destroy()
    remote.destroy()
    localDoc.destroy()
    remoteDoc.destroy()
  }
}

const startOfEnd = 12
const endOfEnd = 15

it('keeps the remote caret after Enter at the end of a paragraph', async () => {
  assert.equal(await remoteCaretsAfter(splitBlock, endOfEnd), 1)
})

it('keeps the remote caret after Backspace at the start of a paragraph', async () => {
  assert.equal(await remoteCaretsAfter(joinBackward, startOfEnd), 1)
})

it('keeps the remote caret after Enter at the start of a paragraph', async () => {
  assert.equal(await remoteCaretsAfter(splitBlock, startOfEnd), 1)
})
