import { expect, test } from '@playwright/test'

test('keeps the caret after its own letter when two users type at the same spot', async ({
  page,
}) => {
  await page.goto('/src/Extensions/CollaborationRemoteTextSelection/React/')
  await expect(page.locator('.output-group')).toHaveText('Block 1, offset 6')
  await page.getByRole('button', { name: 'Both users type "h" at the end' }).click()
  await expect(page.locator('.ProseMirror')).toHaveText('Hello hh')
  await expect(page.locator('.output-group')).toHaveText('Block 1, offset 8')
})
