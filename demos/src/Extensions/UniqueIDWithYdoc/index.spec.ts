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
