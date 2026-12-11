import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

import { BulletList, ListItem, OrderedList, TaskItem, TaskList } from '../index.js'

describe('TaskItem', () => {
  let editor: Editor

  afterEach(() => {
    editor?.destroy()
  })

  describe('accessibility', () => {
    it('gives the checkbox label to the wrapping label element', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: {
          type: 'doc',
          content: [
            {
              type: 'taskList',
              content: [
                {
                  type: 'taskItem',
                  attrs: { checked: false },
                  content: [
                    { type: 'paragraph', content: [{ type: 'text', text: 'A list item' }] },
                  ],
                },
              ],
            },
          ],
        },
      })

      const taskItemElement = editor.view.dom.querySelector('li[data-checked]')
      const labelElement = taskItemElement?.querySelector('label')
      const spanElement = taskItemElement?.querySelector('label > span')
      const checkbox = taskItemElement?.querySelector('input[type="checkbox"]')

      expect(labelElement?.textContent?.trim()).not.toBe('')
      expect(spanElement?.textContent).toBe('Task item checkbox for A list item')
      expect(checkbox?.getAttribute('aria-label')).toBe('Task item checkbox for A list item')
      expect(labelElement?.querySelector('input')).not.toBeNull()
    })

    it('hides the checkbox label text visually', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: {
          type: 'doc',
          content: [
            {
              type: 'taskList',
              content: [
                {
                  type: 'taskItem',
                  attrs: { checked: false },
                  content: [
                    { type: 'paragraph', content: [{ type: 'text', text: 'A list item' }] },
                  ],
                },
              ],
            },
          ],
        },
      })

      const spanElement = editor.view.dom.querySelector('li[data-checked] > label > span')

      expect(spanElement?.style.position).toBe('absolute')
      expect(spanElement?.style.width).toBe('1px')
    })

    it('supports a custom checkbox label', () => {
      editor = new Editor({
        extensions: [
          Document,
          Paragraph,
          Text,
          TaskList,
          TaskItem.configure({
            a11y: {
              checkboxLabel: (node, checked) => (checked ? 'Done' : 'To do'),
            },
          }),
        ],
        content: {
          type: 'doc',
          content: [
            {
              type: 'taskList',
              content: [
                {
                  type: 'taskItem',
                  attrs: { checked: false },
                  content: [
                    { type: 'paragraph', content: [{ type: 'text', text: 'A list item' }] },
                  ],
                },
              ],
            },
          ],
        },
      })

      const spanElement = editor.view.dom.querySelector('li[data-checked] > label > span')
      const checkbox = editor.view.dom.querySelector('input[type="checkbox"]')

      expect(spanElement?.textContent).toBe('To do')
      expect(checkbox?.getAttribute('aria-label')).toBe('To do')
    })

    it('uses the checked state for an initially checked task item', () => {
      editor = new Editor({
        extensions: [
          Document,
          Paragraph,
          Text,
          TaskList,
          TaskItem.configure({
            a11y: {
              checkboxLabel: (node, checked) => (checked ? 'Done' : 'To do'),
            },
          }),
        ],
        content: {
          type: 'doc',
          content: [
            {
              type: 'taskList',
              content: [
                {
                  type: 'taskItem',
                  attrs: { checked: true },
                  content: [
                    { type: 'paragraph', content: [{ type: 'text', text: 'A list item' }] },
                  ],
                },
              ],
            },
          ],
        },
      })

      const spanElement = editor.view.dom.querySelector('li[data-checked] > label > span')
      const checkbox = editor.view.dom.querySelector('input[type="checkbox"]')

      expect(spanElement?.textContent).toBe('Done')
      expect(checkbox?.getAttribute('aria-label')).toBe('Done')
    })

    it('updates the checkbox label when the node changes', () => {
      editor = new Editor({
        extensions: [
          Document,
          Paragraph,
          Text,
          TaskList,
          TaskItem.configure({
            a11y: {
              checkboxLabel: (node, checked) => (checked ? 'Done' : 'To do'),
            },
          }),
        ],
        content: {
          type: 'doc',
          content: [
            {
              type: 'taskList',
              content: [
                {
                  type: 'taskItem',
                  attrs: { checked: false },
                  content: [
                    { type: 'paragraph', content: [{ type: 'text', text: 'A list item' }] },
                  ],
                },
              ],
            },
          ],
        },
      })

      const spanElement = editor.view.dom.querySelector('li[data-checked] > label > span')

      expect(spanElement?.textContent).toBe('To do')

      editor.chain().setTextSelection(4).updateAttributes('taskItem', { checked: true }).run()

      expect(spanElement?.textContent).toBe('Done')
    })

    it('uses a fallback label for empty task items', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: {
          type: 'doc',
          content: [
            {
              type: 'taskList',
              content: [
                {
                  type: 'taskItem',
                  attrs: { checked: false },
                  content: [{ type: 'paragraph' }],
                },
              ],
            },
          ],
        },
      })

      const spanElement = editor.view.dom.querySelector('li[data-checked] > label > span')

      expect(spanElement?.textContent).toBe('Task item checkbox for empty task item')
    })

    it('does not parse the checkbox label as task item content', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: `
          <ul data-type="taskList">
            <li data-checked="true" data-type="taskItem">
              <label><input type="checkbox"><span>Task item checkbox for A list item</span></label>
              <div><p>A list item</p></div>
            </li>
          </ul>
        `,
      })

      expect(editor.getText()).toContain('A list item')
      expect(editor.getText()).not.toContain('Task item checkbox')
    })

    it('keeps task text that lives in a checkbox label', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem"><label><input type="checkbox">Buy milk</label></li>
          </ul>
        `,
      })

      expect(editor.getText()).toContain('Buy milk')
    })

    it('keeps span-wrapped task text in a checkbox label', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem"><label><input type="checkbox"><span>Buy milk</span></label></li>
          </ul>
        `,
      })

      expect(editor.getText()).toContain('Buy milk')
    })

    it('still parses task items without a content wrapper', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem"><p>A list item</p></li>
          </ul>
        `,
      })

      expect(editor.getText()).toContain('A list item')
      expect(editor.getText()).not.toContain('Task item checkbox')
    })
  })

  describe('parseHTML', () => {
    it('keeps task text in a checkbox label next to a div', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem"><label><input type="checkbox">Buy milk</label><div><p>Notes</p></div></li>
          </ul>
        `,
      })

      const item = editor.getJSON().content?.[0]?.content?.[0]

      expect(item?.content?.map(paragraph => paragraph.content?.[0]?.text)).toEqual([
        'Buy milk',
        'Notes',
      ])
    })

    it('keeps content next to a div child', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem"><p>lead</p><div>inner</div></li>
          </ul>
        `,
      })

      const item = editor.getJSON().content?.[0]?.content?.[0]

      expect(item?.content?.map(paragraph => paragraph.content?.[0]?.text)).toEqual([
        'lead',
        'inner',
      ])
    })

    it('keeps a nested task list in a parsed item', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem.configure({ nested: true })],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem">
              <label><input type="checkbox"><span></span></label>
              <div>
                <p>parent</p>
                <ul data-type="taskList">
                  <li data-type="taskItem"><p>child</p></li>
                </ul>
              </div>
            </li>
          </ul>
        `,
      })

      const item = editor.getJSON().content?.[0]?.content?.[0]

      expect(item?.content?.map(node => node.type)).toEqual(['paragraph', 'taskList'])
      expect(editor.getText()).not.toContain('Task item checkbox')
    })

    it('keeps the text of a label that carries no checkbox', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem"><label>Buy milk</label></li>
          </ul>
        `,
      })

      const item = editor.getJSON().content?.[0]?.content?.[0]

      expect(item?.content?.[0]?.content?.[0]?.text).toBe('Buy milk')
    })

    it('keeps ordinary labels alongside a checkbox label and a content wrapper', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem">
              <label><input type="checkbox"><span>Task checkbox</span></label>
              <label>Buy milk</label>
              <div><p>And bread</p></div>
            </li>
          </ul>
        `,
      })

      const item = editor.state.doc.firstChild?.firstChild

      expect(item?.textContent).toBe('Buy milkAnd bread')
      expect(item?.childCount).toBe(2)
    })

    it('keeps a leading paragraph next to a checkbox label and a div', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem"><label><input type="checkbox"></label><p>lead</p><div>inner</div></li>
          </ul>
        `,
      })

      const item = editor.getJSON().content?.[0]?.content?.[0]

      expect(item?.content?.map(paragraph => paragraph.content?.[0]?.text)).toEqual([
        'lead',
        'inner',
      ])
    })

    it('keeps a leading paragraph next to a text label and a div', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem"><label>Owner</label><p>lead</p><div>inner</div></li>
          </ul>
        `,
      })

      const item = editor.getJSON().content?.[0]?.content?.[0]
      expect(item?.content?.map(paragraph => paragraph.content?.[0]?.text)).toEqual([
        'Owner',
        'lead',
        'inner',
      ])
    })

    it('does not pass the skipped label to custom attribute parsers', () => {
      const seenTags: string[] = []
      const CustomTaskItem = TaskItem.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            owner: {
              default: null,
              parseHTML: element => {
                seenTags.push(element.tagName)
                return element.getAttribute('data-owner')
              },
            },
          }
        },
      })

      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, CustomTaskItem],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem" data-owner="ada">
              <label><input type="checkbox"><span></span></label>
              <div><p>Buy milk</p></div>
            </li>
          </ul>
        `,
      })

      const item = editor.getJSON().content?.[0]?.content?.[0]

      expect(item?.attrs?.owner).toBe('ada')
      expect(seenTags).not.toContain('LABEL')
    })

    it('skips a checkbox label that carries the accessibility text', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: `
          <ul data-type="taskList">
            <li data-type="taskItem">
              <label><input type="checkbox"><span>Task item checkbox for Buy milk</span></label>
              <div><p>Buy milk</p></div>
            </li>
          </ul>
        `,
      })

      const item = editor.getJSON().content?.[0]?.content?.[0]

      expect(item?.content?.map(node => node.type)).toEqual(['paragraph'])
      expect(item?.content?.[0]?.content?.[0]?.text).toBe('Buy milk')
      expect(editor.getText()).not.toContain('Task item checkbox')
    })
  })

  it('preserves custom HTML attributes on node update', () => {
    // Extend TaskItem with a custom attribute
    const CustomTaskItem = TaskItem.extend({
      addAttributes() {
        return {
          ...this.parent?.(),
          uid: {
            default: null,
            parseHTML: element => element.getAttribute('data-uid'),
            renderHTML: attributes => {
              if (!attributes.uid) {
                return {}
              }
              return { 'data-uid': attributes.uid }
            },
          },
        }
      },
    })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, TaskList, CustomTaskItem],
      content: {
        type: 'doc',
        content: [
          {
            type: 'taskList',
            content: [
              {
                type: 'taskItem',
                attrs: { checked: false, uid: 'test-uid-123' },
                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Test task' }] }],
              },
            ],
          },
        ],
      },
    })

    // Verify the initial attribute is present - use data-checked selector as node view sets this
    const taskItemElement = editor.view.dom.querySelector('li[data-checked]')

    expect(taskItemElement).not.toBeNull()
    expect(taskItemElement?.getAttribute('data-uid')).toBe('test-uid-123')
    expect(taskItemElement?.getAttribute('data-checked')).toBe('false')

    // Update the task item (toggle checked status)
    // Position cursor inside the task item first
    editor.chain().setTextSelection(4).updateAttributes('taskItem', { checked: true }).run()

    // Verify the custom attribute is still present after update
    const updatedTaskItemElement = editor.view.dom.querySelector('li[data-checked]')

    expect(updatedTaskItemElement).not.toBeNull()
    expect(updatedTaskItemElement?.getAttribute('data-uid')).toBe('test-uid-123')
    expect(updatedTaskItemElement?.getAttribute('data-checked')).toBe('true')
  })

  it('removes attributes when set to null', () => {
    const CustomTaskItem = TaskItem.extend({
      addAttributes() {
        return {
          ...this.parent?.(),
          uid: {
            default: null,
            parseHTML: element => element.getAttribute('data-uid'),
            renderHTML: attributes => {
              if (!attributes.uid) {
                return {}
              }
              return { 'data-uid': attributes.uid }
            },
          },
        }
      },
    })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, TaskList, CustomTaskItem],
      content: {
        type: 'doc',
        content: [
          {
            type: 'taskList',
            content: [
              {
                type: 'taskItem',
                attrs: { checked: false, uid: 'test-uid-456' },
                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Test task' }] }],
              },
            ],
          },
        ],
      },
    })

    // Verify the initial attribute is present
    const taskItemElement = editor.view.dom.querySelector('li[data-checked]')

    expect(taskItemElement?.getAttribute('data-uid')).toBe('test-uid-456')

    // Remove the uid attribute
    editor.chain().setTextSelection(4).updateAttributes('taskItem', { uid: null }).run()

    // Verify the attribute is removed (empty string or not present depends on renderHTML returning {})
    const updatedTaskItemElement = editor.view.dom.querySelector('li[data-checked]')

    expect(updatedTaskItemElement?.getAttribute('data-uid')).toBeNull()
  })

  it('updates multiple custom attributes simultaneously', () => {
    const CustomTaskItem = TaskItem.extend({
      addAttributes() {
        return {
          ...this.parent?.(),
          uid: {
            default: null,
            parseHTML: element => element.getAttribute('data-uid'),
            renderHTML: attributes => {
              if (!attributes.uid) {
                return {}
              }
              return { 'data-uid': attributes.uid }
            },
          },
          priority: {
            default: null,
            parseHTML: element => element.getAttribute('data-priority'),
            renderHTML: attributes => {
              if (!attributes.priority) {
                return {}
              }
              return { 'data-priority': attributes.priority }
            },
          },
        }
      },
    })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, TaskList, CustomTaskItem],
      content: {
        type: 'doc',
        content: [
          {
            type: 'taskList',
            content: [
              {
                type: 'taskItem',
                attrs: { checked: false, uid: 'task-1', priority: 'high' },
                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Test task' }] }],
              },
            ],
          },
        ],
      },
    })

    const taskItemElement = editor.view.dom.querySelector('li[data-checked]')

    expect(taskItemElement?.getAttribute('data-uid')).toBe('task-1')
    expect(taskItemElement?.getAttribute('data-priority')).toBe('high')

    // Update all attributes
    editor
      .chain()
      .setTextSelection(4)
      .updateAttributes('taskItem', {
        checked: true,
        uid: 'task-updated',
        priority: 'low',
      })
      .run()

    const updatedTaskItemElement = editor.view.dom.querySelector('li[data-checked]')

    expect(updatedTaskItemElement?.getAttribute('data-checked')).toBe('true')
    expect(updatedTaskItemElement?.getAttribute('data-uid')).toBe('task-updated')
    expect(updatedTaskItemElement?.getAttribute('data-priority')).toBe('low')
  })

  it('preserves HTMLAttributes from configure() options during updates', () => {
    // Configure TaskItem with static HTMLAttributes
    const ConfiguredTaskItem = TaskItem.configure({
      HTMLAttributes: {
        class: 'custom-task-item',
        'data-static': 'static-value',
      },
    })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, TaskList, ConfiguredTaskItem],
      content: {
        type: 'doc',
        content: [
          {
            type: 'taskList',
            content: [
              {
                type: 'taskItem',
                attrs: { checked: false },
                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Test task' }] }],
              },
            ],
          },
        ],
      },
    })

    // Verify the static attributes are present initially
    const taskItemElement = editor.view.dom.querySelector('li[data-checked]')

    expect(taskItemElement?.getAttribute('class')).toBe('custom-task-item')
    expect(taskItemElement?.getAttribute('data-static')).toBe('static-value')
    expect(taskItemElement?.getAttribute('data-checked')).toBe('false')

    // Update the task item
    editor.chain().setTextSelection(4).updateAttributes('taskItem', { checked: true }).run()

    // Verify static attributes are still present after update
    const updatedTaskItemElement = editor.view.dom.querySelector('li[data-checked]')

    expect(updatedTaskItemElement?.getAttribute('class')).toBe('custom-task-item')
    expect(updatedTaskItemElement?.getAttribute('data-static')).toBe('static-value')
    expect(updatedTaskItemElement?.getAttribute('data-checked')).toBe('true')
  })

  it('restores static HTMLAttributes when dynamic attribute with same key is removed', () => {
    // Configure TaskItem with a static attribute that will be overridden by dynamic attribute
    const ConfiguredTaskItem = TaskItem.extend({
      addAttributes() {
        return {
          ...this.parent?.(),
          customClass: {
            default: null,
            renderHTML: attributes => {
              if (!attributes.customClass) {
                return {}
              }
              return { class: attributes.customClass }
            },
          },
        }
      },
    }).configure({
      HTMLAttributes: {
        class: 'static-class',
      },
    })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, TaskList, ConfiguredTaskItem],
      content: {
        type: 'doc',
        content: [
          {
            type: 'taskList',
            content: [
              {
                type: 'taskItem',
                attrs: { checked: false, customClass: 'dynamic-class' },
                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Test task' }] }],
              },
            ],
          },
        ],
      },
    })

    // Dynamic class should override static class initially
    const taskItemElement = editor.view.dom.querySelector('li[data-checked]')

    expect(taskItemElement?.getAttribute('class')).toBe('dynamic-class')

    // Remove the dynamic class attribute
    editor.chain().setTextSelection(4).updateAttributes('taskItem', { customClass: null }).run()

    // Static class should be restored
    const updatedTaskItemElement = editor.view.dom.querySelector('li[data-checked]')

    expect(updatedTaskItemElement?.getAttribute('class')).toBe('static-class')
  })

  it('toggles off an ordered list when the whole document is selected', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, OrderedList, BulletList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'orderedList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Test item' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.selectAll()
    expect(editor.state.selection.from).toBe(0)
    expect(editor.state.selection.to).toBe(editor.state.doc.content.size)
    editor.commands.toggleOrderedList()

    expect(editor.getJSON()).toEqual({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Test item' }],
        },
      ],
    })
  })

  it('toggles off a bullet list when the whole document is selected', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, OrderedList, BulletList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Test item' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.selectAll()
    expect(editor.state.selection.from).toBe(0)
    expect(editor.state.selection.to).toBe(editor.state.doc.content.size)
    editor.commands.toggleBulletList()

    expect(editor.getJSON()).toEqual({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Test item' }],
        },
      ],
    })
  })

  it('converts a bullet list to an ordered list when the whole document is selected', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, OrderedList, BulletList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Test item' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.selectAll()
    expect(editor.state.selection.from).toBe(0)
    expect(editor.state.selection.to).toBe(editor.state.doc.content.size)
    editor.commands.toggleOrderedList()

    expect(editor.getJSON()).toEqual({
      type: 'doc',
      content: [
        {
          type: 'orderedList',
          attrs: {
            start: 1,
            type: null,
          },
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: 'Test item' }],
                },
              ],
            },
          ],
        },
      ],
    })
  })
  it('reports ordered list toggle as available when the whole ordered list document is selected', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, OrderedList, BulletList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'orderedList',
            attrs: {
              start: 1,
              type: null,
            },
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Test item' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.selectAll()

    expect(editor.can().toggleOrderedList()).toBe(true)
  })
  it('reports bullet list toggle as available when the whole bullet list document is selected', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, OrderedList, BulletList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Test item' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.selectAll()

    expect(editor.can().toggleBulletList()).toBe(true)
  })
  it('reports ordered list toggle as available when the whole bullet list document is selected', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, OrderedList, BulletList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Test item' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.selectAll()

    expect(editor.can().toggleOrderedList()).toBe(true)
  })

  it('reports bullet list toggle as available when the whole ordered list document is selected', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, OrderedList, BulletList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'orderedList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Test item' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.selectAll()

    expect(editor.can().toggleBulletList()).toBe(true)
  })

  it('preserves text selection after toggling off an ordered list with AllSelection', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, OrderedList, BulletList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'orderedList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Test item' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.selectAll()
    expect(editor.state.selection.from).toBe(0)
    expect(editor.state.selection.to).toBe(editor.state.doc.content.size)

    editor.commands.toggleOrderedList()

    const { from, to } = editor.state.selection

    expect(from).toBe(1)
    expect(to).toBe(10)
  })

  it('preserves text selection after toggling off a bullet list with AllSelection', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, OrderedList, BulletList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Test item' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.selectAll()
    expect(editor.state.selection.from).toBe(0)
    expect(editor.state.selection.to).toBe(editor.state.doc.content.size)

    editor.commands.toggleBulletList()

    const { from, to } = editor.state.selection

    expect(from).toBe(1)
    expect(to).toBe(10)
  })

  it('preserves text selection after toggling off a multi-item ordered list with AllSelection', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, OrderedList, BulletList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'orderedList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'First' }],
                  },
                ],
              },
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Second' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.selectAll()
    expect(editor.state.selection.from).toBe(0)
    expect(editor.state.selection.to).toBe(editor.state.doc.content.size)

    editor.commands.toggleOrderedList()

    const { from, to } = editor.state.selection

    expect(from).toBe(1)
    expect(to).toBe(14)
  })

  describe('splitListItem', () => {
    function createTaskEditor(checked: boolean, text: string) {
      return new Editor({
        extensions: [Document, Paragraph, Text, TaskList, TaskItem],
        content: {
          type: 'doc',
          content: [
            {
              type: 'taskList',
              content: [
                {
                  type: 'taskItem',
                  attrs: { checked },
                  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
                },
              ],
            },
          ],
        },
      })
    }

    /** `[checked, text]` for every task item in the first (and only) task list. */
    function readTaskItems(instance: Editor) {
      return (instance.getJSON().content?.[0].content ?? []).map(item => [
        item.attrs?.checked,
        item.content?.[0].content?.[0]?.text ?? '',
      ])
    }

    it('leaves the checked state on the half that keeps the text when splitting at the start', () => {
      editor = createTaskEditor(true, 'Task')
      // Offset 0 of the paragraph inside the first task item.
      editor.commands.setTextSelection(3)

      expect(editor.commands.splitListItem('taskItem')).toBe(true)
      expect(readTaskItems(editor)).toEqual([
        [false, ''],
        [true, 'Task'],
      ])
    })

    it('resets the checked state on the trailing half when splitting mid-text', () => {
      editor = createTaskEditor(true, 'Task')
      editor.commands.setTextSelection(5)

      expect(editor.commands.splitListItem('taskItem')).toBe(true)
      expect(readTaskItems(editor)).toEqual([
        [true, 'Ta'],
        [false, 'sk'],
      ])
    })

    it('resets the checked state on the trailing half when splitting at the end', () => {
      editor = createTaskEditor(true, 'Task')
      editor.commands.setTextSelection(7)

      expect(editor.commands.splitListItem('taskItem')).toBe(true)
      expect(readTaskItems(editor)).toEqual([
        [true, 'Task'],
        [false, ''],
      ])
    })

    it('splits a plain list item at the start without moving its content', () => {
      editor = new Editor({
        extensions: [Document, Paragraph, Text, BulletList, ListItem],
        content: {
          type: 'doc',
          content: [
            {
              type: 'bulletList',
              content: [
                {
                  type: 'listItem',
                  content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Item' }] }],
                },
              ],
            },
          ],
        },
      })
      editor.commands.setTextSelection(3)

      expect(editor.commands.splitListItem('listItem')).toBe(true)
      expect(
        (editor.getJSON().content?.[0].content ?? []).map(
          item => item.content?.[0].content?.[0]?.text ?? '',
        ),
      ).toEqual(['', 'Item'])
    })
  })

  it('converts a simple bullet list to a task list', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, TaskItem, BulletList, TaskList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Item 1' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.toggleTaskList()

    expect(editor.getJSON()).toEqual({
      type: 'doc',
      content: [
        {
          type: 'taskList',
          content: [
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Item 1' }] }],
            },
          ],
        },
      ],
    })
  })

  it('converts a task list to a bullet list', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, TaskItem, BulletList, TaskList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'taskList',
            content: [
              {
                type: 'taskItem',
                attrs: { checked: true },
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Done item' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.toggleBulletList()

    expect(editor.getJSON()).toEqual({
      type: 'doc',
      content: [
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: 'Done item' }],
                },
              ],
            },
          ],
        },
      ],
    })
  })

  it('converts a bullet list with multiple items to a task list', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, TaskItem, BulletList, TaskList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Alpha' }],
                  },
                ],
              },
              {
                type: 'listItem',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Beta' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.toggleTaskList()

    const json = editor.getJSON()

    expect(json.content[0].type).toBe('taskList')
    expect(json.content[0].content).toHaveLength(2)
    expect(json.content[0].content[0].type).toBe('taskItem')
    expect(json.content[0].content[1].type).toBe('taskItem')
    expect(json.content[0].content[0].content[0].content[0].text).toBe('Alpha')
    expect(json.content[0].content[1].content[0].content[0].text).toBe('Beta')
  })

  it('converts an ordered list to a task list', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, TaskItem, OrderedList, TaskList],
      content: '<ol><li><p>A</p></li><li><p>B</p></li></ol>',
    })

    editor.commands.toggleTaskList()

    const json = editor.getJSON()

    expect(json.content[0].type).toBe('taskList')
    expect(json.content[0].content).toHaveLength(2)
    expect(json.content[0].content[0].type).toBe('taskItem')
    expect(json.content[0].content[1].type).toBe('taskItem')
  })

  it('converts a task list to an ordered list', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, TaskItem, OrderedList, TaskList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'taskList',
            content: [
              {
                type: 'taskItem',
                attrs: { checked: false },
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'One' }],
                  },
                ],
              },
              {
                type: 'taskItem',
                attrs: { checked: true },
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Two' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.toggleOrderedList()

    const json = editor.getJSON()

    expect(json.content[0].type).toBe('orderedList')
    expect(json.content[0].content).toHaveLength(2)
    expect(json.content[0].content[0].type).toBe('listItem')
    expect(json.content[0].content[1].type).toBe('listItem')
  })

  it('keeps multiple paragraphs in one taskItem when converting a bullet list', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, TaskItem, BulletList, TaskList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  { type: 'paragraph', content: [{ type: 'text', text: 'First para' }] },
                  { type: 'paragraph', content: [{ type: 'text', text: 'Second para' }] },
                ],
              },
            ],
          },
        ],
      },
    })

    editor.commands.toggleTaskList()

    expect(editor.getJSON()).toEqual({
      type: 'doc',
      content: [
        {
          type: 'taskList',
          content: [
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [
                { type: 'paragraph', content: [{ type: 'text', text: 'First para' }] },
                { type: 'paragraph', content: [{ type: 'text', text: 'Second para' }] },
              ],
            },
          ],
        },
      ],
    })
  })

  it('flattens nested lists when converting to non-nested task items', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, TaskItem, BulletList, TaskList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  { type: 'paragraph', content: [{ type: 'text', text: 'Parent' }] },
                  {
                    type: 'bulletList',
                    content: [
                      {
                        type: 'listItem',
                        content: [
                          { type: 'paragraph', content: [{ type: 'text', text: 'Child' }] },
                        ],
                      },
                    ],
                  },
                ],
              },
              {
                type: 'listItem',
                content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Item 2' }] }],
              },
            ],
          },
        ],
      },
    })

    const result = editor.commands.toggleTaskList()

    expect(result).toBe(true)
    expect(editor.getJSON()).toEqual({
      type: 'doc',
      content: [
        {
          type: 'taskList',
          content: [
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Parent' }] }],
            },
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Child' }] }],
            },
            {
              type: 'taskItem',
              attrs: { checked: false },
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Item 2' }] }],
            },
          ],
        },
      ],
    })
  })

  it('preserves a text selection when flattening nested lists', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, TaskItem, BulletList, TaskList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  { type: 'paragraph', content: [{ type: 'text', text: 'Parent' }] },
                  {
                    type: 'bulletList',
                    content: [
                      {
                        type: 'listItem',
                        content: [
                          { type: 'paragraph', content: [{ type: 'text', text: 'Child' }] },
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

    let childPosition = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'Child') {
        childPosition = pos
      }
    })

    editor.commands.setTextSelection({ from: childPosition, to: childPosition + 5 })
    editor.commands.toggleTaskList()

    const { from, to } = editor.state.selection

    expect(editor.state.doc.textBetween(from, to)).toBe('Child')
  })

  it('converts a nested bullet list with nested task item configured', () => {
    const NestedTaskItem = TaskItem.configure({ nested: true })

    editor = new Editor({
      extensions: [Document, Paragraph, Text, ListItem, NestedTaskItem, BulletList, TaskList],
      content: {
        type: 'doc',
        content: [
          {
            type: 'bulletList',
            content: [
              {
                type: 'listItem',
                content: [
                  { type: 'paragraph', content: [{ type: 'text', text: 'Parent' }] },
                  {
                    type: 'bulletList',
                    content: [
                      {
                        type: 'listItem',
                        content: [
                          { type: 'paragraph', content: [{ type: 'text', text: 'Child' }] },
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

    editor.commands.toggleTaskList()

    const json = editor.getJSON()

    expect(json.content[0].type).toBe('taskList')
    expect(json.content[0].content[0].type).toBe('taskItem')
    expect(json.content[0].content[0].content[1].type).toBe('taskList')
    expect(json.content[0].content[0].content[1].content[0].type).toBe('taskItem')
  })
})
