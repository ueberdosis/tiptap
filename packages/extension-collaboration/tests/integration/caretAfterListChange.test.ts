import { Editor } from '@tiptap/core'
import Collaboration from '@tiptap/extension-collaboration'
import Document from '@tiptap/extension-document'
import Heading from '@tiptap/extension-heading'
import { BulletList, ListItem, OrderedList, TaskItem, TaskList } from '@tiptap/extension-list'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import * as Y from 'yjs'

const editors: Editor[] = []

const item = (text: string, nested = '') => `<li><p>${text}</p>${nested}</li>`
const FLAT = `<ul>${item('one')}${item('two')}${item('three')}</ul><h2>After</h2>`
const NESTED = `<ul>${item('one', `<ul>${item('two')}</ul>`)}${item('three')}</ul><h2>After</h2>`

const createEditor = (ydoc: Y.Doc) => {
  const editor = new Editor({
    element: document.body.appendChild(document.createElement('div')),
    extensions: [
      Document,
      Paragraph,
      Text,
      Heading,
      BulletList,
      OrderedList,
      ListItem,
      TaskList,
      TaskItem.configure({ nested: true }),
      Collaboration.configure({ document: ydoc }),
    ],
  })

  editors.push(editor)
  return editor
}

const sync = (from: Y.Doc, to: Y.Doc) => {
  Y.applyUpdate(to, Y.encodeStateAsUpdate(from, Y.encodeStateVector(to)), 'remote')
}

const setCaretAfter = (editor: Editor, text: string) => {
  editor.state.doc.descendants((node, pos) => {
    if (node.isText && node.text === text) {
      editor.commands.setTextSelection(pos + text.length)
    }
  })
}

const createPair = async (content: string) => {
  const localDoc = new Y.Doc()
  const remoteDoc = new Y.Doc()
  const local = createEditor(localDoc)

  await new Promise(resolve => setTimeout(resolve, 0))
  local.commands.setContent(content)
  sync(localDoc, remoteDoc)

  const remote = createEditor(remoteDoc)

  await new Promise(resolve => setTimeout(resolve, 0))
  return { local, remote, remoteDoc, localDoc }
}

// Without these checks, a command or a sync that does nothing would leave the caret in place too.
const applyPeerChange = (
  { local, remote, localDoc, remoteDoc }: Awaited<ReturnType<typeof createPair>>,
  change: (editor: Editor) => void,
) => {
  const before = remote.getJSON()

  change(remote)
  sync(remoteDoc, localDoc)

  expect(remote.getJSON()).not.toEqual(before)
  expect(local.getJSON()).toEqual(remote.getJSON())
}

describe('caret after a remote list change', () => {
  afterEach(() => {
    editors.splice(0).forEach(editor => editor.destroy())
    document.body.innerHTML = ''
  })

  it.each<[string, string, string, (editor: Editor) => void]>([
    ['indents the item', FLAT, 'two', editor => editor.commands.sinkListItem('listItem')],
    ['outdents the item', NESTED, 'two', editor => editor.commands.liftListItem('listItem')],
    ['turns the list off', FLAT, 'two', editor => editor.commands.toggleBulletList()],
    ['switches to an ordered list', FLAT, 'one', editor => editor.commands.toggleOrderedList()],
    ['switches to a task list', FLAT, 'one', editor => editor.commands.toggleTaskList()],
  ])('stays on its line when a peer %s', async (_, content, peerLine, change) => {
    const pair = await createPair(content)

    setCaretAfter(pair.local, 'two')
    setCaretAfter(pair.remote, peerLine)
    applyPeerChange(pair, change)

    const { $head } = pair.local.state.selection

    expect($head.parent.textContent).toBe('two')
    expect($head.parentOffset).toBe(3)
  })

  it('stays on its own line when two lines have the same text', async () => {
    const content = `<ul>${item('same')}${item('same')}</ul><h2>After</h2>`
    const pair = await createPair(content)

    // The end of the second "same".
    pair.local.commands.setTextSelection(pair.local.state.doc.firstChild!.nodeSize - 3)
    pair.remote.commands.setTextSelection(3)
    applyPeerChange(pair, editor => editor.commands.toggleOrderedList())

    const { $head } = pair.local.state.selection

    expect($head.index(0)).toBe(0)
    expect($head.index(1)).toBe(1)
    expect($head.parentOffset).toBe(4)
  })

  // One peer step can remove a typed marker and change the list type together.
  it('stays on its line when a peer also removes text above it', async () => {
    const content = `<ul>${item('1. one')}${item('two')}</ul><h2>After</h2>`
    const pair = await createPair(content)

    setCaretAfter(pair.local, 'two')
    applyPeerChange(pair, editor =>
      editor.chain().deleteRange({ from: 3, to: 6 }).setTextSelection(3).toggleOrderedList().run(),
    )

    const { $head } = pair.local.state.selection

    expect($head.parent.textContent).toBe('two')
    expect($head.parentOffset).toBe(3)
  })
})
