import { splitBlock } from 'prosemirror-commands'
import { Schema } from 'prosemirror-model'
import { EditorState, Plugin, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { prosemirrorToYXmlFragment, undo, ySyncPlugin, yUndoPlugin } from '@tiptap/y-tiptap'
import { expect, it } from 'vite-plus/test'
import * as Y from 'yjs'
import { createTestView } from '../utils/createTestView.js'
import { syncDocuments } from '../utils/syncDocuments.js'
import { schema } from '../utils/testSchema.js'

const splitWithPlugin = (view: EditorView) =>
  expect(
    splitBlock(view.state, transaction => view.dispatch(transaction.setMeta('split', true))),
  ).toBe(true)

const heading = (level: number, text: string) =>
  schema.node('heading', { level }, schema.text(text))

it.each([
  { name: 'an H1 with the same text', siblings: () => [heading(1, 'AB')] },
  { name: 'an identical H2', siblings: () => [heading(2, 'AB')] },
  {
    name: 'a paragraph and a copy of the original heading',
    siblings: (view: EditorView) => [schema.node('paragraph'), view.state.doc.child(0)],
  },
])(
  'keeps concurrent typing in the original heading when inserting $name above it',
  ({ siblings }) => {
    const firstDoc = new Y.Doc()
    const secondDoc = new Y.Doc()
    const fragment = firstDoc.getXmlFragment('prosemirror')
    prosemirrorToYXmlFragment(schema.node('doc', null, heading(2, 'AB')), fragment)
    syncDocuments(firstDoc, secondDoc)
    const first = createTestView(firstDoc)
    const second = createTestView(secondDoc)
    try {
      const inserted = siblings(first)
      first.dispatch(first.state.tr.insert(0, inserted))
      second.dispatch(second.state.tr.insertText('!', 2))
      syncDocuments(firstDoc, secondDoc)

      const expected = schema.node('doc', null, [...inserted, heading(2, 'A!B')])
      for (const view of [first, second]) {
        expect(view.state.doc.toJSON()).toEqual(expected.toJSON())
      }
    } finally {
      first.destroy()
      second.destroy()
      firstDoc.destroy()
      secondDoc.destroy()
    }
  },
)

it.each([
  {
    name: 'pressing Enter',
    edit: (view: EditorView) => expect(splitBlock(view.state, view.dispatch)).toBe(true),
    expected: ['', 't!arget'],
  },
  {
    name: 'pressing Enter in a blockquote',
    insideQuote: true,
    edit: (view: EditorView) => expect(splitBlock(view.state, view.dispatch)).toBe(true),
    expected: ['', 't!arget'],
  },
  {
    name: 'pasting two paragraphs',
    edit: (view: EditorView) => expect(view.pasteHTML('<p>First</p><p>Prefix: </p>')).toBe(true),
    expected: ['First', 'Prefix:t!arget'],
  },
  {
    name: 'pasting two paragraphs before text with overlapping comment marks',
    overlappingMarks: true,
    edit: (view: EditorView) => expect(view.pasteHTML('<p>First</p><p>Prefix: </p>')).toBe(true),
    expected: ['First', 'Prefix:t!arget'],
  },
  {
    name: 'pasting a heading and a paragraph',
    edit: (view: EditorView) =>
      expect(view.pasteHTML('<h2>Heading</h2><p>target: </p>')).toBe(true),
    expected: ['Heading', 'target:t!arget'],
  },
  {
    name: 'pasting a blockquote before the original paragraph',
    edit: (view: EditorView) =>
      expect(view.pasteHTML('<blockquote><p>Quote</p></blockquote><p>Prefix: </p>')).toBe(true),
    expected: ['Quote', 'Prefix:t!arget'],
  },
  {
    name: 'pressing Enter when a plugin fills the new paragraph',
    edit: splitWithPlugin,
    append: (state: EditorState) => state.tr.insertText('target', state.doc.child(0).nodeSize + 1),
    expected: ['target', 't!arget'],
  },
  {
    name: 'pressing Enter when a plugin inserts a heading before the first paragraph',
    edit: splitWithPlugin,
    append: (state: EditorState) =>
      state.tr.insert(0, schema.node('heading', null, schema.text('Title'))),
    expected: ['', 't!arget'],
    leading: ['Title'],
  },
  {
    name: 'splitting and filling the new paragraph in one transaction',
    edit: (view: EditorView) => {
      const start = view.state.selection.from
      view.dispatch(view.state.tr.split(start).insertText('target', start))
    },
    expected: ['target', 't!arget'],
  },
  {
    name: 'splitting after another step inserts a heading',
    edit: (view: EditorView) => {
      const transaction = view.state.tr.insert(
        0,
        schema.node('heading', null, schema.text('Title')),
      )
      view.dispatch(transaction.split(transaction.selection.from))
    },
    expected: ['', 't!arget'],
    leading: ['Title'],
  },
  {
    name: 'splitting in an appended transaction',
    edit: (view: EditorView) =>
      view.dispatch(
        view.state.tr
          .insert(0, schema.node('heading', null, schema.text('Title')))
          .setMeta('split', true),
      ),
    append: (state: EditorState) => {
      const start = state.selection.from
      return state.tr.split(start).insertText('target', start)
    },
    expected: ['target', 't!arget'],
    leading: ['Title'],
  },
])('keeps typing in the original paragraph after $name at its start', scenario => {
  const { append, edit, expected, insideQuote, leading = [], overlappingMarks } = scenario
  const firstDoc = new Y.Doc()
  const secondDoc = new Y.Doc()
  const fragment = firstDoc.getXmlFragment('prosemirror')
  const paragraph = (text: string) => schema.node('paragraph', null, schema.text(text))
  const marks = overlappingMarks
    ? [schema.mark('comment', { id: 'one' }), schema.mark('comment', { id: 'two' })]
    : []
  const documentWithTarget = (text: string) => {
    const target = schema.node('paragraph', null, schema.text(text, marks))
    return schema.node('doc', null, [
      paragraph('Before'),
      insideQuote ? schema.node('blockquote', null, target) : target,
      paragraph('After'),
      paragraph('Last'),
    ])
  }
  const original = documentWithTarget('target')
  prosemirrorToYXmlFragment(original, fragment)
  syncDocuments(firstDoc, secondDoc)
  const plugin = new Plugin({
    appendTransaction: (transactions, _, state) =>
      transactions.some(transaction => transaction.getMeta('split')) ? append?.(state) : null,
  })
  const first = new EditorView(null, {
    state: EditorState.create({ schema, plugins: [ySyncPlugin(fragment), yUndoPlugin(), plugin] }),
  })
  const second = createTestView(secondDoc)
  const parent = insideQuote ? (fragment.get(1) as Y.XmlElement) : fragment
  const index = insideQuote ? 0 : 1
  const target = parent.get(index)
  const position = original.child(0).nodeSize + (insideQuote ? 2 : 1)

  try {
    first.dispatch(first.state.tr.setSelection(TextSelection.create(first.state.doc, position)))
    edit(first)
    second.dispatch(second.state.tr.insertText('!', position + 1))
    syncDocuments(firstDoc, secondDoc)

    for (const view of [first, second]) {
      const paragraphs: string[] = []
      const result = insideQuote ? view.state.doc.child(1) : view.state.doc
      result.forEach(node => paragraphs.push(node.textContent))
      expect(paragraphs).toEqual(
        insideQuote ? expected : [...leading, 'Before', ...expected, 'After', 'Last'],
      )
    }
    expect(parent.get(index + 1 + leading.length)).toBe(target)

    expect(undo(first.state)).toBe(true)
    syncDocuments(firstDoc, secondDoc)
    const afterUndo = documentWithTarget('t!arget')
    expect(first.state.doc.toJSON()).toEqual(afterUndo.toJSON())
    expect(second.state.doc.toJSON()).toEqual(afterUndo.toJSON())
  } finally {
    first.destroy()
    second.destroy()
    firstDoc.destroy()
    secondDoc.destroy()
  }
})

it.each([
  { edit: 'typing', alignment: 'left' },
  { edit: 'typing and changing alignment', alignment: 'right' },
])('preserves a legacy Yjs paragraph after concurrent $edit', ({ alignment }) => {
  const paragraphSchema = new Schema({
    nodes: schema.spec.nodes
      .update('paragraph', {
        ...schema.spec.nodes.get('paragraph'),
        attrs: {
          id: { default: null },
          label: { default: null },
          alignment: { default: 'left' },
        },
      })
      .update('hard_break', {
        ...schema.spec.nodes.get('hard_break'),
        attrs: { kind: { default: 'normal' } },
      }),
    marks: schema.spec.marks,
  })
  const firstDoc = new Y.Doc()
  const secondDoc = new Y.Doc()
  firstDoc.clientID = 10
  secondDoc.clientID = 1
  const fragment = firstDoc.getXmlFragment('prosemirror')
  const target = paragraphSchema.node('paragraph', { id: 'original', label: 'remove' }, [
    paragraphSchema.text('target'),
    paragraphSchema.node('hard_break'),
    paragraphSchema.text('tail'),
  ])
  prosemirrorToYXmlFragment(paragraphSchema.node('doc', null, target), fragment)
  const original = fragment.get(0) as Y.XmlElement
  original.removeAttribute('alignment')
  const originalText = original.get(0)
  const originalBreak = original.get(1) as Y.XmlElement
  originalBreak.removeAttribute('kind')
  syncDocuments(firstDoc, secondDoc)
  const plugin = new Plugin({
    appendTransaction: (transactions, _, state) => {
      if (transactions.some(transaction => transaction.getMeta('paste'))) {
        return state.tr.setNodeMarkup(state.doc.firstChild!.nodeSize, undefined, { id: 'new' })
      }
      return null
    },
  })
  const first = new EditorView(null, {
    state: EditorState.create({
      schema: paragraphSchema,
      plugins: [ySyncPlugin(fragment), plugin],
    }),
  })
  const second = createTestView(secondDoc, paragraphSchema)

  try {
    expect(original.getAttribute('alignment')).toBeUndefined()
    expect(first.state.doc.firstChild?.attrs.alignment).toBe('left')
    expect(originalBreak.getAttribute('kind')).toBeUndefined()
    expect(first.state.doc.firstChild?.child(1).attrs.kind).toBe('normal')
    expect(first.pasteHTML('<p>First</p><p>Prefix</p>')).toBe(true)
    const alignmentAfterPaste = original.getAttribute('alignment')
    const kindAfterPaste = originalBreak.getAttribute('kind')
    first.dispatch(first.state.tr.insertText('?', first.state.doc.child(0).nodeSize + 2))
    const alignmentAfterTyping = original.getAttribute('alignment')
    const edit = second.state.tr.insertText('!', 2)
    if (alignment === 'right') {
      edit.setNodeAttribute(0, 'alignment', alignment)
    }
    second.dispatch(edit)
    syncDocuments(firstDoc, secondDoc)

    expect(fragment.get(1)).toBe(original)
    expect(original.get(0)).toBe(originalText)
    expect(original.get(1)).toBe(originalBreak)
    expect(original.getAttributes()).toEqual(
      alignment === 'right' ? { id: 'new', alignment } : { id: 'new' },
    )
    expect(alignmentAfterPaste).toBeUndefined()
    expect(alignmentAfterTyping).toBeUndefined()
    expect(kindAfterPaste).toBeUndefined()
    for (const view of [first, second]) {
      expect(view.state.doc.child(0).textContent).toBe('First')
      expect(view.state.doc.child(1).textContent).toBe('P?refixt!argettail')
      expect(view.state.doc.child(1).attrs).toEqual({ id: 'new', label: null, alignment })
      expect(view.state.doc.child(1).child(1).attrs.kind).toBe('normal')
    }
  } finally {
    first.destroy()
    second.destroy()
    firstDoc.destroy()
    secondDoc.destroy()
  }
})

it('applies local insertions when a pending Yjs deletion changes the parent length', () => {
  const document = new Y.Doc()
  const fragment = document.getXmlFragment('prosemirror')
  const paragraphs = ['Before', 'target', 'After', 'Last'].map(text =>
    schema.node('paragraph', null, schema.text(text)),
  )
  prosemirrorToYXmlFragment(schema.node('doc', null, paragraphs), fragment)
  const view = createTestView(document)
  const heading = schema.node('heading', null, schema.text('Title'))

  try {
    document.transact(() => {
      fragment.delete(3, 1)
      const transaction = view.state.tr.split(paragraphs[0].nodeSize + 1)
      view.dispatch(transaction.insert(transaction.doc.content.size, heading))
    })

    expect(view.state.doc.child(1).textContent).toBe('')
    expect(view.state.doc.child(2).textContent).toBe('target')
    expect(view.state.doc.lastChild?.eq(heading)).toBe(true)
  } finally {
    view.destroy()
    document.destroy()
  }
})

it('syncs a split when a pending Yjs edit leaves a mark without its required ID', () => {
  const requiredIdSchema = new Schema({
    nodes: schema.spec.nodes,
    marks: {
      comment: { attrs: { id: {} }, excludes: '', toDOM: () => ['span', 0] },
    },
  })
  const firstDoc = new Y.Doc()
  const secondDoc = new Y.Doc()
  const fragment = firstDoc.getXmlFragment('prosemirror')
  const comment = requiredIdSchema.mark('comment', { id: 'keep' })
  const target = requiredIdSchema.node(
    'paragraph',
    null,
    requiredIdSchema.text('target', [comment]),
  )
  prosemirrorToYXmlFragment(requiredIdSchema.node('doc', null, target), fragment)
  syncDocuments(firstDoc, secondDoc)
  const first = createTestView(firstDoc, requiredIdSchema)
  const second = createTestView(secondDoc, requiredIdSchema)

  try {
    firstDoc.transact(() => {
      const text = (fragment.get(0) as Y.XmlElement).get(0) as Y.XmlText
      const [key] = Object.keys(text.toDelta()[0].attributes)
      text.format(0, text.length, { [key]: {} })
      first.dispatch(first.state.tr.split(1))
    })
    syncDocuments(firstDoc, secondDoc)

    const expected = requiredIdSchema.node('doc', null, [
      requiredIdSchema.node('paragraph'),
      target,
    ])
    expect(first.state.doc.toJSON()).toEqual(expected.toJSON())
    expect(second.state.doc.toJSON()).toEqual(expected.toJSON())
  } finally {
    first.destroy()
    second.destroy()
    firstDoc.destroy()
    secondDoc.destroy()
  }
})

it.each([
  { edit: 'a paste', split: false, expected: ['First', 'Prefixt!arget'] },
  { edit: 'a split with two stored link runs', split: true, expected: ['', 't!arget'] },
])('keeps concurrent typing in a legacy link after $edit', ({ split, expected }) => {
  const updatedSchema = new Schema({
    nodes: schema.spec.nodes,
    marks: schema.spec.marks.update('link', {
      ...schema.spec.marks.get('link'),
      attrs: { href: {}, title: { default: null }, target: { default: '_self' } },
    }),
  })
  const firstDoc = new Y.Doc()
  const secondDoc = new Y.Doc()
  const fragment = firstDoc.getXmlFragment('prosemirror')
  const href = 'https://example.com'
  const text = schema.text('target', [schema.mark('link', { href })])
  prosemirrorToYXmlFragment(
    schema.node('doc', null, schema.node('paragraph', null, text)),
    fragment,
  )
  const original = fragment.get(0) as Y.XmlElement
  const originalText = original.get(0) as Y.XmlText
  if (split) {
    originalText.format(3, 3, { link: { href, target: '_self', title: null } })
    expect(originalText.toDelta()).toHaveLength(2)
  }
  syncDocuments(firstDoc, secondDoc)
  const first = createTestView(firstDoc, updatedSchema)
  const second = createTestView(secondDoc, updatedSchema)

  try {
    if (split) {
      expect(first.state.doc.firstChild?.childCount).toBe(1)
      first.dispatch(first.state.tr.split(1))
    } else {
      expect(first.pasteHTML('<p>First</p><p>Prefix</p>')).toBe(true)
    }
    second.dispatch(second.state.tr.insertText('!', 2))
    syncDocuments(firstDoc, secondDoc)

    expect(fragment.get(1)).toBe(original)
    expect(original.get(0)).toBe(originalText)
    for (const view of [first, second]) {
      expect(view.state.doc.child(0).textContent).toBe(expected[0])
      const retained = view.state.doc.child(1)
      expect(retained.textContent).toBe(expected[1])
      expect(retained.lastChild?.marks[0].attrs).toEqual({ href, target: '_self', title: null })
    }
  } finally {
    first.destroy()
    second.destroy()
    firstDoc.destroy()
    secondDoc.destroy()
  }
})

it('keeps concurrent typing after splitting text with an older mark', () => {
  const updatedSchema = new Schema({
    nodes: schema.spec.nodes,
    marks: {
      comment: {
        ...schema.spec.marks.get('comment'),
        attrs: { id: { default: null }, label: { default: null } },
      },
    },
  })
  const firstDoc = new Y.Doc()
  const secondDoc = new Y.Doc()
  const fragment = firstDoc.getXmlFragment('prosemirror')
  const text = schema.text('target', [schema.mark('comment', { id: 'keep' })])
  prosemirrorToYXmlFragment(
    schema.node('doc', null, schema.node('paragraph', null, text)),
    fragment,
  )
  syncDocuments(firstDoc, secondDoc)
  const first = createTestView(firstDoc, updatedSchema)
  const second = createTestView(secondDoc, updatedSchema)

  try {
    first.dispatch(first.state.tr.split(1))
    second.dispatch(second.state.tr.insertText('!', 2))
    syncDocuments(firstDoc, secondDoc)

    const comment = updatedSchema.mark('comment', { id: 'keep', label: null })
    const expected = updatedSchema.node('doc', null, [
      updatedSchema.node('paragraph'),
      updatedSchema.node('paragraph', null, updatedSchema.text('t!arget', [comment])),
    ])
    expect(first.state.doc.toJSON()).toEqual(expected.toJSON())
    expect(second.state.doc.toJSON()).toEqual(expected.toJSON())
  } finally {
    first.destroy()
    second.destroy()
    firstDoc.destroy()
    secondDoc.destroy()
  }
})
