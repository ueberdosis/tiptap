import { act, cleanup, render, renderHook } from '@testing-library/react'
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { EditorContent } from '../../src/EditorContent.js'
import { useEditor } from '../../src/useEditor.js'

describe('useEditor runtime options', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('updates live props and callbacks without forwarding initial options', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const setOptions = vi.spyOn(Editor.prototype, 'setOptions')
    const original = vi.fn()
    const replacement = vi.fn()
    const { result, rerender } = renderHook(
      ({ content, onUpdate, className }) =>
        useEditor({
          extensions: [StarterKit],
          content,
          onUpdate,
          editorProps: { attributes: { class: className } },
        }),
      { initialProps: { content: '<p>Original</p>', onUpdate: original, className: 'original' } },
    )
    const editor = result.current!
    render(React.createElement(EditorContent, { editor }))
    setOptions.mockClear()
    rerender({ content: '<p>Ignored</p>', onUpdate: replacement, className: 'updated' })
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 10))
    })
    expect(result.current).toBe(editor)
    expect(editor.getText()).toBe('Original')
    expect(editor.view.dom.classList.contains('updated')).toBe(true)
    for (const [options] of setOptions.mock.calls) {
      expect(options).not.toHaveProperty('content')
      expect(options).not.toHaveProperty('extensions')
    }
    act(() => {
      editor.commands.insertContent('!')
    })
    expect(original).not.toHaveBeenCalled()
    expect(replacement).toHaveBeenCalledTimes(1)
    const latest = vi.fn()
    rerender({ content: '<p>Ignored again</p>', onUpdate: latest, className: 'updated' })
    act(() => {
      editor.commands.insertContent('?')
    })
    expect(replacement).toHaveBeenCalledTimes(1)
    expect(latest).toHaveBeenCalledTimes(1)
    expect(warn).not.toHaveBeenCalled()
  })

  it('does not write to the view when a re-render passes equal editorProps', () => {
    const handleKeyDown = () => false
    const { result, rerender } = renderHook(() =>
      useEditor({
        extensions: [StarterKit],
        editorProps: { attributes: { class: 'prose' }, handleKeyDown },
      }),
    )
    const editor = result.current!
    render(React.createElement(EditorContent, { editor }))
    const setProps = vi.spyOn(editor.view, 'setProps')
    const updateState = vi.spyOn(editor.view, 'updateState')

    rerender()
    rerender()

    expect(setProps).not.toHaveBeenCalled()
    expect(updateState).not.toHaveBeenCalled()
  })

  it('adds an attribute that a re-render starts to pass', () => {
    const { result, rerender } = renderHook(
      ({ attributes }) => useEditor({ extensions: [StarterKit], editorProps: { attributes } }),
      { initialProps: { attributes: { class: 'prose' } as Record<string, string> } },
    )
    const editor = result.current!
    render(React.createElement(EditorContent, { editor }))

    rerender({ attributes: { class: 'prose', title: 'Notes' } })

    expect(editor.view.dom.getAttribute('title')).toBe('Notes')
  })

  it('removes an attribute that a re-render no longer passes', () => {
    const { result, rerender } = renderHook(
      ({ attributes }) => useEditor({ extensions: [StarterKit], editorProps: { attributes } }),
      {
        initialProps: { attributes: { class: 'prose', title: 'Notes' } as Record<string, string> },
      },
    )
    const editor = result.current!
    render(React.createElement(EditorContent, { editor }))
    expect(editor.view.dom.getAttribute('title')).toBe('Notes')

    rerender({ attributes: { class: 'prose' } })

    expect(editor.view.dom.hasAttribute('title')).toBe(false)
  })

  it('uses the latest handler when a re-render passes a new one', () => {
    const original = vi.fn(() => true)
    const replacement = vi.fn(() => true)
    const { result, rerender } = renderHook(
      ({ handleKeyDown }) =>
        useEditor({
          extensions: [StarterKit],
          editorProps: { attributes: { class: 'prose' }, handleKeyDown },
        }),
      { initialProps: { handleKeyDown: original } },
    )
    const editor = result.current!
    render(React.createElement(EditorContent, { editor }))

    rerender({ handleKeyDown: replacement })
    editor.view.dom.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }))

    expect(original).not.toHaveBeenCalled()
    expect(replacement).toHaveBeenCalledTimes(1)
  })

  it('uses the latest attributes function when a re-render passes a new one', () => {
    const { result, rerender } = renderHook(
      ({ className }) =>
        useEditor({
          extensions: [StarterKit],
          editorProps: { attributes: () => ({ class: className }) },
        }),
      { initialProps: { className: 'original' } },
    )
    const editor = result.current!
    render(React.createElement(EditorContent, { editor }))

    rerender({ className: 'updated' })

    expect(editor.view.dom.classList.contains('updated')).toBe(true)
  })
})
