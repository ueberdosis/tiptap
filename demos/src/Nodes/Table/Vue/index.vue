<template>
  <div v-if="editor" class="col-group">
    <div class="main">
      <editor-content :editor="editor" />
    </div>
    <div class="sidebar">
      <div class="sidebar-options">
        <div class="label-large">Table</div>
        <div class="button-group" role="group" aria-label="Table">
          <button
            @click="
              editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
            "
            :disabled="!editor.can().insertTable({ rows: 3, cols: 3, withHeaderRow: true })"
          >
            Insert table
          </button>
          <button
            @click="editor.chain().focus().deleteTable().run()"
            :disabled="!editor.can().deleteTable()"
          >
            Delete table
          </button>
        </div>

        <div class="label-large">Rows</div>
        <div class="button-group" role="group" aria-label="Rows">
          <button
            @click="editor.chain().focus().addRowBefore().run()"
            :disabled="!editor.can().addRowBefore()"
          >
            Add above
          </button>
          <button
            @click="editor.chain().focus().addRowAfter().run()"
            :disabled="!editor.can().addRowAfter()"
          >
            Add below
          </button>
          <button
            @click="
              editor
                .chain()
                .focus()
                .moveRow({ from: cell.row, to: moveTargets.up, select: false })
                .run()
            "
            :disabled="moveTargets.up === null"
          >
            Move up
          </button>
          <button
            @click="
              editor
                .chain()
                .focus()
                .moveRow({ from: cell.row, to: moveTargets.down, select: false })
                .run()
            "
            :disabled="moveTargets.down === null"
          >
            Move down
          </button>
          <button
            @click="editor.chain().focus().duplicateRow({ index: cell.row, select: false }).run()"
            :disabled="!cell || !editor.can().duplicateRow({ index: cell.row, select: false })"
          >
            Duplicate
          </button>
          <button
            @click="editor.chain().focus().deleteRow().run()"
            :disabled="!deletableLines().row"
          >
            Delete
          </button>
        </div>

        <div class="label-large">Columns</div>
        <div class="button-group" role="group" aria-label="Columns">
          <button
            @click="editor.chain().focus().addColumnBefore().run()"
            :disabled="!editor.can().addColumnBefore()"
          >
            Add left
          </button>
          <button
            @click="editor.chain().focus().addColumnAfter().run()"
            :disabled="!editor.can().addColumnAfter()"
          >
            Add right
          </button>
          <button
            @click="
              editor
                .chain()
                .focus()
                .moveColumn({ from: cell.column, to: moveTargets.left, select: false })
                .run()
            "
            :disabled="moveTargets.left === null"
          >
            Move left
          </button>
          <button
            @click="
              editor
                .chain()
                .focus()
                .moveColumn({ from: cell.column, to: moveTargets.right, select: false })
                .run()
            "
            :disabled="moveTargets.right === null"
          >
            Move right
          </button>
          <button
            @click="
              editor.chain().focus().duplicateColumn({ index: cell.column, select: false }).run()
            "
            :disabled="
              !cell || !editor.can().duplicateColumn({ index: cell.column, select: false })
            "
          >
            Duplicate
          </button>
          <button
            @click="editor.chain().focus().deleteColumn().run()"
            :disabled="!deletableLines().column"
          >
            Delete
          </button>
        </div>

        <div class="label-large">Cells</div>
        <div class="button-group" role="group" aria-label="Cells">
          <button
            @click="editor.chain().focus().mergeCells().run()"
            :disabled="!editor.can().mergeCells()"
          >
            Merge
          </button>
          <button
            @click="editor.chain().focus().splitCell().run()"
            :disabled="!editor.can().splitCell()"
          >
            Split
          </button>
          <button
            @click="editor.chain().focus().clearCells().run()"
            :disabled="!editor.can().clearCells()"
          >
            Clear
          </button>
          <button
            @click="editor.chain().focus().toggleHeaderCell().run()"
            :disabled="!editor.can().toggleHeaderCell()"
          >
            Header cell
          </button>
        </div>

        <div class="label-large">Header</div>
        <div class="button-group" role="group" aria-label="Header">
          <button
            @click="editor.chain().focus().toggleHeaderRow().run()"
            :disabled="!editor.can().toggleHeaderRow()"
          >
            Header row
          </button>
          <button
            @click="editor.chain().focus().toggleHeaderColumn().run()"
            :disabled="!editor.can().toggleHeaderColumn()"
          >
            Header column
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { isInTable, selectedRect } from '@tiptap/core/pm/tables'
import { Editor, EditorContent } from '@tiptap/vue'

// The index of the cursor's row and column, and the table's size, or null outside a table.
const getCursorCell = state => {
  if (!isInTable(state)) {
    return null
  }

  const { top, left, map } = selectedRect(state)

  return { row: top, column: left, rows: map.height, columns: map.width }
}

// A merged cell can tie the cursor's row or column to its neighbors, and a move takes the
// whole block. The target is the first line outside that block, or null at the table's edge.
const findMoveTarget = (canMove, from, step, count) => {
  for (let to = from + step; to >= 0 && to < count; to += step) {
    if (canMove(to)) {
      return to
    }
  }

  return null
}

const getMoveTargets = (editor, cell) => {
  if (!cell) {
    return { up: null, down: null, left: null, right: null }
  }

  const canMoveRow = to => editor.can().moveRow({ from: cell.row, to, select: false })
  const canMoveColumn = to => editor.can().moveColumn({ from: cell.column, to, select: false })

  return {
    up: findMoveTarget(canMoveRow, cell.row, -1, cell.rows),
    down: findMoveTarget(canMoveRow, cell.row, 1, cell.rows),
    left: findMoveTarget(canMoveColumn, cell.column, -1, cell.columns),
    right: findMoveTarget(canMoveColumn, cell.column, 1, cell.columns),
  }
}

export default {
  components: {
    EditorContent,
  },

  data() {
    return {
      editor: null,
    }
  },

  computed: {
    cell() {
      return getCursorCell(this.editor.state)
    },
    moveTargets() {
      return getMoveTargets(this.editor, this.cell)
    },
  },

  methods: {
    // can() returns true for deleteRow() and deleteColumn() even when the selection covers
    // every row or every column, where both commands do nothing. Compare the selection with
    // the table.
    deletableLines() {
      const { state } = this.editor

      if (!isInTable(state)) {
        return { row: false, column: false }
      }

      const { top, bottom, left, right, map } = selectedRect(state)

      return { row: bottom - top < map.height, column: right - left < map.width }
    },
  },

  mounted() {
    this.editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        Gapcursor,
        TableKit.configure({
          table: { resizable: true, rowResizable: true, markCursorCell: true },
        }),
      ],
      content: `
        <p>Click a cell and use the buttons on the right. Drag across cells to select them, and drag a column border or the bottom of a row to resize it.</p>
        <table>
          <tbody>
            <tr>
              <th colwidth="220">Task</th>
              <th colwidth="140">Owner</th>
              <th colspan="2" colwidth="100,100">Dates</th>
            </tr>
            <tr>
              <td colwidth="220">Write the brief</td>
              <td colwidth="140">Maria</td>
              <td colwidth="100">Mar 3</td>
              <td colwidth="100">Mar 7</td>
            </tr>
            <tr>
              <td colwidth="220">Review the designs</td>
              <td colwidth="140">Jonas</td>
              <td colwidth="100">Mar 10</td>
              <td colwidth="100">Mar 12</td>
            </tr>
            <tr>
              <td colwidth="220">Build the prototype</td>
              <td colwidth="140">Aisha</td>
              <td colwidth="100">Mar 13</td>
              <td colwidth="100">Mar 28</td>
            </tr>
            <tr>
              <td colwidth="220">Test with users</td>
              <td colwidth="140">Tom</td>
              <td colwidth="100">Mar 31</td>
              <td colwidth="100">Apr 4</td>
            </tr>
          </tbody>
        </table>
      `,
    })
  },

  beforeUnmount() {
    this.editor.destroy()
  },
}
</script>

<style lang="scss">
/* Basic editor styles */
.tiptap {
  :first-child {
    margin-top: 0;
  }

  /* Table-specific styling */
  table {
    border-collapse: collapse;
    margin: 0;
    overflow: hidden;
    table-layout: fixed;
    width: 100%;

    td,
    th {
      border: 1px solid var(--gray-3);
      box-sizing: border-box;
      min-width: 1em;
      padding: 6px 8px;
      position: relative;
      vertical-align: top;

      > * {
        margin-bottom: 0;
      }
    }

    th {
      background-color: var(--gray-1);
      font-weight: bold;
      text-align: left;
    }

    /* The cell with the cursor, from markCursorCell. The extension leaves it unmarked
       during a cell selection. Inset, because the table hides what overflows it */
    [data-tt-cursor-cell] {
      outline: 2px solid var(--purple);
      outline-offset: -2px;
    }

    .selectedCell:after {
      background: var(--gray-2);
      content: '';
      left: 0;
      right: 0;
      top: 0;
      bottom: 0;
      pointer-events: none;
      position: absolute;
      z-index: 2;
    }

    .column-resize-handle {
      background-color: var(--purple);
      bottom: -2px;
      pointer-events: none;
      position: absolute;
      right: -2px;
      top: 0;
      width: 4px;
    }

    .row-resize-handle {
      background-color: var(--purple);
      bottom: -2px;
      height: 4px;
      left: 0;
      pointer-events: none;
      position: absolute;
      right: 0;
    }
  }

  .tableWrapper {
    margin: 1.5rem 0;
    overflow-x: auto;
  }

  &.row-resize-cursor {
    cursor: ns-resize;
    cursor: row-resize;
  }

  /* Last, since at a cell's corner both classes are set and the column's drag wins */
  &.resize-cursor {
    cursor: ew-resize;
    cursor: col-resize;
  }
}

/* Editor on the left, buttons in a sidebar on the right */
.col-group {
  display: flex;
  flex-direction: row;
  /* The sidebar's border runs down the whole demo, however short the table is */
  min-height: 100vh;

  @media (max-width: 540px) {
    flex-direction: column-reverse;
    min-height: 0;
  }
}

.main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  width: 100%;
}

.sidebar {
  border-left: 1px solid var(--gray-3);
  flex-grow: 0;
  flex-shrink: 0;
  padding: 1rem;
  width: 15rem;

  @media (min-width: 800px) {
    width: 20rem;
  }

  @media (max-width: 540px) {
    border-bottom: 1px solid var(--gray-3);
    border-left: unset;
    width: 100%;
    padding: 1.5rem;
  }
}

.sidebar-options {
  align-items: flex-start;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  position: sticky;
  top: 1rem;

  .label-large:not(:first-child) {
    margin-top: 0.5rem;
  }
}
</style>
