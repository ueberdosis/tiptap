import { Editor } from '@tiptap/core'
import { TableKit } from '@tiptap/extension-table'
import StarterKit from '@tiptap/starter-kit'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { ListItem, TaskItem, TaskList } from '../../src/index.js'

function findTextStart(editor: Editor, text: string) {
  let position: number | undefined

  editor.state.doc.descendants((node, pos) => {
    if (node.isText && node.text === text) {
      position = pos
    }
  })

  if (position === undefined) {
    throw new Error(`Could not find text "${text}"`)
  }

  return position
}

function pressKey(editor: Editor, key: string, eventInit: KeyboardEventInit = {}) {
  return editor.view.someProp('handleKeyDown', handler =>
    handler(
      editor.view,
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...eventInit }),
    ),
  )
}

describe('ListKeymap partial joins (#8563)', () => {
  let editor: Editor

  afterEach(() => {
    editor?.destroy()
  })

  it('keeps the cursor in the paragraph moved after a table by Backspace', () => {
    editor = new Editor({
      extensions: [StarterKit.configure({ trailingNode: false }), TableKit],
      content:
        '<ul><li><p>one</p><table><tbody><tr><td><p>cell</p></td></tr></tbody></table></li></ul><p>after</p>',
    })
    editor.commands.setTextSelection(findTextStart(editor, 'after'))
    const originalHTML = editor.getHTML()

    expect(pressKey(editor, 'Backspace')).toBe(true)
    expect(editor.state.doc.childCount).toBe(1)
    expect(editor.state.doc.firstChild?.firstChild?.lastChild?.textContent).toBe('after')
    expect(editor.state.selection.empty).toBe(true)
    expect(editor.state.selection.from).toBe(findTextStart(editor, 'after'))

    expect(editor.commands.undo()).toBe(true)
    expect(editor.getHTML()).toBe(originalHTML)
    expect(editor.commands.redo()).toBe(true)
    editor.commands.insertContent('a')
    expect(editor.state.doc.textContent).toBe('onecellaafter')
  })

  it('joins the next outer item onto the last nested item with Delete', () => {
    editor = new Editor({
      extensions: [StarterKit.configure({ trailingNode: false })],
      content:
        '<ul><li><p>one</p><ul><li><p>sub</p></li></ul></li><li><p>two</p></li><li><p>three</p></li></ul>',
    })
    editor.commands.setTextSelection(findTextStart(editor, 'sub') + 3)
    const originalHTML = editor.getHTML()

    expect(pressKey(editor, 'Delete')).toBe(true)
    expect(editor.getHTML()).toBe(
      '<ul><li><p>one</p><ul><li><p>subtwo</p></li></ul></li><li><p>three</p></li></ul>',
    )
    expect(editor.state.selection.from).toBe(findTextStart(editor, 'subtwo') + 3)
    expect(editor.commands.undo()).toBe(true)
    expect(editor.getHTML()).toBe(originalHTML)
    expect(editor.commands.redo()).toBe(true)
    expect(editor.state.doc.textContent).toBe('onesubtwothree')
  })

  it('joins a checked outer task into the nested task without creating an unchecked task', () => {
    editor = new Editor({
      extensions: [
        StarterKit.configure({ trailingNode: false }),
        TaskList,
        TaskItem.configure({ nested: true }),
      ],
      content: `<ul data-type="taskList">
        <li data-type="taskItem" data-checked="false"><p>one</p>
          <ul data-type="taskList"><li data-type="taskItem" data-checked="false"><p>sub</p></li></ul>
        </li>
        <li data-type="taskItem" data-checked="true"><p>two</p></li>
        <li data-type="taskItem" data-checked="true"><p>three</p></li>
      </ul>`,
    })
    editor.commands.setTextSelection(findTextStart(editor, 'sub') + 3)

    expect(pressKey(editor, 'Delete')).toBe(true)

    const list = editor.state.doc.child(0)
    const nestedList = list.child(0).child(1)

    expect(list.childCount).toBe(2)
    expect(nestedList.childCount).toBe(1)
    expect(nestedList.firstChild?.textContent).toBe('subtwo')
    expect(nestedList.firstChild?.attrs.checked).toBe(false)
    expect(list.lastChild?.attrs.checked).toBe(true)
    expect(list.lastChild?.textContent).toBe('three')
  })
})

describe('ListKeymap Backspace with restricted list items (#8797)', () => {
  let editor: Editor

  afterEach(() => {
    editor?.destroy()
    vi.restoreAllMocks()
  })

  it('joins a trailing paragraph into a single-paragraph bullet list item without warnings', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    editor = new Editor({
      extensions: [
        StarterKit.configure({ listItem: false, trailingNode: false }),
        ListItem.extend({ content: 'paragraph' }),
      ],
      content: '<ul><li><p>one</p></li></ul><p>two</p>',
    })
    editor.commands.setTextSelection(findTextStart(editor, 'two'))
    const originalHTML = editor.getHTML()

    expect(pressKey(editor, 'Backspace')).toBe(true)
    expect(editor.getHTML()).toBe('<ul><li><p>onetwo</p></li></ul>')
    expect(editor.state.selection.from).toBe(findTextStart(editor, 'onetwo') + 3)
    expect(warnSpy).not.toHaveBeenCalled()

    expect(editor.commands.undo()).toBe(true)
    expect(editor.getHTML()).toBe(originalHTML)
    expect(editor.commands.redo()).toBe(true)
    expect(editor.getHTML()).toBe('<ul><li><p>onetwo</p></li></ul>')
  })

  it('handles Mod-Backspace after a single-paragraph list item without warnings', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const isMac = typeof navigator !== 'undefined' && /Mac|iP(hone|od|ad)/.test(navigator.platform)

    editor = new Editor({
      extensions: [
        StarterKit.configure({ listItem: false, trailingNode: false }),
        ListItem.extend({ content: 'paragraph' }),
      ],
      content: '<ul><li><p>one</p></li></ul><p>two</p>',
    })
    editor.commands.setTextSelection(findTextStart(editor, 'two'))

    expect(pressKey(editor, 'Backspace', isMac ? { metaKey: true } : { ctrlKey: true })).toBe(true)
    expect(editor.getHTML()).toBe('<ul><li><p>onetwo</p></li></ul>')
    expect(editor.state.selection.from).toBe(findTextStart(editor, 'onetwo') + 3)
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('deletes an empty paragraph after a single-paragraph list item without warnings', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    editor = new Editor({
      extensions: [
        StarterKit.configure({ listItem: false, trailingNode: false }),
        ListItem.extend({ content: 'paragraph' }),
      ],
      content: '<ul><li><p>one</p></li></ul><p></p>',
    })
    const emptyParagraphPos = editor.state.doc.content.size - 1

    editor.commands.setTextSelection(emptyParagraphPos)

    expect(pressKey(editor, 'Backspace')).toBe(true)
    expect(editor.getHTML()).toBe('<ul><li><p>one</p></li></ul>')
    expect(editor.state.selection.from).toBe(findTextStart(editor, 'one') + 3)
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('joins a trailing paragraph into a single-paragraph ordered list item', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    editor = new Editor({
      extensions: [
        StarterKit.configure({ listItem: false, trailingNode: false }),
        ListItem.extend({ content: 'paragraph' }),
      ],
      content: '<ol><li><p>one</p></li></ol><p>two</p>',
    })
    editor.commands.setTextSelection(findTextStart(editor, 'two'))

    expect(pressKey(editor, 'Backspace')).toBe(true)
    expect(editor.getHTML()).toBe('<ol><li><p>onetwo</p></li></ol>')
    expect(editor.state.selection.from).toBe(findTextStart(editor, 'onetwo') + 3)
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('joins a trailing paragraph into a single-paragraph task item while preserving checked state', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    editor = new Editor({
      extensions: [
        StarterKit.configure({ trailingNode: false }),
        TaskList,
        TaskItem.extend({ content: 'paragraph' }),
      ],
      content:
        '<ul data-type="taskList"><li data-type="taskItem" data-checked="true"><p>done</p></li></ul><p>next</p>',
    })
    editor.commands.setTextSelection(findTextStart(editor, 'next'))

    expect(pressKey(editor, 'Backspace')).toBe(true)

    const taskItem = editor.state.doc.firstChild?.firstChild

    expect(editor.state.doc.childCount).toBe(1)
    expect(taskItem?.textContent).toBe('donenext')
    expect(taskItem?.attrs.checked).toBe(true)
    expect(editor.state.selection.from).toBe(findTextStart(editor, 'donenext') + 4)
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('joins a trailing paragraph into the deepest nested item when extra paragraphs are disallowed', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    editor = new Editor({
      extensions: [
        StarterKit.configure({ listItem: false, trailingNode: false }),
        ListItem.extend({ content: 'paragraph bulletList?' }),
      ],
      content: '<ul><li><p>one</p><ul><li><p>nested</p></li></ul></li></ul><p>two</p>',
    })
    editor.commands.setTextSelection(findTextStart(editor, 'two'))

    expect(pressKey(editor, 'Backspace')).toBe(true)
    expect(editor.getHTML()).toBe('<ul><li><p>one</p><ul><li><p>nestedtwo</p></li></ul></li></ul>')
    expect(editor.state.selection.from).toBe(findTextStart(editor, 'nestedtwo') + 6)
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('joins a trailing heading into a restricted list item without warnings', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    editor = new Editor({
      extensions: [
        StarterKit.configure({ listItem: false, trailingNode: false }),
        ListItem.extend({ content: 'paragraph' }),
      ],
      content: '<ul><li><p>one</p></li></ul><h1>two</h1>',
    })
    editor.commands.setTextSelection(findTextStart(editor, 'two'))

    expect(pressKey(editor, 'Backspace')).toBe(true)
    expect(editor.getHTML()).toBe('<ul><li><p>onetwo</p></li></ul>')
    expect(editor.state.selection.from).toBe(findTextStart(editor, 'onetwo') + 3)
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('falls back to default Backspace handling when a restricted item ends with a table', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    editor = new Editor({
      extensions: [
        StarterKit.configure({ listItem: false, trailingNode: false }),
        ListItem.extend({ content: 'paragraph table?' }),
        TableKit,
      ],
      content:
        '<ul><li><p>one</p><table><tbody><tr><td><p>cell</p></td></tr></tbody></table></li></ul><p>after</p>',
    })
    editor.commands.setTextSelection(findTextStart(editor, 'after'))

    expect(pressKey(editor, 'Backspace')).toBe(true)
    expect(editor.state.doc.childCount).toBe(1)
    expect(editor.state.doc.firstChild?.childCount).toBe(2)
    expect(editor.state.doc.firstChild?.lastChild?.textContent).toBe('after')
    expect(warnSpy).not.toHaveBeenCalled()
  })
})
