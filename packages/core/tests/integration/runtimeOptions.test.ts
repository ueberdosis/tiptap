import { Editor } from '@tiptap/core'
import { Plugin } from '@tiptap/pm/state'
import type { DirectEditorProps } from '@tiptap/pm/view'
import StarterKit from '@tiptap/starter-kit'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

describe('runtime editor options', () => {
  let editor: Editor

  afterEach(() => {
    editor?.destroy()
    vi.restoreAllMocks()
  })

  it('retains the dispatcher for attributes and supports replacing or resetting it', () => {
    const apply: NonNullable<DirectEditorProps['dispatchTransaction']> = function (transaction) {
      this.updateState(this.state.apply(transaction))
    }
    const original = vi.fn(apply)
    const replacement = vi.fn(apply)
    const initial: Partial<DirectEditorProps> = { dispatchTransaction: original }
    const update: Partial<DirectEditorProps> = { dispatchTransaction: replacement }
    const reset: Partial<DirectEditorProps> = { dispatchTransaction: undefined }
    editor = new Editor({ extensions: [StarterKit], editorProps: initial })

    editor.setOptions({ editorProps: { attributes: { class: 'compact' } } })
    editor.commands.insertContent('A')
    expect(original).toHaveBeenCalledOnce()

    editor.setOptions({ editorProps: update })
    editor.commands.insertContent('B')
    expect(original).toHaveBeenCalledOnce()
    expect(replacement).toHaveBeenCalledOnce()

    editor.setOptions({ editorProps: reset })
    editor.commands.insertContent('C')
    expect(replacement).toHaveBeenCalledOnce()
    expect(editor.getText()).toBe('ABC')
  })

  it('calls only the latest option callback and keeps event listeners', () => {
    const original = vi.fn()
    const replacement = vi.fn()
    const listener = vi.fn()
    editor = new Editor({ extensions: [StarterKit], onUpdate: original })
    editor.on('update', listener)

    editor.setOptions({ onUpdate: replacement })
    editor.setOptions({ onUpdate: replacement })
    editor.commands.insertContent('Hello')

    expect(original).not.toHaveBeenCalled()
    expect(replacement).toHaveBeenCalledTimes(1)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('warns and keeps initial options while applying live options', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const extensions = [StarterKit]
    editor = new Editor({ extensions, content: '<p>Original</p>' })
    const schema = editor.schema
    const view = editor.view

    editor.setOptions({ content: '<p>Replacement</p>', extensions: [], editable: false })

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('content'))
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('extensions'))
    expect(editor.options.content).toBe('<p>Original</p>')
    expect(editor.options.extensions).toBe(extensions)
    expect(editor.getText()).toBe('Original')
    expect(editor.isEditable).toBe(false)
    expect(editor.schema).toBe(schema)
    expect(editor.view).toBe(view)
  })

  it('does not warn when initial values are unchanged', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const extensions = [StarterKit]
    editor = new Editor({ extensions, content: '<p>Original</p>' })
    editor.setOptions({ extensions, content: '<p>Original</p>' })
    expect(warn).not.toHaveBeenCalled()
  })

  it('keeps edits dispatched by plugin views during a runtime option update', () => {
    editor = new Editor({ extensions: [StarterKit], content: '<p>One</p>' })
    let dispatchOnNextUpdate = false
    editor.registerPlugin(
      new Plugin({
        view() {
          return {
            update(view) {
              if (dispatchOnNextUpdate) {
                dispatchOnNextUpdate = false
                view.dispatch(view.state.tr.insertText('A', 1))
              }
            },
          }
        },
      }),
    )

    dispatchOnNextUpdate = true
    editor.setOptions({ editable: false })

    expect(editor.getText()).toBe('AOne')
    expect(editor.view.dom.textContent).toBe('AOne')
  })

  it('updates callbacks before mounting and on destruction', () => {
    const original = vi.fn()
    const onMount = vi.fn()
    const onDestroy = vi.fn()
    editor = new Editor({ element: null, extensions: [StarterKit], onMount: original })
    editor.setOptions({ onMount, onDestroy })
    editor.mount(document.createElement('div'))
    editor.destroy()
    expect(original).not.toHaveBeenCalled()
    expect(onMount).toHaveBeenCalledTimes(1)
    expect(onDestroy).toHaveBeenCalledTimes(1)
  })
  it('keeps the editor as the callback receiver', () => {
    let receiverMatches = false
    editor = new Editor({ extensions: [StarterKit] })
    editor.setOptions({
      onUpdate: function (this: Editor) {
        receiverMatches = this === editor
      },
    })
    editor.commands.insertContent('Hello')
    expect(receiverMatches).toBe(true)
  })
})
