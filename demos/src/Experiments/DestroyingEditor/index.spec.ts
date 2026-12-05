import { expect, test } from '@playwright/test'

test('a node view can restore focus when EditorContent unmounts', async ({ page }) => {
  const errors: Error[] = []
  page.on('pageerror', error => errors.push(error))
  await page.goto('/src/Experiments/DestroyingEditor/React/')

  const editor = page.locator('.tiptap')
  const toggle = page.getByRole('button', { name: 'Hide editor' })
  await editor.focus()
  await expect(editor).toBeFocused()
  await toggle.click()

  await expect(page.getByRole('button', { name: 'Show editor' })).toBeFocused()
  expect(errors).toEqual([])
})
