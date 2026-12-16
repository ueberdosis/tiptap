import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

import { clickButton, getEditor } from '../../../test/helpers.js'

const demoName = 'TableWidthCommands'
const frameworkPaths = ['React', 'Vue']
const demoPath = '/src/Nodes'

const buttons = ['Distribute columns', 'Fit table to container', 'Fit table to contents']

const getColumnWidths = (page: Page) =>
  page
    .locator('.tiptap colgroup col')
    .evaluateAll(cols => cols.map(col => (col as HTMLElement).style.width))

const getTableWidth = (page: Page) =>
  page.locator('.tiptap table').evaluate(table => table.style.width)

test.describe(`${demoPath}/${demoName}`, () => {
  frameworkPaths.forEach(frameworkPath => {
    test.describe(frameworkPath, () => {
      test.beforeEach(async ({ page }) => {
        await page.goto(`${demoPath}/${demoName}/${frameworkPath}/`)
        await getEditor(page)
        await expect(page.locator('.tiptap colgroup col')).toHaveCount(3)
      })

      test('disables the buttons outside the table', async ({ page }) => {
        await page.locator('.tiptap p').first().click()

        for (const name of buttons) {
          await expect(page.getByRole('button', { name })).toBeDisabled()
        }
      })

      test('enables the buttons inside the table', async ({ page }) => {
        await page.locator('.tiptap td').first().click()

        for (const name of buttons) {
          await expect(page.getByRole('button', { name })).toBeEnabled()
        }
      })

      test('starts with a relative width and uneven columns', async ({ page }) => {
        expect(await getTableWidth(page)).toBe('80%')

        const widths = await getColumnWidths(page)

        expect(new Set(widths).size).toBe(2)
      })

      test('distributes the columns evenly', async ({ page }) => {
        await page.locator('.tiptap td').first().click()
        await clickButton(page, 'Distribute columns')

        await expect.poll(async () => new Set(await getColumnWidths(page)).size).toBe(1)
        expect(await getTableWidth(page)).toBe('80%')
      })

      test('fits the table to its container', async ({ page }) => {
        await page.locator('.tiptap td').first().click()

        const before = await getColumnWidths(page)

        await clickButton(page, 'Fit table to container')

        await expect.poll(() => getTableWidth(page)).toBe('100%')
        expect(await getColumnWidths(page)).toEqual(before)
      })

      test('fits the columns to their contents', async ({ page }) => {
        await page.locator('.tiptap td').first().click()
        await clickButton(page, 'Fit table to contents')

        // Only a fit to the contents makes the widest column narrower than the one with long text
        await expect
          .poll(async () => {
            const [, seats, equipment] = (await getColumnWidths(page)).map(parseFloat)

            return seats < equipment
          })
          .toBe(true)
        expect(await getTableWidth(page)).not.toBe('80%')
      })
    })
  })
})
