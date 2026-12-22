import { Schema, type Node } from 'prosemirror-model'
import type { EditorState, Transaction } from 'prosemirror-state'
import { it } from 'vite-plus/test'
import { createCollaboration } from '../utils/createCollaboration.js'

const schema = new Schema({
  nodes: {
    doc: { content: 'block*' },
    image: { group: 'block', attrs: { src: {} }, toDOM: () => ['img'] },
    paragraph: {
      group: 'block',
      content: 'text*',
      attrs: { src: { default: null } },
      toDOM: () => ['p', 0],
    },
    quote: {
      group: 'block',
      content: 'block*',
      attrs: { src: { default: null } },
      toDOM: () => ['blockquote', 0],
    },
    text: {},
  },
})
const img = (src: string) => schema.node('image', { src })
const p = (text: string, src: string | null = null) =>
  schema.node('paragraph', { src }, text ? schema.text(text) : [])
const quote = (src: string | null, ...children: Node[]) => schema.node('quote', { src }, children)
const doc = (...children: Node[]) => schema.node('doc', null, children)
type Edit = (state: EditorState) => Transaction
const insert =
  (pos: number, ...nodes: Node[]): Edit =>
  state =>
    state.tr.insert(pos, nodes)
const attr =
  (pos: number, value = 'changed'): Edit =>
  state =>
    state.tr.setNodeAttribute(pos, 'src', value)
const cases: [string, Node, Edit, Edit, Node][] = [
  [
    'atom: insert before',
    doc(img('a')),
    insert(0, img('n')),
    attr(0),
    doc(img('n'), img('changed')),
  ],
  [
    'atom: insert after',
    doc(img('a')),
    insert(1, img('n')),
    attr(0),
    doc(img('changed'), img('n')),
  ],
  [
    'atom: insert both sides',
    doc(img('a')),
    state => state.tr.insert(1, img('y')).insert(0, img('x')),
    attr(0),
    doc(img('x'), img('changed'), img('y')),
  ],
  [
    'atom: several before',
    doc(img('a')),
    insert(0, img('x'), img('y'), img('z')),
    attr(0),
    doc(img('x'), img('y'), img('z'), img('changed')),
  ],
  [
    'atom: two each side',
    doc(img('a')),
    state => state.tr.insert(1, [img('y'), img('z')]).insert(0, [img('w'), img('x')]),
    attr(0),
    doc(img('w'), img('x'), img('changed'), img('y'), img('z')),
  ],
  [
    'atom: insert equal before',
    doc(img('a')),
    insert(0, img('a')),
    attr(0),
    doc(img('a'), img('changed')),
  ],
  [
    'atom: insert equal after',
    doc(img('a')),
    insert(1, img('a')),
    attr(0),
    doc(img('changed'), img('a')),
  ],
  [
    'atom: delete first of two',
    doc(img('a'), img('b')),
    state => state.tr.delete(0, 1),
    attr(1),
    doc(img('changed')),
  ],
  [
    'atom: delete first of two equal',
    doc(img('a'), img('a')),
    state => state.tr.delete(0, 1),
    attr(1),
    doc(img('changed')),
  ],
  [
    'atom: delete middle keeps one',
    doc(img('a'), img('b'), img('c')),
    state => state.tr.delete(2, 3).delete(0, 1),
    attr(1),
    doc(img('changed')),
  ],
  [
    'atom: replace first of two',
    doc(img('a'), img('b')),
    state => state.tr.replaceWith(0, 1, img('n')),
    attr(1),
    doc(img('n'), img('changed')),
  ],
  [
    'atom: replace first by two',
    doc(img('a'), img('b')),
    state => state.tr.replaceWith(0, 1, [img('n'), img('m')]),
    attr(1),
    doc(img('n'), img('m'), img('changed')),
  ],
  [
    'atom: move other to end',
    doc(img('a'), img('b')),
    state => state.tr.delete(0, 1).insert(1, img('a')),
    attr(1),
    doc(img('changed'), img('a')),
  ],
  [
    'atom: other type before',
    doc(img('a')),
    insert(0, p('n')),
    attr(0),
    doc(p('n'), img('changed')),
  ],
  [
    'text: insert before, type',
    doc(p('ab')),
    insert(0, p('n')),
    state => state.tr.insertText('X', 2),
    doc(p('n'), p('aXb')),
  ],
  [
    'text: insert after, type',
    doc(p('ab')),
    insert(4, p('n')),
    state => state.tr.insertText('X', 2),
    doc(p('aXb'), p('n')),
  ],
  [
    'text: insert equal before, type',
    doc(p('ab')),
    insert(0, p('ab')),
    state => state.tr.insertText('X', 2),
    doc(p('ab'), p('aXb')),
  ],
  [
    'text: both sides, type',
    doc(p('ab')),
    state => state.tr.insert(4, p('y')).insert(0, p('x')),
    state => state.tr.insertText('X', 2),
    doc(p('x'), p('aXb'), p('y')),
  ],
  [
    'empty text: insert before, attr',
    doc(p('')),
    insert(0, p('n')),
    attr(0),
    doc(p('n'), p('', 'changed')),
  ],
  [
    'parent: insert before, attr',
    doc(quote('q', p('a'))),
    insert(0, quote('n', p('b'))),
    attr(0),
    doc(quote('n', p('b')), quote('changed', p('a'))),
  ],
  [
    'parent: insert before, type inside',
    doc(quote('q', p('ab'))),
    insert(0, quote('n', p('c'))),
    state => state.tr.insertText('X', 3),
    doc(quote('n', p('c')), quote('q', p('aXb'))),
  ],
  [
    'parent: insert equal before',
    doc(quote('q', p('ab'))),
    insert(0, quote('q', p('ab'))),
    state => state.tr.insertText('X', 3),
    doc(quote('q', p('ab')), quote('q', p('aXb'))),
  ],
  [
    'empty parent: insert before',
    doc(quote('q')),
    insert(0, quote('n')),
    attr(0),
    doc(quote('n'), quote('changed')),
  ],
  [
    'nested atom: insert before',
    doc(quote('q', img('a'))),
    insert(1, img('n')),
    attr(1),
    doc(quote('q', img('n'), img('changed'))),
  ],
  [
    'enter at start, one sibling after',
    doc(p('ab'), p('cd')),
    state => state.tr.split(1),
    state => state.tr.insertText('X', 2),
    doc(p(''), p('aXb'), p('cd')),
  ],
  [
    'enter at start, one sibling before',
    doc(p('cd'), p('ab')),
    state => state.tr.split(5),
    state => state.tr.insertText('X', 6),
    doc(p('cd'), p(''), p('aXb')),
  ],
  [
    'enter at end, one sibling after',
    doc(p('ab'), p('cd')),
    state => state.tr.split(3),
    state => state.tr.insertText('X', 2),
    doc(p('aXb'), p(''), p('cd')),
  ],
  [
    'enter at start, two siblings after',
    doc(p('ab'), p('cd'), p('ef')),
    state => state.tr.split(1),
    state => state.tr.insertText('X', 2),
    doc(p(''), p('aXb'), p('cd'), p('ef')),
  ],
  [
    'last equal atom, edit before',
    doc(p('x'), img('a'), img('a')),
    state => state.tr.delete(4, 5).insertText('y', 1),
    attr(3),
    doc(p('yx'), img('changed')),
  ],
  [
    'lift first, one sibling after',
    doc(quote(null, p('ab'), p('cd')), p('x')),
    state => state.tr.replaceWith(0, 10, [p('ab'), quote(null, state.doc.child(0).child(1))]),
    state => state.tr.insertText('X', 7),
    doc(p('ab'), quote(null, p('cXd')), p('x')),
  ],
  [
    'lift first, one sibling before',
    doc(p('x'), quote(null, p('ab'), p('cd'))),
    state => state.tr.replaceWith(3, 13, [p('ab'), quote(null, state.doc.child(1).child(1))]),
    state => state.tr.insertText('X', 10),
    doc(p('x'), p('ab'), quote(null, p('cXd'))),
  ],
  [
    'delete one of three equal, edit before',
    doc(p('x'), img('a'), img('a'), img('a')),
    state => state.tr.delete(5, 6).insertText('y', 1),
    attr(4),
    doc(p('yx'), img('a'), img('changed')),
  ],
  [
    'several changes: node on top, typing around the sibling',
    doc(quote(null, p('ab'), p('cd')), p('mid'), quote(null, p('ef'), p('gh'))),
    state => state.tr.insertText('2', 17).insertText('1', 2).insert(0, p('n')),
    state => state.tr.insertText('X', 7),
    doc(p('n'), quote(null, p('1ab'), p('cXd')), p('mid'), quote(null, p('2ef'), p('gh'))),
  ],
  [
    'several changes: delete above, lift below the sibling',
    doc(p('x'), p('mid'), quote(null, p('ab'), p('cd'))),
    state =>
      state.tr.replaceWith(8, 18, [p('ab'), quote(null, state.doc.child(2).child(1))]).delete(0, 3),
    state => state.tr.insertText('X', 15),
    doc(p('mid'), p('ab'), quote(null, p('cXd'))),
  ],
  [
    'renumbered: node on top',
    doc(p('ab', '1'), p('mid'), p('cd', '2')),
    state =>
      state.tr.setNodeAttribute(9, 'src', '3').setNodeAttribute(0, 'src', '2').insert(0, img('n')),
    state => state.tr.insertText('X', 2),
    doc(img('n'), p('aXb', '2'), p('mid'), p('cd', '3')),
  ],
  [
    'renumbered: enter at start',
    doc(p('ab', '1'), p('mid'), p('cd', '2')),
    state =>
      state.tr
        .setNodeAttribute(9, 'src', '3')
        .setNodeAttribute(0, 'src', '2')
        .split(1)
        .setNodeAttribute(0, 'src', '1'),
    state => state.tr.insertText('X', 2),
    doc(p('', '1'), p('aXb', '2'), p('mid'), p('cd', '3')),
  ],
  [
    'renumbered: node on top of quotes',
    doc(quote(null, p('ab', '1')), img('a'), quote(null, p('cd', '2'))),
    state =>
      state.tr.setNodeAttribute(8, 'src', '3').setNodeAttribute(1, 'src', '2').insert(0, img('n')),
    state => state.tr.insertText('X', 3),
    doc(img('n'), quote(null, p('aXb', '2')), img('a'), quote(null, p('cd', '3'))),
  ],
  [
    'renumbered: nodes on top of empty text',
    doc(p('', '1'), img('a'), p('', '2')),
    state =>
      state.tr
        .setNodeAttribute(3, 'src', '3')
        .setNodeAttribute(0, 'src', '2')
        .insert(0, [img('n'), p('new', '1')]),
    state => state.tr.insertText('hello', 1),
    doc(img('n'), p('new', '1'), p('hello', '2'), img('a'), p('', '3')),
  ],
  [
    'several changes: move above, type below the sibling',
    doc(img('a'), img('b'), p('abc')),
    state => state.tr.insertText('d', 6).insert(2, img('a')).delete(0, 1),
    state => state.tr.insertText('X', 4),
    doc(img('b'), img('a'), p('aXbcd')),
  ],
  [
    'several changes: move text below the sibling, type below it',
    doc(p('ab'), img('a'), p('cd')),
    state => state.tr.insertText('e', 8).insert(5, p('ab')).delete(0, 4),
    state => state.tr.insertText('X', 7),
    doc(img('a'), p('ab'), p('cXde')),
  ],
  [
    'renumbered: move the sibling between empty text',
    doc(img('a'), p('', '1'), p('', '2')),
    state =>
      state.tr
        .setNodeAttribute(1, 'src', '1')
        .setNodeAttribute(3, 'src', '2')
        .delete(0, 1)
        .insert(2, state.doc.child(0)),
    state => state.tr.insertText('X', 4),
    doc(p('', '1'), img('a'), p('X', '2')),
  ],
  [
    'text: repeated node before, type',
    doc(p('ab')),
    state => state.tr.insert(0, [p('n'), state.doc.child(0)]),
    state => state.tr.insertText('X', 2),
    doc(p('n'), p('ab'), p('aXb')),
  ],
]
it.each(cases)('%s', (name, initial, bobEdit, aliceEdit, expected) => {
  const { alice, bob, sync, expectDocument } = createCollaboration(initial)
  bob.dispatch(bobEdit(bob.state))
  alice.dispatch(aliceEdit(alice.state))
  sync()
  expectDocument(expected)
})
