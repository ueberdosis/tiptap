import { expect, test } from '@playwright/test'

test('loads foreign schema data and renders local nodes', async ({ page }) => {
  await page.goto('/src/Examples/SchemaAdapter/React/')
  await expect(page.locator('.tiptap p')).toContainText('Our next meetup is on')
  await expect(page.locator('.tiptap strong')).toHaveText('Monday at 6 pm.')

  await page.getByRole('button', { name: 'Insert card' }).click()
  await expect(page.locator('.tiptap aside[data-card]')).toHaveText('Newsletter card')
})
