import { expect, test } from '@playwright/test'

test.use({
  userAgent:
    'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/113.0.0.0 Mobile Safari/537.36',
  hasTouch: true,
})

test('splits the paragraph when Enter ends a composition', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium can send a composition from a test')

  await page.goto('/src/Bugs/AndroidCompositionEnter/React/')
  const paragraphs = page.locator('.tiptap p')

  await expect(paragraphs).toHaveText(['Second line of text here'])
  await page.locator('.tiptap').evaluate(element => {
    const { editor } = element as unknown as {
      editor: { commands: { focus: (position: number) => boolean } }
    }

    editor.commands.focus(12)
  })
  await expect(page.locator('.tiptap')).toBeFocused()

  const keyboard = await page.context().newCDPSession(page)

  await keyboard.send('Input.imeSetComposition', { text: 's', selectionStart: 1, selectionEnd: 1 })
  await expect(paragraphs).toHaveText(['Second lines of text here'])
  await keyboard.send('Input.insertText', { text: 's\n' })
  await expect(paragraphs).toHaveText(['Second lines', 'of text here'])

  await keyboard.send('Input.insertText', { text: 'All' })
  await expect(paragraphs).toHaveText(['Second lines', 'All of text here'])
})
