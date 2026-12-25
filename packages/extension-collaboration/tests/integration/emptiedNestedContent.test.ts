import { Editor, type JSONContent, Node } from '@tiptap/core'
import Collaboration from '@tiptap/extension-collaboration'
import Document from '@tiptap/extension-document'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { TableKit } from '@tiptap/extension-table'
import { TextSelection } from '@tiptap/pm/state'
import StarterKit from '@tiptap/starter-kit'
import {
  absolutePositionToRelativePosition,
  relativePositionToAbsolutePosition,
  updateYFragment,
  ySyncPluginKey,
  yUndoPluginKey,
} from '@tiptap/y-tiptap'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import * as Y from 'yjs'

type Peer = { doc: Y.Doc; editor: Editor; errors: string[] }

const peers: Peer[] = []

// A node that needs two children. A single filler line cannot stand for that.
const Column = Node.create({
  name: 'column',
  content: 'block+',
  renderHTML: () => ['div', { 'data-column': '' }, 0],
})
const Columns = Node.create({
  name: 'columns',
  group: 'block',
  content: 'column column+',
  renderHTML: () => ['div', { 'data-columns': '' }, 0],
})

const createPeer = (seed?: Y.Doc, enableContentCheck = true): Peer => {
  const doc = new Y.Doc()
  if (seed) Y.applyUpdate(doc, Y.encodeStateAsUpdate(seed))
  const errors: string[] = []
  const editor = new Editor({
    element: document.body.appendChild(document.createElement('div')),
    enableContentCheck,
    onContentError: ({ error }) => {
      errors.push(error.message)
    },
    extensions: [
      StarterKit.configure({ document: false, undoRedo: false, trailingNode: false }),
      Document.extend({ content: 'heading block*' }),
      TaskList,
      TaskItem.configure({ nested: true }),
      TableKit,
      Column,
      Columns,
      Collaboration.configure({ document: doc }),
    ],
  })
  const peer = { doc, editor, errors }
  peers.push(peer)
  return peer
}

const sync = (from: Peer, to: Peer) =>
  Y.applyUpdate(to.doc, Y.encodeStateAsUpdate(from.doc, Y.encodeStateVector(to.doc)), 'remote')

const merge = (a: Peer, b: Peer) => {
  sync(a, b)
  sync(b, a)
}

const text = (value: string): JSONContent => ({ type: 'text', text: value })
const para = (value: string): JSONContent => ({ type: 'paragraph', content: [text(value)] })
const node = (type: string, ...content: JSONContent[]): JSONContent => ({ type, content })
const item = (...content: JSONContent[]) => node('listItem', ...content)
const task = (value: string) => node('taskItem', para(value))
const list = (...values: string[]) => node('bulletList', ...values.map(v => item(para(v))))
const row = (value: string) => node('tableRow', node('tableCell', para(value)))

const startPeers = (...blocks: JSONContent[]): [Peer, Peer] => {
  // A third client writes the seed, so that A's Undo cannot take it back.
  const seed = createPeer()
  seed.editor.commands.setContent({
    type: 'doc',
    content: [{ type: 'heading', attrs: { level: 1 }, content: [text('Title')] }, ...blocks],
  })
  return [createPeer(seed.doc), createPeer(seed.doc)]
}

/** The range of the textblock that holds `value`, or of its `ancestor`. */
const rangeOf = (editor: Editor, value: string, ancestor?: string) => {
  let found: { from: number; to: number } | null = null
  editor.state.doc.descendants((child, pos) => {
    if (found || !child.isTextblock || child.textContent !== value) return
    const $pos = editor.state.doc.resolve(pos + 1)
    let depth = $pos.depth
    while (ancestor && $pos.node(depth).type.name !== ancestor) depth--
    found = { from: $pos.before(depth), to: $pos.after(depth) }
  })
  if (!found) throw new Error(`No textblock holds "${value}"`)
  return found as { from: number; to: number }
}

const remove = (peer: Peer, value: string, ancestor?: string) => {
  const { from, to } = rangeOf(peer.editor, value, ancestor)
  peer.editor.view.dispatch(peer.editor.state.tr.delete(from, to))
}

const caretIn = (peer: Peer, value: string, offset: number) =>
  peer.editor.commands.setTextSelection(rangeOf(peer.editor, value).from + 1 + offset)

const caret = (peer: Peer) => {
  const { $from, empty } = peer.editor.state.selection
  return {
    empty,
    inText: $from.parent.isTextblock,
    text: $from.parent.textContent,
    offset: $from.parentOffset,
  }
}

const textsOf = (peer: Peer) => {
  const texts: string[] = []
  peer.editor.state.doc.descendants(child => {
    if (child.isTextblock) texts.push(child.textContent)
  })
  return texts
}

const yXml = (peer: Peer) => peer.doc.getXmlFragment('default').toString()

const expectHealthy = (...list: Peer[]) => {
  for (const peer of list) {
    expect(peer.errors).toEqual([])
    expect(() => peer.editor.state.doc.check()).not.toThrow()
    expect(peer.editor.isEditable).toBe(true)
  }
}

/** Every caret position must survive the trip through a Yjs relative position. */
const expectStablePositions = (peer: Peer) => {
  const { binding, type, doc } = ySyncPluginKey.getState(peer.editor.state)
  const moved: string[] = []
  peer.editor.state.doc.descendants((child, pos) => {
    if (!child.isTextblock) return
    for (let at = pos + 1; at <= pos + 1 + child.content.size; at++) {
      const relative = absolutePositionToRelativePosition(at, type, binding.mapping)
      const back = relativePositionToAbsolutePosition(doc, type, relative, binding.mapping)
      if (back !== at) moved.push(`"${child.textContent}" ${at} -> ${back}`)
    }
  })
  expect(moved).toEqual([])
}

/** Caret positions of the empty textblocks, which only the reader's filler can create here. */
const fillerCarets = (peer: Peer) => {
  const found: number[] = []
  peer.editor.state.doc.descendants((child, pos) => {
    if (child.isTextblock && child.content.size === 0) found.push(pos + 1)
  })
  return found
}

/** A peer writes the filler line: it types there and takes the text back. */
const writeFillerLine = (peer: Peer, line = 0) => {
  const at = fillerCarets(peer)[line]
  peer.editor.commands.setTextSelection(at)
  peer.editor.commands.insertContent('x')
  peer.editor.commands.deleteRange({ from: at, to: at + 1 })
}

/** What the caret plugin of `viewer` computes from a caret that `owner` published. */
const seenBy = (owner: Peer, viewer: Peer, pos: number) => {
  const from = ySyncPluginKey.getState(owner.editor.state)
  const to = ySyncPluginKey.getState(viewer.editor.state)
  const published = Y.relativePositionToJSON(
    absolutePositionToRelativePosition(pos, from.type, from.binding.mapping),
  )
  return () =>
    relativePositionToAbsolutePosition(
      to.doc,
      to.type,
      Y.createRelativePositionFromJSON(published),
      to.binding.mapping,
    )
}

const shapes = [
  {
    name: 'bullet list',
    block: list('one', 'two'),
    drop: 'one',
    dropB: 'two',
    ancestor: 'listItem',
  },
  {
    name: 'task list',
    block: node('taskList', task('one'), task('two')),
    drop: 'one',
    dropB: 'two',
    ancestor: 'taskItem',
  },
  {
    name: 'blockquote',
    block: node('blockquote', para('one'), para('two')),
    drop: 'one',
    dropB: 'two',
  },
  {
    name: 'table rows',
    block: node('table', row('one'), row('two')),
    drop: 'one',
    dropB: 'two',
    ancestor: 'tableRow',
  },
  {
    name: 'nested ordered list',
    block: node(
      'bulletList',
      item(para('parent'), node('orderedList', item(para('one')), item(para('two')))),
      item(para('stays')),
    ),
    drop: 'one',
    dropB: 'two',
    ancestor: 'listItem',
  },
]

/** A and B each delete one of two children while apart, then merge. */
const emptied = (shape: (typeof shapes)[number]) => {
  const [a, b] = startPeers(shape.block, para('after'))
  caretIn(a, shape.dropB, 3)
  caretIn(b, shape.drop, 3)
  remove(a, shape.drop, shape.ancestor)
  remove(b, shape.dropB, shape.ancestor)
  merge(a, b)
  return [a, b]
}

describe('a merge or Undo that empties a nested node', () => {
  afterEach(() => {
    for (const { editor, doc } of peers.splice(0)) {
      editor.destroy()
      doc.destroy()
    }
    document.body.innerHTML = ''
  })

  it.each(shapes)('$name: both users and a later user stay editable', shape => {
    const [a, b] = emptied(shape)
    const late = createPeer(a.doc)

    expectHealthy(a, b, late)
    expect(late.editor.getJSON()).toEqual(a.editor.getJSON())
    expect(b.editor.getJSON()).toEqual(a.editor.getJSON())
    for (const peer of [a, b, late]) {
      expectStablePositions(peer)
      expect(caret(peer)).toMatchObject({ empty: true, inText: true })
    }
  })

  it.each(shapes)('$name: two users who type into the filler keep both texts', shape => {
    const [a, b] = emptied(shape)
    const [filler] = fillerCarets(a)
    for (const peer of [a, b]) peer.editor.commands.setTextSelection(filler)

    a.editor.commands.insertContent('A')
    b.editor.commands.insertContent('B')
    expect(textsOf(a)).toContain('A')
    merge(a, b)

    expectHealthy(a, b, createPeer(a.doc))
    expect(b.editor.getJSON()).toEqual(a.editor.getJSON())
    expect(textsOf(a)).toEqual(expect.arrayContaining(['A', 'B', 'after']))
    // Each caret stays behind the text that its owner typed.
    expect(caret(a)).toMatchObject({ text: 'A', offset: 1 })
    expect(caret(b)).toMatchObject({ text: 'B', offset: 1 })
  })

  it.each(shapes)('$name: a caret in the filler or in other text does not move', shape => {
    const [a] = emptied(shape)
    const inFiller = createPeer(a.doc)
    const elsewhere = createPeer(a.doc)
    inFiller.editor.commands.setTextSelection(fillerCarets(inFiller)[0])
    caretIn(elsewhere, 'after', 3)
    const before = inFiller.editor.state.selection.anchor

    a.editor.view.dispatch(a.editor.state.tr.insertText('!', 1))
    sync(a, inFiller)
    sync(a, elsewhere)

    expectHealthy(inFiller, elsewhere)
    expect(inFiller.editor.state.selection.anchor).toBe(before + 1)
    expect(caret(inFiller)).toMatchObject({ inText: true, text: '' })
    expect(caret(elsewhere)).toEqual({ empty: true, inText: true, text: 'after', offset: 3 })
  })

  it.each(shapes.slice(0, 3))(
    '$name: a caret at the start of a deleted line lands in the filler',
    shape => {
      const [a, b] = startPeers(shape.block, para('after'))
      caretIn(a, shape.dropB, 0)

      remove(a, shape.drop, shape.ancestor)
      remove(b, shape.dropB, shape.ancestor)
      sync(b, a)

      expect(a.editor.state.selection.anchor).toBe(fillerCarets(a)[0])
    },
  )

  it('keeps a caret in its own filler when a peer types into an earlier one', () => {
    const [a, b] = startPeers(
      list('one', 'two'),
      para('mid'),
      list('three', 'four'),
      para('more'),
      list('five', 'six'),
    )
    for (const value of ['one', 'three', 'five']) remove(a, value, 'listItem')
    for (const value of ['two', 'four', 'six']) remove(b, value, 'listItem')
    merge(a, b)
    const [first, second] = fillerCarets(b)
    b.editor.commands.setTextSelection(second)

    a.editor.commands.setTextSelection(first)
    a.editor.commands.insertContent('x')
    sync(a, b)

    expect(b.editor.state.selection.anchor).toBe(second + 1)
  })

  it.each(shapes)('$name: a caret stays on the filler line that a peer writes', shape => {
    const [a] = emptied(shape)
    const passive = createPeer(a.doc)
    const at = fillerCarets(passive)[0]
    passive.editor.commands.setTextSelection(at)
    const published = seenBy(passive, a, at)

    writeFillerLine(a)
    sync(a, passive)

    expectHealthy(a, passive)
    expect(passive.editor.state.selection.anchor).toBe(at)
    // The cursor published before the write still shows on the same line.
    expect(published()).toBe(at)
    expectStablePositions(passive)
  })

  it.each(shapes)('$name: a range that ends in the filler keeps both ends', shape => {
    const [a] = emptied(shape)
    const forward = createPeer(a.doc)
    const backward = createPeer(a.doc)
    const at = fillerCarets(forward)[0]
    const end = rangeOf(forward.editor, 'after').from + 3
    for (const [peer, anchor, head] of [
      [forward, at, end],
      [backward, end, at],
    ] as const) {
      peer.editor.view.dispatch(
        peer.editor.state.tr.setSelection(
          TextSelection.create(peer.editor.state.doc, anchor, head),
        ),
      )
    }

    writeFillerLine(a)
    sync(a, forward)
    sync(a, backward)

    expect(forward.editor.state.selection.toJSON()).toMatchObject({ anchor: at, head: end })
    expect(backward.editor.state.selection.toJSON()).toMatchObject({ anchor: end, head: at })
  })

  it('keeps a caret in its cell when a peer adds a column before it', () => {
    const cell = (...values: string[]) => node('tableCell', ...values.map(para))
    const [a, b] = startPeers(
      node('table', node('tableRow', cell('a1'), cell('one', 'two'))),
      para('after'),
    )
    remove(a, 'one')
    remove(b, 'two')
    merge(a, b)
    const passive = createPeer(a.doc)
    passive.editor.commands.setTextSelection(fillerCarets(passive)[0])

    caretIn(a, 'a1', 0)
    a.editor.commands.addColumnBefore()
    sync(a, passive)

    const { $from } = passive.editor.state.selection
    expect($from.index($from.depth - 2)).toBe(2)
  })

  it('keeps a caret on the filler line when a peer turns it into a code block', () => {
    const quote = (first: string, second: string) => node('blockquote', para(first), para(second))
    const [a, b] = startPeers(
      quote('one', 'two'),
      para('mid'),
      quote('three', 'four'),
      para('more'),
      quote('five', 'six'),
    )
    for (const value of ['one', 'three', 'five']) remove(a, value)
    for (const value of ['two', 'four', 'six']) remove(b, value)
    merge(a, b)
    const [first, second] = fillerCarets(b)
    b.editor.commands.setTextSelection(second)

    // The earlier write shifts the count of empty quotes, which misleads the structural recovery.
    a.editor.commands.setTextSelection(second)
    a.editor.commands.setCodeBlock()
    a.editor.commands.setTextSelection(first)
    a.editor.commands.insertContent('x')
    sync(a, b)

    expect(b.editor.state.selection.anchor).toBe(second + 1)
    expect(b.editor.state.selection.$anchor.parent.type.name).toBe('codeBlock')
  })

  it('keeps a caret in its item when a peer splits the item before it', () => {
    const [a, b] = startPeers(
      node('bulletList', item(para('head')), item(para('one'), para('two')), item(para('tail'))),
      para('after'),
    )
    remove(a, 'one')
    remove(b, 'two')
    merge(a, b)
    const passive = createPeer(a.doc)
    passive.editor.commands.setTextSelection(fillerCarets(passive)[0])

    caretIn(a, 'head', 2)
    a.editor.commands.splitListItem('listItem')
    sync(a, passive)

    const { $from } = passive.editor.state.selection
    expect($from.parent.textContent).toBe('')
    expect($from.index(1)).toBe(2)
  })

  it('does not write the filler to Yjs until someone edits that place', () => {
    const [a] = emptied(shapes[0])
    const late = createPeer(a.doc)
    const undoManager = yUndoPluginKey.getState(late.editor.state).undoManager
    const unwritten = '<bulletlist></bulletlist>'

    late.editor.commands.setTextSelection(fillerCarets(late)[0])
    caretIn(late, 'after', 1)
    late.editor.commands.insertContent('!')
    expect(yXml(late)).toContain(unwritten)

    // A new block above shifts the list.
    const above = late.editor.state.doc.child(0).nodeSize
    late.editor.commands.insertContentAt(above, para('above'))
    expect(yXml(late)).toContain(unwritten)

    // Delete on the filler draws the same screen, so it must not take an Undo step.
    undoManager.stopCapturing()
    const steps = undoManager.undoStack.length
    const at = fillerCarets(late)[0]
    late.editor.view.dispatch(late.editor.state.tr.delete(at - 1, at + 1))

    expect(yXml(late)).toContain(unwritten)
    expect(undoManager.undoStack).toHaveLength(steps)
  })

  it('keeps the filler unwritten, and the caret on it, when a sibling goes and comes back', () => {
    const [a, b] = startPeers(node('blockquote', para('keep'), list('one', 'two')), para('after'))
    remove(a, 'one', 'listItem')
    remove(b, 'two', 'listItem')
    merge(a, b)
    const passive = createPeer(a.doc)
    passive.editor.commands.setTextSelection(fillerCarets(passive)[0])
    const onFiller = () => {
      expect(yXml(a)).toContain('<bulletlist></bulletlist>')
      expect(passive.editor.state.selection.anchor).toBe(fillerCarets(passive)[0])
    }

    // Without this, A's Undo would also take back the removal of "one".
    yUndoPluginKey.getState(a.editor.state).undoManager.stopCapturing()
    remove(a, 'keep')
    sync(a, passive)
    onFiller()

    expect(a.editor.commands.undo()).toBe(true)
    sync(a, passive)
    onFiller()
    expectHealthy(a, passive)
  })

  it('keeps a real empty line, and what a peer types there, when a list is nested under it', () => {
    const empty = item({ type: 'paragraph' })
    const [a, b] = startPeers(node('bulletList', empty, item(para('three'))), para('after'))
    a.editor.commands.setTextSelection(fillerCarets(a)[0])
    a.editor.commands.insertContent('kept')
    caretIn(b, 'three', 1)
    expect(b.editor.commands.sinkListItem('listItem')).toBe(true)
    merge(a, b)

    expectHealthy(a, b)
    expect(textsOf(a)).toEqual(['Title', 'kept', 'three', 'after'])
  })

  it.each(shapes.slice(0, 4))('$name: Undo does not freeze the tab', shape => {
    const [a, b] = startPeers(shape.block, para('after'))
    // Keep only the first child, so that A's own Undo adds the second one back and takes it away.
    remove(b, shape.dropB, shape.ancestor)
    sync(b, a)
    const { to } = rangeOf(a.editor, shape.drop, shape.ancestor)
    const added = a.editor.schema.nodeFromJSON(shape.block.content![1])
    caretIn(a, shape.drop, 3)
    a.editor.view.dispatch(a.editor.state.tr.insert(to, added))
    sync(a, b)
    remove(b, shape.drop, shape.ancestor)
    sync(b, a)

    expect(a.editor.commands.undo()).toBe(true)

    expectHealthy(a)
    expectStablePositions(a)
    expect(caret(a)).toMatchObject({ empty: true, inText: true })
    a.editor.commands.insertContent('typed')
    merge(a, b)
    expectHealthy(a, b, createPeer(a.doc))
    expect(b.editor.getJSON()).toEqual(a.editor.getJSON())

    expect(a.editor.commands.undo()).toBe(true)
    expect(a.editor.commands.redo()).toBe(true)
    expectHealthy(a)
    expect(textsOf(a).join()).toContain('typed')
  })

  /** Removes the block at `index`, under the heading, and undoes only that step. */
  const removeAndUndo = (peer: Peer, edit?: () => void) => {
    yUndoPluginKey.getState(peer.editor.state).undoManager.stopCapturing()
    if (edit) edit()
    else {
      const from = peer.editor.state.doc.child(0).nodeSize
      const to = from + peer.editor.state.doc.child(1).nodeSize
      peer.editor.view.dispatch(peer.editor.state.tr.delete(from, to))
    }
    expect(peer.editor.commands.undo()).toBe(true)
  }

  it.each(shapes)('$name: Undo brings back a removed node that was never written', shape => {
    const [a, b] = emptied(shape)

    removeAndUndo(a)
    sync(a, b)

    expectHealthy(a, b, createPeer(a.doc))
    expect(b.editor.getJSON()).toEqual(a.editor.getJSON())
    expectStablePositions(a)
  })

  it('keeps the document editable after Enter on the filler and Undo', () => {
    const [a, b] = emptied(shapes[0])

    removeAndUndo(a, () => {
      a.editor.commands.setTextSelection(fillerCarets(a)[0])
      a.editor.commands.keyboardShortcut('Enter')
    })
    sync(a, b)

    expectHealthy(a, b, createPeer(a.doc))
  })

  it('keeps the document editable after Undo restores a parent of an unwritten node', () => {
    const [a, b] = startPeers(node('blockquote', list('one', 'two')), para('after'))
    remove(a, 'one', 'listItem')
    remove(b, 'two', 'listItem')
    merge(a, b)

    removeAndUndo(a)
    sync(a, b)

    expectHealthy(a, b, createPeer(a.doc))
  })

  it('keeps a restored node usable when a block is added after it', () => {
    const [a] = emptied(shapes[0])

    removeAndUndo(a)
    const end = a.editor.state.doc.child(0).nodeSize + a.editor.state.doc.child(1).nodeSize
    a.editor.commands.insertContentAt(end, para('between'))

    expectHealthy(a, createPeer(a.doc))
  })

  it('still reports a node written empty into a document that has other deletions', () => {
    const [a] = startPeers(para('gone'), para('after'))
    remove(a, 'gone')
    const broken = new Y.Doc()
    Y.applyUpdate(broken, Y.encodeStateAsUpdate(a.doc))
    const root = broken.getXmlFragment('default')
    root.insert(root.length, [new Y.XmlElement('bulletList')])

    expect(createPeer(broken).errors).not.toEqual([])
  })

  it('reports a node that holds a child it cannot hold, and writes nothing', () => {
    const [a] = startPeers(list('one'))
    const newer = new Y.Doc()
    Y.applyUpdate(newer, Y.encodeStateAsUpdate(a.doc))
    const items = newer.getXmlFragment('default').get(1) as Y.XmlElement
    const first = items.get(0) as Y.XmlElement
    first.delete(0, 1)
    first.insert(0, [new Y.XmlElement('heading')])
    const before = newer.getXmlFragment('default').toString()

    const older = createPeer(newer)

    expect(older.errors).not.toEqual([])
    expect(older.doc.getXmlFragment('default').toString()).toBe(before)
  })

  it('does not fill a node that needs two children', () => {
    const [a] = startPeers(para('after'))
    const broken = new Y.Doc()
    Y.applyUpdate(broken, Y.encodeStateAsUpdate(a.doc))
    const root = broken.getXmlFragment('default')
    root.insert(1, [new Y.XmlElement('columns')])
    const columns = root.get(1) as Y.XmlElement
    columns.insert(0, [new Y.XmlElement('column'), new Y.XmlElement('column')])
    columns.delete(0, 2)

    expect(createPeer(broken).errors).not.toEqual([])
  })

  it('resolves an element-start position as before without content checks', () => {
    const [a] = startPeers(list('one'))
    const peer = createPeer(a.doc, false)
    const { type, binding, doc } = ySyncPluginKey.getState(peer.editor.state)
    const elementStart = Y.createRelativePositionFromTypeIndex(type.get(1) as Y.XmlElement, 0, -1)
    const listStart = rangeOf(peer.editor, 'one', 'bulletList').from + 1

    expect(relativePositionToAbsolutePosition(doc, type, elementStart, binding.mapping)).toBe(
      listStart,
    )
  })

  it('writes an empty item for a caller that updates a node the view never filled', () => {
    const [a] = startPeers(para('after'))
    const doc = new Y.Doc()
    const root = doc.getXmlFragment('default')
    root.insert(0, [new Y.XmlElement('bulletList')])
    const bullet = a.editor.schema.nodeFromJSON(node('bulletList', item({ type: 'paragraph' })))

    updateYFragment(doc, root.get(0) as Y.XmlElement, bullet, {
      mapping: new Map(),
      isOMark: new Map(),
    })

    expect(root.toString()).toContain('<listitem>')
    doc.destroy()
  })

  it('still reports content that no filler can repair', () => {
    const [a] = startPeers(list('one'))
    const broken = new Y.Doc()
    Y.applyUpdate(broken, Y.encodeStateAsUpdate(a.doc))
    const items = broken.getXmlFragment('default').get(1) as Y.XmlElement
    items.insert(0, [new Y.XmlElement('paragraph')])

    expect(createPeer(broken).errors).not.toEqual([])
  })
})
