import { expect, it } from 'vite-plus/test'
import { type Node, Schema } from 'prosemirror-model'
import { TextSelection } from 'prosemirror-state'
import type { EditorView } from 'prosemirror-view'
import { createCollaboration } from '../utils/createCollaboration.js'
import { schema } from '../utils/testSchema.js'

const extendedSchema = new Schema({
  nodes: schema.spec.nodes
    .update('paragraph', {
      ...schema.spec.nodes.get('paragraph'),
      attrs: { id: { default: null } },
    })
    .append({
      list: { group: 'block', content: 'item+', toDOM: () => ['ul', 0] },
      item: { content: 'paragraph block*', toDOM: () => ['li', 0] },
    }),
})

const paragraph = (text = '') => schema.node('paragraph', null, text ? schema.text(text) : [])
const heading = (text = '') => schema.node('heading', { level: 2 }, text ? schema.text(text) : [])
const quote = (...texts: string[]) => schema.node('blockquote', null, texts.map(paragraph))
const documentOf = (...blocks: Node[]) => schema.node('doc', null, blocks)

const startOfBlock = (doc: Node, index: number) => {
  let pos = 1
  for (let blockIndex = 0; blockIndex < index; blockIndex++) {
    pos += doc.child(blockIndex).nodeSize
  }
  return pos
}

const setCaret = (view: EditorView, pos: number) =>
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, pos)))

const moveBlock = (view: EditorView, from: number, to: number) => {
  const block = view.state.doc.child(from)
  const start = startOfBlock(view.state.doc, from) - 1
  const tr = view.state.tr.delete(start, start + block.nodeSize)
  view.dispatch(tr.insert(startOfBlock(tr.doc, to) - 1, block))
}

it.each([
  { texts: ['', ''], index: 0 },
  { texts: ['H', 'A', '', 'B', ''], index: 2 },
])(
  'keeps the caret in empty block $index of $texts when a peer types there',
  ({ texts, index }) => {
    for (const block of [paragraph, heading]) {
      const { alice, bob, sync } = createCollaboration(documentOf(...texts.map(block)))
      const pos = startOfBlock(alice.state.doc, index)
      setCaret(alice, pos)
      bob.dispatch(bob.state.tr.insertText('ab', pos))
      sync()
      expect(alice.state.selection.$head.index(0)).toBe(index)
    }
  },
)

it('keeps the caret in its empty block when a peer types there and presses Enter', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('\nlast')
  setCaret(alice, 1)
  bob.dispatch(bob.state.tr.insertText('ab', 1).split(3))
  sync()
  expectDocument('ab\n\nlast')
  expect(alice.state.selection.$head.index(0)).toBe(0)
})

it('keeps the caret in its empty block when a peer inserts an empty block above', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('first\nsecond\n')
  setCaret(alice, startOfBlock(alice.state.doc, 2))
  bob.dispatch(bob.state.tr.insert(startOfBlock(bob.state.doc, 1) - 1, paragraph()))
  sync()
  expectDocument('first\n\nsecond\n')
  expect(alice.state.selection.$head.index(0)).toBe(3)
})

it.each([1, 2])('keeps two users in their own new lines as client %i', firstId => {
  const { alice, bob, sync, expectDocument } = createCollaboration('shared', firstId)
  for (const view of [alice, bob]) {
    setCaret(view, 7)
    view.dispatch(view.state.tr.split(7))
  }
  sync()
  alice.dispatch(alice.state.tr.insertText('ALICE'))
  bob.dispatch(bob.state.tr.insertText('BOB'))
  sync()
  expectDocument(firstId === 1 ? 'shared\nALICE\nBOB' : 'shared\nBOB\nALICE')
})

it('follows an empty block that a peer moves', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('\nA\nB')
  setCaret(alice, 1)
  moveBlock(bob, 0, 2)
  sync()
  expectDocument('A\nB\n')
  expect(alice.state.selection.$head.index(0)).toBe(2)
})

it('follows an empty block when a peer swaps the content of two blocks', () => {
  const { alice, bob, sync, expectDocument } = createCollaboration('\nA')
  setCaret(alice, 1)
  bob.dispatch(bob.state.tr.insertText('A', 1).delete(4, 5))
  sync()
  expectDocument('A\n')
  expect(alice.state.selection.$head.index(0)).toBe(1)
})

it('follows an empty nested block when a peer swaps the content of its parents', () => {
  const { alice, bob, sync } = createCollaboration(documentOf(quote('', 'x'), quote('', 'y')))
  setCaret(alice, 2)
  const { doc, tr } = bob.state
  bob.dispatch(
    tr.insertText('y', 4, 5).insertText('x', doc.child(0).nodeSize + 4, doc.child(0).nodeSize + 5),
  )
  sync()
  expect(alice.state.selection.$head.node(1).textContent).toBe('x')
})

it.each([
  { name: 'paragraph', path: ['paragraph'], insertPos: 0 },
  { name: 'heading', path: ['heading'], insertPos: 0 },
  { name: 'list item', path: ['list', 'item', 'paragraph'], insertPos: 1 },
  { name: 'blockquote paragraph', path: ['blockquote', 'paragraph'], insertPos: 1 },
])(
  'keeps the caret in the only empty $name when a peer inserts one above',
  ({ path, insertPos }) => {
    const nest = (types: string[], content: Node[]) =>
      types.reduceRight((nodes, type) => [extendedSchema.node(type, null, nodes)], content)
    const pos = path.length
    const { alice, bob, sync } = createCollaboration(
      extendedSchema.node('doc', null, nest(path, [])),
    )
    // Typing and deleting writes the empty block to Yjs
    alice.dispatch(alice.state.tr.insertText('a', pos))
    alice.dispatch(alice.state.tr.delete(pos, pos + 1))
    sync()
    const [inserted] = nest(path.slice(insertPos), [extendedSchema.text('B')])
    bob.dispatch(bob.state.tr.insert(insertPos, inserted))
    sync()
    expect(alice.state.doc.textContent).toBe('B')
    expect(alice.state.selection.$head.parent.content.size).toBe(0)
  },
)

it('follows an empty block by its ID when a peer splits it and moves it in one update', () => {
  const block = (id: string) => extendedSchema.node('paragraph', { id })
  const { alice, bob, sync } = createCollaboration(extendedSchema.node('doc', null, [block('own')]))
  setCaret(alice, 1)
  bob.dispatch(bob.state.tr.insert(2, block('new')))
  moveBlock(bob, 0, 1)
  sync()
  expect(alice.state.selection.$head.index(0)).toBe(1)
  expect(alice.state.selection.$head.parent.attrs.id).toBe('own')
})
