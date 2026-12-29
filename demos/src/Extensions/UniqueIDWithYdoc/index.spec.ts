import { expect, test } from '@playwright/test'

test('shows shared IDs on load', async ({ page }) => {
  await page.goto('/src/Extensions/UniqueIDWithYdoc/React/')

  const output = page.locator('.output-group pre')
  await expect
    .poll(async () => {
      const ids = JSON.parse((await output.textContent()) ?? '[]')
      return ids.length === 3 && ids.every((id: unknown) => typeof id === 'string' && id.length > 0)
    })
    .toBe(true)
})

test('transformed collaborative content keeps unique IDs after editing', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/src/Extensions/UniqueIDWithYdoc/React/')

  const editor = page.locator('.tiptap')
  await expect(editor.locator('h1')).toHaveText('This is a predefined, collaborative ydoc')
  await expect(editor.locator('p')).toHaveCount(2)
  await editor.click()
  await page.keyboard.press('ControlOrMeta+End')
  await page.keyboard.press('Enter')
  await page.keyboard.insertText('A new collaborative paragraph')
  await expect(editor.locator('p')).toHaveCount(3)

  const ids = await editor.locator('h1, p').evaluateAll(elements => {
    return elements.map(element => element.getAttribute('data-id'))
  })

  expect(ids.every(Boolean)).toBe(true)
  expect(new Set(ids).size).toBe(ids.length)
  expect(errors).toEqual([])
})
