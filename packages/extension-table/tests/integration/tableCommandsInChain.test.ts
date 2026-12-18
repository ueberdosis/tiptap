import type { ChainedCommands } from '@tiptap/core'
import { Editor, DocumentExtension, ParagraphExtension, TextExtension } from '@tiptap/core'
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const content =
  '<table><tbody>' +
  '<tr><td><p>a</p></td><td><p>b</p></td><td><p>c</p></td></tr>' +
  '<tr><td><p>d</p></td><td><p>e</p></td><td><p>f</p></td></tr>' +
  '</tbody></table>'

// Positions of the first two cells in `content`.
const FIRST_CELL = 2
const SECOND_CELL = 7

const createEditor = () =>
  new Editor({
    extensions: [
      DocumentExtension,
      ParagraphExtension,
      TextExtension,
      Table,
      TableRow,
      TableCell,
      TableHeader,
    ],
    content,
  })

type Step = (chain: ChainedCommands) => ChainedCommands

const cases: Array<[string, Step, Step]> = [
  ['addColumnBefore', chain => chain.addRowAfter(), chain => chain.addColumnBefore()],
  ['addColumnAfter', chain => chain.addRowAfter(), chain => chain.addColumnAfter()],
  [
    'mergeCells',
    chain =>
      chain.setCellSelection({ anchorCell: FIRST_CELL, headCell: SECOND_CELL }).addRowBefore(),
    chain => chain.mergeCells(),
  ],
  [
    'mergeOrSplit',
    chain =>
      chain.setCellSelection({ anchorCell: FIRST_CELL, headCell: SECOND_CELL }).addRowBefore(),
    chain => chain.mergeOrSplit(),
  ],
]

describe('table commands in a chain', () => {
  const editors: Editor[] = []

  afterEach(() => {
    editors.splice(0).forEach(editor => editor.destroy())
  })

  it.each(cases)('%s gives the same table in a chain as on its own', (_, before, command) => {
    const chained = createEditor()
    const separate = createEditor()

    editors.push(chained, separate)

    for (const editor of [chained, separate]) {
      editor.commands.setTextSelection(FIRST_CELL + 2)
    }

    command(before(chained.chain())).run()
    before(separate.chain()).run()
    command(separate.chain()).run()

    expect(chained.getJSON()).toEqual(separate.getJSON())
  })

  it('splitCell gives the same table in a chain as on its own', () => {
    const merged =
      '<table><tbody>' +
      '<tr><td colspan="2"><p>a</p></td><td><p>c</p></td></tr>' +
      '<tr><td><p>d</p></td><td><p>e</p></td><td><p>f</p></td></tr>' +
      '</tbody></table>'
    const chained = createEditor()
    const separate = createEditor()

    editors.push(chained, separate)

    for (const editor of [chained, separate]) {
      editor.commands.setContent(merged)
      editor.commands.setTextSelection(FIRST_CELL + 2)
    }

    chained.chain().addRowBefore().splitCell().run()
    separate.commands.addRowBefore()
    separate.commands.splitCell()

    expect(chained.getJSON()).toEqual(separate.getJSON())
  })

  it('fixTables gives the same table in a chain as on its own', () => {
    // A row with a missing cell. Only the initial content skips the table fixing
    // that runs after every transaction.
    const broken =
      '<table><tbody>' +
      '<tr><td><p>a</p></td><td><p>b</p></td><td><p>c</p></td></tr>' +
      '<tr><td><p>d</p></td></tr>' +
      '</tbody></table>'
    const create = () =>
      new Editor({
        extensions: [
          DocumentExtension,
          ParagraphExtension,
          TextExtension,
          Table,
          TableRow,
          TableCell,
          TableHeader,
        ],
        content: broken,
      })
    const chained = create()
    const separate = create()

    editors.push(chained, separate)

    chained.chain().insertContentAt(0, '<p>x</p>').fixTables().run()
    separate.commands.insertContentAt(0, '<p>x</p>')
    separate.commands.fixTables()

    expect(chained.getJSON()).toEqual(separate.getJSON())
    // The repair used to map its positions through the insertion a second time.
    expect(chained.state.doc.child(1).child(1).childCount).toBe(3)
  })
})
