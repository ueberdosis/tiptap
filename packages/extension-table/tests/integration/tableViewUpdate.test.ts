import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { Table, TableCell, TableHeader, TableRow, TableView } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const BorderedTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      noBorder: {
        default: false,
        renderHTML: attributes => (attributes.noBorder ? { 'data-no-border': 'true' } : {}),
      },
    }
  },
})

// Another extension may give the table a `style` attribute.
const NodeStyleTable = BorderedTable.extend({
  addAttributes() {
    return { ...this.parent?.(), style: { default: null } }
  },
})

const createEditor = (table = BorderedTable) =>
  new Editor({
    element: document.createElement('div'),
    extensions: [
      Document,
      Paragraph,
      Text,
      table.configure({ resizable: true, HTMLAttributes: { class: 'custom-table' } }),
      TableRow,
      TableCell,
      TableHeader,
    ],
    content:
      '<table><tbody><tr><td colwidth="100"><p>a</p></td><td colwidth="300"><p>b</p></td></tr></tbody></table>',
  })

const setTableAttribute = (editor: Editor, name: string, value: unknown) =>
  editor.commands.command(({ tr }) => {
    tr.setNodeAttribute(0, name, value)

    return true
  })

const tableElement = (editor: Editor) => editor.view.dom.querySelector('table') as HTMLTableElement

describe('TableView updates', () => {
  let editor: Editor | undefined

  afterEach(() => {
    editor?.destroy()
    editor = undefined
  })

  it('updates the attributes in place instead of recreating the view', () => {
    editor = createEditor()

    const table = tableElement(editor)

    setTableAttribute(editor, 'noBorder', true)

    expect(tableElement(editor)).toBe(table)
    expect(table.getAttribute('data-no-border')).toBe('true')
    expect(table.classList.contains('custom-table')).toBe(true)

    setTableAttribute(editor, 'noBorder', false)

    expect(tableElement(editor)).toBe(table)
    expect(table.hasAttribute('data-no-border')).toBe(false)
  })

  it('updates a relative width in place', () => {
    editor = createEditor()

    const table = tableElement(editor)

    setTableAttribute(editor, 'relativeWidth', 100)

    expect(tableElement(editor)).toBe(table)
    expect(table.style.width).toBe('100%')
    expect(table.querySelector('col')?.style.width).toBe('25%')
  })

  it('keeps what a subclass added next to the table', () => {
    class ViewWithControls extends TableView {
      controls = this.dom.appendChild(document.createElement('div'))
    }

    editor = createEditor(BorderedTable.configure({ View: ViewWithControls }))

    const controls = editor.view.dom.querySelector('.tableWrapper > div')

    expect(controls).not.toBeNull()

    setTableAttribute(editor, 'noBorder', true)

    expect(editor.view.dom.querySelector('.tableWrapper > div')).toBe(controls)
  })

  it('keeps a class and an inline style a subclass set on the table', () => {
    class ViewWithClass extends TableView {
      constructor(...args: ConstructorParameters<typeof TableView>) {
        super(...args)
        this.table.classList.add('with-handles')
        this.table.style.setProperty('--handle-color', 'red')
      }
    }

    editor = createEditor(BorderedTable.configure({ View: ViewWithClass }))

    const table = tableElement(editor)

    setTableAttribute(editor, 'noBorder', true)

    expect(tableElement(editor)).toBe(table)
    expect(Array.from(table.classList)).toEqual(['custom-table', 'with-handles'])
    expect(table.style.getPropertyValue('--handle-color')).toBe('red')
  })

  it('replaces the classes and styles it set itself', () => {
    const StyledTable = BorderedTable.extend({
      addAttributes() {
        return {
          ...this.parent?.(),
          tone: {
            default: null,
            renderHTML: attributes =>
              attributes.tone
                ? { class: `tone-${attributes.tone}`, style: `color: ${attributes.tone}` }
                : {},
          },
        }
      },
    })

    editor = createEditor(StyledTable)

    const table = tableElement(editor)

    setTableAttribute(editor, 'tone', 'red')
    setTableAttribute(editor, 'tone', 'blue')

    expect(Array.from(table.classList)).toEqual(['custom-table', 'tone-blue'])
    expect(table.style.color).toBe('blue')

    setTableAttribute(editor, 'tone', null)

    expect(Array.from(table.classList)).toEqual(['custom-table'])
    expect(table.style.color).toBe('')
  })

  it('recreates a view that cannot render its attributes', () => {
    class PlainView extends TableView {
      constructor(...args: ConstructorParameters<typeof TableView>) {
        super(args[0], args[1], args[2], args[3])
      }
    }

    editor = createEditor(BorderedTable.configure({ View: PlainView }))

    const table = tableElement(editor)

    setTableAttribute(editor, 'noBorder', true)

    expect(tableElement(editor)).not.toBe(table)
    expect(tableElement(editor).getAttribute('data-no-border')).toBe('true')
  })

  it('updates a style on the node in place', () => {
    editor = createEditor(NodeStyleTable)

    const table = tableElement(editor)

    setTableAttribute(editor, 'style', 'width: 50%')
    setTableAttribute(editor, 'style', 'color: red')

    expect(tableElement(editor)).toBe(table)
    expect(table.style.color).toBe('red')
    // The width is the columns' again.
    expect(table.style.width).toBe('400px')
  })

  it('removes every part of a shorthand it set', () => {
    editor = createEditor(NodeStyleTable)

    const table = tableElement(editor)

    setTableAttribute(editor, 'style', 'border: 1px solid red')

    expect(table.style.borderTopWidth).toBe('1px')

    setTableAttribute(editor, 'style', null)

    expect(tableElement(editor)).toBe(table)
    expect(table.style.border).toBe('')
    expect(table.style.borderTopWidth).toBe('')
  })

  it('keeps a configured style next to a style on the node', () => {
    editor = new Editor({
      element: document.createElement('div'),
      extensions: [
        Document,
        Paragraph,
        Text,
        NodeStyleTable.configure({ HTMLAttributes: { style: 'background: yellow' } }),
        TableRow,
        TableCell,
        TableHeader,
      ],
      content: '<table><tbody><tr><td><p>a</p></td></tr></tbody></table>',
    })

    setTableAttribute(editor, 'style', 'color: red')

    const table = tableElement(editor)

    expect(table.style.color).toBe('red')
    expect(table.style.background).toContain('yellow')
    expect(editor.getHTML()).toContain('background: yellow')
  })
})
