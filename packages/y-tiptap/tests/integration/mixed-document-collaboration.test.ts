import type { Node } from 'prosemirror-model'
import { Schema } from 'prosemirror-model'
import { nodes as basicNodes, marks } from 'prosemirror-schema-basic'
import { addListNodes } from 'prosemirror-schema-list'
import { TextSelection } from 'prosemirror-state'
import { tableNodes } from 'prosemirror-tables'
import { expect, it } from 'vite-plus/test'
import * as Y from 'yjs'
import { undo, yUndoPluginKey } from '@tiptap/y-tiptap'
import { createCollaboration } from '../utils/createCollaboration.js'

const basicSchema = new Schema({ nodes: basicNodes, marks })

const mixSchema = new Schema({
  nodes: addListNodes(basicSchema.spec.nodes, 'paragraph block*', 'block')
    .append(
      tableNodes({
        tableGroup: 'block',
        cellContent: 'block+',
        cellAttributes: {},
      }),
    )
    .append({
      mention: {
        inline: true,
        group: 'inline',
        atom: true,
        marks: '',
        attrs: {
          id: { default: null },
          label: { default: '' },
        },
        toDOM: node => ['span', { 'data-mention-id': node.attrs.id }, node.attrs.label],
      },
    }),
  marks,
})

const text = mixSchema.text.bind(mixSchema)
const paragraph = (...content: Node[]) =>
  mixSchema.node('paragraph', null, content.length ? content : undefined)
const heading = (level: number, value: string) => mixSchema.node('heading', { level }, text(value))
const listItem = (content: Node[]) => mixSchema.node('list_item', null, content)
const tableCell = (type: 'table_cell' | 'table_header', value: string) =>
  mixSchema.node(type, null, paragraph(text(value)))
const tableRow = (...cells: Node[]) => mixSchema.node('table_row', null, cells)
const doc = (...content: Node[]) => mixSchema.node('doc', null, content)

const mixedDocument = () =>
  doc(
    heading(1, 'Title'),
    paragraph(text('Shared', [mixSchema.mark('strong')]), text(' text')),
    paragraph(
      text('Thanks '),
      mixSchema.node('mention', { id: 'user-1', label: 'person' }),
      text('!'),
    ),
    mixSchema.node('bullet_list', null, [
      listItem([
        paragraph(text('Parent')),
        mixSchema.node('bullet_list', null, [listItem([paragraph(text('Child'))])]),
      ]),
    ]),
    mixSchema.node('blockquote', null, paragraph(text('Quote'))),
    mixSchema.node('table', null, [
      tableRow(tableCell('table_header', 'Head A'), tableCell('table_header', 'Head B')),
      tableRow(tableCell('table_cell', 'Cell A'), tableCell('table_cell', 'Cell B')),
    ]),
    paragraph(
      mixSchema.node('image', { src: '/image.png', alt: 'diagram', title: null }),
      text(' image'),
    ),
    mixSchema.node('code_block', null, text('const value = 1')),
  )

const textEnd = (value: Node[], text: string) => {
  let position: number | null = null
  mixSchema.nodeFromJSON(value[0].toJSON()).descendants((node, pos) => {
    if (node.isText && node.text === text) position = pos + text.length
  })
  if (position === null) throw new Error(`Text not found: ${text}`)
  return position
}

const createThreeWriters = (initial: Node) => {
  const collaboration = createCollaboration(initial, 1, true)
  const { doc: third, view: carol } = collaboration.join()
  const reconnect = (order: number[]) => {
    const documents = [collaboration.first, collaboration.second, third]
    const updates = documents.map(doc => Y.encodeStateAsUpdate(doc))
    documents.forEach((destination, destinationIndex) => {
      order.forEach(sourceIndex => {
        if (sourceIndex !== destinationIndex) {
          Y.applyUpdate(destination, updates[sourceIndex])
        }
      })
    })
  }
  return { ...collaboration, carol, third, reconnect }
}

it.each([{ order: [0, 1, 2] }, { order: [1, 2, 0] }, { order: [2, 0, 1] }])(
  'reconnects three offline writers exactly once in order $order',
  ({ order }) => {
    const initial = mixedDocument()
    const { alice, bob, carol, reconnect, join, expectDocument } = createThreeWriters(initial)

    alice.dispatch(alice.state.tr.insertText(' A', textEnd([initial], 'Title')))
    bob.dispatch(bob.state.tr.insertText('!', textEnd([initial], 'Cell B')))
    carol.dispatch(carol.state.tr.insertText(' C', textEnd([initial], 'Child')))
    reconnect(order)

    const expected = doc(
      heading(1, 'Title A'),
      paragraph(text('Shared', [mixSchema.mark('strong')]), text(' text')),
      paragraph(
        text('Thanks '),
        mixSchema.node('mention', { id: 'user-1', label: 'person' }),
        text('!'),
      ),
      mixSchema.node('bullet_list', null, [
        listItem([
          paragraph(text('Parent')),
          mixSchema.node('bullet_list', null, [listItem([paragraph(text('Child C'))])]),
        ]),
      ]),
      mixSchema.node('blockquote', null, paragraph(text('Quote'))),
      mixSchema.node('table', null, [
        tableRow(tableCell('table_header', 'Head A'), tableCell('table_header', 'Head B')),
        tableRow(tableCell('table_cell', 'Cell A'), tableCell('table_cell', 'Cell B!')),
      ]),
      paragraph(
        mixSchema.node('image', { src: '/image.png', alt: 'diagram', title: null }),
        text(' image'),
      ),
      mixSchema.node('code_block', null, text('const value = 1')),
    )

    expectDocument(expected)
    join()
    expectDocument(expected)
    expect(alice.state.doc.textContent.match(/Title A/g)).toHaveLength(1)
    expect(alice.state.doc.textContent.match(/Cell B!/g)).toHaveLength(1)
    expect(alice.state.doc.textContent.match(/Child C/g)).toHaveLength(1)
    let mentions = 0
    alice.state.doc.descendants(node => {
      if (node.type.name === 'mention') {
        mentions += 1
        expect(node.attrs).toEqual({ id: 'user-1', label: 'person' })
      }
    })
    expect(mentions).toBe(1)
  },
)

it('keeps a concurrent edit when a peer replaces blocks across a boundary', () => {
  const initial = doc(
    heading(1, 'Old title'),
    paragraph(text('Old paragraph')),
    mixSchema.node('blockquote', null, [
      paragraph(
        text('Surviving quote', [mixSchema.mark('strong')]),
        mixSchema.node('mention', { id: 'user-7', label: 'person' }),
        text(' stays'),
      ),
    ]),
    mixSchema.node('code_block', null, text('const value = 1')),
  )
  const { alice, bob, sync, expectDocument } = createCollaboration(initial)
  const firstBlockSize = initial.child(0).nodeSize + initial.child(1).nodeSize

  alice.dispatch(
    alice.state.tr.replaceWith(
      0,
      firstBlockSize,
      doc(heading(2, 'Pasted title'), paragraph(text('Pasted paragraph'))).content,
    ),
  )
  bob.dispatch(bob.state.tr.insertText('!', textEnd([initial], ' stays')))
  sync()

  expectDocument(
    doc(
      heading(2, 'Pasted title'),
      paragraph(text('Pasted paragraph')),
      mixSchema.node('blockquote', null, [
        paragraph(
          text('Surviving quote', [mixSchema.mark('strong')]),
          mixSchema.node('mention', { id: 'user-7', label: 'person' }),
          text(' stays!'),
        ),
      ]),
      mixSchema.node('code_block', null, text('const value = 1')),
    ),
  )
})

it('undoes a local section move without losing a remote edit or its selection', () => {
  const initial = doc(
    heading(2, 'Section A'),
    paragraph(text('Alpha')),
    heading(2, 'Section B'),
    paragraph(text('Beta')),
  )
  const { alice, bob, sync, join, expectDocument } = createCollaboration(initial, 1, true)
  const sectionASize = initial.child(0).nodeSize + initial.child(1).nodeSize
  const betaEnd = textEnd([initial], 'Beta')

  yUndoPluginKey.getState(alice.state)!.undoManager.stopCapturing()
  alice.dispatch(
    alice.state.tr
      .delete(0, sectionASize)
      .insert(alice.state.doc.content.size - sectionASize, [initial.child(0), initial.child(1)]),
  )
  bob.dispatch(bob.state.tr.insertText('B', betaEnd))
  bob.dispatch(bob.state.tr.setSelection(TextSelection.create(bob.state.doc, betaEnd + 1)))
  sync()

  undo(alice.state)
  sync()

  bob.dispatch(bob.state.tr.insertText('!'))
  sync()

  const expected = doc(
    heading(2, 'Section A'),
    paragraph(text('Alpha')),
    heading(2, 'Section B'),
    paragraph(text('BetaB!')),
  )
  join()
  expectDocument(expected)
})

it.each([1, 2])('keeps a seeded sequence of mixed edits with seed %i', seed => {
  const initial = mixedDocument()
  const { alice, bob, carol, reconnect, expectDocument } = createThreeWriters(initial)
  const trace: string[] = []
  const edits = {
    title: {
      writer: alice,
      run: () => alice.state.tr.insertText('A', textEnd([alice.state.doc], 'Title')),
    },
    quote: {
      writer: bob,
      run: () => bob.state.tr.insertText('B', textEnd([bob.state.doc], 'Quote')),
    },
    code: {
      writer: carol,
      run: () => carol.state.tr.insertText('C', textEnd([carol.state.doc], 'const value = 1')),
    },
    cell: {
      writer: alice,
      run: () =>
        alice.state.tr.insertText('D', textEnd([alice.state.doc], 'Cell A') - 'Cell A'.length),
    },
    parent: {
      writer: bob,
      run: () => bob.state.tr.insertText('E', textEnd([bob.state.doc], 'Parent')),
    },
  } as const
  const order =
    seed === 1
      ? (['title', 'quote', 'code', 'cell', 'parent'] as const)
      : (['parent', 'cell', 'code', 'quote', 'title'] as const)

  try {
    order.forEach((name, index) => {
      const edit = edits[name]
      trace.push(
        `step ${index + 1}: ${name} by ${
          edit.writer === alice ? 'alice' : edit.writer === bob ? 'bob' : 'carol'
        }`,
      )
      edit.writer.dispatch(edit.run())
    })
    reconnect(seed === 1 ? [0, 2, 1] : [2, 1, 0])
    trace.push(`reconnect with seed ${seed}`)

    const expected = doc(
      heading(1, 'TitleA'),
      paragraph(text('Shared', [mixSchema.mark('strong')]), text(' text')),
      paragraph(
        text('Thanks '),
        mixSchema.node('mention', { id: 'user-1', label: 'person' }),
        text('!'),
      ),
      mixSchema.node('bullet_list', null, [
        listItem([
          paragraph(text('ParentE')),
          mixSchema.node('bullet_list', null, [listItem([paragraph(text('Child'))])]),
        ]),
      ]),
      mixSchema.node('blockquote', null, paragraph(text('QuoteB'))),
      mixSchema.node('table', null, [
        tableRow(tableCell('table_header', 'Head A'), tableCell('table_header', 'Head B')),
        tableRow(tableCell('table_cell', 'DCell A'), tableCell('table_cell', 'Cell B')),
      ]),
      paragraph(
        mixSchema.node('image', { src: '/image.png', alt: 'diagram', title: null }),
        text(' image'),
      ),
      mixSchema.node('code_block', null, text('const value = 1C')),
    )
    expectDocument(expected)
  } catch (error) {
    if (error instanceof Error) error.message += `\nSeed ${seed}\n${trace.join('\n')}`
    throw error
  }
})
