<template>
  <div v-if="editor" class="container">
    <div class="control-group">
      <div class="button-group">
        <button
          @click="
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
          "
          :disabled="!editor.can().insertTable({ rows: 3, cols: 3, withHeaderRow: true })"
        >
          Insert table
        </button>
        <button
          @click="editor.chain().focus().addRowBefore().run()"
          :disabled="!editor.can().addRowBefore()"
        >
          Add row before
        </button>
        <button
          @click="editor.chain().focus().addRowAfter().run()"
          :disabled="!editor.can().addRowAfter()"
        >
          Add row after
        </button>
        <button
          @click="editor.chain().focus().addColumnBefore().run()"
          :disabled="!editor.can().addColumnBefore()"
        >
          Add column before
        </button>
        <button
          @click="editor.chain().focus().addColumnAfter().run()"
          :disabled="!editor.can().addColumnAfter()"
        >
          Add column after
        </button>
        <button @click="editor.chain().focus().deleteRow().run()" :disabled="!deletableLines().row">
          Delete row
        </button>
        <button
          @click="editor.chain().focus().deleteColumn().run()"
          :disabled="!deletableLines().column"
        >
          Delete column
        </button>
        <button
          @click="editor.chain().focus().deleteTable().run()"
          :disabled="!editor.can().deleteTable()"
        >
          Delete table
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

export default {
  components: {
    EditorContent,
  },

  data() {
    return {
      editor: null,
    }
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
      extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
      content: `
        <p>Click a cell, then add a row or column next to it or delete its row or column. To insert a new table, put the cursor in the last line.</p>
        <table>
          <tbody>
            <tr>
              <th>Drink</th>
              <th>Size</th>
              <th>Price</th>
            </tr>
            <tr>
              <td>Espresso</td>
              <td>Single</td>
              <td>€2.40</td>
            </tr>
            <tr>
              <td>Cappuccino</td>
              <td>Regular</td>
              <td>€3.60</td>
            </tr>
            <tr>
              <td>Flat white</td>
              <td>Regular</td>
              <td>€3.40</td>
            </tr>
          </tbody>
        </table>
        <p>A new table goes here.</p>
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

    .column-resize-handle {
      background-color: var(--purple);
      bottom: -2px;
      pointer-events: none;
      position: absolute;
      right: -2px;
      top: 0;
      width: 4px;
    }
  }

  .tableWrapper {
    margin: 1.5rem 0;
    overflow-x: auto;
  }

  &.resize-cursor {
    cursor: ew-resize;
    cursor: col-resize;
  }
}
</style>
