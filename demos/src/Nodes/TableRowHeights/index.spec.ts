import { expect, test } from '@playwright/test'

const demoName = 'TableRowHeights'
const frameworkPaths = ['React', 'Vue']
const demoPath = '/src/Nodes'

test.describe(`${demoPath}/${demoName}`, () => {
  frameworkPaths.forEach(frameworkPath => {
    test.describe(frameworkPath, () => {
      test.beforeEach(async ({ page }) => {
        await page.goto(`${demoPath}/${demoName}/${frameworkPath}/`)
      })

      test('renders a clipped exact row at its height, borders included', async ({ page }) => {
        const row = page.locator('.tiptap tr[data-tt-height-rule="exact"]')
        const height = await row.evaluate(element => element.getBoundingClientRect().height)

        expect(height).toBeCloseTo(40, 0)
      })
    })
  })
})
