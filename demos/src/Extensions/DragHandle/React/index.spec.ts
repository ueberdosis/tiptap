import { expect, test } from '@playwright/test'
import type { Editor } from '@tiptap/core'

import { getEditor } from '../../../../test/helpers.js'

test('drags the horizontal rule when its handle overlaps the next block', async ({ page }) => {
  await page.goto('/src/Extensions/DragHandle/React/')
  await page.getByRole('button', { name: 'Toggle nested drag handle' }).click()

  const editor = await getEditor(page)
  const rule = editor.locator('h1 + hr')
  const neighbor = editor.locator('h1 + hr + p')
  const handle = page.locator('.custom-drag-handle')

  await rule.hover()
  await expect(handle).toBeVisible()

  const ruleBox = (await rule.boundingBox())!
  const neighborBox = (await neighbor.boundingBox())!
  await expect.poll(async () => (await handle.boundingBox())?.y).toBeCloseTo(ruleBox.y, 0)

  const handleBox = (await handle.boundingBox())!
  const clientX = Math.floor(handleBox.x + handleBox.width / 2)
  const clientY = Math.floor(handleBox.y + (handleBox.height * 3) / 4)

  expect(clientY).toBeGreaterThanOrEqual(neighborBox.y)
  expect(clientY).toBeLessThan(neighborBox.y + neighborBox.height)

  const previewBlocks = await handle.evaluate(
    (element, coords) => {
      const dataTransfer = new DataTransfer()
      let blocks: string[] = []

      dataTransfer.setDragImage = image => {
        blocks = Array.from(image.children, child => child.tagName)
      }

      element.dispatchEvent(new DragEvent('dragstart', { ...coords, bubbles: true, dataTransfer }))

      return blocks
    },
    { clientX, clientY },
  )

  const draggedBlocks = await editor.evaluate(element => {
    const { editor: tiptap } = element as HTMLElement & { editor: Editor }

    return tiptap.view.dragging?.slice.content.toJSON()
  })

  expect.soft(previewBlocks).toEqual(['HR'])
  expect(draggedBlocks).toEqual([{ type: 'horizontalRule' }])
})
