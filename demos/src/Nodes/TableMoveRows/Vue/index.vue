<template>
  <div v-if="editor" class="container">
    <div class="control-group">
      <div class="button-group">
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
          Move row up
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
          Move row down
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
          Move column left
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
          Move column right
        </button>
        <button
          @click="editor.chain().focus().duplicateRow({ index: cell.row, select: false }).run()"
          :disabled="!cell || !editor.can().duplicateRow({ index: cell.row, select: false })"
        >
          Duplicate row
        </button>
        <button
          @click="
            editor.chain().focus().duplicateColumn({ index: cell.column, select: false }).run()
          "
          :disabled="!cell || !editor.can().duplicateColumn({ index: cell.column, select: false })"
        >
          Duplicate column
        </button>
      </div>
    </div>
    <editor-content :editor="editor" />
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

  mounted() {
    this.editor = new Editor({
      extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
      content: `
        <p>Click a cell, then move its row or column, or duplicate it. The cursor stays in the cell, so you can click again to move it further.</p>
        <table>
          <tbody>
            <tr>
              <th>Step</th>
              <th>Owner</th>
              <th>Due</th>
            </tr>
            <tr>
              <td>Write the brief</td>
              <td>Maria</td>
              <td>Mar 7</td>
            </tr>
            <tr>
              <td>Review the designs</td>
              <td>Jonas</td>
              <td>Mar 12</td>
            </tr>
            <tr>
              <td>Build the prototype</td>
              <td>Aisha</td>
              <td>Mar 28</td>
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
  }

  .tableWrapper {
    margin: 1.5rem 0;
    overflow-x: auto;
  }
}
</style>
