import Bold from '@tiptap/extension-bold'
import Code from '@tiptap/extension-code'
import CodeBlock from '@tiptap/extension-code-block'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { UndoRedo } from '@tiptap/extensions'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import { Editor } from './Editor.js'
import type { CommandProps } from './types.js'

describe('can', () => {
  let editor: Editor

  afterEach(() => {
    editor?.destroy()
  })

  it('checks undo availability directly and in a chain', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, UndoRedo],
    })

    expect(editor.can().undo()).toBe(false)
    expect(editor.can().chain().undo().run()).toBe(false)

    editor.commands.setContent('foo')

    expect(editor.can().undo()).toBe(true)
    expect(editor.can().chain().undo().run()).toBe(true)
  })

  it('returns false for non-applicable marks when cursor is positioned in node that disallows marks', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, UndoRedo, CodeBlock, Bold],
    })

    // Set up a code block and position cursor inside it (no selection)
    editor
      .chain()
      .setCodeBlock()
      .insertContent('Test code block')
      .setTextSelection(5) // Position cursor in the middle of the text
      .run()

    const canSetMarkToBold = editor.can().setMark('bold')

    expect(canSetMarkToBold).toBe(false)
  })

  it('returns false for non-applicable marks when selection contains node in conflict', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, UndoRedo, CodeBlock, Bold],
    })

    editor
      .chain()
      .setCodeBlock()
      .insertContent('Test code block')
      .setTextSelection({ from: 2, to: 3 })
      .selectAll()
      .run()

    const canSetMarkToBold = editor.can().setMark('bold')

    expect(canSetMarkToBold).toBe(false)
  })

  it('returns false for non-applicable marks when selection contains marks in conflict', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, UndoRedo, Code, Bold],
    })

    editor.chain().setContent('<code>test</code>').setTextSelection({ from: 2, to: 3 }).run()

    const canSetMarkToBold = editor.can().setMark('bold')

    expect(canSetMarkToBold).toBe(false)
  })

  it('returns false for non-applicable marks when stored marks in conflict', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, UndoRedo, Code, Bold],
    })

    editor.chain().setContent('<code>test</code>').run()

    const canSetMarkToBold = editor.can().setMark('bold')

    expect(canSetMarkToBold).toBe(false)
  })

  it('returns false for non-applicable marks when selecting multiple nodes in conflict', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, UndoRedo, Code, Bold],
    })

    editor.chain().setContent('<code>test</code><code>123</code>').selectAll().run()

    const canSetMarkToBold = editor.can().setMark('bold')

    expect(canSetMarkToBold).toBe(false)
  })

  it('returns true for applicable marks when selection does not contain nodes in conflict', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, UndoRedo, CodeBlock, Bold],
    })

    editor
      .chain()
      .setCodeBlock()
      .insertContent('Test code block')
      .exitCode()
      .insertContent('Additional paragraph node')
      .selectAll()
      .run()

    const canSetMarkToBold = editor.can().setMark('bold')

    expect(canSetMarkToBold).toBe(true)
  })

  it('returns true for applicable marks when stored marks are not in conflict', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, UndoRedo, Code, Bold],
    })

    editor.chain().setContent('<code>test</code>').toggleCode().run()

    const canSetMarkToBold = editor.can().setMark('bold')

    expect(canSetMarkToBold).toBe(true)
  })

  it('returns true for applicable marks when selection does not contain marks in conflict', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, UndoRedo, Code, Bold],
    })

    editor
      .chain()
      .setContent('<code>test</code>')
      .setTextSelection({ from: 2, to: 3 })
      .toggleCode()
      .run()

    const canSetMarkToBold = editor.can().setMark('bold')

    expect(canSetMarkToBold).toBe(true)
  })

  it('returns true for applicable marks if at least one node in selection has no marks in conflict', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, UndoRedo, Code, Bold],
    })

    editor.chain().setContent('<code>test</code><i>123</i>').selectAll().run()

    const canSetMarkToBold = editor.can().setMark('bold')

    expect(canSetMarkToBold).toBe(true)
  })

  it('builds and passes down an undefined dispatch for nested "can" chain', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, UndoRedo],
    })

    let capturedOuterDispatch: ((args?: any) => any) | undefined
    let capturedInnerDispatch: ((args?: any) => any) | undefined

    editor
      .can()
      .chain()
      .command(({ chain, dispatch: outterDispatch }) => {
        capturedOuterDispatch = outterDispatch
        return chain()
          .command(({ dispatch: innerDispatch }) => {
            capturedInnerDispatch = innerDispatch
            return true
          })
          .run()
      })
      .run()

    expect(capturedOuterDispatch).toBe(undefined)
    expect(capturedInnerDispatch).toBe(undefined)
  })
})

describe('commands called inside a command callback', () => {
  let editor: Editor

  beforeEach(() => {
    editor = new Editor({
      element: document.createElement('div'),
      extensions: [Document, Paragraph, Text, Bold],
      content: '<p><strong>word</strong></p>',
    })
  })

  afterEach(() => {
    editor.destroy()
  })

  it('see marks changed by an earlier command', () => {
    editor
      .chain()
      .setTextSelection({ from: 1, to: 5 })
      .command(({ commands }) => {
        commands.unsetBold()

        return commands.toggleBold()
      })
      .run()

    expect(editor.getHTML()).toBe('<p><strong>word</strong></p>')
  })

  it('see stored marks changed by an earlier command', () => {
    editor
      .chain()
      .setTextSelection(5)
      .command(({ commands }) => {
        commands.unsetBold()

        return commands.toggleBold()
      })
      .insertContent('!')
      .run()

    expect(editor.isActive('bold')).toBe(true)
  })

  it('see a selection changed by an earlier command', () => {
    editor.commands.setContent('<p><strong>bold</strong> plain</p>')

    editor
      .chain()
      .setTextSelection({ from: 1, to: 5 })
      .command(({ commands }) => {
        commands.setTextSelection({ from: 6, to: 11 })

        return commands.toggleBold()
      })
      .run()

    expect(editor.getHTML()).toBe('<p><strong>bold</strong> <strong>plain</strong></p>')
  })

  it('do not change the document in a dry run', () => {
    const nestedCommand = vi.fn((_props: CommandProps) => true)
    const canRun = editor.can().command(({ commands }) => {
      commands.unsetBold()
      commands.command(nestedCommand)

      return commands.toggleBold()
    })

    expect(canRun).toBe(true)
    expect(nestedCommand).toHaveBeenCalledOnce()
    expect(nestedCommand.mock.calls[0][0].dispatch).toBeUndefined()
    expect(editor.getHTML()).toBe('<p><strong>word</strong></p>')
  })
})
