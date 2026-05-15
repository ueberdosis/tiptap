import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { NodeSelection } from '@tiptap/pm/state'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import { Details, DetailsContent, DetailsSummary } from '@tiptap/extension-details'

describe('Details', () => {
  let editor: Editor
  let editorElement: HTMLDivElement | undefined

  afterEach(() => {
    editor?.destroy()
    editorElement?.remove()
    editorElement = undefined
  })

  it('adds a default aria-label to the toggle button', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, Details, DetailsSummary, DetailsContent],
      content: {
        type: 'doc',
        content: [
          {
            type: 'details',
            content: [
              {
                type: 'detailsSummary',
                content: [{ type: 'text', text: 'Summary' }],
              },
              {
                type: 'detailsContent',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Content' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    const toggleButton = editor.view.dom.querySelector('div[data-type="details"] > button')

    expect(toggleButton?.getAttribute('aria-label')).toBe('Expand details content')
  })

  it('supports custom toggle button rendering and updates it when the node open state changes', () => {
    editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        Details.configure({
          persist: true,
          renderToggleButton: ({ element, isOpen, node }) => {
            element.setAttribute(
              'aria-label',
              `${isOpen ? 'Collapse' : 'Expand'} ${node.textContent || 'details content'}`,
            )
          },
        }),
        DetailsSummary,
        DetailsContent,
      ],
      content: {
        type: 'doc',
        content: [
          {
            type: 'details',
            attrs: {
              open: false,
            },
            content: [
              {
                type: 'detailsSummary',
                content: [{ type: 'text', text: 'Summary' }],
              },
              {
                type: 'detailsContent',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Content' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    const getToggleButton = () => editor.view.dom.querySelector('div[data-type="details"] > button')

    expect(getToggleButton()?.getAttribute('aria-label')).toBe('Expand SummaryContent')

    editor.commands.updateAttributes('details', { open: true })

    expect(getToggleButton()?.getAttribute('aria-label')).toBe('Collapse SummaryContent')
  })

  it('preserves custom attributes when toggling a persisted details node at the start of the document', () => {
    editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        Details.extend({
          addAttributes() {
            return {
              ...this.parent?.(),
              id: { default: null, rendered: false },
            }
          },
        }).configure({ persist: true }),
        DetailsSummary,
        DetailsContent,
      ],
      content: {
        type: 'doc',
        content: [
          {
            type: 'details',
            attrs: {
              open: true,
              id: 'details-1',
            },
            content: [
              {
                type: 'detailsSummary',
                content: [{ type: 'text', text: 'Summary' }],
              },
              {
                type: 'detailsContent',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Content' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    const toggleButton = editor.view.dom.querySelector<HTMLButtonElement>(
      'div[data-type="details"] > button',
    )

    toggleButton?.click()

    expect(editor.state.doc.firstChild?.attrs.open).toBe(false)
    expect(editor.state.doc.firstChild?.attrs.id).toBe('details-1')
    expect(editor.getHTML()).toBe(
      '<details><summary>Summary</summary><div data-type="detailsContent"><p>Content</p></div></details>',
    )
  })

  it('keeps the cursor in details content after typing at the start of the document', () => {
    editorElement = document.createElement('div')
    document.body.appendChild(editorElement)

    editor = new Editor({
      element: editorElement,
      extensions: [Document, Paragraph, Text, Details, DetailsSummary, DetailsContent],
      content: {
        type: 'doc',
        content: [
          {
            type: 'details',
            content: [
              {
                type: 'detailsSummary',
                content: [{ type: 'text', text: 'Summary' }],
              },
              {
                type: 'detailsContent',
                content: [{ type: 'paragraph' }],
              },
            ],
          },
        ],
      },
    })

    Object.defineProperty(editor.view.dom, 'offsetParent', { value: document.body })
    const paragraph = editor.view.dom.querySelector('p')

    if (!paragraph) {
      throw new Error('Expected details content to contain a paragraph')
    }

    Object.defineProperty(paragraph, 'offsetParent', {
      value: editor.view.dom,
    })

    const toggleButton = editor.view.dom.querySelector<HTMLButtonElement>(
      'div[data-type="details"] > button',
    )
    const summary = editor.state.doc.firstChild?.firstChild
    const contentPosition = 1 + (summary?.nodeSize ?? 0) + 2

    toggleButton?.click()
    editor.commands.setTextSelection(contentPosition)
    editor.commands.insertContent('a')
    editor.commands.setTextSelection(contentPosition + 1)

    expect(editor.state.selection.$from.parent.type).toBe(editor.schema.nodes.paragraph)
    expect(editor.state.doc.textContent).toBe('Summarya')
  })

  it('ignores button attribute mutations triggered by renderToggleButton', async () => {
    let renderToggleButtonCallCount = 0

    editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        Details.configure({
          renderToggleButton: ({ element, isOpen }) => {
            renderToggleButtonCallCount += 1
            element.setAttribute(
              'aria-label',
              isOpen ? 'Collapse details content' : 'Expand details content',
            )
          },
        }),
        DetailsSummary,
        DetailsContent,
      ],
      content: {
        type: 'doc',
        content: [
          {
            type: 'details',
            content: [
              {
                type: 'detailsSummary',
                content: [{ type: 'text', text: 'Summary' }],
              },
              {
                type: 'detailsContent',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Content' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    await new Promise<void>(resolve => {
      setTimeout(resolve, 0)
    })

    expect(renderToggleButtonCallCount).toBe(1)
  })

  it('upgrades dragstart inside a summary to a NodeSelection for renamed Details extensions', () => {
    const CustomDetails = Details.extend({
      name: 'customDetails',
    })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, CustomDetails, DetailsSummary, DetailsContent],
      content: {
        type: 'doc',
        content: [
          {
            type: 'customDetails',
            content: [
              {
                type: 'detailsSummary',
                content: [{ type: 'text', text: 'Custom summary' }],
              },
              {
                type: 'detailsContent',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Content' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.setTextSelection({ from: 2, to: 8 })

    const summary = editor.view.dom.querySelector('summary')

    expect(summary).not.toBeNull()

    summary?.dispatchEvent(new Event('dragstart', { bubbles: true }))

    expect(editor.state.selection).toBeInstanceOf(NodeSelection)
    expect((editor.state.selection as NodeSelection).node.type.name).toBe('customDetails')
  })

  it('does not upgrade dragstart when the selection spans the summary and body', () => {
    editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        Details.configure({ persist: true }),
        DetailsSummary,
        DetailsContent,
      ],
      content: {
        type: 'doc',
        content: [
          {
            type: 'details',
            attrs: { open: true },
            content: [
              {
                type: 'detailsSummary',
                content: [{ type: 'text', text: 'Summary text' }],
              },
              {
                type: 'detailsContent',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Body text' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    const summary = editor.state.doc.firstChild?.firstChild
    const bodyStart = 1 + (summary?.nodeSize ?? 0) + 2

    editor.commands.setTextSelection({ from: 2, to: bodyStart + 4 })

    const initialFrom = editor.state.selection.from
    const initialTo = editor.state.selection.to
    const summaryElement = editor.view.dom.querySelector('summary')

    summaryElement?.dispatchEvent(new Event('dragstart', { bubbles: true }))

    expect(editor.state.selection).not.toBeInstanceOf(NodeSelection)
    expect(editor.state.selection.from).toBe(initialFrom)
    expect(editor.state.selection.to).toBe(initialTo)
  })

  it('does not upgrade dragstart when the drag originates in a different summary', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, Details, DetailsSummary, DetailsContent],
      content: {
        type: 'doc',
        content: [
          {
            type: 'details',
            content: [
              {
                type: 'detailsSummary',
                content: [{ type: 'text', text: 'First summary' }],
              },
              {
                type: 'detailsContent',
                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'First body' }] }],
              },
            ],
          },
          {
            type: 'details',
            content: [
              {
                type: 'detailsSummary',
                content: [{ type: 'text', text: 'Second summary' }],
              },
              {
                type: 'detailsContent',
                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Second body' }] }],
              },
            ],
          },
        ],
      },
    })

    editor.commands.setTextSelection({ from: 2, to: 7 })

    const initialFrom = editor.state.selection.from
    const initialTo = editor.state.selection.to
    const summaries = editor.view.dom.querySelectorAll('summary')

    expect(summaries).toHaveLength(2)

    summaries[1].dispatchEvent(new Event('dragstart', { bubbles: true }))

    expect(editor.state.selection).not.toBeInstanceOf(NodeSelection)
    expect(editor.state.selection.from).toBe(initialFrom)
    expect(editor.state.selection.to).toBe(initialTo)
  })

  it('moves a summary-to-body selection dropped onto a nested details summary without leaving a ghost summary', () => {
    editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        Details.configure({ persist: true }),
        DetailsSummary,
        DetailsContent,
      ],
      content: {
        type: 'doc',
        content: [
          {
            type: 'details',
            attrs: { open: true },
            content: [
              {
                type: 'detailsSummary',
                content: [{ type: 'text', text: 'This is another summary' }],
              },
              {
                type: 'detailsContent',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'And there is even more.' }],
                  },
                  {
                    type: 'details',
                    content: [
                      {
                        type: 'detailsSummary',
                        content: [{ type: 'text', text: 'We need to go deeper' }],
                      },
                      {
                        type: 'detailsContent',
                        content: [
                          {
                            type: 'paragraph',
                            content: [{ type: 'text', text: 'Deep content' }],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    const outerDetails = editor.state.doc.firstChild!
    const outerSummarySize = outerDetails.firstChild!.nodeSize
    const firstParagraphSize = outerDetails.child(1).firstChild!.nodeSize

    const from = 2
    const to = 1 + outerSummarySize + 2 + 'And there'.length
    const nestedSummaryEnd =
      1 + outerSummarySize + 1 + firstParagraphSize + 1 + 1 + 'We need to go deeper'.length

    editor.commands.setTextSelection({ from, to })

    const slice = editor.state.selection.content()

    vi.spyOn(editor.view, 'posAtCoords').mockReturnValue({
      pos: nestedSummaryEnd,
      inside: -1,
    })

    const onDrop = vi.fn()

    editor.on('drop', onDrop)

    const dropEvent = new Event('drop', { bubbles: true, cancelable: true }) as DragEvent
    const handled = editor.view.someProp('handleDrop', handler =>
      handler(editor.view, dropEvent, slice, true),
    )

    expect(handled).toBe(true)
    expect(onDrop).toHaveBeenCalledTimes(1)
    expect(onDrop).toHaveBeenCalledWith({
      editor,
      event: dropEvent,
      slice,
      moved: true,
    })
    const summaries: string[] = []
    const detailsBodies: string[] = []

    editor.state.doc.descendants(node => {
      if (node.type.name === 'detailsSummary') {
        summaries.push(node.textContent)
      }

      if (node.type.name === 'details') {
        detailsBodies.push(`${node.firstChild?.textContent}::${node.child(1).textContent}`)
      }
    })

    expect(summaries).toEqual([' is even more.', 'We need to go deeper', 'This is another summary'])
    expect(detailsBodies).toContain('We need to go deeper::Deep content')
    expect(detailsBodies).toContain('This is another summary::And there')
  })

  it('does not intercept dropping plain inline text into a details summary', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, Details, DetailsSummary, DetailsContent],
      content: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Source text' }],
          },
          {
            type: 'details',
            content: [
              {
                type: 'detailsSummary',
                content: [{ type: 'text', text: 'Target summary' }],
              },
              {
                type: 'detailsContent',
                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Body' }] }],
              },
            ],
          },
        ],
      },
    })

    editor.commands.setTextSelection({ from: 1, to: 7 })

    const slice = editor.state.selection.content()
    const paragraphSize = editor.state.doc.firstChild!.nodeSize

    vi.spyOn(editor.view, 'posAtCoords').mockReturnValue({
      pos: paragraphSize + 2 + 6,
      inside: -1,
    })

    const dropEvent = new Event('drop', { bubbles: true, cancelable: true }) as DragEvent
    const handled = editor.view.someProp('handleDrop', handler =>
      handler(editor.view, dropEvent, slice, true),
    )

    expect(handled).toBeFalsy()
  })
})
