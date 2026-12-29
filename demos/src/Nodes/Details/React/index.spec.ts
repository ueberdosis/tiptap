import { expect, test } from '@playwright/test'
import type { Editor } from '@tiptap/core'

import { getEditor, setEditorContent } from '../../../../test/helpers.js'

test('moves a details block without leaving a duplicate when dragging text inside its summary', async ({
  page,
}) => {
  await page.goto('/src/Nodes/Details/React/')
  await setEditorContent(
    page,
    `
      <p>Target paragraph</p>
      <details>
        <summary>First summary</summary>
        <p>First body</p>
      </details>
    `,
  )

  const editor = await getEditor(page)
  const targetParagraph = editor.locator('> p').first()
  const targetBox = (await targetParagraph.boundingBox())!

  const result = await editor.evaluate(
    (element, coords) => {
      const tiptap = (element as HTMLElement & { editor: Editor }).editor
      const summaryEl = element.querySelector('summary')

      if (!summaryEl) {
        throw new Error('Expected summary element')
      }

      // Select partial text inside the summary ("First")
      const detailsPos = tiptap.state.doc.firstChild!.nodeSize
      const summaryTextStart = detailsPos + 2

      tiptap.commands.setTextSelection({ from: summaryTextStart, to: summaryTextStart + 5 })

      const dataTransfer = new DataTransfer()

      summaryEl.dispatchEvent(
        new DragEvent('dragstart', {
          bubbles: true,
          cancelable: true,
          dataTransfer,
        }),
      )
      const draggedContent = tiptap.view.dragging?.slice.content
      const draggedTypes = draggedContent
        ? Array.from(
            { length: draggedContent.childCount },
            (_, i) => draggedContent.child(i).type.name,
          )
        : undefined

      tiptap.view.dom.dispatchEvent(
        new DragEvent('drop', {
          bubbles: true,
          cancelable: true,
          dataTransfer,
          clientX: coords.x,
          clientY: coords.y,
        }),
      )

      return {
        draggedTypes,
        topLevelNodes: tiptap.getJSON().content?.map(n => n.type),
        detailsCount: element.querySelectorAll('div[data-type="details"]').length,
        summaries: Array.from(element.querySelectorAll('summary'), s => s.textContent),
      }
    },
    { x: Math.floor(targetBox.x + 2), y: Math.floor(targetBox.y + targetBox.height / 2) },
  )

  expect(result.draggedTypes).toEqual(['details'])
  expect(result.detailsCount).toBe(1)
  expect(result.summaries).toEqual(['First summary'])
  expect(result.topLevelNodes?.[0]).toBe('details')
})

test('does not move the entire details block when dragging a selection spanning summary and body', async ({
  page,
}) => {
  await page.goto('/src/Nodes/Details/React/')
  await setEditorContent(
    page,
    `
      <p>Target paragraph</p>
      <details open>
        <summary>Outer summary</summary>
        <p>Selected body and unselected tail</p>
        <details>
          <summary>Nested summary</summary>
          <p>Nested body</p>
        </details>
      </details>
    `,
  )

  const editor = await getEditor(page)
  const targetParagraph = editor.locator('> p').first()
  const targetBox = (await targetParagraph.boundingBox())!

  const result = await editor.evaluate(
    (element, coords) => {
      const tiptap = (element as HTMLElement & { editor: Editor }).editor
      const outerSummaryEl = element.querySelector('summary')

      if (!outerSummaryEl) {
        throw new Error('Expected outer summary element')
      }

      const paragraphSize = tiptap.state.doc.firstChild!.nodeSize
      const detailsNode = tiptap.state.doc.child(1)
      const summaryNodeSize = detailsNode.firstChild!.nodeSize

      // Select from "Outer summary" into "Selected body" (leaving "and unselected tail" + nested details unselected)
      const from = paragraphSize + 2
      const to = paragraphSize + 1 + summaryNodeSize + 2 + 'Selected body'.length

      tiptap.commands.setTextSelection({ from, to })

      const dataTransfer = new DataTransfer()

      outerSummaryEl.dispatchEvent(
        new DragEvent('dragstart', {
          bubbles: true,
          cancelable: true,
          dataTransfer,
        }),
      )

      const selectionAfterDragStart = tiptap.state.selection.toJSON().type
      const draggedText = tiptap.view.dragging?.slice.content.textBetween(
        0,
        tiptap.view.dragging.slice.content.size,
        ' ',
      )

      tiptap.view.dom.dispatchEvent(
        new DragEvent('drop', {
          bubbles: true,
          cancelable: true,
          dataTransfer,
          clientX: coords.x,
          clientY: coords.y,
        }),
      )

      const topLevelNodes = tiptap.getJSON().content ?? []
      const remainingDetails = topLevelNodes.filter(node => node.type === 'details')
      const lastDetails = remainingDetails[remainingDetails.length - 1]

      return {
        selectionAfterDragStart,
        draggedText,
        docJson: JSON.stringify(topLevelNodes),
        firstNodeJson: JSON.stringify(topLevelNodes[0]),
        lastDetailsJson: JSON.stringify(lastDetails),
      }
    },
    { x: Math.floor(targetBox.x + 2), y: Math.floor(targetBox.y + targetBox.height / 2) },
  )

  expect(result.selectionAfterDragStart).toBe('text')
  expect(result.draggedText).not.toContain('unselected tail')
  expect(result.draggedText).not.toContain('Nested summary')
  expect(result.firstNodeJson).not.toContain('unselected tail')
  expect(result.firstNodeJson).not.toContain('Nested summary')
  expect(result.lastDetailsJson).toContain('unselected tail')
  expect(result.lastDetailsJson).toContain('Nested summary')
  expect(result.docJson).toContain('Outer summary')
  expect(result.docJson.split('Selected body')).toHaveLength(2)
  expect(result.lastDetailsJson).not.toContain('Selected body')
})

test('does not leave a ghost summary block when dragging a summary-and-body selection onto a nested details block', async ({
  page,
}) => {
  await page.goto('/src/Nodes/Details/React/')
  await setEditorContent(
    page,
    `
      <details open>
        <summary>This is another summary</summary>
        <p>And there is even more.</p>
        <details>
          <summary>We need to go deeper</summary>
          <p>Deep content</p>
        </details>
      </details>
    `,
  )

  const editor = await getEditor(page)
  const nestedSummary = editor.locator('summary', { hasText: 'We need to go deeper' })
  const nestedBox = (await nestedSummary.boundingBox())!

  const result = await editor.evaluate(
    (element, coords) => {
      const tiptap = (element as HTMLElement & { editor: Editor }).editor
      const outerSummaryEl = element.querySelector('summary')

      if (!outerSummaryEl) {
        throw new Error('Expected outer summary element')
      }

      const outerDetails = tiptap.state.doc.firstChild!
      const summaryNodeSize = outerDetails.firstChild!.nodeSize

      const from = 2
      const to = 1 + summaryNodeSize + 2 + 'And there'.length

      tiptap.commands.setTextSelection({ from, to })

      const dataTransfer = new DataTransfer()

      outerSummaryEl.dispatchEvent(
        new DragEvent('dragstart', {
          bubbles: true,
          cancelable: true,
          dataTransfer,
        }),
      )

      tiptap.view.dom.dispatchEvent(
        new DragEvent('drop', {
          bubbles: true,
          cancelable: true,
          dataTransfer,
          clientX: coords.x,
          clientY: coords.y,
        }),
      )

      const summaries = Array.from(element.querySelectorAll('summary'), s => s.textContent?.trim())
      const docText: string[] = []

      tiptap.state.doc.descendants(node => {
        if (node.type.name === 'details') {
          docText.push(
            `${node.firstChild?.textContent.trim()}::${node.child(1).textContent.trim()}`,
          )
        }
      })

      return {
        summaries,
        docText,
      }
    },
    {
      x: Math.floor(nestedBox.x + nestedBox.width - 2),
      y: Math.floor(nestedBox.y + nestedBox.height / 2),
    },
  )

  expect(result.summaries).not.toContain('')
  expect(result.summaries).toHaveLength(3)
  expect(result.docText).toContain('We need to go deeper::Deep content')
  expect(result.docText).toContain('This is another summary::And there')
})
