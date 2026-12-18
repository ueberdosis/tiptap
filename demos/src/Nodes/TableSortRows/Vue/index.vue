<template>
  <div v-if="editor" class="container">
    <div class="control-group">
      <div class="button-group">
        <button @click="sort('asc')" :disabled="!canSort('asc')">Sort A to Z</button>
        <button @click="sort('desc')" :disabled="!canSort('desc')">Sort Z to A</button>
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

// The index of the cursor's column, or null outside a table.
const getCursorColumn = state => {
  if (!isInTable(state)) {
    return null
  }

  return selectedRect(state).left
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
    column() {
      return getCursorColumn(this.editor.state)
    },
  },

  methods: {
    canSort(direction) {
      return (
        this.column !== null && this.editor.can().sortByColumn({ index: this.column, direction })
      )
    },

    sort(direction) {
      if (this.column !== null) {
        this.editor.chain().focus().sortByColumn({ index: this.column, direction }).run()
      }
    },
  },

  mounted() {
    this.editor = new Editor({
      extensions: [Document, Paragraph, Text, Gapcursor, TableKit],
      content: `
        <p>Click a cell in the column to sort by, then sort the rows. The header row stays at the top, and numbers sort by their value.</p>
        <table>
          <tbody>
            <tr>
              <th>Name</th>
              <th>City</th>
              <th>Orders</th>
            </tr>
            <tr>
              <td>Maria</td>
              <td>Lisbon</td>
              <td>12</td>
            </tr>
            <tr>
              <td>Jonas</td>
              <td>Berlin</td>
              <td>3</td>
            </tr>
            <tr>
              <td>Aisha</td>
              <td>Nairobi</td>
              <td>27</td>
            </tr>
            <tr>
              <td>Tom</td>
              <td>Dublin</td>
              <td>8</td>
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
