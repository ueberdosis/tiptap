import type { Node } from 'prosemirror-model'
import { Schema } from 'prosemirror-model'
import { addListNodes } from 'prosemirror-schema-list'
import type { EditorView } from 'prosemirror-view'
import { describe, expect, it } from 'vite-plus/test'
import { undo, yUndoPluginKey } from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'
import { schema as basicSchema } from '../utils/testSchema.js'

const schema = new Schema({
  nodes: addListNodes(basicSchema.spec.nodes, 'paragraph block*', 'block'),
  marks: basicSchema.spec.marks,
})
const strong = schema.mark('strong')
const paragraph = (...content: (string | Node)[]) =>
  schema.node(
    'paragraph',
    null,
    content.map(part => (typeof part === 'string' ? schema.text(part) : part)),
  )
const divider = schema.node('horizontal_rule')
const heading = (level: number, value: string) =>
  schema.node('heading', { level }, schema.text(value))
const item = (value: string) => schema.node('list_item', null, paragraph(value))
const list = (...values: string[]) => schema.node('bullet_list', null, values.map(item))
const documentWith = (...blocks: Node[]) => schema.node('doc', null, blocks)

const findText = (view: EditorView, value: string) => {
  let position = -1
  view.state.doc.descendants((node, offset) => {
    if (node.isText && node.text === value) position = offset
  })
  expect(position).toBeGreaterThan(-1)
  return position
}
const typeInto = (view: EditorView, value: string) =>
  view.dispatch(view.state.tr.insertText('X', findText(view, value) + 1))
const replaceBlocks = (view: EditorView, change: (blocks: readonly Node[]) => Node[]) =>
  view.dispatch(
    view.state.tr.replaceWith(0, view.state.doc.content.size, change(view.state.doc.children)),
  )
const swap = (view: EditorView) => replaceBlocks(view, ([first, second]) => [second, first])

describe.each([1, 2])('with Alice as client %i', firstId => {
  it('keeps typing in its list when one list becomes several', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph('top'), list('ab', 'cd'), paragraph('end')),
      firstId,
    )
    replaceBlocks(alice, ([top, original, end]) => [
      top,
      list('before'),
      original.copy(original.content.addToEnd(item('ef'))),
      list('after'),
      end,
    ])
    typeInto(bob, 'cd')
    sync()
    expectDocument(
      documentWith(
        paragraph('top'),
        list('before'),
        list('ab', 'cXd', 'ef'),
        list('after'),
        paragraph('end'),
      ),
    )
  })

  it('keeps typing around a block that list items move past', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph('top'), list('ab', 'cd', 'ef', 'gh')),
      firstId,
    )
    replaceBlocks(alice, ([top, original]) => [
      original.copy(original.content.cut(0, original.child(0).nodeSize * 2)),
      top,
      original.copy(original.content.cut(original.child(0).nodeSize * 2)),
    ])
    typeInto(bob, 'top')
    typeInto(bob, 'ef')
    sync()
    expectDocument(documentWith(list('ab', 'cd'), paragraph('tXop'), list('eXf', 'gh')))
  })

  it('keeps typing in the only block that did not change', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph('ab'), paragraph('cd')),
      firstId,
    )
    replaceBlocks(alice, ([kept]) => [paragraph('new'), kept, paragraph('cd!')])
    typeInto(bob, 'ab')
    sync()
    expectDocument(documentWith(paragraph('new'), paragraph('aXb'), paragraph('cd!')))
  })

  it('keeps typing in equal copies next to the only unchanged block', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph('ab'), paragraph('cd'), paragraph('ef')),
      firstId,
    )
    replaceBlocks(alice, ([, , kept]) => [paragraph('new'), paragraph('ab'), paragraph('cd'), kept])
    typeInto(bob, 'ab')
    typeInto(bob, 'cd')
    sync()
    expectDocument(
      documentWith(paragraph('new'), paragraph('aXb'), paragraph('cXd'), paragraph('ef')),
    )
  })

  it('keeps typing in the block that stays when two blocks swap', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph('ab'), paragraph('cd')),
      firstId,
    )
    swap(alice)
    typeInto(bob, 'cd')
    sync()
    expectDocument(documentWith(paragraph('cXd'), paragraph('ab')))
  })

  // Yjs cannot move a block, so the moved one is written again from what Alice saw
  it('keeps typing in a moved block out of the other block', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph('ab'), paragraph('cd')),
      firstId,
    )
    swap(alice)
    typeInto(bob, 'ab')
    sync()
    expectDocument(documentWith(paragraph('cd'), paragraph('ab')))
  })

  it('does not double the text inside blocks when both writers move the same block', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph('ab'), paragraph('cd')),
      firstId,
    )
    swap(alice)
    swap(bob)
    sync()
    expectDocument(documentWith(paragraph('cd'), paragraph('ab'), paragraph('ab')))
  })

  it('keeps formatting in the block that stays when two blocks swap', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph('ab'), paragraph('cd', schema.text('ef', [strong]))),
      firstId,
    )
    swap(alice)
    const start = findText(bob, 'cd')
    bob.dispatch(bob.state.tr.addMark(start, start + 1, strong))
    sync()
    expectDocument(
      documentWith(
        paragraph(schema.text('c', [strong]), 'd', schema.text('ef', [strong])),
        paragraph('ab'),
      ),
    )
  })

  it('undoes a swap and keeps what another writer typed after it', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph('ab'), paragraph('cd')),
      firstId,
      true,
    )
    yUndoPluginKey.getState(alice.state)!.undoManager.stopCapturing()
    swap(alice)
    sync()
    typeInto(bob, 'cd')
    sync()
    undo(alice.state)
    sync()
    expectDocument(documentWith(paragraph('ab'), paragraph('cXd')))
  })

  it.each<{
    name: string
    before: Node[]
    change: (blocks: readonly Node[]) => Node[]
    after: Node[]
  }>([
    {
      name: 'a divider and the start of the text are deleted',
      before: [divider, paragraph('hello'), paragraph('kept')],
      change: ([, , kept]) => [paragraph('ello'), kept],
      after: [paragraph('eXllo'), paragraph('kept')],
    },
    {
      name: 'a divider is added above and the text changes',
      before: [paragraph('hello'), paragraph('kept')],
      change: ([, kept]) => [divider, paragraph('hello!'), kept],
      after: [divider, paragraph('heXllo!'), paragraph('kept')],
    },
    {
      name: 'a divider goes and the list below grows',
      before: [divider, paragraph('hello'), list('ab', 'cd')],
      change: ([, , items]) => [paragraph('ello'), items.copy(items.content.addToEnd(item('ef')))],
      after: [paragraph('eXllo'), list('ab', 'cd', 'ef')],
    },
    {
      name: 'a heading is added above and its level changes',
      before: [heading(1, 'hello'), paragraph('kept')],
      change: ([, kept]) => [heading(1, 'new'), heading(2, 'hello'), kept],
      after: [heading(1, 'new'), heading(2, 'heXllo'), paragraph('kept')],
    },
    {
      name: 'a list is added above a rebuilt list',
      before: [list('hello', 'cd'), paragraph('kept')],
      change: ([, kept]) => [list('new'), list('hello', 'cd', 'ef'), kept],
      after: [list('new'), list('heXllo', 'cd', 'ef'), paragraph('kept')],
    },
    {
      name: 'a copy of the block is added above',
      before: [paragraph('hello')],
      change: ([original]) => [paragraph('new'), original, original],
      after: [paragraph('new'), paragraph('hello'), paragraph('heXllo')],
    },
  ])('keeps typing in its block when $name', ({ before, change, after }) => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(...before),
      firstId,
    )
    replaceBlocks(alice, change)
    bob.dispatch(bob.state.tr.insertText('X', findText(bob, 'hello') + 2))
    sync()
    expectDocument(documentWith(...after))
  })

  it('keeps typing in an edited block that a moved block lands next to', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph('ab'), paragraph('cd'), paragraph('ef')),
      firstId,
    )
    replaceBlocks(alice, ([first, second]) => [second, first, paragraph('ef!')])
    typeInto(bob, 'ef')
    sync()
    expectDocument(documentWith(paragraph('cd'), paragraph('ab'), paragraph('eXf!')))
  })

  it.each([{ keepLast: true }, { keepLast: false }])(
    'keeps a moved block when another writer deletes the block it lands next to (%o)',
    ({ keepLast }) => {
      const { alice, bob, sync, expectDocument } = createCollaboration(
        documentWith(paragraph('ab'), paragraph('cd'), paragraph('ef')),
        firstId,
      )
      replaceBlocks(alice, ([first, second]) => [
        second,
        first,
        ...(keepLast ? [paragraph('ef!')] : []),
      ])
      replaceBlocks(bob, ([first, second]) => [first, second])
      sync()
      expectDocument(documentWith(paragraph('cd'), paragraph('ab')))
    },
  )

  it('keeps typing in the larger part of a split list', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph('top'), list('ab', 'cd', 'ef'), paragraph('end')),
      firstId,
    )
    replaceBlocks(alice, ([top, original, end]) => [
      top,
      original.copy(original.content.cut(0, original.child(0).nodeSize)),
      original.copy(original.content.cut(original.child(0).nodeSize)),
      end,
    ])
    typeInto(bob, 'ef')
    sync()
    expectDocument(documentWith(paragraph('top'), list('ab'), list('cd', 'eXf'), paragraph('end')))
  })

  it('keeps typing in the larger of two merged lists', () => {
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(list('ab'), list('cd', 'ef'), paragraph('end')),
      firstId,
    )
    replaceBlocks(alice, ([first, second, end]) => [
      first.copy(first.content.append(second.content)),
      end,
    ])
    typeInto(bob, 'ef')
    sync()
    expectDocument(documentWith(list('ab', 'cd', 'eXf'), paragraph('end')))
  })

  it('keeps typing next to an image when the image before the text goes', () => {
    const image = (src: string) => schema.node('image', { src })
    const { alice, bob, sync, expectDocument } = createCollaboration(
      documentWith(paragraph(image('a.png'), 'ab', image('b.png'))),
      firstId,
    )
    alice.dispatch(alice.state.tr.delete(1, 2))
    typeInto(bob, 'ab')
    sync()
    expectDocument(documentWith(paragraph('aXb', image('b.png'))))
  })
})
