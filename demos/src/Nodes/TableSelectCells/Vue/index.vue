<template>
  <div v-if="editor" class="container">
    <div class="control-group">
      <div class="button-group">
        <button
          @click="editor.chain().focus().selectRow({ index: cell.row }).run()"
          :disabled="!cell || !editor.can().selectRow({ index: cell.row })"
        >
          Select row
        </button>
        <button
          @click="editor.chain().focus().selectColumn({ index: cell.column }).run()"
          :disabled="!cell || !editor.can().selectColumn({ index: cell.column })"
        >
          Select column
        </button>
      </div>
    </div>
    <editor-content :editor="editor" />
    <div class="output-group">{{ selection }}</div>
  </div>
</template>

<script>
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { Gapcursor } from '@tiptap/extensions'
import { CellSelection, isInTable, selectedRect } from '@tiptap/core/pm/tables'
import { Editor, EditorContent } from '@tiptap/vue'

// The index of the cursor's row and column, or null outside a table.
const getCursorCell = state => {
  if (!isInTable(state)) {
    return null
  }

  const { top, left } = selectedRect(state)

  return { row: top, column: left }
}

const SELECTION_NAMES = {
  text: 'Text selection',
  all: 'The whole document is selected',
  node: 'Node selection',
  gapcursor: 'Gap cursor',
}

const describeSelection = selection => {
  if (selection instanceof CellSelection) {
    return `Cell selection: ${selection.ranges.length} cells`
  }

  return SELECTION_NAMES[selection.toJSON().type] ?? 'Other selection'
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

    selection() {
      return describeSelection(this.editor.state.selection)
    },
  },

  mounted() {
    this.editor = new Editor({
      extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
      content: `
        <p>Drag across cells to select them, or click a cell and select its row or column.</p>
        <table>
          <tbody>
            <tr>
              <th>Fruit</th>
              <th>Color</th>
              <th>Season</th>
            </tr>
            <tr>
              <td>Apple</td>
              <td>Red</td>
              <td>Autumn</td>
            </tr>
            <tr>
              <td>Cherry</td>
              <td>Dark red</td>
              <td>Summer</td>
            </tr>
            <tr>
              <td>Pear</td>
              <td>Green</td>
              <td>Autumn</td>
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
