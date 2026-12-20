import type { Node } from 'prosemirror-model'
import { Schema } from 'prosemirror-model'
import { nodes as basicNodes, marks } from 'prosemirror-schema-basic'
import { addListNodes, liftListItem, sinkListItem, splitListItem } from 'prosemirror-schema-list'
import { TextSelection } from 'prosemirror-state'
import type { EditorView } from 'prosemirror-view'
import { expect, it } from 'vite-plus/test'
import { undo, yUndoPluginKey } from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'

const basicSchema = new Schema({ nodes: basicNodes, marks })

const listSchema = new Schema({
  nodes: addListNodes(basicSchema.spec.nodes, 'paragraph block*', 'block').append({
    task_list: {
      group: 'block list',
      content: 'task_item+',
      toDOM: () => ['ul', { 'data-type': 'taskList' }, 0],
    },
    task_item: {
      attrs: { checked: { default: false } },
      content: 'paragraph block*',
      defining: true,
      toDOM: node => ['li', { 'data-checked': node.attrs.checked }, 0],
    },
  }),
  marks,
})

const text = listSchema.text.bind(listSchema)
const paragraph = (value: string) =>
  listSchema.node('paragraph', null, value ? text(value) : undefined)
const listItem = (...content: Node[]) => listSchema.node('list_item', null, content)
const bulletList = (...items: Node[]) => listSchema.node('bullet_list', null, items)
const orderedList = (...items: Node[]) => listSchema.node('ordered_list', null, items)
const taskItem = (checked: boolean, value: string) =>
  listSchema.node('task_item', { checked }, paragraph(value))
const taskList = (...items: Node[]) => listSchema.node('task_list', null, items)
const doc = (...content: Node[]) => listSchema.node('doc', null, content)

const textPosition = (
  view: EditorView,
  value: string,
  occurrence = 0,
  edge: 'start' | 'end' = 'end',
) => {
  const positions: number[] = []
  view.state.doc.descendants((node, pos) => {
    if (node.isText && node.text === value) positions.push(pos)
  })
  const position = positions[occurrence]
  if (position === undefined) throw new Error(`Text not found: ${value} (${occurrence})`)
  return edge === 'start' ? position : position + value.length
}

const selectText = (view: EditorView, value: string, offset = 0, occurrence = 0) => {
  const position = textPosition(view, value, occurrence, 'start') + offset
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, position)))
}

const firstEmptyParagraphPosition = (view: EditorView) => {
  let position: number | null = null
  view.state.doc.descendants((node, pos) => {
    if (position === null && node.type.name === 'paragraph' && node.content.size === 0) {
      position = pos + 1
    }
  })
  if (position === null) throw new Error('Empty paragraph not found')
  return position
}

const listName = (name: 'bullet_list' | 'ordered_list') => name
const createList = (name: 'bullet_list' | 'ordered_list', ...items: Node[]) =>
  name === 'bullet_list' ? bulletList(...items) : orderedList(...items)

it.each(['bullet_list', 'ordered_list'] as const)(
  'splits an item in a %s while a peer edits its neighbor',
  name => {
    const initial = doc(
      createList(listName(name), listItem(paragraph('alpha')), listItem(paragraph('beta'))),
    )
    const { alice, bob, sync, expectDocument } = createCollaboration(initial)

    selectText(alice, 'alpha', 2)
    expect(splitListItem(listSchema.nodes.list_item)(alice.state, alice.dispatch)).toBe(true)
    bob.dispatch(bob.state.tr.insertText('!', textPosition(bob, 'beta', 0, 'end')))
    sync()

    expectDocument(
      doc(
        createList(
          listName(name),
          listItem(paragraph('al')),
          listItem(paragraph('pha')),
          listItem(paragraph('beta!')),
        ),
      ),
    )
  },
)

it('indents and outdents an item while a peer edits its parent', () => {
  const initial = doc(bulletList(listItem(paragraph('parent')), listItem(paragraph('sibling'))))
  const { alice, bob, sync, expectDocument } = createCollaboration(initial)

  selectText(alice, 'sibling', 0)
  expect(sinkListItem(listSchema.nodes.list_item)(alice.state, alice.dispatch)).toBe(true)
  bob.dispatch(bob.state.tr.insertText('!', textPosition(bob, 'parent', 0, 'end')))
  sync()

  expectDocument(
    doc(bulletList(listItem(paragraph('parent!'), bulletList(listItem(paragraph('sibling')))))),
  )

  selectText(alice, 'sibling', 0)
  expect(liftListItem(listSchema.nodes.list_item)(alice.state, alice.dispatch)).toBe(true)
  sync()
  expectDocument(doc(bulletList(listItem(paragraph('parent!')), listItem(paragraph('sibling')))))
})

it('converts a bullet list while a peer edits a nested item', () => {
  const initial = doc(
    bulletList(listItem(paragraph('parent'), bulletList(listItem(paragraph('child'))))),
  )
  const { alice, bob, sync, expectDocument } = createCollaboration(initial)

  alice.dispatch(alice.state.tr.setNodeMarkup(0, listSchema.nodes.ordered_list))
  sync()
  bob.dispatch(bob.state.tr.insertText('!', textPosition(bob, 'child', 0, 'end')))
  sync()

  expectDocument(
    doc(orderedList(listItem(paragraph('parent'), bulletList(listItem(paragraph('child!')))))),
  )
})

it('lifts an empty item while a peer edits its neighbor', () => {
  const initial = doc(
    bulletList(listItem(paragraph('first')), listItem(paragraph('')), listItem(paragraph('last'))),
  )
  const { alice, bob, sync, expectDocument } = createCollaboration(initial)

  alice.dispatch(
    alice.state.tr.setSelection(
      TextSelection.create(alice.state.doc, firstEmptyParagraphPosition(alice)),
    ),
  )
  expect(liftListItem(listSchema.nodes.list_item)(alice.state, alice.dispatch)).toBe(true)
  bob.dispatch(bob.state.tr.insertText('!', textPosition(bob, 'first', 0, 'end')))
  sync()

  expectDocument(
    doc(
      bulletList(listItem(paragraph('first!'))),
      paragraph(''),
      bulletList(listItem(paragraph('last'))),
    ),
  )
})

it('keeps a task checked while a peer edits its identical label', () => {
  const initial = doc(taskList(taskItem(false, 'Task'), taskItem(false, 'Task')))
  const { alice, bob, sync, expectDocument } = createCollaboration(initial)
  const firstTaskPosition = alice.state.doc.firstChild!.firstChild!

  expect(firstTaskPosition.attrs.checked).toBe(false)
  alice.dispatch(
    alice.state.tr.setNodeMarkup(1, undefined, {
      ...firstTaskPosition.attrs,
      checked: true,
    }),
  )
  bob.dispatch(bob.state.tr.insertText('!', textPosition(bob, 'Task', 0, 'end')))
  sync()

  expectDocument(doc(taskList(taskItem(true, 'Task!'), taskItem(false, 'Task'))))
})

it('undoes a local indent without losing a remote edit or its selection', () => {
  const initial = doc(
    bulletList(
      listItem(paragraph('section')),
      listItem(paragraph('parent')),
      listItem(paragraph('sibling')),
    ),
  )
  const { alice, bob, sync, join, expectDocument } = createCollaboration(initial, 1, true)
  const siblingEnd = textPosition(bob, 'sibling', 0, 'end')

  selectText(alice, 'parent', 0)
  yUndoPluginKey.getState(alice.state)!.undoManager.stopCapturing()
  expect(sinkListItem(listSchema.nodes.list_item)(alice.state, alice.dispatch)).toBe(true)
  bob.dispatch(bob.state.tr.insertText('B', siblingEnd))
  bob.dispatch(bob.state.tr.setSelection(TextSelection.create(bob.state.doc, siblingEnd + 1)))
  sync()

  undo(alice.state)
  sync()

  bob.dispatch(bob.state.tr.insertText('!'))
  sync()

  const expected = doc(
    bulletList(
      listItem(paragraph('section')),
      listItem(paragraph('parent')),
      listItem(paragraph('siblingB!')),
    ),
  )
  join()
  expectDocument(expected)
})
