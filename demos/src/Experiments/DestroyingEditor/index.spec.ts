import { expect, test } from '@playwright/test'
import type { TiptapEditorHTMLElement } from '@tiptap/core'

for (const highlight of [true, false]) {
  test(`a node view can restore focus with highlighting ${highlight ? 'on' : 'off'}`, async ({
    page,
  }) => {
    const errors: Error[] = []
    page.on('pageerror', error => errors.push(error))
    await page.goto('/src/Experiments/DestroyingEditor/React/')
    await page.getByLabel('Highlight focused nodes').setChecked(highlight)

    const editor = page.locator('.tiptap')
    const toggle = page.getByRole('button', { name: 'Hide editor' })
    await editor.evaluate(element => {
      const button = document.querySelector('button')!
      let nativeBlur: Event
      element.addEventListener(
        'blur',
        event => {
          nativeBlur = event
        },
        { capture: true },
      )
      ;(element as TiptapEditorHTMLElement).editor!.on('blur', ({ event }) => {
        if (
          (event.currentTarget as HTMLElement).classList.contains('tiptap') &&
          event.currentTarget === element &&
          event.relatedTarget === button &&
          event.composedPath()[0] === element &&
          event === nativeBlur
        ) {
          button.dataset.blur = 'received'
        }
      })
    })
    await editor.focus()
    await expect(editor).toBeFocused()
    await toggle.click()

    const show = page.getByRole('button', { name: 'Show editor' })
    await expect(show).toBeFocused()
    await expect(show).toHaveAttribute('data-blur', 'received')
    expect(errors).toEqual([])
  })
}
