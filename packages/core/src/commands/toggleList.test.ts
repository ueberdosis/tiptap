import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { describe, expect, it } from 'vite-plus/test'

import { Editor } from '../Editor.js'
import { Node } from '../Node.js'

const ListItem = Node.create({
  name: 'listItem',
  content: 'paragraph',
  parseHTML() {
    return [{ tag: 'li' }]
  },
  renderHTML() {
    return ['li', 0]
  },
})

const BulletList = Node.create({
  name: 'bulletList',
  group: 'block list',
  content: 'listItem+',
  addAttributes() {
    return {
      dir: {
        default: null,
        parseHTML: element => element.getAttribute('dir'),
      },
      textAlign: {
        default: null,
        parseHTML: element => element.getAttribute('data-align'),
      },
      layout: {
        default: null,
        parseHTML: element => {
          const value = element.getAttribute('data-layout')

          return value ? JSON.parse(value) : null
        },
      },
    }
  },
  parseHTML() {
    return [{ tag: 'ul' }]
  },
  renderHTML() {
    return ['ul', 0]
  },
})

const OrderedList = Node.create({
  name: 'orderedList',
  group: 'block list',
  content: 'listItem+',
  addAttributes() {
    return {
      dir: {
        default: null,
        parseHTML: element => element.getAttribute('dir'),
      },
      start: {
        default: 1,
        parseHTML: element => Number(element.getAttribute('start') ?? 1),
      },
      textAlign: {
        default: null,
        parseHTML: element => element.getAttribute('data-align'),
      },
      layout: {
        default: null,
        parseHTML: element => {
          const value = element.getAttribute('data-layout')

          return value ? JSON.parse(value) : null
        },
      },
    }
  },
  parseHTML() {
    return [{ tag: 'ol' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['ol', HTMLAttributes, 0]
  },
})

const UniqueID = Node.create<{ attributeName: string; types: string[] | 'all' }>({
  name: 'uniqueID',
  addOptions() {
    return {
      attributeName: 'id',
      types: ['bulletList', 'orderedList'],
    }
  },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types === 'all' ? ['bulletList', 'orderedList'] : this.options.types,
        attributes: {
          [this.options.attributeName]: {
            default: null,
            parseHTML: element => element.getAttribute('data-unique'),
          },
        },
      },
    ]
  },
})

const createEditor = (content: string, extraExtensions: Node[] = []) =>
  new Editor({
    extensions: [Document, Paragraph, Text, BulletList, OrderedList, ListItem, ...extraExtensions],
    content,
  })

const selectText = (editor: Editor, text: string) => {
  let selection = 0

  editor.state.doc.descendants((node, pos) => {
    if (node.isText && node.text === text) {
      selection = pos + 1
    }
  })

  editor.commands.setTextSelection(selection)
}

describe('toggleList', () => {
  it('uses the provided attributes when changing the list type', () => {
    const editor = createEditor('<ul><li><p>a</p></li></ul>')

    editor.commands.setTextSelection(4)

    expect(editor.commands.toggleList('orderedList', 'listItem', false, { start: 5 })).toBe(true)
    expect(editor.getJSON().content?.[0]?.attrs?.start).toBe(5)
  })

  it('keeps a different start value when an adjacent list cannot be merged', () => {
    const editor = createEditor(
      '<ol start="1"><li><p>before</p></li></ol><ul><li><p>after</p></li></ul>',
    )
    let selection = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'after') {
        selection = pos + 1
      }
    })

    editor.commands.setTextSelection(selection)

    expect(editor.commands.toggleList('orderedList', 'listItem', false, { start: 5 })).toBe(true)

    const lists = editor.getJSON().content?.filter(node => node.type === 'orderedList')

    expect(lists).toHaveLength(2)
    expect(lists?.[0]?.attrs?.start).toBe(1)
    expect(lists?.[1]?.attrs?.start).toBe(5)
  })

  it('keeps different list directions when an adjacent list cannot be merged', () => {
    const editor = createEditor(
      '<ol dir="ltr"><li><p>before</p></li></ol><ul dir="rtl"><li><p>after</p></li></ul>',
    )
    let selection = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'after') {
        selection = pos + 1
      }
    })

    editor.commands.setTextSelection(selection)
    editor.commands.toggleList('orderedList', 'listItem')

    const lists = editor.getJSON().content?.filter(node => node.type === 'orderedList')

    expect(lists).toHaveLength(2)
    expect(lists?.[0]?.attrs?.dir).toBe('ltr')
    expect(lists?.[1]?.attrs?.dir).toBe('rtl')
  })

  it('keeps an explicit alignment when an adjacent list has a different one', () => {
    const editor = createEditor('<ol><li><p>before</p></li></ol><ul><li><p>after</p></li></ul>')
    let selection = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'after') {
        selection = pos + 1
      }
    })

    editor.commands.setTextSelection(selection)
    editor.commands.toggleList('orderedList', 'listItem', false, { textAlign: 'right' })

    const lists = editor.getJSON().content?.filter(node => node.type === 'orderedList')

    expect(lists).toHaveLength(2)
    expect(lists?.[0]?.attrs?.textAlign).toBeNull()
    expect(lists?.[1]?.attrs?.textAlign).toBe('right')
  })

  it('joins adjacent lists with the same alignment', () => {
    const editor = createEditor(
      '<ol data-align="right"><li><p>before</p></li></ol><ul data-align="right"><li><p>after</p></li></ul>',
    )
    let selection = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'after') {
        selection = pos + 1
      }
    })

    editor.commands.setTextSelection(selection)
    editor.commands.toggleList('orderedList', 'listItem')

    const content = editor.getJSON().content

    expect(content).toHaveLength(1)
    expect(content?.[0]?.attrs?.textAlign).toBe('right')
  })

  it('compares structured attributes by content', () => {
    const sameLayout = createEditor(
      `<ol data-layout='{"align":"right"}'><li><p>before</p></li></ol><ul data-layout='{"align":"right"}'><li><p>after</p></li></ul>`,
    )

    selectText(sameLayout, 'after')
    sameLayout.commands.toggleList('orderedList', 'listItem')

    expect(sameLayout.getJSON().content).toHaveLength(1)
    expect(sameLayout.getJSON().content?.[0]?.attrs?.layout).toEqual({ align: 'right' })

    const differentLayout = createEditor(
      `<ol data-layout='{"align":"left"}'><li><p>before</p></li></ol><ul data-layout='{"align":"right"}'><li><p>after</p></li></ul>`,
    )

    selectText(differentLayout, 'after')
    differentLayout.commands.toggleList('orderedList', 'listItem')

    expect(differentLayout.getJSON().content).toHaveLength(2)
  })

  it('does not treat a sparse array as equal to an array with values', () => {
    const editor = createEditor(
      `<ol data-layout='[2,1]'><li><p>before</p></li></ol><ul><li><p>after</p></li></ul>`,
    )
    const sparseLayout: unknown[] = []

    sparseLayout[1] = 1
    selectText(editor, 'after')
    editor.commands.toggleList('orderedList', 'listItem', false, { layout: sparseLayout })

    expect(editor.getJSON().content).toHaveLength(2)
  })

  it('ignores the UniqueID attribute when joining lists', () => {
    const editor = createEditor(
      '<ol data-unique="before"><li><p>before</p></li></ol><ul data-unique="after"><li><p>after</p></li></ul>',
      [UniqueID],
    )

    selectText(editor, 'after')
    editor.commands.toggleList('orderedList', 'listItem')

    const content = editor.getJSON().content

    expect(content).toHaveLength(1)
    expect(content?.[0]?.attrs?.id).toBe('before')
  })

  it('ignores a custom UniqueID attribute name when joining lists', () => {
    const editor = createEditor(
      '<ol data-unique="before"><li><p>before</p></li></ol><ul data-unique="after"><li><p>after</p></li></ul>',
      [UniqueID.configure({ attributeName: 'uid' })],
    )

    selectText(editor, 'after')
    editor.commands.toggleList('orderedList', 'listItem')

    const content = editor.getJSON().content

    expect(content).toHaveLength(1)
    expect(content?.[0]?.attrs?.uid).toBe('before')
  })

  it('keeps a UniqueID-named attribute when UniqueID does not cover list types', () => {
    const editor = createEditor('<ol><li><p>before</p></li></ol><ul><li><p>after</p></li></ul>', [
      UniqueID.configure({ types: ['paragraph'], attributeName: 'textAlign' }),
    ])

    selectText(editor, 'after')
    editor.commands.toggleList('orderedList', 'listItem', false, { textAlign: 'right' })

    const lists = editor.getJSON().content?.filter(node => node.type === 'orderedList')

    expect(lists).toHaveLength(2)
    expect(lists?.[0]?.attrs?.textAlign).toBeNull()
    expect(lists?.[1]?.attrs?.textAlign).toBe('right')
  })

  it('joins equivalent string and numeric starts', () => {
    const editor = createEditor(
      '<ol start="1"><li><p>before</p></li></ol><ul><li><p>after</p></li></ul>',
    )
    let selection = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'after') {
        selection = pos + 1
      }
    })

    editor.commands.setTextSelection(selection)
    editor.commands.toggleList('orderedList', 'listItem', false, { start: '1' })

    expect(editor.getJSON().content).toHaveLength(1)
  })

  it('joins two lists that both have a malformed NaN start', () => {
    const editor = createEditor(
      '<ol start="invalid"><li><p>before</p></li></ol><ul><li><p>after</p></li></ul>',
    )
    let selection = 0

    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'after') {
        selection = pos + 1
      }
    })

    editor.commands.setTextSelection(selection)
    editor.commands.toggleList('orderedList', 'listItem', false, { start: Number.NaN })

    expect(editor.getJSON().content).toHaveLength(1)
  })
})
