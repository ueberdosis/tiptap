import * as random from 'lib0/prng'
import type { EditorView } from 'prosemirror-view'
import { expect, it, onTestFinished } from 'vite-plus/test'
import * as Y from 'yjs'
import { redo, undo, yUndoPluginKey } from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'
import { schema } from '../utils/testSchema.js'

const initial = 'abcdef'
const seeds = [1, 2, 3, 5, 8, 13, 21, 34]

const withTrace = (seed: number, run: (trace: string[]) => void) => {
  const trace: string[] = []
  try {
    run(trace)
  } catch (error) {
    if (error instanceof Error) error.message += '\nSeed ' + seed + '\n' + trace.join('\n')
    throw error
  }
}

const writer = (doc: Y.Doc, view: EditorView) => {
  const model = new Y.Doc()
  model.clientID = doc.clientID
  const text = model.getText()
  if (doc.clientID === 1) text.insert(0, initial)
  const history = new Y.UndoManager(text, { captureTimeout: 0 })
  onTestFinished(() => model.destroy())
  return { doc, view, model, text, history }
}

type Writer = ReturnType<typeof writer>

const deliver = (sender: Writer, receiver: Writer) => {
  Y.applyUpdate(receiver.model, Y.encodeStateAsUpdate(sender.model), 'remote')
  Y.applyUpdate(receiver.doc, Y.encodeStateAsUpdate(sender.doc))
}

const edit = (peer: Writer, rng: random.PRNG, step: number, trace: string[]) => {
  const { doc, text, view, history } = peer
  const operation = random.oneOf(rng, ['insert', 'delete', 'replace', 'undo', 'redo'])
  if (operation === 'undo' && history.canUndo()) {
    trace.push(doc.clientID + ' undo')
    history.undo()
    undo(view.state)
    return
  }
  if (operation === 'redo' && history.canRedo()) {
    trace.push(doc.clientID + ' redo')
    history.redo()
    redo(view.state)
    return
  }

  const from = random.int32(rng, 0, text.length)
  const to = operation === 'insert' ? from : random.int32(rng, from, text.length)
  // Unique characters make the edited range unambiguous to the text diff.
  const value = operation === 'delete' && from < to ? '' : String.fromCharCode(0x400 + step)
  trace.push(doc.clientID + ' [' + from + ',' + to + ') -> ' + JSON.stringify(value))
  yUndoPluginKey.getState(view.state)!.undoManager.stopCapturing()
  peer.model.transact(() => {
    text.delete(from, to - from)
    text.insert(from, value)
  })
  view.dispatch(view.state.tr.insertText(value, from + 1, to + 1))
}

it.each(seeds)('matches native Y.Text across offline edits with seed %i', seed => {
  const rng = random.create(seed)
  const { first, second, alice, bob, join, expectDocument } = createCollaboration(initial, 1, true)
  const peers = [writer(first, alice), writer(second, bob)]
  const count = random.int32(rng, 2, 5)
  while (peers.length < count) {
    const { doc, view } = join()
    peers.push(writer(doc, view))
  }
  const [host, ...others] = peers
  for (const peer of others) deliver(host, peer)

  withTrace(seed, trace => {
    for (let step = 0; step < 60; step++) {
      const peer = random.oneOf(rng, peers)
      edit(peer, rng, step, trace)
      expect(peer.view.state.doc.textContent).toBe(peer.text.toString())
      if (random.bool(rng)) {
        const receiver = random.oneOf(
          rng,
          peers.filter(other => other !== peer),
        )
        trace.push(peer.doc.clientID + ' -> ' + receiver.doc.clientID)
        deliver(peer, receiver)
        expect(receiver.view.state.doc.textContent).toBe(receiver.text.toString())
      }
      if ((step + 1) % 10 === 0) {
        trace.push('sync all')
        for (const other of others) deliver(other, host)
        for (const other of others) deliver(host, other)
        expectDocument(host.text.toString())
      }
    }
  })
})

it.each(seeds)('keeps formatting across concurrent splits and joins with seed %i', seed => {
  const rng = random.create(seed)
  const target = 'ghijkl'
  const { alice, bob, sync, expectDocument } = createCollaboration(initial + '\n' + target)
  const paragraph = (value: string) => schema.node('paragraph', null, schema.text(value))
  let split = 0
  withTrace(seed, trace => {
    for (let step = 0; step < 12; step++) {
      const mark = schema.mark(random.oneOf(rng, ['strong', 'em', 'code']))
      const last = bob.state.doc.content.size - 1
      const length = random.int32(rng, 1, target.length - 1)
      trace.push('format last ' + length + ' characters as ' + mark.type.name)
      bob.dispatch(
        bob.state.tr.removeMark(last - target.length, last).addMark(last - length, last, mark),
      )
      if (split) {
        trace.push('join at ' + split)
        alice.dispatch(alice.state.tr.join(split + 2))
        split = 0
      } else {
        split = random.int32(rng, 1, initial.length - 1)
        trace.push('split at ' + split)
        alice.dispatch(alice.state.tr.split(split + 1))
      }
      sync()
      const blocks = split
        ? [paragraph(initial.slice(0, split)), paragraph(initial.slice(split))]
        : [paragraph(initial)]
      blocks.push(
        schema.node('paragraph', null, [
          schema.text(target.slice(0, -length)),
          schema.text(target.slice(-length), [mark]),
        ]),
      )
      expectDocument(schema.node('doc', null, blocks))
    }
  })
})
