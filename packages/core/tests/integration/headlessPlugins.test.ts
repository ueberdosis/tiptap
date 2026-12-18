import { Editor, Extension } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import UniqueID from '@tiptap/extension-unique-id'
import { history, undo, undoDepth } from '@tiptap/pm/history'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { afterEach, expect, it, vi } from 'vite-plus/test'

const editors: Editor[] = []

afterEach(() => {
  vi.unstubAllGlobals()
  editors.forEach(editor => editor.destroy())
  editors.length = 0
})

function createEditor(extension: Extension) {
  const editor = new Editor({
    element: null,
    extensions: [Document, Paragraph, Text, extension],
    content: { type: 'doc', content: [{ type: 'paragraph' }] },
  })

  editors.push(editor)
  return editor
}

it('initializes normal plugin state with JSON content and no document', () => {
  vi.stubGlobal('document', undefined)
  const key = new PluginKey<number>()
  const editor = createEditor(
    Extension.create({
      addProseMirrorPlugins: () => [
        new Plugin({
          key,
          state: {
            init: (_, state) => state.doc.textContent.length,
            apply: (_, __, ___, state) => state.doc.textContent.length,
          },
        }),
      ],
    }),
  )

  expect(key.getState(editor.state)).toBe(0)
  editor.view.dispatch(editor.state.tr.insertText('hello'))
  expect(key.getState(editor.state)).toBe(5)
})

it('filters headless transactions without a document', () => {
  vi.stubGlobal('document', undefined)
  const editor = createEditor(
    Extension.create({
      addProseMirrorPlugins: () => [
        new Plugin({ filterTransaction: transaction => !transaction.getMeta('blocked') }),
      ],
    }),
  )

  editor.view.dispatch(editor.state.tr.insertText('ignored').setMeta('blocked', true))
  expect(editor.getText()).toBe('')
})

it('appends headless transactions without a document', () => {
  vi.stubGlobal('document', undefined)
  const editor = createEditor(
    Extension.create({
      addProseMirrorPlugins: () => [
        new Plugin({
          appendTransaction: (transactions, _, state) =>
            transactions.some(transaction => transaction.getMeta('append'))
              ? state.tr.insertText('!')
              : null,
        }),
      ],
    }),
  )

  editor.view.dispatch(editor.state.tr.insertText('hello').setMeta('append', true))
  expect(editor.getText()).toBe('hello!')
})

it('preserves initial state and creates plugin views only on actual assigned views', () => {
  const init = vi.fn(() => ({ value: 1 }))
  const destroy = vi.fn()
  let editor: Editor
  const view = vi.fn(mountedView => {
    expect(editor.view).toBe(mountedView)
    expect(editor.isMounted).toBe(true)
    return { destroy }
  })
  const factory = vi.fn(() => [new Plugin({ state: { init, apply: (_, value) => value }, view })])
  editor = createEditor(Extension.create({ addProseMirrorPlugins: factory }))
  const state = editor.state

  expect(view).not.toHaveBeenCalled()
  editor.mount(document.createElement('div'))
  expect.soft(editor.state).toBe(state)
  expect(view).toHaveBeenCalledTimes(1)
  editor.unmount()
  expect(destroy).toHaveBeenCalledTimes(1)
  const remountState = editor.state
  editor.mount(document.createElement('div'))
  expect(editor.state).toBe(remountState)
  expect(view).toHaveBeenCalledTimes(2)
  expect(factory).toHaveBeenCalledTimes(1)
  expect(init).toHaveBeenCalledTimes(1)
})

it('retains headless undo history through first mount and remount', () => {
  const editor = createEditor(Extension.create({ addProseMirrorPlugins: () => [history()] }))

  editor.view.dispatch(editor.state.tr.insertText('hello'))
  expect.soft(undoDepth(editor.state)).toBe(1)
  editor.mount(document.createElement('div'))
  expect.soft(undoDepth(editor.state)).toBe(1)
  editor.unmount()
  editor.mount(document.createElement('div'))
  expect(undo(editor.state, editor.view.dispatch)).toBe(true)
  expect(editor.getText()).toBe('')
})

it('keeps a plugin, its state and plugin order registered before first mount', () => {
  const editor = createEditor(Extension.create({ name: 'empty' }))
  const key = new PluginKey<number>()
  const init = vi.fn(() => 0)
  const plugin = new Plugin({
    key,
    state: { init, apply: (_, value) => value + 1 },
  })
  editor.registerPlugin(plugin)
  const plugins = editor.state.plugins
  editor.view.dispatch(editor.state.tr.insertText('hello'))
  const state = editor.state

  editor.mount(document.createElement('div'))
  expect.soft(editor.state).toBe(state)
  expect(key.getState(editor.state)).toBe(1)
  editor.unmount()
  editor.mount(document.createElement('div'))
  expect(editor.state.plugins).toContain(plugin)
  expect(editor.state.plugins).toEqual(plugins)
  expect(key.getState(editor.state)).toBe(1)
  expect(init).toHaveBeenCalledTimes(1)
})

it('generates distinct UniqueID values on headless edits and splits without a document', () => {
  vi.stubGlobal('document', undefined)
  let nextID = 0
  const editor = createEditor(
    UniqueID.configure({ types: ['paragraph'], generateID: () => `headless-${++nextID}` }),
  )

  expect(editor.state.doc.firstChild?.attrs.id).toBeNull()
  editor.view.dispatch(editor.state.tr.insertText('hello'))
  expect.soft(editor.state.doc.firstChild?.attrs.id).toBe('headless-1')
  editor.view.dispatch(editor.state.tr.split(3))

  const ids: string[] = []
  editor.state.doc.forEach(node => ids.push(node.attrs.id))
  expect(ids).toHaveLength(2)
  expect(ids.every(id => typeof id === 'string' && id.length > 0)).toBe(true)
  expect(new Set(ids).size).toBe(2)
})

it('installs plugins after content-error repairs and collaboration disabling', () => {
  vi.stubGlobal('document', undefined)
  const key = new PluginKey<number>()
  const registered = new Plugin({ key: new PluginKey('recoveryRegistered') })
  const init = vi.fn((_, state) => state.doc.textContent.length)
  const factory = vi.fn(() => [new Plugin({ key, state: { init, apply: (_, value) => value } })])
  const collaborationFactory = vi.fn(() => [])
  const editor = new Editor({
    element: null,
    enableContentCheck: true,
    extensions: [
      Document,
      Paragraph,
      Text,
      Extension.create({ name: 'recoveryProbe', addProseMirrorPlugins: factory }),
      Extension.create({ name: 'collaboration', addProseMirrorPlugins: collaborationFactory }),
    ],
    content: { invalid: 'doc' },
    onContentError: ({ editor: recoveringEditor, disableCollaboration }) => {
      disableCollaboration()
      recoveringEditor.commands.setContent({
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Recovered' }] }],
      })
      recoveringEditor.registerPlugin(registered)
    },
  })
  editors.push(editor)

  expect(editor.getText()).toBe('Recovered')
  expect(key.getState(editor.state)).toBe(9)
  expect(editor.state.plugins).toContain(registered)
  expect(factory).toHaveBeenCalledTimes(1)
  expect(init).toHaveBeenCalledTimes(1)
  expect(collaborationFactory).not.toHaveBeenCalled()
  vi.unstubAllGlobals()
  const state = editor.state
  editor.mount(document.createElement('div'))
  expect(editor.state).toBe(state)
  expect(factory).toHaveBeenCalledTimes(1)
})
