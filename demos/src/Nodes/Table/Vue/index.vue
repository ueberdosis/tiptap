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
        <button
          @click="editor.chain().focus().deleteRow().run()"
          :disabled="!editor.can().deleteRow()"
        >
          Delete row
        </button>
        <button
          @click="editor.chain().focus().deleteColumn().run()"
          :disabled="!editor.can().deleteColumn()"
        >
          Delete column
        </button>
        <button
          @click="editor.chain().focus().mergeCells().run()"
          :disabled="!editor.can().mergeCells()"
        >
          Merge cells
        </button>
        <button
          @click="editor.chain().focus().splitCell().run()"
          :disabled="!editor.can().splitCell()"
        >
          Split cell
        </button>
        <button
          @click="editor.chain().focus().toggleHeaderRow().run()"
          :disabled="!editor.can().toggleHeaderRow()"
        >
          Toggle header row
        </button>
        <button
          @click="editor.chain().focus().toggleHeaderColumn().run()"
          :disabled="!editor.can().toggleHeaderColumn()"
        >
          Toggle header column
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

  mounted() {
    this.editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        Gapcursor,
        TableKit.configure({
          table: { resizable: true },
        }),
      ],
      content: `
        <p>Click into the table, or put the cursor here and insert a new one.</p>
        <table>
          <tbody>
            <tr>
              <th colwidth="220">Task</th>
              <th colwidth="140">Owner</th>
              <th colspan="2">Dates</th>
            </tr>
            <tr>
              <td colwidth="220">Write the brief</td>
              <td colwidth="140">Maria</td>
              <td>Mar 3</td>
              <td>Mar 7</td>
            </tr>
            <tr>
              <td colwidth="220">Review the designs</td>
              <td colwidth="140">Jonas</td>
              <td>Mar 10</td>
              <td>Mar 12</td>
            </tr>
            <tr>
              <td colwidth="220">Build the prototype</td>
              <td colwidth="140">Aisha</td>
              <td>Mar 13</td>
              <td>Mar 28</td>
            </tr>
            <tr>
              <td colwidth="220">Test with users</td>
              <td colwidth="140">Tom</td>
              <td>Mar 31</td>
              <td>Apr 4</td>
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
