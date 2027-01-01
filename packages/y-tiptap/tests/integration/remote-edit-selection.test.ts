import { assert, it, vi } from 'vite-plus/test'
import * as Y from 'yjs'
import { Node, Schema } from 'prosemirror-model'
import { TextSelection } from 'prosemirror-state'
import type { EditorView } from 'prosemirror-view'
import { getSyncPluginState } from '../../src/lib/plugins/getSyncPluginState.js'
import { createTestView } from '../utils/createTestView.js'
import { schema } from '../utils/testSchema.js'
import { syncDocuments as syncYDocs } from '../utils/syncDocuments.js'

// Paragraphs carry a unique id, as with UniqueID-style extensions.
const idSchema = new Schema({
  nodes: schema.spec.nodes.update('paragraph', {
    ...schema.spec.nodes.get('paragraph'),
    attrs: { id: { default: null } },
  }),
  marks: schema.spec.marks,
})

const paragraph = (id: string, text: string) =>
  idSchema.node('paragraph', { id }, text ? idSchema.text(text) : undefined)

const withTwoWriters = (run: (a: EditorView, b: EditorView, sync: () => void) => void) => {
  const docA = new Y.Doc()
  const docB = new Y.Doc()
  // Yjs orders two inserts at the same spot by client id
  docA.clientID = 1
  docB.clientID = 2
  const a = createTestView(docA, idSchema)
  const b = createTestView(docB, idSchema)
  try {
    run(a, b, () => syncYDocs(docA, docB))
  } finally {
    a.destroy()
    b.destroy()
    docA.destroy()
    docB.destroy()
  }
}

const typeAt = (view: EditorView, text: string) => {
  for (const ch of text) {
    view.dispatch(view.state.tr.insertText(ch))
  }
}

it('remote text before the cursor in the same paragraph does not move the cursor', () => {
  withTwoWriters((a, b, sync) => {
    a.dispatch(a.state.tr.replaceWith(0, a.state.doc.content.size, paragraph('p1', 'abc')))
    sync()
    a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, 4)))
    b.dispatch(b.state.tr.insertText('X', 1))
    sync()
    assert.strictEqual(a.state.doc.textContent, 'Xabc')
    assert.strictEqual(a.state.selection.head, 5, 'cursor stays after "c"')
    typeAt(a, 'd')
    sync()
    assert.strictEqual(b.state.doc.textContent, 'Xabcd')
  })
})

it('a failed selection capture before a remote edit does not stop the editor from syncing', () => {
  withTwoWriters((a, b, sync) => {
    a.dispatch(a.state.tr.replaceWith(0, a.state.doc.content.size, paragraph('p1', 'abc')))
    sync()
    a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, 2)))
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    // Stands in for any error while converting the selection to a Yjs position
    vi.spyOn(getSyncPluginState(a.state).binding.mapping, 'get').mockImplementationOnce(() => {
      throw new Error('selection capture failed')
    })
    try {
      b.dispatch(b.state.tr.insertText('X', 1))
      let syncError: unknown
      try {
        sync()
      } catch (error) {
        // Providers apply remote updates in socket handlers, where an escaped error does not stop the page
        syncError = error
      }
      assert.strictEqual(a.state.doc.textContent, 'Xabc', 'the remote edit is rendered')
      typeAt(a, 'd')
      sync()
      assert(
        b.state.doc.eq(a.state.doc),
        'local edits made after the error still reach the other writer',
      )
      assert.strictEqual(syncError, undefined, 'the error does not escape the remote update')
      assert.strictEqual(warn.mock.calls.length, 1, 'the error is reported')
    } finally {
      warn.mockRestore()
    }
  })
})

it('two writers typing in one paragraph each keep their own text in one piece', () => {
  withTwoWriters((a, b, sync) => {
    a.dispatch(a.state.tr.replaceWith(0, a.state.doc.content.size, paragraph('p1', 'Hello ')))
    sync()
    a.dispatch(a.state.tr.setSelection(TextSelection.atEnd(a.state.doc)))
    b.dispatch(b.state.tr.setSelection(TextSelection.create(b.state.doc, 1)))
    const textA = 'world and more'
    const textB = 'Start: '
    for (let i = 0; i < Math.max(textA.length, textB.length); i++) {
      if (i < textA.length) typeAt(a, textA[i])
      if (i < textB.length) typeAt(b, textB[i])
      sync()
    }
    assert.strictEqual(a.state.doc.textContent, 'Start: Hello world and more')
    assert(a.state.doc.eq(b.state.doc), 'documents converge')
  })
})

it('two writers typing at the same spot each keep the cursor after their own letter', () => {
  withTwoWriters((a, b, sync) => {
    a.dispatch(a.state.tr.replaceWith(0, a.state.doc.content.size, paragraph('p1', 'Hello ')))
    sync()
    a.dispatch(a.state.tr.setSelection(TextSelection.atEnd(a.state.doc)))
    b.dispatch(b.state.tr.setSelection(TextSelection.atEnd(b.state.doc)))
    typeAt(a, 'h')
    typeAt(b, 'h')
    sync()
    // Client 1's "h" comes first, so B's own "h" is the second one
    assert.strictEqual(b.state.selection.head, 9)
    typeAt(b, 'ello')
    sync()
    assert.strictEqual(a.state.doc.textContent, 'Hello hhello')
  })
})

it('cursor follows its paragraph when a remote edit moves it', () => {
  withTwoWriters((a, b, sync) => {
    a.dispatch(
      a.state.tr.replaceWith(0, a.state.doc.content.size, [
        paragraph('p1', 'Alpha one.'),
        paragraph('p2', 'Gamma three.'),
      ]),
    )
    sync()
    const first = a.state.doc.child(0).nodeSize
    a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, first + 1 + 3)))
    const moved = b.state.doc.child(1)
    b.dispatch(b.state.tr.delete(first, first + moved.nodeSize).insert(0, moved))
    sync()
    assert.strictEqual(a.state.doc.child(0).textContent, 'Gamma three.')
    const { $head } = a.state.selection
    assert.strictEqual($head.index(0), 0, 'cursor is in the moved paragraph')
    assert.strictEqual($head.parentOffset, 3, 'cursor keeps its paragraph offset')
  })
})

it('cursor follows its heading when a remote edit swaps two headings and gives each the level of its new place', () => {
  withTwoWriters((a, b, sync) => {
    const heading = (level: number, text: string) =>
      idSchema.node('heading', { level }, idSchema.text(text))
    a.dispatch(
      a.state.tr.replaceWith(0, a.state.doc.content.size, [
        paragraph('p0', 'Intro.'),
        heading(2, 'Alpha one.'),
        heading(3, 'Gamma three.'),
      ]),
    )
    sync()
    const intro = a.state.doc.child(0).nodeSize
    a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, intro + 1 + 3)))
    // B swaps the headings: each place keeps its level (H2 then H3) and the texts trade places
    const tr = b.state.tr.insertText('Gamma three.', intro + 1, intro + 1 + 'Alpha one.'.length)
    const second = intro + tr.doc.child(1).nodeSize
    tr.insertText('Alpha one.', second + 1, second + 1 + 'Gamma three.'.length)
    b.dispatch(tr)
    sync()
    assert.strictEqual(a.state.doc.child(1).textContent, 'Gamma three.')
    assert.strictEqual(a.state.doc.child(1).attrs.level, 2)
    const { $head } = a.state.selection
    assert.strictEqual($head.index(0), 2, 'cursor is in the third block')
    assert.strictEqual($head.parent.textContent, 'Alpha one.', 'cursor is in its own heading')
    assert.strictEqual($head.parentOffset, 3, 'cursor keeps its offset')
  })
})

for (const [name, text, edit] of [
  ['an empty paragraph next to another empty one', '', 'X'],
  ['a paragraph with the same text as the next one', 'Yes', '!'],
] as const) {
  it(`remote typing in ${name} keeps the cursor in its own paragraph`, () => {
    withTwoWriters((a, b, sync) => {
      a.dispatch(
        a.state.tr.replaceWith(0, a.state.doc.content.size, [
          paragraph('p0', 'Intro.'),
          paragraph('p1', text),
          paragraph('p2', text),
        ]),
      )
      sync()
      const start = a.state.doc.child(0).nodeSize + 1
      a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, start + text.length)))
      b.dispatch(b.state.tr.insertText(edit, start + text.length))
      sync()
      assert.strictEqual(a.state.doc.child(1).textContent, text + edit)
      assert.strictEqual(a.state.selection.$head.index(0), 1, 'cursor stays in p1')
    })
  })
}

/** Counts full-document walks (`descendants` on a doc node) while `run` runs. */
const countDocWalks = (run: () => void) => {
  const original = Node.prototype.descendants
  let walks = 0
  Node.prototype.descendants = function (this: Node, ...args: Parameters<Node['descendants']>) {
    if (this.type.name === 'doc') {
      walks += 1
    }
    return original.apply(this, args)
  }
  try {
    run()
  } finally {
    Node.prototype.descendants = original
  }
  return walks
}

it('a remote edit in another paragraph does not walk the document to restore the cursor', () => {
  withTwoWriters((a, b, sync) => {
    a.dispatch(
      a.state.tr.replaceWith(0, a.state.doc.content.size, [
        paragraph('p1', 'first'),
        paragraph('p2', 'second'),
        paragraph('p3', 'third'),
      ]),
    )
    sync()
    // a collapsed caret inside "second", and a range over "third"
    a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, 11)))
    b.dispatch(b.state.tr.insertText('X', 2))
    const walks = countDocWalks(sync)
    assert.strictEqual(a.state.doc.textContent, 'fXirstsecondthird')
    assert.strictEqual(a.state.selection.head, 12, 'caret stays after "sec"')
    assert.strictEqual(walks, 0, 'no full-document scan for an unchanged block')

    a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, 18, 22)))
    b.dispatch(b.state.tr.insertText('Y', 2))
    const rangeWalks = countDocWalks(sync)
    assert.strictEqual(a.state.selection.from, 19)
    assert.strictEqual(a.state.selection.to, 23)
    assert.strictEqual(rangeWalks, 0, 'no full-document scan for either endpoint')
  })
})

it('a collapsed caret in an edited block is checked once, not once per endpoint', () => {
  withTwoWriters((a, b, sync) => {
    a.dispatch(
      a.state.tr.replaceWith(0, a.state.doc.content.size, [
        paragraph('p1', 'first'),
        paragraph('p2', 'second'),
      ]),
    )
    sync()
    a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, 11)))
    // remote text before the caret in its own block: the scans run
    b.dispatch(b.state.tr.insertText('Z', 8))
    const walks = countDocWalks(sync)
    assert.strictEqual(a.state.doc.textContent, 'firstZsecond')
    assert.strictEqual(a.state.selection.head, 12, 'caret stays after "sec"')
    // isUniqueBlock on both docs and the text count on both docs: four walks, once
    assert.strictEqual(walks, 4)
  })
})

it('a caret at the start of its block stays there when another block in a repeated group changes', () => {
  withTwoWriters((a, b, sync) => {
    const quote = (...ps: Node[]) => idSchema.node('blockquote', null, ps)
    a.dispatch(
      a.state.tr.replaceWith(0, a.state.doc.content.size, [
        quote(paragraph('p1', 'abc'), paragraph('p2', 'def')),
        quote(paragraph('p3', 'abc'), paragraph('p4', 'def')),
      ]),
    )
    sync()
    // caret at the start of p1
    a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, 2)))
    // remote: X at the end of p2
    b.dispatch(b.state.tr.insertText('X', 11))
    const walks = countDocWalks(sync)
    assert.strictEqual(a.state.doc.textContent, 'abcdefXabcdef')
    assert.strictEqual(a.state.selection.head, 2, 'caret stays at the start of p1')
    assert.strictEqual(a.state.selection.$head.parent.attrs.id, 'p1')
    // at offset 0 the unique-block check runs: four walks, once for the collapsed caret
    assert.strictEqual(walks, 4)
  })
})
