import { Editor } from '@tiptap/core'
import { CharacterCount } from '@tiptap/extensions'
import StarterKit from '@tiptap/starter-kit'
import { afterEach, describe, expect, it } from 'vite-plus/test'

describe('character count initial trim', () => {
  const editors: Editor[] = []

  afterEach(() => {
    editors.forEach(editor => editor.destroy())
    editors.length = 0
  })

  it('trims excess content from the end, keeping the beginning', () => {
    const editor = new Editor({
      extensions: [StarterKit, CharacterCount.configure({ limit: 5 })],
      content: '<p>Hello world</p>',
    })
    editors.push(editor)

    // Trimming runs on the first transaction, not during construction.
    editor.view.dispatch(editor.view.state.tr)

    expect(editor.getText()).toBe('Hello')
    expect(editor.storage.characterCount.characters()).toBe(5)
  })

  it('trims across block boundaries down to the exact limit', () => {
    const editor = new Editor({
      extensions: [StarterKit, CharacterCount.configure({ limit: 3 })],
      content: '<p>Hello</p><p>World</p>',
    })
    editors.push(editor)

    editor.view.dispatch(editor.view.state.tr)

    expect(editor.storage.characterCount.characters()).toBe(3)
  })
})
