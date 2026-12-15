import { Editor } from '@tiptap/core'
import Collaboration from '@tiptap/extension-collaboration'
import { UniqueID } from '@tiptap/extension-unique-id'
import StarterKit from '@tiptap/starter-kit'
import { expect, it } from 'vite-plus/test'
import * as Y from 'yjs'

it('syncs generated heading IDs before the first local edit', async () => {
  const ydoc = new Y.Doc()
  const heading = new Y.XmlElement('heading')
  heading.insert(0, [new Y.XmlText('Title')])
  const paragraph = new Y.XmlElement('paragraph')
  ydoc.getXmlFragment('default').insert(0, [heading, paragraph])

  const editor = new Editor({
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UniqueID.configure({ types: ['heading'], generateID: () => 'heading-id' }),
      Collaboration.configure({ document: ydoc }),
    ],
  })

  try {
    await Promise.resolve()
    expect(editor.state.doc.firstChild?.attrs.id).toBe('heading-id')
    const sharedIdAfterOpen = heading.getAttribute('id')
    expect(editor.can().undo()).toBe(false)

    editor.commands.insertContentAt(editor.state.doc.content.size - 1, 'body')

    expect(heading.getAttribute('id')).toBe('heading-id')
    expect(sharedIdAfterOpen).toBe('heading-id')
  } finally {
    editor.destroy()
    ydoc.destroy()
  }
})

it('keeps edits on both sides of the initial ID sync in one undo group', async () => {
  const ydoc = new Y.Doc()
  const heading = new Y.XmlElement('heading')
  heading.insert(0, [new Y.XmlText('Title')])
  ydoc.getXmlFragment('default').insert(0, [heading])
  const editor = new Editor({
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UniqueID.configure({ types: ['heading'], generateID: () => 'heading-id' }),
      Collaboration.configure({ document: ydoc }),
    ],
  })

  try {
    editor.commands.insertContentAt(1, 'One ')
    expect(heading.getAttribute('id')).toBe('heading-id')
    await Promise.resolve()

    editor.commands.insertContentAt(5, 'Two ')
    expect(editor.state.doc.textContent).toBe('One Two Title')
    expect(editor.commands.undo()).toBe(true)
    expect(editor.state.doc.textContent).toBe('Title')
  } finally {
    editor.destroy()
    ydoc.destroy()
  }
})

it('keeps startup edits in one undo group when the node awaiting sync is deleted', async () => {
  const ydoc = new Y.Doc()
  const heading = new Y.XmlElement('heading')
  heading.insert(0, [new Y.XmlText('Title')])
  const paragraph = new Y.XmlElement('paragraph')
  paragraph.setAttribute('id', 'body-id')
  paragraph.insert(0, [new Y.XmlText('Body')])
  const fragment = ydoc.getXmlFragment('default')
  fragment.insert(0, [heading, paragraph])
  const editor = new Editor({
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UniqueID.configure({ types: ['heading', 'paragraph'], generateID: () => 'heading-id' }),
      Collaboration.configure({ document: ydoc }),
    ],
  })

  try {
    editor.commands.deleteRange({ from: 0, to: editor.state.doc.child(0).nodeSize })
    expect(fragment.toArray()).toEqual([paragraph])
    await Promise.resolve()

    editor.commands.insertContentAt(1, 'Edit ')
    expect(editor.state.doc.textContent).toBe('Edit Body')
    expect(editor.commands.undo()).toBe(true)
    expect(editor.state.doc.textContent).toBe('TitleBody')
  } finally {
    editor.destroy()
    ydoc.destroy()
  }
})

it('exposes the initial ID during onFirstRender and syncs it after a callback edit', async () => {
  const ydoc = new Y.Doc()
  const heading = new Y.XmlElement('heading')
  heading.insert(0, [new Y.XmlText('Title')])
  ydoc.getXmlFragment('default').insert(0, [heading])
  let initializingEditor: Editor
  let firstRenderedId: string | null | undefined
  const editor = new Editor({
    onBeforeCreate: ({ editor: currentEditor }) => {
      initializingEditor = currentEditor
    },
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UniqueID.configure({ types: ['heading'], generateID: ({ node }) => node.textContent }),
      Collaboration.configure({
        document: ydoc,
        onFirstRender: () => {
          firstRenderedId = initializingEditor.state.doc.firstChild?.attrs.id
          initializingEditor.commands.insertContentAt(1, 'New ')
        },
      }),
    ],
  })

  try {
    expect(firstRenderedId).toBe('Title')
    expect(editor.state.doc.firstChild?.textContent).toBe('New Title')
    expect(editor.state.doc.firstChild?.attrs.id).toBe('Title')
    await Promise.resolve()
    expect(heading.getAttribute('id')).toBe('Title')
  } finally {
    editor.destroy()
    ydoc.destroy()
  }
})

it('keeps the initial ID when another shared update arrives before the first write', async () => {
  const ydoc = new Y.Doc()
  const fragment = ydoc.getXmlFragment('default')
  const heading = new Y.XmlElement('heading')
  const title = new Y.XmlText('Title')
  heading.insert(0, [title])
  fragment.insert(0, [heading])
  const editor = new Editor({
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UniqueID.configure({ types: ['heading'], generateID: ({ node }) => node.textContent }),
      Collaboration.configure({ document: ydoc }),
    ],
  })

  try {
    expect(editor.state.doc.firstChild?.attrs.id).toBe('Title')
    title.insert(0, 'New ')
    expect(editor.state.doc.firstChild?.textContent).toBe('New Title')
    expect(editor.state.doc.firstChild?.attrs.id).toBe('Title')
    await Promise.resolve()
    expect(heading.getAttribute('id')).toBe('Title')
  } finally {
    editor.destroy()
    ydoc.destroy()
  }
})

it('assigns IDs to content received after an empty initial sync', async () => {
  const ydoc = new Y.Doc()
  const editor = new Editor({
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UniqueID.configure({ types: ['heading'], generateID: () => 'heading-id' }),
      Collaboration.configure({ document: ydoc }),
    ],
  })

  try {
    await Promise.resolve()
    const heading = new Y.XmlElement('heading')
    heading.insert(0, [new Y.XmlText('Title')])
    ydoc.getXmlFragment('default').insert(0, [heading])
    await Promise.resolve()
    expect(heading.getAttribute('id')).toBe('heading-id')
  } finally {
    editor.destroy()
    ydoc.destroy()
  }
})

it('preserves existing IDs and replaces duplicate IDs on initial sync', async () => {
  const ydoc = new Y.Doc()
  const headings = ['existing', 'existing', undefined].map(id => {
    const heading = new Y.XmlElement('heading')
    if (id) {
      heading.setAttribute('id', id)
    }
    heading.insert(0, [new Y.XmlText('Title')])
    return heading
  })
  ydoc.getXmlFragment('default').insert(0, headings)
  let nextId = 0
  const editor = new Editor({
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UniqueID.configure({ types: ['heading'], generateID: () => `generated-${++nextId}` }),
      Collaboration.configure({ document: ydoc }),
    ],
  })

  try {
    editor.commands.setTextSelection(2)
    editor.commands.setMark('bold')
    await Promise.resolve()
    expect(headings.map(heading => heading.getAttribute('id'))).toEqual([
      'existing',
      'generated-1',
      'generated-2',
    ])
    expect(editor.state.selection.from).toBe(2)
    expect(editor.state.storedMarks?.map(mark => mark.type.name)).toContain('bold')
  } finally {
    editor.destroy()
    ydoc.destroy()
  }
})

it('does not write a placeholder to an empty shared document', async () => {
  const ydoc = new Y.Doc()
  const editor = new Editor({
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UniqueID.configure({ types: ['paragraph'] }),
      Collaboration.configure({ document: ydoc }),
    ],
  })

  try {
    await Promise.resolve()
    expect(ydoc.getXmlFragment('default').length).toBe(0)
  } finally {
    editor.destroy()
    ydoc.destroy()
  }
})

it('does not write a placeholder if shared content is removed before backfill', async () => {
  const ydoc = new Y.Doc()
  const fragment = ydoc.getXmlFragment('default')
  fragment.insert(0, [new Y.XmlElement('paragraph')])
  const editor = new Editor({
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UniqueID.configure({ types: ['paragraph'] }),
      Collaboration.configure({ document: ydoc }),
    ],
  })

  try {
    fragment.delete(0, 1)
    await Promise.resolve()
    expect(fragment.length).toBe(0)
    const paragraph = new Y.XmlElement('paragraph')
    fragment.insert(0, [paragraph])
    await Promise.resolve()
    expect(paragraph.getAttribute('id')).toBeTruthy()
  } finally {
    editor.destroy()
    ydoc.destroy()
  }
})

it('does not backfill after the editor is destroyed', async () => {
  const ydoc = new Y.Doc()
  const heading = new Y.XmlElement('heading')
  ydoc.getXmlFragment('default').insert(0, [heading])
  const editor = new Editor({
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UniqueID.configure({ types: ['heading'] }),
      Collaboration.configure({ document: ydoc }),
    ],
  })

  editor.destroy()
  await Promise.resolve()
  expect(heading.getAttribute('id')).toBeUndefined()
  ydoc.destroy()
})

it('backfills after a synchronous unmount and remount', async () => {
  const ydoc = new Y.Doc()
  const heading = new Y.XmlElement('heading')
  ydoc.getXmlFragment('default').insert(0, [heading])
  const editor = new Editor({
    extensions: [
      StarterKit.configure({ undoRedo: false }),
      UniqueID.configure({ types: ['heading'], generateID: () => 'heading-id' }),
      Collaboration.configure({ document: ydoc }),
    ],
  })

  try {
    editor.unmount()
    editor.mount(document.createElement('div'))
    await Promise.resolve()
    expect(heading.getAttribute('id')).toBe('heading-id')
  } finally {
    editor.destroy()
    ydoc.destroy()
  }
})
