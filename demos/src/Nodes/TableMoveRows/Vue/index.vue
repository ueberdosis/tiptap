<template>
  <div v-if="editor" class="container">
    <div class="control-group">
      <div class="button-group">
        <button
          @click="
            editor
              .chain()
              .focus()
              .moveRow({ from: cell.row, to: cell.row - 1, select: false })
              .run()
          "
          :disabled="
            !cell || !editor.can().moveRow({ from: cell.row, to: cell.row - 1, select: false })
          "
        >
          Move row up
        </button>
        <button
          @click="
            editor.chain().focus().moveRow({ from: cell.row, to: cell.bottom, select: false }).run()
          "
          :disabled="
            !cell || !editor.can().moveRow({ from: cell.row, to: cell.bottom, select: false })
          "
        >
          Move row down
        </button>
        <button
          @click="
            editor
              .chain()
              .focus()
              .moveColumn({ from: cell.column, to: cell.column - 1, select: false })
              .run()
          "
          :disabled="
            !cell ||
            !editor.can().moveColumn({ from: cell.column, to: cell.column - 1, select: false })
          "
        >
          Move column left
        </button>
        <button
          @click="
            editor
              .chain()
              .focus()
              .moveColumn({ from: cell.column, to: cell.right, select: false })
              .run()
          "
          :disabled="
            !cell || !editor.can().moveColumn({ from: cell.column, to: cell.right, select: false })
          "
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
import { isInTable, selectedRect } from '@tiptap/pm/tables'
import { Editor, EditorContent } from '@tiptap/vue-3'

// The index of the cursor's row and column, or null outside a table. A merged cell ends
// before `bottom` and `right`, so they are the row below it and the column right of it.
const getCursorCell = state => {
  if (!isInTable(state)) {
    return null
  }

  const { top, left, bottom, right } = selectedRect(state)

  return { row: top, column: left, bottom, right }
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
