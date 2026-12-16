import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { Editor } from '../Editor.js'
import { Extension } from '../Extension.js'
import { UndoRedoExtension } from './undoRedo.js'

describe('UndoRedoExtension core integration', () => {
  let editor: Editor | null = null

  afterEach(() => {
    editor?.destroy()
    editor = null
    vi.restoreAllMocks()
  })

  it('is enabled by default and supports undo and redo commands', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text],
      content: '<p>initial</p>',
    })

    expect(editor.can().undo()).toBe(false)
    expect(editor.can().redo()).toBe(false)

    editor.commands.setContent('<p>updated</p>')

    expect(editor.can().undo()).toBe(true)
    expect(editor.can().redo()).toBe(false)
    expect(editor.commands.undo()).toBe(true)
    expect(editor.getHTML()).toBe('<p>initial</p>')

    expect(editor.can().redo()).toBe(true)
    expect(editor.commands.redo()).toBe(true)
    expect(editor.getHTML()).toBe('<p>updated</p>')
  })

  it('applies coreExtensionOptions.undoRedo', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text],
      coreExtensionOptions: {
        undoRedo: {
          depth: 50,
          newGroupDelay: 1000,
        },
      },
    })

    const extension = editor.extensionManager.extensions.find(ext => ext.name === 'undoRedo')

    expect(extension).toBeDefined()
    expect(extension?.options).toEqual({
      depth: 50,
      newGroupDelay: 1000,
    })
  })

  it('disables built-in undoRedo when enableCoreExtensions is false', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text],
      enableCoreExtensions: false,
    })

    expect(editor.extensionManager.extensions.some(ext => ext.name === 'undoRedo')).toBe(false)
  })

  it('disables only undoRedo when enableCoreExtensions.undoRedo is false', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text],
      enableCoreExtensions: {
        undoRedo: false,
      },
    })

    expect(editor.extensionManager.extensions.some(ext => ext.name === 'undoRedo')).toBe(false)
    expect(editor.extensionManager.extensions.some(ext => ext.name === 'keymap')).toBe(true)
  })

  it('allows overriding built-in undoRedo with explicit UndoRedoExtension without duplicate warnings', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        UndoRedoExtension.configure({ depth: 25, newGroupDelay: 250 }),
      ],
    })

    const undoRedoExtensions = editor.extensionManager.extensions.filter(
      ext => ext.name === 'undoRedo',
    )

    expect(undoRedoExtensions).toHaveLength(1)
    expect(undoRedoExtensions[0].options).toEqual({
      depth: 25,
      newGroupDelay: 250,
    })
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('disables built-in undoRedo when a registered extension declares disableCoreExtensions', () => {
    const CustomHistory = Extension.create({
      name: 'customHistory',
      disableCoreExtensions: ['undoRedo'],
    })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, CustomHistory],
    })

    expect(editor.extensionManager.extensions.some(ext => ext.name === 'undoRedo')).toBe(false)
  })

  it('honors disableCoreExtensions from nested addExtensions() and inherited .extend()', () => {
    const BaseExtension = Extension.create({
      name: 'baseHistory',
      disableCoreExtensions: ['undoRedo'],
    })
    const ExtendedExtension = BaseExtension.extend({
      name: 'extendedHistory',
    })
    const WrapperKit = Extension.create({
      name: 'wrapperKit',
      addExtensions() {
        return [ExtendedExtension]
      },
    })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, WrapperKit],
    })

    expect(editor.extensionManager.extensions.some(ext => ext.name === 'undoRedo')).toBe(false)
  })

  it('keeps an explicitly passed UndoRedoExtension even when another extension declares disableCoreExtensions', () => {
    const CustomHistory = Extension.create({
      name: 'customHistory',
      disableCoreExtensions: ['undoRedo'],
    })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, CustomHistory, UndoRedoExtension],
    })

    expect(editor.extensionManager.extensions.some(ext => ext.name === 'undoRedo')).toBe(true)
  })

  it('supports disabling other core extensions via disableCoreExtensions', () => {
    const DisableTabindex = Extension.create({
      name: 'disableTabindex',
      disableCoreExtensions: ['tabindex'],
    })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, DisableTabindex],
    })

    expect(editor.extensionManager.extensions.some(ext => ext.name === 'tabindex')).toBe(false)
    expect(editor.extensionManager.extensions.some(ext => ext.name === 'undoRedo')).toBe(true)
  })
})
